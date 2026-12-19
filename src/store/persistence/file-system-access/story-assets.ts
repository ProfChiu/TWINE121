import {Story} from '../../stories/stories.types';
import {StoryAsset, StoryAssetKind} from '../../../electron/main-process/story-assets.types';
import {getDirectoryHandle} from './file-io';
import {storyFolderName} from './story-folder-name';

const STORIES_DIR = 'Stories';

const ACCEPT_BY_KIND: Record<StoryAssetKind, Record<string, string[]>> = {
	images: {
		'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg']
	},
	sounds: {
		'audio/*': ['.mp3', '.wav', '.ogg', '.m4a', '.aac']
	}
};

async function getStoryDir(
	story: Story,
	create: boolean
): Promise<FileSystemDirectoryHandle | null> {
	const root = getDirectoryHandle();

	if (!root) return null;

	try {
		const storiesDir = await root.getDirectoryHandle(STORIES_DIR, {create});

		return await storiesDir.getDirectoryHandle(storyFolderName(story), {
			create
		});
	} catch {
		return null;
	}
}

async function getKindDir(
	story: Story,
	kind: StoryAssetKind,
	create: boolean
): Promise<FileSystemDirectoryHandle | null> {
	const storyDir = await getStoryDir(story, create);

	if (!storyDir) return null;

	try {
		return await storyDir.getDirectoryHandle(kind, {create});
	} catch {
		return null;
	}
}

/**
 * Lists every file in a story's images/ and sounds/ subfolders in the
 * connected working folder.
 */
export async function listStoryAssets(story: Story): Promise<StoryAsset[]> {
	const assets: StoryAsset[] = [];

	for (const kind of ['images', 'sounds'] as StoryAssetKind[]) {
		const dir = await getKindDir(story, kind, false);

		if (!dir) continue;

		for await (const entry of dir.values()) {
			if (entry.kind === 'file') {
				assets.push({
					kind,
					name: entry.name,
					relativePath: `${kind}/${entry.name}`,
					// No real OS path is exposed to the browser sandbox--the
					// relative path is the only thing that resolves anywhere.
					absolutePath: `${kind}/${entry.name}`
				});
			}
		}
	}

	return assets;
}

/**
 * Shows the browser's file picker scoped to the requested kind, then copies
 * whatever the user chose into the story's images/ or sounds/ subfolder in
 * the connected working folder. Returns the assets that were imported (empty
 * if the user canceled or the browser doesn't support the picker).
 */
export async function importStoryAsset(
	story: Story,
	kind: StoryAssetKind
): Promise<StoryAsset[]> {
	if (typeof window.showOpenFilePicker !== 'function') {
		return [];
	}

	let handles: FileSystemFileHandle[];

	try {
		handles = await window.showOpenFilePicker({
			multiple: true,
			types: [
				{
					description: kind === 'images' ? 'Images' : 'Sounds',
					accept: ACCEPT_BY_KIND[kind]
				}
			]
		});
	} catch {
		// User canceled the picker.
		return [];
	}

	const dir = await getKindDir(story, kind, true);

	if (!dir) return [];

	const imported: StoryAsset[] = [];

	for (const handle of handles) {
		const file = await handle.getFile();
		const destHandle = await dir.getFileHandle(file.name, {create: true});
		const writable = await destHandle.createWritable();

		await writable.write(file);
		await writable.close();
		imported.push({
			kind,
			name: file.name,
			relativePath: `${kind}/${file.name}`,
			absolutePath: `${kind}/${file.name}`
		});
	}

	return imported;
}

/**
 * Deletes an asset file from a story's images/ or sounds/ subfolder.
 */
export async function deleteStoryAsset(
	story: Story,
	kind: StoryAssetKind,
	name: string
): Promise<void> {
	const dir = await getKindDir(story, kind, false);

	if (!dir) return;

	try {
		await dir.removeEntry(name);
	} catch {
		// File didn't exist--that's fine.
	}
}

/**
 * The browser sandbox has no way to reveal a file in the system file
 * browser--there is no OS path exposed to script. This is a no-op so callers
 * don't need to branch on environment.
 */
export async function revealStoryAsset(): Promise<void> {
	// Not supported in a browser context.
}
