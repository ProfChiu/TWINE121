import {
	extractSoundDefines,
	MANAGED_SOUND_BEGIN,
	MANAGED_SOUND_END,
	mergeSoundLibrary
} from '../../passage-sounds/install-sound-library';
import {MANAGED_CSS_BEGIN, MANAGED_CSS_END} from '../../layout/generate-css';
import {findCodeProblem} from '../code-problems';
import {findMatches} from '../find-bar';
import {tidyCode} from '../tidy-code';

const css = `${MANAGED_CSS_BEGIN}\nbody{color:red}\n${MANAGED_CSS_END}`;
const sounds = mergeSoundLibrary(
	mergeSoundLibrary('', 'theme', 'sounds/theme.mp3'),
	'a-very-long-name-that-a-formatter-would-want-to-wrap-onto-another-line',
	'sounds/a very long name that a formatter would want to wrap onto another line.mp3'
);

describe('tidyCode', () => {
	it('puts statements on their own indented lines', () =>
		expect(
			tidyCode('function go(){var a=1;if(a){run(a);stop()}}', 'javascript')
		).toBe(
			[
				'function go() {',
				'  var a = 1;',
				'  if (a) {',
				'    run(a);',
				'    stop()',
				'  }',
				'}'
			].join('\n')
		));

	it('tidies CSS, but not what Screen Layout manages', () =>
		expect(tidyCode(`${css}\na{color:red;top:0}`, 'css')).toBe(
			`${css}\n\na {\n  color: red;\n  top: 0\n}`
		));

	it('keeps every sound, and expands a library that was on one line', () => {
		const old = sounds.replace(
			/(?<=begin[^\n]*\n)[^]*?(?=SFX\.define\()/,
			'!function(){}();\n'
		);
		const tidied = tidyCode(`${old}\nvar a=1;`, 'javascript');

		expect(tidied).toBe(`${sounds.trim()}\n\nvar a = 1;`);
		expect(extractSoundDefines(tidied)).toEqual(extractSoundDefines(sounds));
		expect(tidyCode(tidied, 'javascript')).toBe(tidied);
	});

	it('writes the sound library in readable lines', () =>
		expect(
			Math.max(...sounds.split('\n').map(({length}) => length))
		).toBeLessThan(200));
});

describe('findCodeProblem', () => {
	const at = (code: string, language: 'css' | 'javascript') => {
		const problem = findCodeProblem(code, language);

		return problem && [problem.message, code.slice(0, problem.from).length];
	};

	it.each([
		['valid code', 'var a = {b: [1, (2)]}; return a;', undefined],
		['modern code', 'const a = async () => `${await b?.c}`;', undefined],
		['nothing', '', undefined],
		['an unclosed brace', 'if (a) {\n  b();\n', ['unclosedBracket', 7]],
		['an unclosed paren', 'run(a;\nvar b = {};', ['unclosedBracket', 3]],
		['an extra brace', 'a();\n}', ['extraBracket', 5]],
		['an unclosed quote', 'a("b);\nc();', ['unclosedQuote', 2]],
		['an unclosed comment', 'a(); /* b', ['unclosedComment', 5]],
		['a misplaced word', 'var a b;', ['unexpected', 6]],
		['unfinished code', 'var a =', ['unexpectedEnd', 6]]
	])('checks %s in JavaScript', (name, code, expected) =>
		expect(at(code, 'javascript')).toEqual(expected)
	);

	it.each([
		['valid rules', 'a:hover { color: red; top: 0 }', undefined],
		['brackets in text', 'a::before { content: "}"; } /* { */', undefined],
		[
			'URLs',
			'a { background: url(data:image/png;base64,a//b) }\nb { top: 0 }',
			undefined
		],
		[
			'values on several lines',
			'a {\n  grid-template-areas:\n    "a b"\n    "c d";\n  top: 0;\n}',
			undefined
		],
		[
			'nested rules',
			'a {\n  color: red;\n  &:hover {\n    top: 0;\n  }\n}\n@media (min-width: 1px) {\n  b { top: 0 }\n}',
			undefined
		],
		['an unclosed brace', 'a { color: red;\nb { top: 0 }', ['unclosedBracket', 2]],
		['an extra brace', 'a { top: 0 } }', ['extraBracket', 13]],
		['an unclosed quote', 'a { content: "b; }', ['unclosedQuote', 13]],
		['an unclosed comment', 'a {} /* b', ['unclosedComment', 5]],
		[
			'a missing semicolon',
			'a {\n  color: red\n  top: 0;\n}',
			['missingSemicolon', 15]
		]
	])('checks %s in CSS', (name, code, expected) =>
		expect(at(code, 'css')).toEqual(expected)
	);

	it('finds nothing wrong with code that Twine121 adds', () => {
		expect(findCodeProblem(sounds, 'javascript')).toBeUndefined();
		expect(findCodeProblem(css, 'css')).toBeUndefined();
	});
});

describe('findMatches', () => {
	it('ignores case and treats symbols literally', () =>
		expect(findMatches('A.b a.b axb', 'a.b').map(({from}) => from)).toEqual([
			0, 4
		]));

	it('skips the sound library', () => {
		const code = `${MANAGED_SOUND_BEGIN}\nvar volume;\n${MANAGED_SOUND_END}\nvolume`;

		expect(findMatches(code, 'volume')).toEqual([
			{from: code.length - 6, to: code.length}
		]);
	});
});
