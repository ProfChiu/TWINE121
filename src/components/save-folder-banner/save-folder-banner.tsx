import * as React from 'react';
import {
	isFileSystemAccessSupported,
	useFileSystemContext
} from '../../store/persistence/file-system-access/file-system-context';
import './save-folder-banner.css';

export const SaveFolderBanner: React.FC = () => {
	const {status, directoryName, pickDirectory, reconnect} =
		useFileSystemContext();

	if (!isFileSystemAccessSupported() || status === 'loading') {
		return null;
	}

	if (status === 'active') {
		return (
			<div className="save-folder-banner-active">
				Saving to <strong>{directoryName}</strong>
			</div>
		);
	}

	if (status === 'needs-permission') {
		return (
			<div className="save-folder-banner">
				<div className="save-folder-banner-text">
					<strong>Reconnect to: {directoryName}</strong>
					<p>
						Your browser needs permission to access your working folder again.
					</p>
				</div>
				<button
					className="save-folder-banner-button"
					onClick={reconnect}
				>
					Reconnect
				</button>
			</div>
		);
	}

	return (
		<div className="save-folder-banner">
			<div className="save-folder-banner-text">
				<strong>Your stories are only saved in the browser</strong>
				<p>
					Connect a working folder so your work is saved as real files
					you can find and back up.
				</p>
			</div>
			<button
				className="save-folder-banner-button"
				onClick={pickDirectory}
			>
				Locate Working Folder
			</button>
		</div>
	);
};
