const DB_NAME = 'twine121web';
const STORE_NAME = 'handles';
const HANDLE_KEY = 'saveDirectory';

function openDb(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, 1);

		request.onupgradeneeded = () => {
			request.result.createObjectStore(STORE_NAME);
		};

		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
}

export async function getSavedDirectoryHandle(): Promise<FileSystemDirectoryHandle | null> {
	try {
		const db = await openDb();
		return new Promise((resolve, reject) => {
			const tx = db.transaction(STORE_NAME, 'readonly');
			const req = tx.objectStore(STORE_NAME).get(HANDLE_KEY);

			req.onsuccess = () => resolve(req.result ?? null);
			req.onerror = () => reject(req.error);
		});
	} catch {
		return null;
	}
}

export async function saveDirectoryHandle(
	handle: FileSystemDirectoryHandle
): Promise<void> {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_NAME, 'readwrite');
		const req = tx.objectStore(STORE_NAME).put(handle, HANDLE_KEY);

		req.onsuccess = () => resolve();
		req.onerror = () => reject(req.error);
	});
}

export async function clearDirectoryHandle(): Promise<void> {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_NAME, 'readwrite');
		const req = tx.objectStore(STORE_NAME).delete(HANDLE_KEY);

		req.onsuccess = () => resolve();
		req.onerror = () => reject(req.error);
	});
}
