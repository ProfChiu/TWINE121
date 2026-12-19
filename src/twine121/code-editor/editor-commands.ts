import CodeMirror from 'codemirror';
import 'codemirror/addon/fold/brace-fold';
import 'codemirror/addon/fold/comment-fold';
import 'codemirror/addon/fold/foldcode';
import 'codemirror/addon/fold/foldgutter';
import {managedBlockEnd} from './managed-blocks';

interface FoldRange {
	from: CodeMirror.Position;
	to: CodeMirror.Position;
}

// The type definitions for CodeMirror don't include all of its folding addons.

const {fold} = CodeMirror as any;

/**
 * Finds what can be collapsed at a line: an entire block managed by Twine121, or
 * anything in brackets or a comment.
 */
export function rangeFinder(
	editor: CodeMirror.Editor,
	start: CodeMirror.Position
): FoldRange | undefined {
	const text = editor.getLine(start.line);
	const endMarker = managedBlockEnd(text);

	if (endMarker) {
		for (let line = start.line + 1; line < editor.lineCount(); line++) {
			const ch = editor.getLine(line).indexOf(endMarker);

			if (ch !== -1) {
				return {
					from: {ch: text.length, line: start.line},
					to: {ch: ch + endMarker.length, line}
				};
			}
		}
	}

	return fold.brace(editor, start) ?? fold.comment(editor, start);
}

function managedBlockLine(editor: CodeMirror.Editor) {
	for (let line = 0; line < editor.lineCount(); line++) {
		if (managedBlockEnd(editor.getLine(line))) {
			return line;
		}
	}
}

function foldsStartingAt(editor: CodeMirror.Editor, line?: number) {
	return editor.getAllMarks().filter(mark => {
		const range = mark.find() as unknown as FoldRange | undefined;

		return (mark as any).__isFold && range?.from.line === line;
	});
}

export function isManagedBlockFolded(editor: CodeMirror.Editor) {
	return foldsStartingAt(editor, managedBlockLine(editor)).length > 0;
}

/**
 * Collapses the block of code managed by Twine121. If it's collapsed already,
 * this does it over, because CodeMirror shows lines that are added to collapsed
 * code.
 */
export function foldManagedBlock(editor: CodeMirror.Editor) {
	const line = managedBlockLine(editor);

	if (line !== undefined) {
		editor.operation(() => {
			foldsStartingAt(editor, line).forEach(mark => mark.clear());
			(editor as any).foldCode({ch: 0, line}, {rangeFinder}, 'fold');
		});
	}
}

/**
 * Collapses the outermost blocks, leaving what's inside them as it was.
 */
export function foldAll(editor: CodeMirror.Editor) {
	editor.operation(() => {
		for (let line = 0; line < editor.lineCount(); line++) {
			const range = rangeFinder(editor, {ch: 0, line});

			if (range && range.to.line > line) {
				(editor as any).foldCode({ch: 0, line}, {rangeFinder}, 'fold');
				line = range.to.line - 1;
			}
		}
	});
}

export function unfoldAll(editor: CodeMirror.Editor) {
	editor.execCommand('unfoldAll');
}

/**
 * Changes an editor's text in a single edit that only touches what's different,
 * so that it undoes in one step and collapsed code elsewhere stays collapsed.
 */
export function replaceText(editor: CodeMirror.Editor, text: string) {
	const current = editor.getValue();

	if (text === current) {
		return;
	}

	const shortest = Math.min(current.length, text.length);
	let start = 0;
	let end = 0;

	while (start < shortest && current[start] === text[start]) {
		start++;
	}

	while (
		end < shortest - start &&
		current[current.length - 1 - end] === text[text.length - 1 - end]
	) {
		end++;
	}

	editor.replaceRange(
		text.slice(start, text.length - end),
		editor.posFromIndex(start),
		editor.posFromIndex(current.length - end)
	);
}
