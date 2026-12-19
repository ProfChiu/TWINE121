import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {isElectronRenderer} from '../../util/is-electron';
import {useFileSystemContext, isFileSystemAccessSupported} from '../../store/persistence/file-system-access/file-system-context';
import './storage-quota.css';

export interface StorageQuotaProps {
	watch: any;
}

export const StorageQuota: React.FC<StorageQuotaProps> = props => {
	const {watch} = props;
	const {t} = useTranslation();
	const {status, directoryName, pickDirectory, reconnect, disconnect} =
		useFileSystemContext();

	if (isElectronRenderer()) {
		return null;
	}

	if (!isFileSystemAccessSupported()) {
		return <LocalStorageQuota watch={watch} />;
	}

	if (status === 'active') {
		return (
			<span className="storage-quota storage-quota-fs">
				<span className="storage-quota-folder" title={directoryName ?? ''}>
					{directoryName}
				</span>
				<button
					className="storage-quota-disconnect"
					onClick={disconnect}
					title={t('components.storageQuota.disconnect')}
				>
					&times;
				</button>
			</span>
		);
	}

	if (status === 'needs-permission') {
		return (
			<span className="storage-quota">
				<button className="storage-quota-pick" onClick={reconnect}>
					Reconnect: {directoryName}
				</button>
			</span>
		);
	}

	return (
		<span className="storage-quota">
			<button className="storage-quota-pick" onClick={pickDirectory}>
				{t('components.storageQuota.chooseSaveFolder')}
			</button>
		</span>
	);
};

const LocalStorageQuota: React.FC<{watch: any}> = ({watch}) => {
	const [lastWatch, setLastWatch] = React.useState<any>();
	const [working, setWorking] = React.useState(false);
	const [percentFree, setPercentFree] = React.useState<string>();
	const {t} = useTranslation();

	const hide = !navigator.storage?.estimate;

	React.useEffect(() => {
		async function run() {
			setWorking(true);

			const {quota, usage} = await navigator.storage.estimate();

			if (quota !== undefined && usage !== undefined) {
				setPercentFree(((1 - usage / quota) * 100).toFixed(0));
			}

			setLastWatch(watch);
			setWorking(false);
		}

		if (!hide && !working && lastWatch !== watch) {
			run();
		}
	}, [hide, lastWatch, watch, working]);

	if (hide) {
		return null;
	}

	return (
		<span className="storage-quota">
			{percentFree &&
				t('components.storageQuota.freeSpace', {
					percent: percentFree
				})}
		</span>
	);
};
