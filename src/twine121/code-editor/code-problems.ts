import {parse, tokenizer, tokTypes} from 'acorn';
import {CodeLanguage} from './tidy-code';

export interface CodeProblem {
	from: number;
	to: number;
	/** Key of a message under twine121.codeEditor.problems. */
	message:
		| 'extraBracket'
		| 'missingSemicolon'
		| 'other'
		| 'unclosedBracket'
		| 'unclosedComment'
		| 'unclosedQuote'
		| 'unexpected'
		| 'unexpectedEnd';
	/** Text to include in the message. */
	detail?: string;
}

interface Bracket {
	index: number;
	text: string;
}

const closers: Record<string, string> = {'(': ')', '[': ']', '{': '}'};

/** Finds a bracket without a partner. */
function checkBrackets(brackets: Bracket[]): CodeProblem | undefined {
	const open: Bracket[] = [];

	const problem = (
		{index, text}: Bracket,
		message: CodeProblem['message']
	): CodeProblem => ({detail: text, from: index, message, to: index + 1});

	for (const bracket of brackets) {
		if (bracket.text in closers) {
			open.push(bracket);
			continue;
		}

		const last = open.pop();

		if (!last) {
			return problem(bracket, 'extraBracket');
		}

		if (closers[last.text] !== bracket.text) {
			return problem(last, 'unclosedBracket');
		}
	}

	return open.length > 0
		? problem(open[open.length - 1], 'unclosedBracket')
		: undefined;
}

function javaScriptBrackets(code: string): Bracket[] {
	const brackets: Bracket[] = [];

	try {
		for (const {start, type} of tokenizer(code, {ecmaVersion: 'latest'})) {
			switch (type) {
				case tokTypes.braceL:
				case tokTypes.dollarBraceL:
					brackets.push({index: start, text: '{'});
					break;
				case tokTypes.parenL:
				case tokTypes.parenR:
				case tokTypes.bracketL:
				case tokTypes.bracketR:
				case tokTypes.braceR:
					brackets.push({index: start, text: type.label});
					break;
			}
		}
	} catch {
		// Something besides brackets is wrong.

		return [];
	}

	return brackets;
}

function findJavaScriptProblem(code: string): CodeProblem | undefined {
	try {
		parse(code, {
			allowReturnOutsideFunction: true,
			ecmaVersion: 'latest'
		});
		return;
	} catch (error) {
		const {message, pos} = error as Error & {pos: number};

		// The parser only notices a missing bracket much later, often at the very
		// end, so point to the one that needs a partner instead.

		const bracketProblem = checkBrackets(javaScriptBrackets(code));

		if (bracketProblem) {
			return bracketProblem;
		}

		if (/^Unterminated (string|template)/.test(message)) {
			return {from: pos, message: 'unclosedQuote', to: pos + 1};
		}

		if (/^Unterminated comment/.test(message)) {
			return {from: pos, message: 'unclosedComment', to: pos + 2};
		}

		if (/^Unexpected token/.test(message)) {
			const detail = /^(?:[\w$]+|[^\w\s])/.exec(code.slice(pos))?.[0];

			return detail
				? {detail, from: pos, message: 'unexpected', to: pos + detail.length}
				: {
						from: Math.max(0, code.trimEnd().length - 1),
						message: 'unexpectedEnd',
						to: code.trimEnd().length
				  };
		}

		return {
			detail: message.replace(/ \(\d+:\d+\)$/, ''),
			from: pos,
			message: 'other',
			to: pos + 1
		};
	}
}

/**
 * Browsers skip CSS they don't understand instead of reporting it, so this only
 * looks for the mistakes that make them skip more than the author meant to.
 */
function findCssProblem(code: string): CodeProblem | undefined {
	const brackets: Bracket[] = [];

	// Comments, strings, and URLs can contain anything, so blank them out.

	const ignored = /\/\*[^]*?(?:\*\/|$)|"(?:\\[^]|[^"\\\n])*(?:"|\n|$)|'(?:\\[^]|[^'\\\n])*(?:'|\n|$)|url\(\s*[^"'\s)][^)]*\)/g;
	let problem: CodeProblem | undefined;

	const blanked = code.replace(ignored, (text, index: number) => {
		if (text.startsWith('/*')) {
			if (text.length < 4 || !text.endsWith('*/')) {
				problem ??= {from: index, message: 'unclosedComment', to: index + 2};
			}
		} else if (/^["']/.test(text)) {
			if (text.length < 2 || !text.endsWith(text[0])) {
				problem ??= {from: index, message: 'unclosedQuote', to: index + 1};
			}
		}

		return text.replace(/[^\n]/g, ' ');
	});

	if (problem) {
		return problem;
	}

	for (const {0: text, index} of Array.from(blanked.matchAll(/[()[\]{}]/g))) {
		brackets.push({index: index!, text});
	}

	const bracketProblem = checkBrackets(brackets);

	if (bracketProblem) {
		return bracketProblem;
	}

	// Two declarations with only a line break between them. Text that comes before
	// a { is a selector, which can contain colons.

	const declarations = /([^;{}]+)(?=[;}])/g;

	for (const {0: text, index} of Array.from(blanked.matchAll(declarations))) {
		const match = /^(\s*[-\w]+\s*:[^\n]*\S)[^\S\n]*\n\s*[-\w]+\s*:/.exec(text);

		if (match) {
			const to = index! + match[1].length;

			return {from: to - 1, message: 'missingSemicolon', to};
		}
	}
}

/**
 * Returns the first mistake in code that would stop it from working. Only one is
 * returned because others are usually caused by the first.
 */
export function findCodeProblem(code: string, language: CodeLanguage) {
	return language === 'css'
		? findCssProblem(code)
		: findJavaScriptProblem(code);
}
