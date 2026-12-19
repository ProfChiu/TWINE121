import * as React from 'react';
import {isElectronRenderer} from '../../util/is-electron';
import {TwineElectronWindow} from '../../electron/shared';
import {Story} from '../../store/stories';
import {StoryAsset, StoryAssetKind} from '../../electron/main-process/story-assets.types';
import * as webAssets from '../../store/persistence/file-system-access/story-assets';
import {
	isFileSystemAccessSupported,
	useFileSystemContext
} from '../../store/persistence/file-system-access/file-system-context';

export interface AssetsBridge {
	/** False when there's no filesystem to manage assets with--Electron always
	 * has one, and the browser build only does once a working folder is
	 * connected. Callers should hide/disable asset UI entirely when false. */
	available: boolean;
	listStoryAssets: (story: Story) => Promise<StoryAsset[]>;
	importStoryAsset: (story: Story, kind: StoryAssetKind) => Promise<StoryAsset[]>;
	deleteStoryAsset: (
		story: Story,
		kind: StoryAssetKind,
		name: string
	) => Promise<void>;
	revealStoryAsset: (
		story: Story,
		kind: StoryAssetKind,
		name: string
	) => Promise<void>;
}

const unavailableBridge: AssetsBridge = {
	available: false,
	listStoryAssets: async () => [],
	importStoryAsset: async () => [],
	deleteStoryAsset: async () => {},
	revealStoryAsset: async () => {}
};

/**
 * Provides asset (image/sound) management functions that work in both
 * Electron and the browser build (once a working folder is connected via
 * File System Access). Electron manages files via IPC to the main process;
 * the browser build manages them directly through the connected directory
 * handle. Neither backend is available in a browser without a connected
 * folder--callers should gate their UI on `available`.
 */
export function useAssetsBridge(): AssetsBridge {
	const {status} = useFileSystemContext();

	return React.useMemo(() => {
		if (isElectronRenderer()) {
			const {twineElectron} = window as TwineElectronWindow;

			if (!twineElectron) {
				return unavailableBridge;
			}

			return {
				available: true,
				listStoryAssets: twineElectron.listStoryAssets,
				importStoryAsset: twineElectron.importStoryAsset,
				deleteStoryAsset: twineElectron.deleteStoryAsset,
				revealStoryAsset: twineElectron.revealStoryAsset
			};
		}

		if (isFileSystemAccessSupported() && status === 'active') {
			return {
				available: true,
				listStoryAssets: webAssets.listStoryAssets,
				importStoryAsset: webAssets.importStoryAsset,
				deleteStoryAsset: webAssets.deleteStoryAsset,
				revealStoryAsset: webAssets.revealStoryAsset
			};
		}

		return unavailableBridge;
	}, [status]);
}
