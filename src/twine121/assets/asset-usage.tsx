import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {Passage} from '../../store/stories';
import {AssetUsage} from './usage';

const maxShown = 2;

export interface AssetUsageListProps {
	onShowPassage: (passage: Passage) => void;
	usage: AssetUsage;
}

/**
 * Lists where an image or sound is used. Passages can be clicked to open them.
 */
export const AssetUsageList: React.FC<AssetUsageListProps> = props => {
	const {
		onShowPassage,
		usage: {passages, places}
	} = props;
	const [expanded, setExpanded] = React.useState(false);
	const {t} = useTranslation();

	if (passages.length === 0 && places.length === 0) {
		return (
			<p className="asset-usage">{t('dialogs.storyAssets.noUseFound')}</p>
		);
	}

	const shown = expanded ? passages : passages.slice(0, maxShown);

	return (
		<p className="asset-usage">
			<span>{t('dialogs.storyAssets.usedIn')}</span>
			{shown.map(passage => (
				<button
					key={passage.id}
					onClick={() => onShowPassage(passage)}
					title={t('dialogs.storyAssets.openPassage', {name: passage.name})}
					type="button"
				>
					{passage.name}
				</button>
			))}
			{shown.length < passages.length && (
				<button onClick={() => setExpanded(true)} type="button">
					{t('dialogs.storyAssets.usedInMore', {
						count: passages.length - shown.length
					})}
				</button>
			)}
			{places.map(place => (
				<span key={place}>{t(`dialogs.storyAssets.places.${place}`)}</span>
			))}
		</p>
	);
};
