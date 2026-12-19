import {
	deleteDirectory,
	deleteJsonFile,
	ensureNestedPath,
	writeJsonFile,
	writeJsonToDir,
	writeStringToDir
} from './file-io';

interface WriteOp {
	type: 'write' | 'delete' | 'write-nested' | 'write-string-nested' | 'delete-dir' | 'rename-dir';
	subDir: string | null;
	filename: string;
	data?: unknown;
	stringContent?: string;
	nestedPath?: string[];
	parentDir?: string;
	oldFolderName?: string;
	newFolderName?: string;
	newFilename?: string;
}

const queue: WriteOp[] = [];
let flushScheduled = false;
let flushing = false;

async function flush() {
	if (flushing) return;

	flushing = true;

	while (queue.length > 0) {
		const op = queue.shift()!;

		try {
			if (op.type === 'write') {
				await writeJsonFile(op.subDir, op.filename, op.data);
			} else if (op.type === 'write-nested') {
				const dir = await ensureNestedPath(...(op.nestedPath ?? []));

				if (dir) {
					await writeJsonToDir(dir, op.filename, op.data);
				}
			} else if (op.type === 'write-string-nested') {
				const dir = await ensureNestedPath(...(op.nestedPath ?? []));

				if (dir && op.stringContent !== undefined) {
					await writeStringToDir(dir, op.filename, op.stringContent);
				}
			} else if (op.type === 'delete') {
				await deleteJsonFile(op.subDir, op.filename);
			} else if (op.type === 'delete-dir') {
				await deleteDirectory(op.parentDir!, op.filename);
			} else if (op.type === 'rename-dir') {
				await handleRenameDir(op);
			}
		} catch (e) {
			console.warn('File system write failed:', op.filename, e);
		}
	}

	flushing = false;
	flushScheduled = false;
}

async function handleRenameDir(op: WriteOp) {
	// File System Access API has no rename. We copy data to new folder, then
	// delete the old folder.
	if (!op.parentDir || !op.oldFolderName || !op.newFolderName) return;

	const dir = await ensureNestedPath(op.parentDir, op.newFolderName);

	if (!dir) return;

	if (op.stringContent !== undefined) {
		await writeStringToDir(dir, op.newFilename ?? op.filename, op.stringContent);
	} else if (op.data) {
		await writeJsonToDir(dir, op.newFilename ?? op.filename, op.data);
	}
	await ensureNestedPath(op.parentDir, op.newFolderName, 'images');
	await ensureNestedPath(op.parentDir, op.newFolderName, 'sounds');

	// TODO: copy images/sounds from old folder — skipped for now since the
	// web version doesn't manage asset files on disk yet.

	await deleteDirectory(op.parentDir, op.oldFolderName);
}

function scheduleFlush() {
	if (!flushScheduled) {
		flushScheduled = true;
		queueMicrotask(flush);
	}
}

function findExisting(key: string) {
	return queue.findIndex(op => opKey(op) === key);
}

function opKey(op: WriteOp): string {
	if (op.nestedPath) {
		return `${op.nestedPath.join('/')}/${op.filename}`;
	}

	return `${op.subDir ?? ''}/${op.filename}`;
}

export function enqueueWrite(
	subDir: string | null,
	filename: string,
	data: unknown
) {
	const key = `${subDir ?? ''}/${filename}`;
	const existing = findExisting(key);

	if (existing !== -1) {
		queue[existing] = {type: 'write', subDir, filename, data};
	} else {
		queue.push({type: 'write', subDir, filename, data});
	}

	scheduleFlush();
}

export function enqueueWriteNested(
	nestedPath: string[],
	filename: string,
	data: unknown
) {
	const key = `${nestedPath.join('/')}/${filename}`;
	const existing = findExisting(key);

	if (existing !== -1) {
		queue[existing] = {type: 'write-nested', subDir: null, filename, data, nestedPath};
	} else {
		queue.push({type: 'write-nested', subDir: null, filename, data, nestedPath});
	}

	scheduleFlush();
}

export function enqueueWriteStringNested(
	nestedPath: string[],
	filename: string,
	content: string
) {
	const key = `${nestedPath.join('/')}/${filename}`;
	const existing = findExisting(key);

	if (existing !== -1) {
		queue[existing] = {type: 'write-string-nested', subDir: null, filename, stringContent: content, nestedPath};
	} else {
		queue.push({type: 'write-string-nested', subDir: null, filename, stringContent: content, nestedPath});
	}

	scheduleFlush();
}

export function enqueueDelete(subDir: string | null, filename: string) {
	const key = `${subDir ?? ''}/${filename}`;
	const existing = findExisting(key);

	if (existing !== -1) {
		queue[existing] = {type: 'delete', subDir, filename};
	} else {
		queue.push({type: 'delete', subDir, filename});
	}

	scheduleFlush();
}

export function enqueueDeleteDir(parentDir: string, dirName: string) {
	queue.push({type: 'delete-dir', subDir: null, filename: dirName, parentDir});
	scheduleFlush();
}

export function enqueueRenameDir(
	parentDir: string,
	oldFolderName: string,
	newFolderName: string,
	filename: string,
	newFilename: string,
	stringContent: string
) {
	queue.push({
		type: 'rename-dir',
		subDir: null,
		filename,
		newFilename,
		stringContent,
		parentDir,
		oldFolderName,
		newFolderName
	});
	scheduleFlush();
}
