import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {StoryAsset} from '../../electron/main-process/story-assets.types';
import {fileUrl} from './file-url';

export interface AssetPreviewProps {
	asset: StoryAsset;
	/** Changing this reloads the file, in case it was replaced. */
	version: number;
}

export interface ImagePreviewProps extends AssetPreviewProps {
	enlarged: boolean;
	onChangeEnlarged: (value: boolean) => void;
}

/**
 * Shows an image and its size in pixels. Clicking it makes it larger.
 */
export const ImagePreview: React.FC<ImagePreviewProps> = props => {
	const {asset, enlarged, onChangeEnlarged, version} = props;
	const [failed, setFailed] = React.useState(false);
	const [size, setSize] = React.useState<string>();
	const {t} = useTranslation();

	React.useEffect(() => setFailed(false), [version]);

	if (failed) {
		return (
			<p className="asset-preview-failed">
				{t('dialogs.storyAssets.noPreview')}
			</p>
		);
	}

	return (
		<>
			<button
				aria-expanded={enlarged}
				aria-label={t('dialogs.storyAssets.enlarge', {name: asset.name})}
				className="asset-preview-image"
				onClick={() => onChangeEnlarged(!enlarged)}
				type="button"
			>
				<img
					alt=""
					draggable={false}
					onError={() => setFailed(true)}
					onLoad={({currentTarget: {naturalHeight, naturalWidth}}) =>
						setSize(`${naturalWidth} × ${naturalHeight}`)
					}
					src={`${fileUrl(asset.absolutePath)}?v=${version}`}
				/>
			</button>
			{size && <span className="asset-preview-size">{size}</span>}
		</>
	);
};

/**
 * Plays a sound. Starting one stops any other that's playing.
 */
export const SoundPreview: React.FC<AssetPreviewProps> = props => {
	const {asset, version} = props;
	const [failed, setFailed] = React.useState(false);
	const {t} = useTranslation();

	React.useEffect(() => setFailed(false), [version]);

	function handlePlay({currentTarget}: React.SyntheticEvent<HTMLAudioElement>) {
		document
			.querySelectorAll<HTMLAudioElement>('.asset-preview-sound')
			.forEach(audio => {
				if (audio !== currentTarget) {
					audio.pause();
				}
			});
	}

	if (failed) {
		return (
			<p className="asset-preview-failed">
				{t('dialogs.storyAssets.noPreview')}
			</p>
		);
	}

	return (
		<audio
			aria-label={t('dialogs.storyAssets.play', {name: asset.name})}
			className="asset-preview-sound"
			controls
			controlsList="nodownload noplaybackrate"
			onError={() => setFailed(true)}
			onPlay={handlePlay}
			preload="metadata"
			src={`${fileUrl(asset.absolutePath)}?v=${version}`}
		/>
	);
};
