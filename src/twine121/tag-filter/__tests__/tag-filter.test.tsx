import {fireEvent, render, screen} from '@testing-library/react';
import {axe} from 'jest-axe';
import * as React from 'react';
import {PassageMap} from '../../../components/passage/passage-map';
import {PassageTagsDialog} from '../../../dialogs/passage-tags';
import {PassageTagRow} from '../../../dialogs/passage-edit/passage-tag-row';
import {TagPassagesButton} from '../../../routes/story-edit/toolbar/passage/tag-passages-button';
import {Story, useStoriesContext} from '../../../store/stories';
import {
	UndoableStoriesContextProvider,
	useUndoableStoriesContext
} from '../../../store/undoable-stories';
import {
	fakeLoadedStoryFormat,
	fakePassage,
	FakeStateProvider,
	fakeStory
} from '../../../test-util';
import {
	TagFilterBar,
	TagFilterButton,
	TagFilterContextProvider,
	useTagFilter
} from '..';

const Inner: React.FC<{manager?: boolean}> = ({manager}) => {
	const {stories} = useStoriesContext();
	const {undo} = useUndoableStoriesContext();
	const story = stories[0];
	const {filter} = useTagFilter(story);

	return (
		<>
			<TagFilterButton story={story} />
			<TagFilterBar story={story} />
			<TagPassagesButton
				passages={story.passages.filter(({selected}) => selected)}
				story={story}
			/>
			<PassageTagRow passage={story.passages[1]} story={story} />
			<button onClick={undo}>Undo</button>
			{manager && (
				<PassageTagsDialog
					collapsed={false}
					onChangeCollapsed={jest.fn()}
					onChangeHighlighted={jest.fn()}
					onChangeMaximized={jest.fn()}
					onChangeProps={jest.fn()}
					onClose={jest.fn()}
					storyId={story.id}
				/>
			)}
			<PassageMap
				formatName={story.storyFormat}
				formatVersion={story.storyFormatVersion}
				onDeselect={jest.fn()}
				onDrag={jest.fn()}
				onEdit={jest.fn()}
				onSelect={jest.fn()}
				passages={story.passages}
				startPassageId={story.startPassage}
				tagColors={story.tagColors}
				tagDisplay="color"
				tagFilter={filter}
				visibleZoom={1}
				zoom={1}
			/>
			<div data-testid="tags">
				{story.passages.map(({tags}) => tags.join('+')).join(' ')}
			</div>
			<div data-testid="selected">
				{story.passages.map(({selected}) => (selected ? 1 : 0)).join('')}
			</div>
		</>
	);
};

describe('Tagging passages', () => {
	const format = fakeLoadedStoryFormat();
	let story: Story;

	function renderComponent(props?: {manager: boolean}) {
		return render(
			<FakeStateProvider stories={[story]} storyFormats={[format]}>
				<UndoableStoriesContextProvider>
					<TagFilterContextProvider>
						<Inner {...props} />
					</TagFilterContextProvider>
				</UndoableStoriesContextProvider>
			</FakeStateProvider>
		);
	}

	beforeEach(() => {
		story = fakeStory(0);
		story.storyFormat = format.name;
		story.storyFormatVersion = format.version;
		story.passages = [['cave'], ['cave', 'town'], []].map((tags, index) =>
			fakePassage({
				name: `passage-${index}`,
				selected: true,
				story: story.id,
				tags,
				text: ''
			})
		);
		story.tagColors = {cave: 'red', town: 'blue'};
	});

	const dimmed = () =>
		Array.from(document.querySelectorAll('.passage-card')).map(card =>
			card.classList.contains('dimmed')
		).filter(Boolean).length;
	const tags = () => screen.getByTestId('tags').textContent;

	it('fades passages that do not match the filter until it is cleared', () => {
		renderComponent();
		expect(dimmed()).toBe(0);
		expect(screen.queryByRole('status')).not.toBeInTheDocument();
		fireEvent.click(screen.getByText('twine121.tagFilter.button'));
		fireEvent.click(screen.getByRole('checkbox', {name: 'town'}));
		expect(dimmed()).toBe(2);
		fireEvent.click(screen.getByText('twine121.tagFilter.select'));
		expect(screen.getByTestId('selected')).toHaveTextContent('010');
		fireEvent.click(screen.getByText('twine121.tagFilter.clear'));
		expect(dimmed()).toBe(0);
		expect(screen.queryByRole('status')).not.toBeInTheDocument();
	});

	it('tags all selected passages in one undoable step', () => {
		renderComponent();
		fireEvent.click(
			screen.getByText('routes.storyEdit.toolbar.tagPassagesCount')
		);

		const [cave] = screen.getAllByRole('checkbox', {
			name: 'routes.storyEdit.toolbar.tagOnSome'
		});

		expect(cave).toHaveAttribute('aria-checked', 'mixed');
		fireEvent.click(cave);
		expect(tags()).toBe('cave cave+town cave');
		fireEvent.click(screen.getByRole('checkbox', {name: 'cave'}));
		expect(tags()).toBe(' town ');
		fireEvent.click(screen.getByText('Undo'));
		fireEvent.click(screen.getByText('Undo'));
		expect(tags()).toBe('cave cave+town ');
	});

	it('shows chips for tags and adds an existing one with a click', () => {
		story.passages[1].tags = ['town'];
		renderComponent();
		expect(tags()).toBe('cave town ');
		fireEvent.click(screen.getByText('components.tagCardButton.addLabel'));
		fireEvent.click(screen.getByRole('button', {name: 'cave'}));
		expect(tags()).toBe('cave town+cave ');
		fireEvent.click(screen.getByText('Undo'));
		expect(tags()).toBe('cave town ');
	});

	it('removes and recolors tags from their chips', () => {
		renderComponent();

		const chip = () => document.querySelector('.passage-tag-row .tag-button')!;

		expect(chip()).toHaveClass('color-red');
		fireEvent.click(chip().querySelector('button')!);
		fireEvent.click(screen.getByRole('checkbox', {name: 'colors.green'}));
		expect(chip()).toHaveClass('color-green');
		fireEvent.click(chip().querySelector('button')!);
		fireEvent.click(screen.getByText('common.remove'));
		expect(tags()).toBe('cave town ');
	});

	it('shows matching passages from the tag manager', () => {
		renderComponent({manager: true});
		fireEvent.click(
			screen.getAllByText('components.tagEditor.passageCount')[1]
		);
		expect(dimmed()).toBe(2);
	});

	it('is accessible', async () => {
		const {container} = renderComponent({manager: true});

		expect(await axe(container)).toHaveNoViolations();
	});
});
