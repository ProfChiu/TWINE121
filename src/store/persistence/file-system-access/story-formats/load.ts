import {StoryFormatsState} from '../../../story-formats/story-formats.types';
import {readJsonFile} from '../file-io';

interface SavedFormat {
	id: string;
	name: string;
	url: string;
	version: string;
	userAdded: boolean;
}

export async function load(): Promise<StoryFormatsState> {
	const data = await readJsonFile<SavedFormat[]>(null, 'story-formats.json');

	if (!data) return [];

	return data.map(f => ({...f, loadState: 'unloaded' as const}));
}
