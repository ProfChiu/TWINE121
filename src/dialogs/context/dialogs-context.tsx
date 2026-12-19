import * as React from 'react';
import useThunkReducer, {Thunk} from 'react-hook-thunk-reducer';
import {reducer} from './reducer';
import {Dialogs} from './dialogs';
import {usePrefsContext} from '../../store/prefs';
import {DialogsAction, DialogsState} from '../dialogs.types';
import {defaultToolWindowSize, toolWindowSizes} from './tool-window-sizes';
import {centerWindow} from './window-layout';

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

	const containerRef = React.useRef<HTMLDivElement>(null);

	layouts.current = prefs.dialogLayouts;

	// Adds an ID to new dialogs, and opens them in the middle of the screen unless
	// the action specifically says where it should go. Passage editors do; others
	// are for quick adjustments, and shouldn't take the place of the story.

	const reducerWithLayouts = React.useCallback(
		(state: DialogsState, action: DialogsAction) => {
			if (action.type !== 'addDialog') {
				return reducer(state, action);
			}

			const added = {...action, id: `dialog-${++lastDialogId}`};

			if (!('floating' in action)) {
				const name = action.component.displayName ?? '';
				const {clientHeight = 0, clientWidth = 0} = containerRef.current ?? {};

				added.floating = centerWindow(
					layouts.current?.[name] ??
						toolWindowSizes[name] ??
						defaultToolWindowSize,
					state.flatMap(({floating}) => (floating ? [floating] : [])),
					{height: clientHeight, width: clientWidth}
				);
			}

			return reducer(state, added);
		},
		[]
	);
	const [dialogs, dispatch] = useThunkReducer(reducerWithLayouts, []);

	return (
		<DialogsContext.Provider value={{dispatch, dialogs}}>
			{props.children}
			<Dialogs containerRef={containerRef} />
		</DialogsContext.Provider>
	);
};
