export interface ManagedBlock {
	/** Index of the first character of the begin marker. */
	from: number;
	/** Index just past the end marker. */
	to: number;
}

// Matches the markers in both install-sound-library.ts and generate-css.ts.

const beginPattern = /\/\* === (Twine121 \w+): begin\b.*?\*\//;

const endMarker = (name: string) => `/* === ${name}: end === */`;

/**
 * Finds the block of code that Twine121 adds and updates itself, if there is
 * one: the sound library in JavaScript, or Screen Layout's CSS in a stylesheet.
 */
export function findManagedBlock(code: string): ManagedBlock | undefined {
	const match = beginPattern.exec(code);

	if (match) {
		const marker = endMarker(match[1]);
		const end = code.indexOf(marker, match.index);

		if (end !== -1) {
			return {from: match.index, to: end + marker.length};
		}
	}
}

/**
 * If a line begins a managed block, returns the marker that ends it.
 */
export function managedBlockEnd(line: string) {
	const match = beginPattern.exec(line);

	return match ? endMarker(match[1]) : undefined;
}
