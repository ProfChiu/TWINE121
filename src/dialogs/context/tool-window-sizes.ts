import {Size} from './window-layout';

export const defaultToolWindowSize: Size = {height: 500, width: 600};

/**
 * How large windows are the first time they open. Keys are the display names of
 * dialog components. Once the user resizes one, their size is used instead.
 */
export const toolWindowSizes: Record<string, Size> = {
	AboutTwineDialog: {height: 620, width: 640},
	AppDonationDialog: {height: 420, width: 560},
	AppPrefsDialog: {height: 620, width: 600},
	LayoutDesignerDialog: {height: 760, width: 960},
	PassageTagsDialog: {height: 360, width: 640},
	StoryAssetsDialog: {height: 640, width: 820},
	StoryDetailsDialog: {height: 300, width: 600},
	StoryFormatsDialog: {height: 640, width: 700},
	StoryImportDialog: {height: 360, width: 560},
	StoryJavaScriptDialog: {height: 620, width: 900},
	StorySearchDialog: {height: 320, width: 600},
	StoryStylesheetDialog: {height: 620, width: 900},
	StoryTagsDialog: {height: 360, width: 600}
};
