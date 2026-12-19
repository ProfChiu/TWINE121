import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {DialogCard} from '../components/container/dialog-card';
import {storyWithId, updateStory, useStoriesContext} from '../store/stories';
import {StoryCodeEditor} from '../twine121/code-editor';
import {DialogComponentProps} from './dialogs.types';
import './story-javascript.css';

export interface StoryJavaScriptDialogProps extends DialogComponentProps {
	storyId: string;
}

export const StoryJavaScriptDialog: React.FC<StoryJavaScriptDialogProps> = props => {
	const {storyId, ...other} = props;
	const {dispatch, stories} = useStoriesContext();
	const story = storyWithId(stories, storyId);
	const {t} = useTranslation();

	return (
		<DialogCard
			{...other}
			className="story-javascript-dialog"
			headerLabel={t('dialogs.storyJavaScript.title')}
			maximizable
		>
			<StoryCodeEditor
				id="story-javascript-dialog-code-area"
				label={t('dialogs.storyJavaScript.editorLabel')}
				language="javascript"
				onChange={text =>
					dispatch(updateStory(stories, story, {script: text}))
				}
				placeholder={t('dialogs.storyJavaScript.explanation')}
				value={story.script}
			/>
		</DialogCard>
	);
};

// Identifies this dialog in the dialogLayouts preference.
StoryJavaScriptDialog.displayName = 'StoryJavaScriptDialog';
