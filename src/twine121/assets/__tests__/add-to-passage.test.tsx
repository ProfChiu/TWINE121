import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {axe} from 'jest-axe';
import * as React from 'react';
import {useDialogsContext} from '../../../dialogs';
import {DialogsContext} from '../../../dialogs/context/dialogs-context';
import {Story, useStoriesContext} from '../../../store/stories';
import {UndoableStoriesContextProvider} from '../../../store/undoable-stories';
import {fakePassage, FakeStateProvider, fakeStory} from '../../../test-util';
import {isElectronRenderer} from '../../../util/is-electron';
import {
	PassageFocusContextProvider,
	useRegisterPassageEditor
} from '../../passage-focus';
import {StoryAssetsDialog} from '../story-assets-dialog';

jest.mock('../../../util/is-electron');

const OpenPassage: React.FC<{editor?: any; id: string}> = ({editor, id}) => {
	const handleFocus = useRegisterPassageEditor(id, editor);

	return <button onClick={handleFocus}>Focus {id}</button>;
};

const Inner: React.FC<{open: {editor?: any; id: string}[]}> = ({open}) => {
	const {stories} = useStoriesContext();

	useDialogsContext();
	return (
		<>
			{open.map(props => (
				<OpenPassage key={props.id} {...props} />
			))}
			<StoryAssetsDialog
				collapsed={false}
				onChangeCollapsed={jest.fn()}
				onChangeHighlighted={jest.fn()}
				onChangeMaximized={jest.fn()}
				onChangeProps={jest.fn()}
				onClose={jest.fn()}
				storyId={stories[0].id}
			/>
			<div data-testid="text">{stories[0].passages[0].text}</div>
		</>
	);
};

describe('Images & Sounds and passages', () => {
	const dialogsDispatch = jest.fn();
	let story: Story;

	beforeEach(() => {
		(isElectronRenderer as jest.Mock).mockReturnValue(true);
		(window as any).twineElectron = {
			listStoryAssets: jest.fn().mockResolvedValue([
				{
					absolutePath: '/story/images/cave.png',
					kind: 'images',
					name: 'cave.png',
					relativePath: 'images/cave.png'
				}
			])
		};
		dialogsDispatch.mockReset();
		story = fakeStory(0);
		story.storyFormat = 'Harlowe';
		story.script = '';
		story.stylesheet = '';
		story.passages = ['a', 'b', 'c', 'd'].map(id =>
			fakePassage({id, name: `Passage ${id}`, story: story.id, text: id})
		);
	});

	afterEach(() => {
		delete (window as any).twineElectron;
	});

	async function renderComponent(open: {editor?: any; id: string}[] = []) {
		const result = render(
			<FakeStateProvider stories={[story]}>
				<UndoableStoriesContextProvider>
					<PassageFocusContextProvider>
						<DialogsContext.Provider
							value={{dialogs: [], dispatch: dialogsDispatch}}
						>
							<Inner open={open} />
						</DialogsContext.Provider>
					</PassageFocusContextProvider>
				</UndoableStoriesContextProvider>
			</FakeStateProvider>
		);

		await screen.findByText('cave.png');
		return result;
	}

	const add = () =>
		fireEvent.click(screen.getByText('dialogs.storyAssets.addToPassage'));

	it('adds to the passage used last, at the cursor', async () => {
		const a = {replaceSelection: jest.fn()};
		const b = {replaceSelection: jest.fn()};

		await renderComponent([
			{editor: a, id: 'a'},
			{editor: b, id: 'b'}
		]);
		fireEvent.click(screen.getByText('Focus a'));
		add();
		expect(a.replaceSelection.mock.calls).toEqual([
			['<img class="scene" src="images/cave.png">\n']
		]);
		expect(b.replaceSelection).not.toHaveBeenCalled();
		expect(
			await screen.findByText('dialogs.storyAssets.added')
		).toBeInTheDocument();
	});

	it('adds to the end of the passage without an enhanced editor', async () => {
		await renderComponent([{id: 'a'}]);
		expect(
			screen.getByText('dialogs.storyAssets.noUseFound')
		).toBeInTheDocument();
		add();
		await waitFor(() =>
			expect(screen.getByTestId('text')).toHaveTextContent(
				'a <img class="scene" src="images/cave.png">'
			)
		);
		expect(
			screen.getByRole('button', {name: 'Passage a'})
		).toBeInTheDocument();
	});

	it('lists passages, opens them, and warns before deleting', async () => {
		story.passages.forEach(passage => {
			passage.text = '<img src="images/cave.png">';
		});

		const {container} = await renderComponent();

		expect(screen.queryByText('Passage c')).not.toBeInTheDocument();
		fireEvent.click(screen.getByText('dialogs.storyAssets.usedInMore'));
		fireEvent.click(screen.getByText('Passage d'));
		expect(dialogsDispatch).toHaveBeenCalledTimes(1);
		fireEvent.click(
			screen.getByRole('button', {name: 'dialogs.storyAssets.delete'})
		);
		expect(
			await screen.findByText('dialogs.storyAssets.deleteUsedPrompt')
		).toBeInTheDocument();
		expect(await axe(container)).toHaveNoViolations();
	});
});
