import {
	IconArrowDown,
	IconArrowUp,
	IconReplace,
	IconX
} from '@tabler/icons';
import escapeRegExp from 'lodash/escapeRegExp';
import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {ButtonBar} from '../../components/container/button-bar';
import {IconButton} from '../../components/control/icon-button';
import {TextInput} from '../../components/control/text-input';
import {replaceText} from './editor-commands';
import {findManagedBlock} from './managed-blocks';

/**
 * Returns where text occurs in code, ignoring case. Code that Twine121 manages is
 * left out, since changing it could break it.
 */
export function findMatches(code: string, search: string) {
	if (search === '') {
		return [];
	}

	const block = findManagedBlock(code);

	return Array.from(code.matchAll(new RegExp(escapeRegExp(search), 'gi')))
		.map(match => ({from: match.index!, to: match.index! + match[0].length}))
		.filter(({from, to}) => !block || to <= block.from || from >= block.to);
}

export interface FindBarProps {
	code: string;
	editor: CodeMirror.Editor;
	onClose: () => void;
}

export const FindBar: React.FC<FindBarProps> = ({code, editor, onClose}) => {
	const [search, setSearch] = React.useState(() => {
		const selected = editor.getSelection();

		return selected.includes('\n') ? '' : selected;
	});
	const [replacement, setReplacement] = React.useState('');
	const [current, setCurrent] = React.useState<number>();
	const containerRef = React.useRef<HTMLDivElement>(null);
	const replacedTo = React.useRef<number>();
	const {t} = useTranslation();
	const matches = React.useMemo(
		() => findMatches(code, search),
		[code, search]
	);

	React.useEffect(() => {
		containerRef.current?.querySelector('input')?.select();
	}, []);

	const show = React.useCallback(
		(index: number) => {
			const match = matches[index];

			if (match) {
				const from = editor.posFromIndex(match.from);
				const to = editor.posFromIndex(match.to);

				setCurrent(match.from);
				editor.setSelection(from, to);
				editor.scrollIntoView({from, to}, 60);
			}
		},
		[editor, matches]
	);

	// After a replacement reaches the editor, move on to the next match.

	React.useEffect(() => {
		if (replacedTo.current !== undefined) {
			const next = matches.findIndex(({from}) => from >= replacedTo.current!);

			replacedTo.current = undefined;
			show(next === -1 ? 0 : next);
		}
	}, [matches, show]);

	const currentIndex = matches.findIndex(({from}) => from === current);

	function move(direction: 1 | -1) {
		if (currentIndex !== -1) {
			show((currentIndex + direction + matches.length) % matches.length);
			return;
		}

		const cursor = editor.indexFromPos(editor.getCursor('from'));
		const next = matches.findIndex(({from}) => from >= cursor);

		if (direction === 1) {
			show(next === -1 ? 0 : next);
		} else {
			show(next <= 0 ? matches.length - 1 : next - 1);
		}
	}

	function handleReplace() {
		const match = matches[currentIndex];

		if (!match) {
			move(1);
			return;
		}

		replacedTo.current = match.from + replacement.length;
		editor.replaceRange(
			replacement,
			editor.posFromIndex(match.from),
			editor.posFromIndex(match.to)
		);
	}

	function handleReplaceAll() {
		let result = '';
		let last = 0;

		for (const {from, to} of matches) {
			result += code.slice(last, from) + replacement;
			last = to;
		}

		replaceText(editor, result + code.slice(last));
	}

	function handleKeyDown(event: React.KeyboardEvent) {
		if (event.key === 'Escape') {
			// Otherwise, this would close the entire dialog.

			event.stopPropagation();
			onClose();
			editor.focus();
		} else if (
			event.key === 'Enter' &&
			event.target instanceof HTMLInputElement
		) {
			event.preventDefault();
			move(event.shiftKey ? -1 : 1);
		}
	}

	return (
		<div className="code-find-bar" onKeyDown={handleKeyDown} ref={containerRef}>
			<div className="code-find-row">
				<TextInput
					onChange={event => setSearch(event.target.value)}
					orientation="horizontal"
					value={search}
				>
					{t('twine121.codeEditor.find')}
				</TextInput>
				<span className="code-find-count" role="status">
					{search !== '' &&
						(currentIndex === -1
							? t('twine121.codeEditor.matches', {count: matches.length})
							: t('twine121.codeEditor.currentMatch', {
									index: currentIndex + 1,
									total: matches.length
							  }))}
				</span>
				<ButtonBar>
					<IconButton
						disabled={matches.length === 0}
						icon={<IconArrowUp />}
						iconOnly
						label={t('twine121.codeEditor.previous')}
						onClick={() => move(-1)}
					/>
					<IconButton
						disabled={matches.length === 0}
						icon={<IconArrowDown />}
						iconOnly
						label={t('twine121.codeEditor.next')}
						onClick={() => move(1)}
					/>
					<IconButton
						icon={<IconX />}
						iconOnly
						label={t('twine121.codeEditor.closeFind')}
						onClick={onClose}
					/>
				</ButtonBar>
			</div>
			<div className="code-find-row">
				<TextInput
					onChange={event => setReplacement(event.target.value)}
					orientation="horizontal"
					value={replacement}
				>
					{t('twine121.codeEditor.replaceWith')}
				</TextInput>
				<ButtonBar>
					<IconButton
						disabled={matches.length === 0}
						icon={<IconReplace />}
						label={t('twine121.codeEditor.replace')}
						onClick={handleReplace}
					/>
					<IconButton
						disabled={matches.length === 0}
						icon={<IconReplace />}
						label={t('twine121.codeEditor.replaceAll')}
						onClick={handleReplaceAll}
					/>
				</ButtonBar>
			</div>
		</div>
	);
};
