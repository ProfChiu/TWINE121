import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {DialogCard} from '../components/container/dialog-card';
import {storyWithId, updateStory, useStoriesContext} from '../store/stories';
import {StoryCodeEditor} from '../twine121/code-editor';
import {DialogComponentProps} from './dialogs.types';
import './story-stylesheet.css';

export interface StoryStylesheetDialogProps extends DialogComponentProps {
	storyId: string;
}

export const StoryStylesheetDialog: React.FC<StoryStylesheetDialogProps> = props => {
	const {storyId, ...other} = props;
	const {dispatch, stories} = useStoriesContext();
	const story = storyWithId(stories, storyId);
	const {t} = useTranslation();

	return (
		<DialogCard
			{...other}
			className="story-stylesheet-dialog"
			headerLabel={t('dialogs.storyStylesheet.title')}
			maximizable
		>
			<StoryCodeEditor
				id="story-stylesheet-dialog-code-area"
				label={t('dialogs.storyStylesheet.editorLabel')}
				language="css"
				onChange={text =>
					dispatch(updateStory(stories, story, {stylesheet: text}))
				}
				placeholder={t('dialogs.storyStylesheet.explanation')}
				value={story.stylesheet}
			/>
		</DialogCard>
	);
};

// Identifies this dialog in the dialogLayouts preference.
StoryStylesheetDialog.displayName = 'StoryStylesheetDialog';
