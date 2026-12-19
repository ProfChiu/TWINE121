import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {DialogCard} from '../components/container/dialog-card';
import {CardContent} from '../components/container/card';
import {DialogComponentProps} from './dialogs.types';
import {
	createPassageTag,
	deletePassageTag,
	mergePassageTags,
	renamePassageTag,
	setTagColor,
	storyPassageTagCounts,
	storyWithId
} from '../store/stories';
import {useUndoableStoriesContext} from '../store/undoable-stories';
import {Color} from '../util/color';
import {TagEditor} from '../components/tag/tag-editor';
import {TagNameForm} from '../components/tag/tag-name-form';
import {useTagFilter} from '../twine121/tag-filter';
import './passage-tags.css';

export interface PassageTagsDialogProps extends DialogComponentProps {
	storyId: string;
}

export const PassageTagsDialog: React.FC<PassageTagsDialogProps> = props => {
	const {storyId, ...other} = props;
	const {dispatch, stories} = useUndoableStoriesContext();
	const {t} = useTranslation();

	const story = storyWithId(stories, storyId);
	const counts = storyPassageTagCounts(story);
	const tags = Object.keys(counts);
	const {filter, toggle} = useTagFilter(story);

	function handleChangeColor(tagName: string, color: Color) {
		dispatch(
			setTagColor(story, tagName, color),
			t('undoChange.changeTagColor')
		);
	}

	function handleChangeTagName(tagName: string, newName: string) {
		dispatch(
			renamePassageTag(story, tagName, newName),
			t('undoChange.renameTag')
		);
	}

	function handleCreate(name: string) {
		dispatch(createPassageTag(story, name), t('undoChange.createTag'));
	}

	function handleDelete(name: string) {
		dispatch(deletePassageTag(story, name), t('undoChange.deleteTag'));
	}

	function handleMerge(name: string, otherName: string) {
		dispatch(
			mergePassageTags(story, name, otherName),
			t('undoChange.mergeTags')
		);
	}

	return (
		<DialogCard
			className="passage-tags-dialog"
			fixedSize
			headerLabel={t('dialogs.passageTags.title')}
			{...other}
		>
			<CardContent>
				<TagNameForm
					completions={[]}
					id={`create-passage-tag-${story.id}`}
					onAdd={handleCreate}
					usedNames={tags}
				/>
				{tags.length > 0 ? (
					tags.map(tag => (
						<TagEditor
							allTags={tags}
							color={story.tagColors[tag]}
							count={counts[tag]}
							key={tag}
							name={tag}
							onChangeColor={color => handleChangeColor(tag, color)}
							onChangeName={newName => handleChangeTagName(tag, newName)}
							onDelete={() => handleDelete(tag)}
							onMerge={otherName => handleMerge(tag, otherName)}
							onToggleShown={() => toggle(tag)}
							shown={filter.includes(tag)}
						/>
					))
				) : (
					<p>{t('dialogs.passageTags.noTags')}</p>
				)}
			</CardContent>
		</DialogCard>
	);
};

// Identifies this dialog in the dialogLayouts preference.
PassageTagsDialog.displayName = 'PassageTagsDialog';
