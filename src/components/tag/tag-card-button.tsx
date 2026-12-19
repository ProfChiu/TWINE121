import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {CardButton} from '../control/card-button';
import {IconTag} from '@tabler/icons';
import {CardContent} from '../container/card';
import {Color} from '../../util/color';
import {TagButton} from './tag-button';
import {TagNameForm} from './tag-name-form';
import './tag-card-button.css';

export interface TagCardButtonProps {
	disabled?: boolean;
	allTags: string[];
	id: string;
	onAdd: (value: string) => void;
	onChangeColor: (value: string, color: Color) => void;
	onRemove: (value: string) => void;
	tagColors: Record<string, Color>;
	tags: string[];
}

export const TagCardButton: React.FC<TagCardButtonProps> = props => {
	const {allTags, disabled, id, onAdd, onChangeColor, onRemove, tagColors, tags} =
		props;
	const [open, setOpen] = React.useState(false);
	const {t} = useTranslation();
	const tagCompletions = React.useMemo(
		() => allTags.filter(tag => !tags.includes(tag)),
		[allTags, tags]
	);
	const label =
		tags.length === 0
			? t('common.tags')
			: t('components.tagCardButton.tagsWithCount_plural', {
					count: tags.length
			  });

	return (
		<span className="tag-card-button">
			<CardButton
				ariaLabel={t('common.tags')}
				disabled={disabled}
				onChangeOpen={setOpen}
				open={open}
				icon={<IconTag />}
				label={label}
			>
				<CardContent>
					<TagNameForm
						completions={tagCompletions}
						id={id}
						onAdd={onAdd}
						usedNames={tags}
					/>
					<div className="tags">
						{tags.map(tag => (
							<TagButton
								key={tag}
								name={tag}
								color={tagColors[tag]}
								onChangeColor={color => onChangeColor(tag, color)}
								onRemove={() => onRemove(tag)}
							/>
						))}
					</div>
				</CardContent>
			</CardButton>
		</span>
	);
};
