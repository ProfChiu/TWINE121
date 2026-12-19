import {IconMarquee2, IconX} from '@tabler/icons';
import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {IconButton} from '../../components/control/icon-button';
import {TagBadges} from '../../components/tag/tag-badges';
import {
	selectPassagesWithTags,
	Story,
	useStoriesContext
} from '../../store/stories';
import {useTagFilter} from './tag-filter-context';
import './tag-filter-bar.css';

export interface TagFilterBarProps {
	/** Pixels taken up at the left by docked dialogs. */
	leftInset?: number;
	story: Story;
}

/**
 * Shows that the story map is filtered, so that faded passages are never a
 * mystery. Renders nothing if there's no filter.
 */
export const TagFilterBar: React.FC<TagFilterBarProps> = ({leftInset = 0, story}) => {
	const {filter, setFilter} = useTagFilter(story);
	const {dispatch} = useStoriesContext();
	const {t} = useTranslation();

	if (filter.length === 0) {
		return null;
	}

	return (
		<div
			className="tag-filter-bar"
			role="status"
			style={{marginLeft: leftInset}}
		>
			<TagBadges tagColors={story.tagColors} tags={filter} />
			<span>
				{t('twine121.tagFilter.summary', {
					matching: story.passages.filter(passage =>
						passage.tags.some(tag => filter.includes(tag))
					).length,
					total: story.passages.length
				})}
			</span>
			<IconButton
				icon={<IconMarquee2 />}
				label={t('twine121.tagFilter.select')}
				onClick={() => dispatch(selectPassagesWithTags(story, filter))}
			/>
			<IconButton
				icon={<IconX />}
				label={t('twine121.tagFilter.clear')}
				onClick={() => setFilter([])}
			/>
		</div>
	);
};
