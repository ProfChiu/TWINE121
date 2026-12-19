import {usePrefsContext} from '../../store/prefs';
import {useDialogsContext} from './dialogs-context';

/**
 * Describes how much room docked dialogs take up at each side of the screen, in
 * pixels. Floating dialogs don't take up any.
 */
export function useDock() {
	const {dialogs} = useDialogsContext();
	const {prefs} = usePrefsContext();
	const width = dialogs.some(dialog => !dialog.floating)
		? prefs.dialogWidth
		: 0;

	return prefs.dialogDockSide === 'left'
		? {left: width, right: 0}
		: {left: 0, right: width};
}
