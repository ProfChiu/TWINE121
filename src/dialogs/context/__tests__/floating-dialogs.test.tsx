import {fireEvent, render, screen, within} from '@testing-library/react';
import {axe} from 'jest-axe';
import * as React from 'react';
import {DialogCard} from '../../../components/container/dialog-card';
import {PrefsState, usePrefsContext} from '../../../store/prefs';
import {FakeStateProvider} from '../../../test-util';
import {DialogsState} from '../../dialogs.types';
import {PassageEditStack} from '../../passage-edit';
import {
	addPassageEditors,
	dockDialog,
	floatDialog,
	removePassageEditors
} from '../action-creators';
import {useDialogsContext} from '../dialogs-context';
import {reducer} from '../reducer';

const bounds = {height: 300, left: 100, top: 100, width: 400};

/** A minimal store, so that thunks run against the real reducer. */
function fakeStore(initial: DialogsState) {
	let state = initial;

	return {
		get state() {
			return state;
		},
		run(thunk: any) {
			thunk(
				(action: any) => {
					state = reducer(state, action);
				},
				() => state
			);
		}
	};
}

function stack(passageIds: string[], floating?: typeof bounds) {
	return {
		collapsed: false,
		component: PassageEditStack,
		floating,
		highlighted: false,
		maximized: false,
		props: {passageIds, storyId: 'story'},
		zIndex: floating ? 1 : undefined
	};
}

const openPassages = (state: DialogsState) =>
	state.map(dialog => [!!dialog.floating, dialog.props!.passageIds]);

describe('Floating passage editors', () => {
	it('floats only the front passage of a stack', () => {
		const store = fakeStore([stack(['a', 'b', 'c'])]);

		store.run(floatDialog(0, bounds));
		expect(openPassages(store.state)).toEqual([
			[false, ['b', 'c']],
			[true, ['a']]
		]);
		expect(store.state[1].floating).toEqual(bounds);
	});

	it('floats the dialog itself if it has a single passage', () => {
		const store = fakeStore([stack(['a'])]);

		store.run(floatDialog(0, bounds));
		expect(openPassages(store.state)).toEqual([[true, ['a']]]);
	});

	it('rejoins the docked stack when docked', () => {
		const store = fakeStore([stack(['a'], bounds), stack(['b', 'c'])]);

		store.run(dockDialog(0));
		expect(openPassages(store.state)).toEqual([[false, ['a', 'b', 'c']]]);
	});

	it('docks on its own if there is no docked stack', () => {
		const store = fakeStore([stack(['a'], bounds)]);

		store.run(dockDialog(0));
		expect(openPassages(store.state)).toEqual([[false, ['a']]]);
	});

	it('brings a floating passage forward instead of opening it twice', () => {
		const store = fakeStore([
			stack(['a'], bounds),
			{...stack(['b'], bounds), zIndex: 2}
		]);

		store.run(addPassageEditors('story', ['a']));
		expect(openPassages(store.state)).toEqual([
			[true, ['a']],
			[true, ['b']]
		]);
		expect(store.state[0]).toEqual(
			expect.objectContaining({highlighted: true, zIndex: 3})
		);
	});

	it('opens other passages docked while one is floating', () => {
		const store = fakeStore([stack(['a'], bounds)]);

		store.run(addPassageEditors('story', ['a', 'b']));
		expect(openPassages(store.state)).toEqual([
			[true, ['a']],
			[false, ['b']]
		]);
	});

	it('closes passages wherever they are', () => {
		const store = fakeStore([
			stack(['a'], bounds),
			stack(['b', 'c']),
			stack(['d'], bounds)
		]);

		store.run(removePassageEditors(['a', 'c', 'd']));
		expect(openPassages(store.state)).toEqual([[false, ['b']]]);
	});
});

describe('setDialogMaximized', () => {
	it('covers floating dialogs, which can then be raised above it', () => {
		const maximized = reducer([stack(['a']), stack(['b'], bounds)], {
			type: 'setDialogMaximized',
			index: 0,
			maximized: true
		});

		expect(maximized.map(({zIndex}) => zIndex)).toEqual([2, 1]);

		const raised = reducer(maximized, {type: 'raiseDialog', index: 1});

		expect(raised.map(({zIndex}) => zIndex)).toEqual([2, 3]);
	});
});

describe('raiseDialog', () => {
	it('moves a floating dialog in front of the others', () => {
		const state = [
			stack(['a'], bounds),
			{...stack(['b'], bounds), zIndex: 2}
		];

		expect(reducer(state, {type: 'raiseDialog', index: 0})[0].zIndex).toBe(3);
	});

	it('returns the same state if the dialog is already in front or docked', () => {
		const state = [stack(['a'], bounds), stack(['b'])];

		expect(reducer(state, {type: 'raiseDialog', index: 0})).toBe(state);
		expect(reducer(state, {type: 'raiseDialog', index: 1})).toBe(state);
	});
});

const TestDialog: React.FC<any> = props => {
	const [count, setCount] = React.useState(0);

	return (
		<DialogCard {...props} headerLabel="Test">
			<button onClick={() => setCount(value => value + 1)}>
				Clicked {count}
			</button>
		</DialogCard>
	);
};

TestDialog.displayName = 'TestDialog';

const TestControls: React.FC = () => {
	const {dispatch, dialogs} = useDialogsContext();
	const {prefs} = usePrefsContext();

	return (
		<>
			<button
				onClick={() => dispatch({type: 'addDialog', component: TestDialog})}
			>
				Open
			</button>
			<output data-testid="dialogs">{JSON.stringify(dialogs)}</output>
			<output data-testid="layouts">
				{JSON.stringify(prefs.dialogLayouts)}
			</output>
			<output data-testid="width">{prefs.dialogWidth}</output>
			<output data-testid="side">{prefs.dialogDockSide}</output>
		</>
	);
};

describe('Dialog windows', () => {
	function renderComponent(prefs?: Partial<PrefsState>, docked = true) {
		const result = render(
			<FakeStateProvider prefs={{dialogWidth: 600, ...prefs}}>
				<TestControls />
			</FakeStateProvider>
		);

		fireEvent.click(screen.getByText('Open'));

		if (docked) {
			fireEvent.click(
				screen.getByLabelText('components.dialogCard.dockRight')
			);
		}

		return result;
	}

	const layout = {...bounds, floating: false};
	const centered = {...bounds, left: 400, top: 250};
	const dialogWindow = () =>
		screen.getByRole('dialog').closest('.dialog-window')!;
	const json = (id: string) => JSON.parse(screen.getByTestId(id).textContent!);

	function drag(element: Element, from: number[], to: number[]) {
		fireEvent.mouseDown(element, {clientX: from[0], clientY: from[1]});
		fireEvent.mouseMove(document, {clientX: to[0], clientY: to[1]});
		fireEvent.mouseUp(document, {clientX: to[0], clientY: to[1]});
	}

	beforeEach(() => {
		// jsdom doesn't do layout, so give the container a size.

		jest
			.spyOn(HTMLElement.prototype, 'clientWidth', 'get')
			.mockReturnValue(1200);
		jest
			.spyOn(HTMLElement.prototype, 'clientHeight', 'get')
			.mockReturnValue(800);
		jest
			.spyOn(Element.prototype, 'getBoundingClientRect')
			.mockImplementation(function (this: Element) {
				const size = this.classList.contains('dialog-card')
					? {height: 500, left: 600, top: 0, width: 600}
					: {height: 800, left: 0, top: 0, width: 1200};

				return {
					...size,
					bottom: size.top + size.height,
					right: size.left + size.width
				} as DOMRect;
			});
	});

	afterEach(() => jest.restoreAllMocks());

	it('opens in the middle of the screen, at the size it was last', () => {
		renderComponent({dialogLayouts: {TestDialog: layout}}, false);
		expect(dialogWindow()).toHaveClass('floating');
		expect(json('dialogs')[0].floating).toEqual(centered);
	});

	it('docks on either side with buttons', () => {
		renderComponent({}, false);
		fireEvent.click(screen.getByLabelText('components.dialogCard.dockLeft'));
		expect(dialogWindow()).toHaveClass('docked');
		expect(screen.getByTestId('side')).toHaveTextContent('left');
		expect(
			screen.queryByLabelText('components.dialogCard.dockLeft')
		).not.toBeInTheDocument();
		fireEvent.click(screen.getByLabelText('components.dialogCard.dockRight'));
		expect(dialogWindow()).toHaveClass('docked');
		expect(screen.getByTestId('side')).toHaveTextContent('right');
	});

	it('moves to the other side when dropped at that edge', () => {
		renderComponent();
		drag(screen.getByRole('heading'), [700, 10], [10, 110]);
		expect(dialogWindow()).toHaveClass('docked');
		expect(screen.getByTestId('side')).toHaveTextContent('left');

		// The edge to drag is now on the other side of the column.

		drag(screen.getByRole('separator'), [600, 100], [700, 100]);
		expect(screen.getByTestId('width')).toHaveTextContent('700');
	});

	it('floats and docks with buttons without losing what is inside', () => {
		renderComponent();
		fireEvent.click(screen.getByText('Clicked 0'));
		fireEvent.click(
			within(screen.getByRole('dialog')).getByLabelText(
				'components.dialogCard.float'
			)
		);
		expect(dialogWindow()).toHaveClass('floating');
		expect(screen.getByText('Clicked 1')).toBeInTheDocument();
		expect(json('layouts').TestDialog.floating).toBe(true);

		fireEvent.click(screen.getByLabelText('components.dialogCard.dockRight'));
		expect(dialogWindow()).toHaveClass('docked');
		expect(screen.getByText('Clicked 1')).toBeInTheDocument();
		expect(json('layouts').TestDialog.floating).toBe(false);
	});

	it('floats when its title bar is dragged out of the column', () => {
		renderComponent();
		drag(screen.getByRole('heading'), [700, 10], [300, 110]);
		expect(dialogWindow()).toHaveClass('floating');
		expect(json('dialogs')[0].floating).toEqual({
			height: 500,
			left: 200,
			top: 100,
			width: 600
		});
	});

	it('stays docked if its title bar is only clicked', () => {
		renderComponent();
		drag(screen.getByRole('heading'), [700, 10], [702, 11]);
		expect(dialogWindow()).toHaveClass('docked');
	});

	it('docks when dropped at the right edge', () => {
		renderComponent({dialogLayouts: {TestDialog: layout}}, false);
		expect(dialogWindow()).toHaveClass('floating');
		drag(screen.getByRole('heading'), [150, 110], [1190, 110]);
		expect(dialogWindow()).toHaveClass('docked');
	});

	it('resizes when an edge is dragged', () => {
		renderComponent({dialogLayouts: {TestDialog: layout}}, false);
		drag(
			document.querySelector('.dialog-window-resizer.se')!,
			[500, 400],
			[560, 450]
		);
		expect(json('dialogs')[0].floating).toEqual({
			...centered,
			height: 350,
			width: 460
		});
	});

	it('resizes the docked column by dragging or with the keyboard', () => {
		renderComponent();

		const edge = screen.getByRole('separator');

		drag(edge, [600, 100], [500, 100]);
		expect(screen.getByTestId('width')).toHaveTextContent('700');
		fireEvent.keyDown(edge, {key: 'ArrowRight'});
		expect(screen.getByTestId('width')).toHaveTextContent('680');
	});

	it('is accessible', async () => {
		const {container} = renderComponent({dialogLayouts: {TestDialog: layout}}, false);

		expect(await axe(container)).toHaveNoViolations();
	});
});
