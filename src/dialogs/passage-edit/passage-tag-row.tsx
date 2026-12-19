import {IconPlus, IconTag} from '@tabler/icons';
import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {CardContent} from '../../components/container/card';
import {CardButton} from '../../components/control/card-button';
import {IconButton} from '../../components/control/icon-button';
import {TagButton} from '../../components/tag/tag-button';
import {TagNameForm} from '../../components/tag/tag-name-form';
import {
	addPassageTag,
	Passage,
	removePassageTag,
	setTagColor,
	Story,
	storyPassageTagCounts
} from '../../store/stories';
import {useUndoableStoriesContext} from '../../store/undoable-stories';
import './passage-tag-row.css';

export interface PassageTagRowProps {
	disabled?: boolean;
	passage: Passage;
	story: Story;
}

/**
 * Shows a passage's tags in its editor, and allows changing them.
 */
export const PassageTagRow: React.FC<PassageTagRowProps> = props => {
	const {disabled, passage, story} = props;
	const {dispatch} = useUndoableStoriesContext();
	const [open, setOpen] = React.useState(false);
	const {t} = useTranslation();
	const otherTags = Object.keys(storyPassageTagCounts(story)).filter(
		tag => !passage.tags.includes(tag)
	);

	function handleAdd(name: string) {
		dispatch(addPassageTag(story, passage, name), t('undoChange.addTag'));
	}

	return (
		<div className="passage-tag-row">
			{passage.tags.map(tag => (
				<TagButton
					color={story.tagColors[tag]}
					disabled={disabled}
					key={tag}
					name={tag}
					onChangeColor={color =>
						dispatch(
							setTagColor(story, tag, color),
							t('undoChange.changeTagColor')
						)
					}
					onRemove={() =>
						dispatch(
							removePassageTag(story, passage, tag),
							t('undoChange.removeTag')
						)
					}
				/>
			))}
			<CardButton
				ariaLabel={t('components.tagCardButton.addLabel')}
				disabled={disabled}
				icon={<IconPlus />}
				label={t('components.tagCardButton.addLabel')}
				onChangeOpen={setOpen}
				open={open}
			>
				<CardContent>
					<TagNameForm
						completions={otherTags}
						id={`passage-tag-input-${passage.id}`}
						onAdd={handleAdd}
						usedNames={passage.tags}
					/>
					{otherTags.length > 0 && (
						<div className="passage-tag-suggestions">
							{otherTags.map(tag => (
								<IconButton
									icon={<IconTag />}
									key={tag}
									label={tag}
									onClick={() => handleAdd(tag)}
								/>
							))}
						</div>
					)}
				</CardContent>
			</CardButton>
		</div>
	);
};
