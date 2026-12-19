import {
	StoriesAction,
	StoriesState,
	storyWithId,
	storyWithName
} from '../../../stories';
import {StoryFormatsState, formatWithNameAndVersion} from '../../../story-formats';
import {isPersistablePassageChange} from '../../persistable-changes';
import {
	enqueueDeleteDir,
	enqueueRenameDir,
	enqueueWriteStringNested
} from '../write-queue';
import {storyFolderName, storyDataFileName} from '../story-folder-name';
import {publishStory, publishStoryWithFormat} from '../../../../util/publish';
import {getAppInfo} from '../../../../util/app-info';
import {fetchStoryFormatProperties} from '../../../../util/story-format/fetch-properties';
import {Story} from '../../../stories/stories.types';

const STORIES_DIR = 'Stories';

let lastState: StoriesState;
let cachedFormats: StoryFormatsState;

export function setFormatsForSave(formats: StoryFormatsState) {
	cachedFormats = formats;
}

async function storyToHtml(story: Story): Promise<string> {
	const appInfo = getAppInfo();

	if (cachedFormats) {
		try {
			const format = formatWithNameAndVersion(
				cachedFormats,
				story.storyFormat,
				story.storyFormatVersion
			);

			if (format.loadState === 'loaded') {
				return publishStoryWithFormat(story, format.properties.source, appInfo, {
					startOptional: true
				});
			}

			const {source} = await fetchStoryFormatProperties(format.url);

			return publishStoryWithFormat(story, source, appInfo, {
				startOptional: true
			});
		} catch {
			// Fall through to naked publish
		}
	}

	return publishStory(story, appInfo, {startOptional: true});
}

function saveStoryToFolder(story: Story) {
	const folder = storyFolderName(story);
	const filename = storyDataFileName(story);

	storyToHtml(story).then(html => {
		enqueueWriteStringNested([STORIES_DIR, folder], filename, html);
	});
}

export function saveMiddleware(
	state: StoriesState,
	action: StoriesAction,
	formats: StoryFormatsState
) {
	cachedFormats = formats;

	switch (action.type) {
		case 'init':
		case 'repair':
			break;

		case 'createPassage':
		case 'createPassages':
		case 'deletePassage':
		case 'deletePassages':
		case 'updatePassage':
		case 'updatePassages':
			if (
				action.type === 'updatePassage' &&
				!isPersistablePassageChange(action.props)
			) {
				break;
			}

			if (
				action.type === 'updatePassages' &&
				!Object.values(action.passageUpdates).some(isPersistablePassageChange)
			) {
				break;
			}

			saveStoryToFolder(storyWithId(state, action.storyId));
			break;

		case 'createStory': {
			if (!action.props.name) {
				throw new Error('Story was created but with no name specified');
			}

			const story = storyWithName(state, action.props.name);

			saveStoryToFolder(story);
			break;
		}

		case 'deleteStory': {
			const story = storyWithId(lastState, action.storyId);
			const folder = storyFolderName(story);

			enqueueDeleteDir(STORIES_DIR, folder);
			break;
		}

		case 'updateStory': {
			const story = storyWithId(state, action.storyId);

			if (lastState && action.props.name !== undefined) {
				const oldStory = storyWithId(lastState, action.storyId);
				const oldFolder = storyFolderName(oldStory);
				const newFolder = storyFolderName(story);

				if (oldFolder !== newFolder) {
					storyToHtml(story).then(html => {
						enqueueRenameDir(
							STORIES_DIR,
							oldFolder,
							newFolder,
							storyDataFileName(oldStory),
							storyDataFileName(story),
							html
						);
					});
					break;
				}
			}

			saveStoryToFolder(story);
			break;
		}

		default:
			console.warn(
				`Story action ${
					(action as any).type
				} has no file system persistence handler`
			);
	}

	lastState = state;
}
