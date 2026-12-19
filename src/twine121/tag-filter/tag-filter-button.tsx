import {IconFilter} from '@tabler/icons';
import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {MenuButton} from '../../components/control/menu-button';
import {Story, storyPassageTags} from '../../store/stories';
import {useTagFilter} from './tag-filter-context';

export interface TagFilterButtonProps {
	story: Story;
}

export const TagFilterButton: React.FC<TagFilterButtonProps> = ({story}) => {
	const {filter, setFilter, toggle} = useTagFilter(story);
	const {t} = useTranslation();
	const tags = storyPassageTags(story);

	return (
		<MenuButton
			disabled={tags.length === 0}
			icon={<IconFilter />}
			items={[
				{
					checkable: true,
					checked: filter.length === 0,
					label: t('twine121.tagFilter.showAll'),
					onClick: () => setFilter([])
				},
				{separator: true},
				...tags.map(tag => ({
					checkable: true as const,
					checked: filter.includes(tag),
					label: tag,
					onClick: () => toggle(tag)
				}))
			]}
			label={t('twine121.tagFilter.button')}
		/>
	);
};
