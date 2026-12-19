import {Editor} from 'codemirror';
import * as React from 'react';
import {Passage, Story, updatePassage} from '../../store/stories';
import {useUndoableStoriesContext} from '../../store/undoable-stories';
import {useAssetsBridge} from '../assets/use-assets-bridge';
import {alignedImageSnippet, ImageAlignment} from './aligned-image';

export interface UseAddPassageImageProps {
	/** Whether this feature can work at all--false when there's no filesystem
	 * to import from (Electron always has one; the browser build only does
	 * once a working folder is connected). Callers should hide/disable any UI
	 * for this entirely when false rather than show an action that can't do
	 * anything. */
	available: boolean;
	/** Adds one or more images to a passage. If a live CodeMirror editor
	 * instance for that passage is passed, the snippet is inserted at the
	 * cursor via replaceSelection()--the editor's own onBeforeChange wiring
	 * (see CodeArea) picks this up and dispatches the update automatically,
	 * the same as if the student had typed it, so no separate dispatch
	 * happens in that path. Without an editor (e.g. the passage isn't
	 * currently open), the snippet is appended to the end of the passage's
	 * text instead. */
	addImage: (
		passage: Passage,
		alignment: ImageAlignment,
		editor?: Editor
	) => Promise<void>;
}

/**
 * Provides a function to add one or more images to a passage: shows the
 * native/browser file picker (reusing the same import used by the Images &
 * Sounds panel), then inserts HTML for each chosen file--styled per the
 * requested alignment.
 */
export function useAddPassageImage(story: Story): UseAddPassageImageProps {
	const {dispatch} = useUndoableStoriesContext();
	const bridge = useAssetsBridge();

	const addImage = React.useCallback(
		async (passage: Passage, alignment: ImageAlignment, editor?: Editor) => {
			if (!bridge.available) {
				return;
			}

			const imported = await bridge.importStoryAsset(story, 'images');

			if (imported.length === 0) {
				// User canceled the file picker.
				return;
			}

			const snippet = imported
				.map(asset => alignedImageSnippet(asset, alignment))
				.join('\n');

			if (editor) {
				editor.replaceSelection(`${snippet}\n`);
				editor.focus();
				return;
			}

			const newText = passage.text ? `${passage.text}\n${snippet}` : snippet;

			dispatch(
				updatePassage(story, passage, {text: newText}),
				'undoChange.addPassageImage'
			);
		},
		[dispatch, story, bridge]
	);

	return {addImage, available: bridge.available};
}
