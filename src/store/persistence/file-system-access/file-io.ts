let directoryHandle: FileSystemDirectoryHandle | null = null;

export function setDirectoryHandle(handle: FileSystemDirectoryHandle | null) {
	directoryHandle = handle;
}

export function getDirectoryHandle(): FileSystemDirectoryHandle | null {
	return directoryHandle;
}

export async function verifyPermission(
	handle: FileSystemDirectoryHandle
): Promise<boolean> {
	if ((await handle.queryPermission({mode: 'readwrite'})) === 'granted') {
		return true;
	}

	return (await handle.requestPermission({mode: 'readwrite'})) === 'granted';
}

export async function ensureSubDirectory(
	parent: FileSystemDirectoryHandle,
	name: string
): Promise<FileSystemDirectoryHandle> {
	return parent.getDirectoryHandle(name, {create: true});
}

export async function ensureNestedPath(
	...segments: string[]
): Promise<FileSystemDirectoryHandle | null> {
	if (!directoryHandle) return null;

	let current = directoryHandle;

	for (const seg of segments) {
		current = await ensureSubDirectory(current, seg);
	}

	return current;
}

export async function writeJsonFile(
	subDir: string | null,
	filename: string,
	data: unknown
): Promise<void> {
	if (!directoryHandle) return;

	const dir = subDir
		? await ensureSubDirectory(directoryHandle, subDir)
		: directoryHandle;

	const fileHandle = await dir.getFileHandle(filename, {create: true});
	const writable = await fileHandle.createWritable();

	await writable.write(JSON.stringify(data, null, '\t'));
	await writable.close();
}

export async function writeJsonToDir(
	dir: FileSystemDirectoryHandle,
	filename: string,
	data: unknown
): Promise<void> {
	const fileHandle = await dir.getFileHandle(filename, {create: true});
	const writable = await fileHandle.createWritable();

	await writable.write(JSON.stringify(data, null, '\t'));
	await writable.close();
}

export async function writeStringToDir(
	dir: FileSystemDirectoryHandle,
	filename: string,
	content: string
): Promise<void> {
	const fileHandle = await dir.getFileHandle(filename, {create: true});
	const writable = await fileHandle.createWritable();

	await writable.write(content);
	await writable.close();
}

export async function readJsonFile<T>(
	subDir: string | null,
	filename: string
): Promise<T | null> {
	if (!directoryHandle) return null;

	try {
		const dir = subDir
			? await directoryHandle.getDirectoryHandle(subDir)
			: directoryHandle;

		const fileHandle = await dir.getFileHandle(filename);
		const file = await fileHandle.getFile();
		const text = await file.text();

		return JSON.parse(text) as T;
	} catch {
		return null;
	}
}

export async function deleteJsonFile(
	subDir: string | null,
	filename: string
): Promise<void> {
	if (!directoryHandle) return;

	try {
		const dir = subDir
			? await directoryHandle.getDirectoryHandle(subDir)
			: directoryHandle;

		await dir.removeEntry(filename);
	} catch {
		// File didn't exist — that's fine.
	}
}

export async function deleteDirectory(
	parentSubDir: string,
	dirName: string
): Promise<void> {
	if (!directoryHandle) return;

	try {
		const parent = await directoryHandle.getDirectoryHandle(parentSubDir);

		await parent.removeEntry(dirName, {recursive: true});
	} catch {
		// Directory didn't exist — that's fine.
	}
}

export async function listFiles(
	subDir: string
): Promise<string[]> {
	if (!directoryHandle) return [];

	try {
		const dir = await directoryHandle.getDirectoryHandle(subDir);
		const names: string[] = [];

		for await (const entry of dir.values()) {
			if (entry.kind === 'file') {
				names.push(entry.name);
			}
		}

		return names;
	} catch {
		return [];
	}
}

export async function listDirectories(
	subDir: string
): Promise<string[]> {
	if (!directoryHandle) return [];

	try {
		const dir = await directoryHandle.getDirectoryHandle(subDir);
		const names: string[] = [];

		for await (const entry of dir.values()) {
			if (entry.kind === 'directory') {
				names.push(entry.name);
			}
		}

		return names;
	} catch {
		return [];
	}
}

export async function readJsonFromSubDir<T>(
	parentDir: string,
	childDir: string,
	filename: string
): Promise<T | null> {
	if (!directoryHandle) return null;

	try {
		const parent = await directoryHandle.getDirectoryHandle(parentDir);
		const child = await parent.getDirectoryHandle(childDir);
		const fileHandle = await child.getFileHandle(filename);
		const file = await fileHandle.getFile();
		const text = await file.text();

		return JSON.parse(text) as T;
	} catch {
		return null;
	}
}
