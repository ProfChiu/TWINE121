import {Color} from '../../util/color';
import {Rect} from '../../util/geometry';
import {StoryFormat} from '../story-formats';

export interface DialogLayout extends Rect {
	/** Was the dialog floating when it was last moved? */
	floating: boolean;
}

export type PrefsAction =
	| {type: 'init'; state: Partial<PrefsState>}
	| {
			type: 'update';
			name: keyof PrefsState;
			value:
				| boolean
				| number
				| string
				| string[]
				| {name: string; version: string}
				| {name: string; version: string}[]
				| Record<string, Color>
				| Record<string, DialogLayout>
				| Record<string, string>;
	  }
	| {type: 'repair'; allFormats: StoryFormat[]};

/** Sides of the screen where dialogs can be docked. */
export type DockSide = 'left' | 'right';

export interface PrefsState {
	/**
	 * What theme to use for the application.
	 */
	appTheme: 'dark' | 'light' | 'system';
	/**
	 * Font family for the story JS and stylesheet editor.
	 */
	codeEditorFontFamily: string;
	/**
	 * Font scale (1 being 100%) for the story JS and stylesheet editor.
	 */
	codeEditorFontScale: number;
	/**
	 * Google Fonts the user has added via the Screen Layout designer, saved so
	 * they're available for any story going forward. Key is the font family
	 * name as typed (e.g. "Roboto Slab"); value is its CSS fallback generic
	 * family (e.g. "serif").
	 */
	customGoogleFonts: Record<string, string>;
	/**
	 * Which side of the screen docked dialogs are on.
	 */
	dialogDockSide: DockSide;
	/**
	 * Where the user last put each kind of floating dialog. Keys are the display
	 * names of dialog components.
	 */
	dialogLayouts: Record<string, DialogLayout>;
	/**
	 * Width of side dialogs in pixels.
	 */
	dialogWidth: number;
	/**
	 * Story formats whose editor extensions should not be enabled.
	 */
	disabledStoryFormatEditorExtensions: {
		name: string;
		version: string;
	}[];
	/**
	 * Has the donation prompt been shown?
	 */
	donateShown: boolean;
	/**
	 * Whether the cursor should blink in editor fields (passages, story JS, story
	 * stylesheet).
	 */
	editorCursorBlinks: boolean;
	/**
	 * Timestamp when the app was first run.
	 */
	firstRunTime: number;
	/**
	 * Last version number seen during an update check.
	 */
	lastUpdateSeen: string;
	/**
	 * Timestamp when the last update check occurred.
	 */
	lastUpdateCheckTime: number;
	/**
	 * User-set locale code.
	 */
	locale: string;
	/**
	 * Font family for the passage editor.
	 */
	passageEditorFontFamily: string;
	/**
	 * Font scale (1 being 100%) for the passage editor.
	 */
	passageEditorFontScale: number;
	/**
	 * Whether to show just tag colors (thin colored stripes; ignore tags without
	 * colors) or tag names (list all tags, even uncolored tags) of tags on passage
	 * cards in the story map.
	 */
	passageTagDisplay: 'color' | 'name';
	/**
	 * Name and version of the selected proofing format.
	 */
	proofingFormat: {
		name: string;
		version: string;
	};
	/**
	 * Name and version of the default story format.
	 */
	storyFormat: {
		name: string;
		version: string;
	};
	/**
	 * Which story formats to show in the list route. This does not affect story
	 * formats shown when setting it on a story.
	 */
	storyFormatListFilter: 'current' | 'all' | 'user';
	/**
	 * How the story list should be sorted.
	 */
	storyListSort: 'date' | 'name';
	/**
	 * What tags the story list should show. This is additive, e.g. acts as
	 * logical OR, and an empty array equates to showing all stories.
	 */
	storyListTagFilter: string[];
	/**
	 * Colors for story tags.
	 */
	storyTagColors: Record<string, Color>;
	/**
	 * Should the Twine121 startup dialog open when the app launches? Users can
	 * turn this off in the dialog itself; it's always reachable from the About
	 * Twine121 button.
	 */
	showTwine121Startup: boolean;
	/**
	 * Use CodeMirror for text editing?
	 */
	useCodeMirror: boolean;
}

export type PrefsDispatch = React.Dispatch<PrefsAction>;

export interface PrefsContextProps {
	dispatch: PrefsDispatch;
	prefs: PrefsState;
}
