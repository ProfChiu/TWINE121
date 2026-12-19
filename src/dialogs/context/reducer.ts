import * as React from 'react';
import isEqual from 'lodash/isEqual';
import {DialogsAction, DialogsState} from '../dialogs.types';

/** Returns a stacking order in front of all other floating dialogs. */
function nextZIndex(state: DialogsState) {
	return Math.max(0, ...state.map(({zIndex}) => zIndex ?? 0)) + 1;
}

export const reducer: React.Reducer<DialogsState, DialogsAction> = (
	state,
	action
) => {
	switch (action.type) {
		case 'addDialog': {
			// If the dialog has been previously added, expand and/or highlight it.
			// Otherwise, add it to the end.

			let exists = false;
			const editedState = state.map(stateDialog => {
				if (
					stateDialog.component === action.component &&
					isEqual(stateDialog.props, action.props)
				) {
					exists = true;
					return {
						...stateDialog,
						collapsed: false,
						highlighted: true,
						zIndex: stateDialog.floating ? nextZIndex(state) : undefined
					};
				}

				return stateDialog;
			});

			if (exists) {
				return editedState;
			}

			return [
				...state,
				{
					collapsed: false,
					component: action.component,
					floating: action.floating,
					highlighted: false,
					id: action.id,
					maximized: false,
					props: action.props,
					zIndex: action.floating ? nextZIndex(state) : undefined
				}
			];
		}

		case 'raiseDialog': {
			const raised = state[action.index];

			// Leave state alone if there's nothing to do, so that clicking around in
			// the front window doesn't cause extra renders.

			if (
				!(raised?.floating || raised?.maximized) ||
				state.every(
					dialog =>
						dialog === raised || (dialog.zIndex ?? 0) < (raised.zIndex ?? 0)
				)
			) {
				return state;
			}

			return state.map(dialog =>
				dialog === raised ? {...dialog, zIndex: nextZIndex(state)} : dialog
			);
		}

		case 'removeDialog':
			return state.filter((dialog, index) => index !== action.index);

		case 'setDialogCollapsed':
			return state.map((dialog, index) =>
				index === action.index
					? {
							...dialog,
							collapsed: action.collapsed,
							maximized: action.collapsed ? false : dialog.maximized
					  }
					: dialog
			);

		case 'setDialogFloating':
			return state.map((dialog, index) =>
				index === action.index
					? {
							...dialog,
							floating: action.floating,
							maximized: false,
							zIndex: action.floating ? nextZIndex(state) : undefined
					  }
					: dialog
			);

		case 'setDialogHighlighted':
			return state.map((dialog, index) =>
				index === action.index
					? {...dialog, highlighted: action.highlighted}
					: dialog
			);

		case 'setDialogMaximized':
			return state.map((dialog, index) => ({
				...dialog,
				collapsed:
					index === action.index && action.maximized
						? false
						: dialog.collapsed,
				maximized: index === action.index ? action.maximized : false,
				// Cover any floating dialogs. Ones raised later can still appear on top.
				zIndex:
					index === action.index &&
					action.maximized &&
					state.some(({floating}) => floating)
						? nextZIndex(state)
						: dialog.floating
						? dialog.zIndex
						: undefined
			}));

		case 'setDialogProps':
			return state.map((dialog, index) => ({
				...dialog,
				props: index === action.index ? action.props : dialog.props
			}));
	}
};
