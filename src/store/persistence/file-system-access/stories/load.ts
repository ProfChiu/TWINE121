import {Story} from '../../../stories/stories.types';
import {getDirectoryHandle, listDirectories} from '../file-io';
import {importStories} from '../../../../util/import';

const STORIES_DIR = 'Stories';

export async function load(): Promise<Story[]> {
	const folderNames = await listDirectories(STORIES_DIR);
	const stories: Story[] = [];

	for (const folderName of folderNames) {
		try {
			const html = await findStoryHtml(folderName);

			if (!html) continue;

			const imported = importStories(html);

			if (imported[0]) {
				stories.push(imported[0]);
			}
		} catch (e) {
			console.warn(`Could not load story from ${folderName}:`, e);
		}
	}

	return stories;
}

async function findStoryHtml(folderName: string): Promise<string | null> {
	const dir = await getStorySubDir(folderName);

	if (!dir) return null;

	// Try the expected name first (folderName.html)
	try {
		const fileHandle = await dir.getFileHandle(folderName + '.html');
		const file = await fileHandle.getFile();

		return await file.text();
	} catch {
		// Not found — fall through
	}

	// Fall back: scan for any .html file in the folder (handles migration
	// or renamed folders)
	for await (const entry of dir.values()) {
		if (
			entry.kind === 'file' &&
			entry.name.endsWith('.html') &&
			entry.name !== '_preview.html'
		) {
			try {
				const fileHandle = entry as FileSystemFileHandle;
				const file = await fileHandle.getFile();
				const text = await file.text();

				if (text.includes('<tw-storydata')) {
					return text;
				}
			} catch {
				continue;
			}
		}
	}

	// Also try .json files for migration from previous web version
	for await (const entry of dir.values()) {
		if (entry.kind === 'file' && entry.name.endsWith('.json')) {
			try {
				const fileHandle = entry as FileSystemFileHandle;
				const file = await fileHandle.getFile();
				const text = await file.text();
				const raw = JSON.parse(text) as Story;

				if (raw && raw.id) {
					return null; // Signal caller to skip — we'll handle JSON migration separately if needed
				}
			} catch {
				continue;
			}
		}
	}

	return null;
}

async function getStorySubDir(
	folderName: string
): Promise<FileSystemDirectoryHandle | null> {
	const root = getDirectoryHandle();

	if (!root) return null;

	try {
		const storiesDir = await root.getDirectoryHandle(STORIES_DIR);

		return await storiesDir.getDirectoryHandle(folderName);
	} catch {
		return null;
	}
}
