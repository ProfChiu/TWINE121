import {Thunk} from 'react-hook-thunk-reducer';
import {Rect} from '../../util/geometry';
import {Dialog, DialogsAction, DialogsState} from '../dialogs.types';
import {PassageEditStack} from '../passage-edit';

const isPassageStack = ({component}: Dialog) => component === PassageEditStack;

const isDockedPassageStack = (dialog: Dialog) =>
	isPassageStack(dialog) && !dialog.floating;

/**
 * Adds a passage editor dialog, either creating a new docked stack for it or
 * adding it to the top of an existing one. If a passage is already open in a
 * floating window, then that window is brought forward instead.
 */
export function addPassageEditors(
	storyId: string,
	requestedPassageIds: string[],
	editorLimit = 6
): Thunk<DialogsState, DialogsAction> {
	return (dispatch, state) => {
		const alreadyFloating: string[] = [];

		for (const dialog of state()) {
			const openIds: string[] = dialog.props?.passageIds ?? [];

			if (
				isPassageStack(dialog) &&
				dialog.floating &&
				openIds.some(id => requestedPassageIds.includes(id))
			) {
				// Adding an identical dialog expands, highlights, and raises it.

				alreadyFloating.push(...openIds);
				dispatch({
					type: 'addDialog',
					component: PassageEditStack,
					props: dialog.props
				});
			}
		}

		const passageIds = requestedPassageIds.filter(
			id => !alreadyFloating.includes(id)
		);

		if (passageIds.length === 0 && alreadyFloating.length > 0) {
			return;
		}

		const currentState = state();
		const passageEditStackIndex =
			currentState.findIndex(isDockedPassageStack);

		if (passageEditStackIndex !== -1) {
			// Put the passage IDs at the start, ensuring there are no duplicates.

			const existing: string[] =
				currentState[passageEditStackIndex].props?.passageIds ?? [];
			const updatedPassageIds = [
				...passageIds,
				...existing.filter(id => !passageIds.includes(id))
			];

			// Clamp the array length to the editor limit.

			if (updatedPassageIds.length > editorLimit) {
				updatedPassageIds.length = editorLimit;
			}

			dispatch({
				type: 'setDialogProps',
				index: passageEditStackIndex,
				props: {
					...currentState[passageEditStackIndex].props,
					passageIds: updatedPassageIds
				}
			});
		} else {
			// Add a new stack, clamping length.
			const clampedPassageIds = [...passageIds];

			if (clampedPassageIds.length > editorLimit) {
				clampedPassageIds.length = editorLimit;
			}

			dispatch({
				type: 'addDialog',
				component: PassageEditStack,
				// Passages always open docked.
				floating: undefined,
				props: {
					storyId,
					passageIds: clampedPassageIds
				}
			});
		}
	};
}

/**
 * Closes passage editors, whether they are docked or floating.
 */
export function removePassageEditors(
	passageIds: string[]
): Thunk<DialogsState, DialogsAction> {
	return (dispatch, state) => {
		const currentState = state();

		if (!currentState.some(isPassageStack)) {
			console.warn(
				'Asked to remove a passage editor, but there is no editor stack'
			);
			return;
		}

		// Go backwards so that removing a dialog doesn't change the index of ones we
		// haven't looked at yet.

		for (let index = currentState.length - 1; index >= 0; index--) {
			const dialog = currentState[index];

			if (!isPassageStack(dialog)) {
				continue;
			}

			const openIds: string[] = dialog.props!.passageIds;
			const updatedPassageIds = openIds.filter(id => !passageIds.includes(id));

			if (updatedPassageIds.length === 0) {
				// There are no passages left, so close the stack.
				dispatch({type: 'removeDialog', index});
			} else if (updatedPassageIds.length !== openIds.length) {
				dispatch({
					type: 'setDialogProps',
					index,
					props: {...dialog.props, passageIds: updatedPassageIds}
				});
			}
		}
	};
}

/**
 * Moves a dialog to a floating window, or moves one that's already floating. If
 * it's a stack of passage editors, only the front passage is moved out.
 */
export function floatDialog(
	index: number,
	floating: Rect
): Thunk<DialogsState, DialogsAction> {
	return (dispatch, state) => {
		const dialog = state()[index];

		if (!dialog) {
			return;
		}

		if (isPassageStack(dialog) && dialog.props!.passageIds.length > 1) {
			const [frontId, ...otherIds] = dialog.props!.passageIds;

			dispatch({
				type: 'setDialogProps',
				index,
				props: {...dialog.props, passageIds: otherIds}
			});
			dispatch({
				type: 'addDialog',
				component: PassageEditStack,
				floating,
				props: {...dialog.props, passageIds: [frontId]}
			});
			return;
		}

		dispatch({type: 'setDialogFloating', floating, index});
	};
}

/**
 * Moves a floating dialog back to the docked column. Passage editors rejoin the
 * docked stack if there is one.
 */
export function dockDialog(
	index: number
): Thunk<DialogsState, DialogsAction> {
	return (dispatch, state) => {
		const dialog = state()[index];

		if (!dialog) {
			return;
		}

		if (isPassageStack(dialog) && state().some(isDockedPassageStack)) {
			dispatch({type: 'removeDialog', index});
			addPassageEditors(dialog.props!.storyId, dialog.props!.passageIds)(
				dispatch,
				state
			);
			return;
		}

		dispatch({type: 'setDialogFloating', index});
	};
}
