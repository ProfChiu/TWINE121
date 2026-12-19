import {css, js} from 'js-beautify';
import {refreshSoundLibrary} from '../passage-sounds/install-sound-library';
import {findManagedBlock} from './managed-blocks';

export type CodeLanguage = 'css' | 'javascript';

const options = {
	end_with_newline: false,
	indent_size: 2,
	max_preserve_newlines: 2,
	preserve_newlines: true
};

/**
 * Fixes the indentation, spacing, and line breaks of code without changing what
 * it does. Code that Twine121 manages itself is kept as Twine121 writes it.
 */
export function tidyCode(code: string, language: CodeLanguage): string {
	const tidy = (text: string) =>
		(language === 'css' ? css(text, options) : js(text, options)).trim();
	const block = findManagedBlock(code);

	if (!block) {
		return tidy(code);
	}

	const managed = code.slice(block.from, block.to);

	return [
		tidy(code.slice(0, block.from)),
		language === 'javascript' ? refreshSoundLibrary(managed) : managed,
		tidy(code.slice(block.to))
	]
		.filter(Boolean)
		.join('\n\n');
}
