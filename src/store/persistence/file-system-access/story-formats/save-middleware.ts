import {StoryFormatsAction, StoryFormatsState} from '../../../story-formats';
import {isPersistableStoryFormatChange} from '../../persistable-changes';
import {enqueueWrite} from '../write-queue';

function saveAll(state: StoryFormatsState) {
	const cleaned = state.map(f => ({
		...f,
		loadError: undefined,
		loadState: undefined,
		properties: undefined,
		selected: undefined
	}));

	enqueueWrite(null, 'story-formats.json', cleaned);
}

export function saveMiddleware(
	state: StoryFormatsState,
	action: StoryFormatsAction
) {
	switch (action.type) {
		case 'create':
		case 'delete':
		case 'repair':
			saveAll(state);
			break;

		case 'update':
			if (isPersistableStoryFormatChange(action.props)) {
				saveAll(state);
			}
			break;
	}
}
