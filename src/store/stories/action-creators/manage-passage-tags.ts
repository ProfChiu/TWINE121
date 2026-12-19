import {Thunk} from 'react-hook-thunk-reducer';
import {colorString} from '../../../util/color';
import {isValidTagName} from '../../../util/tag';
import {storyPassageTagCounts} from '../getters';
import {
	Passage,
	StoriesState,
	Story,
	UpdatePassagesAction,
	UpdateStoryAction
} from '../stories.types';

type TagThunk = Thunk<StoriesState, UpdatePassagesAction | UpdateStoryAction>;

function checkTagName(name: string) {
	if (!isValidTagName(name)) {
		throw new Error(`"${name}" is not a valid tag name.`);
	}
}

/**
 * Returns actions that change passages' tags. Passages whose tags wouldn't
 * change are left out.
 */
function passageTagUpdates(
	story: Story,
	passages: Passage[],
	change: (tags: string[]) => string[]
): UpdatePassagesAction[] {
	const passageUpdates: Record<string, Partial<Passage>> = {};

	for (const passage of passages) {
		const tags = change(passage.tags);

		if (
			tags.length !== passage.tags.length ||
			tags.some((tag, index) => tag !== passage.tags[index])
		) {
			passageUpdates[passage.id] = {tags};
		}
	}

	return Object.keys(passageUpdates).length > 0
		? [{type: 'updatePassages', passageUpdates, storyId: story.id}]
		: [];
}

/**
 * Creates a tag that isn't used by any passage yet. Stories only record unused
 * tags by their color, so it always gets one.
 */
export function createPassageTag(story: Story, name: string): TagThunk {
	checkTagName(name);

	if (name in storyPassageTagCounts(story)) {
		throw new Error(`This story already has the tag "${name}".`);
	}

	return dispatch =>
		dispatch({
			type: 'updateStory',
			props: {tagColors: {...story.tagColors, [name]: colorString(name)}},
			storyId: story.id
		});
}

/**
 * Removes a tag from all passages, and forgets its color.
 */
export function deletePassageTag(story: Story, name: string): TagThunk {
	return dispatch => {
		passageTagUpdates(story, story.passages, tags =>
			tags.filter(tag => tag !== name)
		).forEach(dispatch);

		if (name in story.tagColors) {
			const tagColors = {...story.tagColors};

			delete tagColors[name];
			dispatch({type: 'updateStory', props: {tagColors}, storyId: story.id});
		}
	};
}

/**
 * Replaces one tag with another existing one, which keeps its own color.
 */
export function mergePassageTags(
	story: Story,
	fromName: string,
	toName: string
): TagThunk {
	checkTagName(toName);

	if (fromName === toName) {
		throw new Error(`Can't merge the tag "${fromName}" with itself.`);
	}

	return dispatch => {
		passageTagUpdates(story, story.passages, tags =>
			// The second condition avoids listing the tag twice on a passage which
			// had both.

			tags
				.map(tag => (tag === fromName ? toName : tag))
				.filter((tag, index, all) => all.indexOf(tag) === index)
		).forEach(dispatch);

		if (fromName in story.tagColors) {
			const tagColors = {...story.tagColors};

			delete tagColors[fromName];
			dispatch({type: 'updateStory', props: {tagColors}, storyId: story.id});
		}
	};
}

/**
 * Adds a tag to passages that don't already have it.
 */
export function tagPassages(
	story: Story,
	passages: Passage[],
	name: string
): TagThunk {
	checkTagName(name);

	return dispatch => {
		const isNew = !(name in storyPassageTagCounts(story));

		passageTagUpdates(story, passages, tags =>
			tags.includes(name) ? tags : [...tags, name]
		).forEach(dispatch);

		if (isNew && passages.length > 0) {
			dispatch({
				type: 'updateStory',
				props: {tagColors: {...story.tagColors, [name]: colorString(name)}},
				storyId: story.id
			});
		}
	};
}

/**
 * Removes a tag from passages that have it.
 */
export function untagPassages(
	story: Story,
	passages: Passage[],
	name: string
): TagThunk {
	return dispatch =>
		passageTagUpdates(story, passages, tags =>
			tags.filter(tag => tag !== name)
		).forEach(dispatch);
}

/**
 * Selects only the passages that have any of the tags given.
 */
export function selectPassagesWithTags(
	story: Story,
	tags: string[]
): Thunk<StoriesState, UpdatePassagesAction> {
	return dispatch => {
		const passageUpdates: Record<string, Partial<Passage>> = {};

		story.passages.forEach(passage => {
			const selected = passage.tags.some(tag => tags.includes(tag));

			if (passage.selected !== selected) {
				passageUpdates[passage.id] = {selected};
			}
		});

		if (Object.keys(passageUpdates).length > 0) {
			dispatch({type: 'updatePassages', passageUpdates, storyId: story.id});
		}
	};
}
