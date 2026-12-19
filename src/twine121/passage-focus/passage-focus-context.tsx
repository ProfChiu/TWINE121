import {Editor} from 'codemirror';
import * as React from 'react';
import {Passage} from '../../store/stories';
import {Point} from '../../util/geometry';

export interface OpenPassageEditor {
	/** Undefined if enhanced editors are turned off. */
	editor?: Editor;
	passageId: string;
}

interface PassageFocusActions {
	/** Scrolls the story map to a passage. */
	centerPassage: (passage: Passage) => void;
	/** Records that a passage is open and was the last one the user was in. */
	focusEditor: (value: OpenPassageEditor) => void;
	removeEditor: (value: OpenPassageEditor) => void;
	setCenterRef: React.MutableRefObject<((point: Point) => void) | undefined>;
}

// These are separate so that moving between passages only rerenders components
// that need to know which one is active.

const ActiveEditorContext = React.createContext<OpenPassageEditor | undefined>(
	undefined
);
const ActionsContext = React.createContext<PassageFocusActions>({
	centerPassage: () => {},
	focusEditor: () => {},
	removeEditor: () => {},
	setCenterRef: {current: undefined}
});

ActiveEditorContext.displayName = 'ActivePassageEditor';
ActionsContext.displayName = 'PassageFocusActions';

const isSame = (a: OpenPassageEditor, b: OpenPassageEditor) =>
	a.passageId === b.passageId && a.editor === b.editor;

/**
 * Lets windows that aren't about a single passage, like Images & Sounds, work
 * with the passage the user is editing and the story map.
 */
export const PassageFocusContextProvider: React.FC = ({children}) => {
	// The most recently used editor is last.

	const [editors, setEditors] = React.useState<OpenPassageEditor[]>([]);
	const setCenterRef = React.useRef<(point: Point) => void>();
	const actions = React.useMemo<PassageFocusActions>(
		() => ({
			centerPassage({height, left, top, width}) {
				setCenterRef.current?.({left: left + width / 2, top: top + height / 2});
			},
			focusEditor(value) {
				setEditors(current => {
					const last = current[current.length - 1];

					return last && isSame(last, value)
						? current
						: [...current.filter(other => !isSame(other, value)), value];
				});
			},
			removeEditor(value) {
				setEditors(current => current.filter(other => !isSame(other, value)));
			},
			setCenterRef
		}),
		[]
	);

	return (
		<ActionsContext.Provider value={actions}>
			<ActiveEditorContext.Provider value={editors[editors.length - 1]}>
				{children}
			</ActiveEditorContext.Provider>
		</ActionsContext.Provider>
	);
};

export const usePassageFocusActions = () => React.useContext(ActionsContext);

/**
 * Returns the open passage editor the user was last in, if there is one.
 */
export const useActivePassageEditor = () =>
	React.useContext(ActiveEditorContext);

/**
 * Tells other windows that a passage is open for editing. Returns a function to
 * call when the user goes into it.
 */
export function useRegisterPassageEditor(
	passageId: string,
	editor?: Editor,
	disabled?: boolean
) {
	const {focusEditor, removeEditor} = usePassageFocusActions();

	React.useEffect(() => {
		if (!disabled) {
			const value = {editor, passageId};

			focusEditor(value);
			return () => removeEditor(value);
		}
	}, [disabled, editor, focusEditor, passageId, removeEditor]);

	return React.useCallback(() => {
		if (!disabled) {
			focusEditor({editor, passageId});
		}
	}, [disabled, editor, focusEditor, passageId]);
}
