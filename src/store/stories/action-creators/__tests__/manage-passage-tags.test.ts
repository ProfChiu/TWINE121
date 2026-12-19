import {fakePassage, fakeStory} from '../../../../test-util';
import {reverseThunk} from '../../../undoable-stories/reverse-thunk';
import {storyPassageTagCounts} from '../../getters';
import {reducer} from '../../reducer';
import {Story} from '../../stories.types';
import {
	createPassageTag,
	deletePassageTag,
	mergePassageTags,
	selectPassagesWithTags,
	tagPassages,
	untagPassages
} from '../manage-passage-tags';
import {renamePassageTag} from '../rename-passage-tag';

describe('Passage tag management', () => {
	let story: Story;

	beforeEach(() => {
		story = fakeStory(0);
		story.passages = [['a', 'b'], ['a'], ['b', 'c'], []].map(tags =>
			fakePassage({selected: false, story: story.id, tags})
		);
		story.tagColors = {a: 'red', b: 'blue', c: 'green', unused: 'purple'};
	});

	/** Runs a thunk against the real reducer. */
	function run(thunk: any, from = story) {
		let state = [from];

		thunk(
			(action: any) => {
				state = reducer(state, action);
			},
			() => state
		);
		return state[0];
	}

	const tags = ({passages}: Story) => passages.map(passage => passage.tags);

	it('counts tags, including unused ones', () =>
		expect(storyPassageTagCounts(story)).toEqual({
			a: 2,
			b: 2,
			c: 1,
			unused: 0
		}));

	it('creates an unused tag with a color', () => {
		const result = run(createPassageTag(story, 'new'));

		expect(result.tagColors.new).toEqual(expect.any(String));
		expect(storyPassageTagCounts(result).new).toBe(0);
		expect(() => createPassageTag(story, 'a')).toThrow();
		expect(() => createPassageTag(story, 'a b')).toThrow();
	});

	it('deletes a tag everywhere', () => {
		const result = run(deletePassageTag(story, 'b'));

		expect(tags(result)).toEqual([['a'], ['a'], ['c'], []]);
		expect(result.tagColors).toEqual({a: 'red', c: 'green', unused: 'purple'});
	});

	it('merges a tag without duplicating it, keeping the color merged into', () => {
		const result = run(mergePassageTags(story, 'a', 'b'));

		expect(tags(result)).toEqual([['b'], ['b'], ['b', 'c'], []]);
		expect(result.tagColors).toEqual({
			b: 'blue',
			c: 'green',
			unused: 'purple'
		});
		expect(() => mergePassageTags(story, 'a', 'a')).toThrow();
	});

	it('renames an unused tag', () =>
		expect(
			run(renamePassageTag(story, 'unused', 'renamed')).tagColors
		).toEqual({a: 'red', b: 'blue', c: 'green', renamed: 'purple'}));

	it('tags and untags several passages', () => {
		const tagged = run(tagPassages(story, story.passages.slice(1), 'a'));

		expect(tags(tagged)).toEqual([['a', 'b'], ['a'], ['b', 'c', 'a'], ['a']]);
		expect(tagged.tagColors).toEqual(story.tagColors);
		expect(
			tags(run(untagPassages(story, story.passages.slice(0, 2), 'a')))
		).toEqual([['b'], [], ['b', 'c'], []]);
	});

	it('colors a tag that is new to the story', () =>
		expect(
			run(tagPassages(story, story.passages, 'new')).tagColors.new
		).toEqual(expect.any(String)));

	it('selects only passages with a tag', () => {
		story.passages[3].selected = true;
		expect(
			run(selectPassagesWithTags(story, ['a', 'c'])).passages.map(
				({selected}) => selected
			)
		).toEqual([true, true, true, false]);
	});

	it.each([
		['create', () => createPassageTag(story, 'new')],
		['delete', () => deletePassageTag(story, 'b')],
		['merge', () => mergePassageTags(story, 'a', 'b')],
		['rename', () => renamePassageTag(story, 'a', 'z')],
		['tag', () => tagPassages(story, story.passages, 'new')],
		['untag', () => untagPassages(story, story.passages, 'a')]
	])('can undo a %s', (name, thunk) => {
		const changed = run(thunk());

		expect({tags: tags(changed), colors: changed.tagColors}).not.toEqual({
			tags: tags(story),
			colors: story.tagColors
		});

		const undone = run(reverseThunk(thunk() as any, [story]), changed);

		expect(tags(undone)).toEqual(tags(story));
		expect(undone.tagColors).toEqual(story.tagColors);
	});
});
