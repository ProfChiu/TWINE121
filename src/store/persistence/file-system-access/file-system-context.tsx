import * as React from 'react';
import {
	getSavedDirectoryHandle,
	saveDirectoryHandle,
	clearDirectoryHandle
} from './directory-handle-store';
import {setDirectoryHandle, verifyPermission} from './file-io';
import {isElectronRenderer} from '../../../util/is-electron';

export type FsStatus = 'loading' | 'active' | 'inactive' | 'needs-permission' | 'unsupported';

interface FileSystemContextValue {
	status: FsStatus;
	directoryName: string | null;
	pickDirectory: () => Promise<boolean>;
	reconnect: () => Promise<boolean>;
	disconnect: () => Promise<void>;
}

const FileSystemContext = React.createContext<FileSystemContextValue>({
	status: 'unsupported',
	directoryName: null,
	pickDirectory: async () => false,
	reconnect: async () => false,
	disconnect: async () => {}
});

export const useFileSystemContext = () => React.useContext(FileSystemContext);

/**
 * Is the browser build's working-folder feature usable? Always false in
 * Electron: Chromium exposes the same API there, but the desktop app saves
 * through IPC and must never offer to connect a folder.
 */
export function isFileSystemAccessSupported(): boolean {
	return (
		!isElectronRenderer() && typeof window.showDirectoryPicker === 'function'
	);
}

export const FileSystemProvider: React.FC = ({children}) => {
	const [status, setStatus] = React.useState<FsStatus>('loading');
	const [directoryName, setDirectoryName] = React.useState<string | null>(null);
	const savedHandleRef = React.useRef<FileSystemDirectoryHandle | null>(null);

	React.useEffect(() => {
		if (!isFileSystemAccessSupported()) {
			setStatus('unsupported');
			return;
		}

		(async () => {
			const handle = await getSavedDirectoryHandle();

			if (handle) {
				const granted =
					(await handle.queryPermission({mode: 'readwrite'})) === 'granted';

				if (granted) {
					setDirectoryHandle(handle);
					setDirectoryName(handle.name);
					setStatus('active');
					return;
				}

				savedHandleRef.current = handle;
				setDirectoryName(handle.name);
				setStatus('needs-permission');
				return;
			}

			setStatus('inactive');
		})();
	}, []);

	const reconnect = React.useCallback(async () => {
		const handle = savedHandleRef.current;

		if (!handle) return false;

		try {
			const ok = await verifyPermission(handle);

			if (!ok) return false;

			setDirectoryHandle(handle);
			window.location.reload();
			return true;
		} catch {
			return false;
		}
	}, []);

	const pickDirectory = React.useCallback(async () => {
		try {
			const handle = await window.showDirectoryPicker({
				id: 'twine121web-save',
				mode: 'readwrite',
				startIn: 'documents'
			});

			const ok = await verifyPermission(handle);

			if (!ok) return false;

			await saveDirectoryHandle(handle);
			setDirectoryHandle(handle);
			window.location.reload();
			return true;
		} catch {
			return false;
		}
	}, []);

	const disconnect = React.useCallback(async () => {
		await clearDirectoryHandle();
		setDirectoryHandle(null);
		setDirectoryName(null);
		savedHandleRef.current = null;
		setStatus('inactive');
	}, []);

	const value = React.useMemo(
		() => ({status, directoryName, pickDirectory, reconnect, disconnect}),
		[status, directoryName, pickDirectory, reconnect, disconnect]
	);

	return (
		<FileSystemContext.Provider value={value}>
			{children}
		</FileSystemContext.Provider>
	);
};
