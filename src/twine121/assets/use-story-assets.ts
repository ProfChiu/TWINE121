import * as React from 'react';
import {Story} from '../../store/stories';
import {
	StoryAsset,
	StoryAssetKind
} from '../../electron/main-process/story-assets.types';
import {useAssetsBridge} from './use-assets-bridge';

export interface UseStoryAssetsProps {
	assets: StoryAsset[];
	available: boolean;
	deleteAsset: (asset: StoryAsset) => Promise<void>;
	error?: string;
	importAsset: (kind: StoryAssetKind) => Promise<StoryAsset[]>;
	loading: boolean;
	revealAsset: (asset: StoryAsset) => Promise<void>;
}

/**
 * Provides a story's images/sounds and functions to manage them, backed by
 * either Electron's asset IPC channels or, in the browser build, the
 * connected working folder (see useAssetsBridge()). Callers should gate any
 * asset UI on `available` rather than assuming a filesystem exists.
 */
export function useStoryAssets(story: Story): UseStoryAssetsProps {
	const [assets, setAssets] = React.useState<StoryAsset[]>([]);
	const [loading, setLoading] = React.useState(true);
	const [error, setError] = React.useState<string>();
	const bridge = useAssetsBridge();

	const refresh = React.useCallback(async () => {
		if (!bridge.available) {
			setLoading(false);
			return;
		}

		setLoading(true);

		try {
			setAssets(await bridge.listStoryAssets(story));
			setError(undefined);
		} catch (e) {
			setError((e as Error).message);
		} finally {
			setLoading(false);
		}
	}, [story, bridge]);

	React.useEffect(() => {
		refresh();
	}, [refresh]);

	const importAsset = React.useCallback(
		async (kind: StoryAssetKind) => {
			if (!bridge.available) {
				return [];
			}

			let imported: StoryAsset[];

			try {
				imported = await bridge.importStoryAsset(story, kind);
			} catch (e) {
				setError((e as Error).message);
				return [];
			}

			await refresh();
			return imported;
		},
		[refresh, story, bridge]
	);

	const deleteAsset = React.useCallback(
		async (asset: StoryAsset) => {
			if (!bridge.available) {
				return;
			}

			try {
				await bridge.deleteStoryAsset(story, asset.kind, asset.name);
			} catch (e) {
				setError((e as Error).message);
				return;
			}

			await refresh();
		},
		[refresh, story, bridge]
	);

	const revealAsset = React.useCallback(
		async (asset: StoryAsset) => {
			if (!bridge.available) {
				return;
			}

			await bridge.revealStoryAsset(story, asset.kind, asset.name);
		},
		[story, bridge]
	);

	return {
		assets,
		available: bridge.available,
		deleteAsset,
		error,
		importAsset,
		loading,
		revealAsset
	};
}
