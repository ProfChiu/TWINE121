import {IconSquareMinus, IconTag} from '@tabler/icons';
import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {CardContent} from '../../../../components/container/card';
import {CardButton} from '../../../../components/control/card-button';
import {CheckboxButton} from '../../../../components/control/checkbox-button';
import {TagNameForm} from '../../../../components/tag/tag-name-form';
import {
	Passage,
	Story,
	storyPassageTagCounts,
	tagPassages,
	untagPassages
} from '../../../../store/stories';
import {useUndoableStoriesContext} from '../../../../store/undoable-stories';
import './tag-passages-button.css';

export interface TagPassagesButtonProps {
	passages: Passage[];
	story: Story;
}

/**
 * Adds and removes tags on all selected passages at once.
 */
export const TagPassagesButton: React.FC<TagPassagesButtonProps> = props => {
	const {passages, story} = props;
	const {dispatch} = useUndoableStoriesContext();
	const [open, setOpen] = React.useState(false);
	const {t} = useTranslation();
	const allTags = Object.keys(storyPassageTagCounts(story));
	const selectedCount = (tag: string) =>
		passages.filter(passage => passage.tags.includes(tag)).length;

	function handleAdd(name: string) {
		dispatch(tagPassages(story, passages, name), t('undoChange.addTag'));
	}

	function handleToggle(name: string, add: boolean) {
		if (add) {
			handleAdd(name);
		} else {
			dispatch(
				untagPassages(story, passages, name),
				t('undoChange.removeTag')
			);
		}
	}

	return (
		<CardButton
			ariaLabel={t('routes.storyEdit.toolbar.tagPassages')}
			disabled={passages.length === 0}
			icon={<IconTag />}
			label={
				passages.length > 1
					? t('routes.storyEdit.toolbar.tagPassagesCount', {
							count: passages.length
					  })
					: t('routes.storyEdit.toolbar.tagPassages')
			}
			onChangeOpen={setOpen}
			open={open && passages.length > 0}
		>
			<CardContent>
				<TagNameForm
					completions={allTags}
					id="tag-passages-input"
					onAdd={handleAdd}
					usedNames={allTags.filter(
						tag => selectedCount(tag) === passages.length
					)}
				/>
				<div className="tag-passages-list">
					{allTags.map(tag => {
						const count = selectedCount(tag);
						const all = count === passages.length;
						const some = count > 0 && !all;

						return (
							<CheckboxButton
								ariaChecked={some ? 'mixed' : all}
								key={tag}
								label={
									some
										? t('routes.storyEdit.toolbar.tagOnSome', {
												count,
												tag,
												total: passages.length
										  })
										: tag
								}
								onChange={value => handleToggle(tag, value)}
								uncheckedIcon={some ? <IconSquareMinus /> : undefined}
								value={all}
							/>
						);
					})}
				</div>
			</CardContent>
		</CardButton>
	);
};
