import {PrefsState} from '../../../prefs';
import {readJsonFile} from '../file-io';

export async function load(): Promise<Partial<PrefsState>> {
	const data = await readJsonFile<Partial<PrefsState>>(null, 'prefs.json');

	return data ?? {};
}
