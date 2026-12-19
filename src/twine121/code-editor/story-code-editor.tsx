import {
	IconArrowsMaximize,
	IconArrowsMinimize,
	IconSearch,
	IconWand
} from '@tabler/icons';
import 'codemirror/addon/edit/closebrackets';
import 'codemirror/addon/edit/matchbrackets';
import 'codemirror/addon/fold/foldgutter.css';
import 'codemirror/addon/lint/lint';
import 'codemirror/addon/lint/lint.css';
import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {IndentButtons, UndoRedoButtons} from '../../components/codemirror';
import {ButtonBar} from '../../components/container/button-bar';
import {DialogEditor} from '../../components/container/dialog-card';
import {CodeArea} from '../../components/control/code-area';
import {IconButton} from '../../components/control/icon-button';
import {usePrefsContext} from '../../store/prefs';
import {codeMirrorOptionsFromPrefs} from '../../util/codemirror-options';
import {findCodeProblem} from './code-problems';
import {
	foldAll,
	foldManagedBlock,
	isManagedBlockFolded,
	rangeFinder,
	replaceText,
	unfoldAll
} from './editor-commands';
import {FindBar} from './find-bar';
import {findManagedBlock} from './managed-blocks';
import {CodeLanguage, tidyCode} from './tidy-code';
import './story-code-editor.css';

interface Annotation {
	from: CodeMirror.Position;
	message: string;
	severity: 'error';
	to: CodeMirror.Position;
}

export interface StoryCodeEditorProps {
	id: string;
	label: string;
	language: CodeLanguage;
	onChange: (value: string) => void;
	placeholder: string;
	value: string;
}

/**
 * Edits a story's JavaScript or stylesheet.
 */
export const StoryCodeEditor: React.FC<StoryCodeEditorProps> = props => {
	const {id, label, language, onChange, placeholder, value} = props;
	const {prefs} = usePrefsContext();
	const [editor, setEditor] = React.useState<CodeMirror.Editor>();
	const [mountedEditor, setMountedEditor] =
		React.useState<CodeMirror.Editor>();
	const [finding, setFinding] = React.useState(false);
	const [problem, setProblem] = React.useState<Annotation>();
	const editedValue = React.useRef<string>();
	const lastManaged = React.useRef<string>();
	const {t} = useTranslation();

	// Collapse code that Twine121 manages when it first appears, or something
	// outside this editor changes it, so that the author's own code is in view.

	React.useEffect(() => {
		if (!mountedEditor) {
			return;
		}

		const block = findManagedBlock(value);
		const managed = block && value.slice(block.from, block.to);

		if (
			value !== editedValue.current ||
			(managed !== lastManaged.current && isManagedBlockFolded(mountedEditor))
		) {
			foldManagedBlock(mountedEditor);
		}

		editedValue.current = value;
		lastManaged.current = managed;
	}, [mountedEditor, value]);

	// CodeMirror measures itself incorrectly during the dialog's entrance
	// animation.

	React.useEffect(() => {
		if (mountedEditor) {
			const timeout = window.setTimeout(() => mountedEditor.refresh(), 300);

			return () => window.clearTimeout(timeout);
		}
	}, [mountedEditor]);

	// CodeMirror resets parts of itself if an option isn't identical to what it was
	// before.

	const options = React.useMemo(() => {
		const base = codeMirrorOptionsFromPrefs(prefs);

		return {
			...base,
			autoCloseBrackets: true,
			autofocus: true,
			extraKeys: {
				...(base.extraKeys as Record<string, () => void>),
				'Cmd-F': () => setFinding(true),
				'Ctrl-F': () => setFinding(true)
			},
			foldGutter: {rangeFinder},
			gutters: [
				'CodeMirror-lint-markers',
				'CodeMirror-linenumbers',
				'CodeMirror-foldgutter'
			],
			lineNumbers: true,
			lineWrapping: true,
			lint: {
				getAnnotations(
					code: string,
					lintOptions: unknown,
					cm: CodeMirror.Editor
				): Annotation[] {
					const found = findCodeProblem(code, language);

					return found
						? [
								{
									from: cm.posFromIndex(found.from),
									message: t(
										`twine121.codeEditor.problems.${found.message}`,
										{detail: found.detail}
									),
									severity: 'error',
									to: cm.posFromIndex(found.to)
								}
						  ]
						: [];
				},
				onUpdateLinting: (annotations: Annotation[]) =>
					setProblem(annotations[0])
			},
			matchBrackets: true,
			mode: language,
			placeholder
		};
		// Only one preference affects these options.
	}, [language, placeholder, prefs.editorCursorBlinks, t]);

	function handleChangeText(text: string) {
		editedValue.current = text;
		onChange(text);
	}

	function handleShowProblem() {
		if (mountedEditor && problem) {
			mountedEditor.setSelection(problem.from, problem.to);
			mountedEditor.scrollIntoView(problem.from, 60);
			mountedEditor.focus();
		}
	}

	return (
		<>
			{prefs.useCodeMirror && (
				<ButtonBar>
					<UndoRedoButtons editor={editor} watch={value} />
					<IndentButtons editor={editor} />
					<IconButton
						disabled={!mountedEditor || value.trim() === ''}
						icon={<IconWand />}
						label={t('twine121.codeEditor.tidyUp')}
						onClick={() =>
							replaceText(mountedEditor!, tidyCode(value, language))
						}
					/>
					<IconButton
						disabled={!mountedEditor}
						icon={<IconSearch />}
						label={t('twine121.codeEditor.find')}
						onClick={() => setFinding(current => !current)}
						selectable
						selected={finding}
					/>
					<IconButton
						disabled={!mountedEditor}
						icon={<IconArrowsMinimize />}
						label={t('twine121.codeEditor.collapseAll')}
						onClick={() => foldAll(mountedEditor!)}
					/>
					<IconButton
						disabled={!mountedEditor}
						icon={<IconArrowsMaximize />}
						label={t('twine121.codeEditor.expandAll')}
						onClick={() => unfoldAll(mountedEditor!)}
					/>
				</ButtonBar>
			)}
			{finding && mountedEditor && (
				<FindBar
					code={value}
					editor={mountedEditor}
					onClose={() => setFinding(false)}
				/>
			)}
			<DialogEditor>
				<div className="story-code-editor">
					<CodeArea
						editorDidMount={mounted => {
							setEditor(mounted);
							setMountedEditor(mounted);
						}}
						fontFamily={prefs.codeEditorFontFamily}
						fontScale={prefs.codeEditorFontScale}
						id={id}
						label={label}
						labelHidden
						onChangeEditor={setEditor}
						onChangeText={handleChangeText}
						options={options as any}
						useCodeMirror={prefs.useCodeMirror}
						value={value}
					/>
				</div>
			</DialogEditor>
			{prefs.useCodeMirror && problem && (
				<button
					className="code-problem"
					onClick={handleShowProblem}
					type="button"
				>
					{t('twine121.codeEditor.problemOnLine', {
						line: problem.from.line + 1,
						message: problem.message
					})}
				</button>
			)}
		</>
	);
};
