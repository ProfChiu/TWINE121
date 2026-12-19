import * as React from 'react';
import useThunkReducer, {Thunk} from 'react-hook-thunk-reducer';
import {reducer} from './reducer';
import {Dialogs} from './dialogs';
import {usePrefsContext} from '../../store/prefs';
import {DialogsAction, DialogsState} from '../dialogs.types';

export interface DialogsContextProps {
	dispatch: React.Dispatch<DialogsAction | Thunk<DialogsState, DialogsAction>>;
	dialogs: DialogsState;
}

export const DialogsContext = React.createContext<DialogsContextProps>({
	dispatch: () => {},
	dialogs: []
});

DialogsContext.displayName = 'Dialogs';

export const useDialogsContext = () => React.useContext(DialogsContext);

let lastDialogId = 0;

export const DialogsContextProvider: React.FC = props => {
	const {prefs} = usePrefsContext();
	const layouts = React.useRef(prefs.dialogLayouts);

	layouts.current = prefs.dialogLayouts;

	// Adds an ID to new dialogs, and reopens them where the user last left them
	// unless the action specifically says where it should go.

	const reducerWithLayouts = React.useCallback(
		(state: DialogsState, action: DialogsAction) => {
			if (action.type !== 'addDialog') {
				return reducer(state, action);
			}

			const added = {...action, id: `dialog-${++lastDialogId}`};
			const layout =
				layouts.current?.[action.component.displayName ?? ''];

			if (!('floating' in action) && layout?.floating) {
				const {height, left, top, width} = layout;

				added.floating = {height, left, top, width};
			}

			return reducer(state, added);
		},
		[]
	);
	const [dialogs, dispatch] = useThunkReducer(reducerWithLayouts, []);

	return (
		<DialogsContext.Provider value={{dispatch, dialogs}}>
			{props.children}
			<Dialogs />
		</DialogsContext.Provider>
	);
};
