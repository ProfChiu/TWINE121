import {usePublishing} from './use-publishing';
import {isElectronRenderer} from '../util/is-electron';
import {TwineElectronWindow} from '../electron/shared';
import {storyWithId, useStoriesContext} from './stories';
import {useFileSystemContext} from './persistence/file-system-access/file-system-context';
import {embedLocalAssets} from './persistence/file-system-access/embed-assets';
import {storyFolderName} from './persistence/file-system-access/story-folder-name';

function openHtmlInNewTab(html: string) {
	const blob = new Blob([html], {type: 'text/html'});
	const url = URL.createObjectURL(blob);

	window.open(url, '_blank');
}

export interface UseStoryLaunchProps {
	playStory: (storyId: string) => Promise<void>;
	proofStory: (storyId: string) => Promise<void>;
	testStory: (storyId: string, startPassageId?: string) => Promise<void>;
}

/**
 * Provides functions to launch a story that include the correct handling for
 * both web and Electron contexts.
 */
export function useStoryLaunch(): UseStoryLaunchProps {
	const {proofStory, publishStory} = usePublishing();
	const {stories} = useStoriesContext();
	const {status: fsStatus} = useFileSystemContext();

	if (isElectronRenderer()) {
		const {twineElectron} = window as TwineElectronWindow;

		if (!twineElectron) {
			throw new Error('Electron bridge is not present on window.');
		}

		// These are async to match the type in the browser context.

		return {
			playStory: async storyId => {
				twineElectron.openWithScratchFile(
					await publishStory(storyId),
					storyWithId(stories, storyId)
				);
			},
			proofStory: async storyId => {
				twineElectron.openWithScratchFile(
					await proofStory(storyId),
					storyWithId(stories, storyId)
				);
			},
			testStory: async (storyId, startPassageId) => {
				twineElectron.openWithScratchFile(
					await publishStory(storyId, {
						formatOptions: 'debug',
						startId: startPassageId
					}),
					storyWithId(stories, storyId)
				);
			}
		};
	}

	async function embedIfConnected(html: string, storyId: string) {
		if (fsStatus !== 'active') return html;

		const folder = storyFolderName(storyWithId(stories, storyId));

		return embedLocalAssets(html, folder);
	}

	return {
		playStory: async storyId => {
			const html = await embedIfConnected(
				await publishStory(storyId),
				storyId
			);

			openHtmlInNewTab(html);
		},
		proofStory: async storyId => {
			const html = await embedIfConnected(await proofStory(storyId), storyId);

			openHtmlInNewTab(html);
		},
		testStory: async (storyId, startPassageId) => {
			const html = await embedIfConnected(
				await publishStory(storyId, {
					formatOptions: 'debug',
					startId: startPassageId
				}),
				storyId
			);

			openHtmlInNewTab(html);
		}
	};
}
