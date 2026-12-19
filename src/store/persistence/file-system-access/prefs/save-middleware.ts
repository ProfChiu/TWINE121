import {PrefsAction, PrefsState} from '../../../prefs';
import {enqueueWrite} from '../write-queue';

export function saveMiddleware(state: PrefsState, action: PrefsAction) {
	if (action.type === 'repair' || action.type === 'update') {
		enqueueWrite(null, 'prefs.json', state);
	}
}
