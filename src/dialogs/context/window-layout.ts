import {Rect} from '../../util/geometry';

export interface Size {
	height: number;
	width: number;
}

export type ResizeDirection =
	| 'n'
	| 's'
	| 'e'
	| 'w'
	| 'ne'
	| 'nw'
	| 'se'
	| 'sw';

export const minWindowWidth = 320;
export const minWindowHeight = 160;
export const minDockWidth = 360;

/** How close to either side a window must be dropped to dock it. */
export const dockZoneWidth = 40;

const cascadeOffset = 30;

function clamp(value: number, min: number, max: number) {
	return Math.max(min, Math.min(value, Math.max(min, max)));
}

/**
 * Keeps a floating window inside its container, shrinking it if needed. If the
 * container hasn't been measured yet, the window is returned unchanged.
 */
export function clampWindow(rect: Rect, container: Size): Rect {
	if (container.width <= 0 || container.height <= 0) {
		return rect;
	}

	const width = Math.min(
		Math.max(rect.width, minWindowWidth),
		container.width
	);
	const height = Math.min(
		Math.max(rect.height, minWindowHeight),
		container.height
	);

	return {
		height,
		width,
		left: clamp(rect.left, 0, container.width - width),
		top: clamp(rect.top, 0, container.height - height)
	};
}

/**
 * Resizes a window by dragging one of its edges or corners. The opposite edge
 * always stays where it is, even when the window hits its minimum size.
 */
export function resizeWindow(
	rect: Rect,
	direction: ResizeDirection,
	deltaX: number,
	deltaY: number,
	container: Size
): Rect {
	const result = {...rect};
	const right = rect.left + rect.width;
	const bottom = rect.top + rect.height;
	const maxRight = container.width > 0 ? container.width : Infinity;
	const maxBottom = container.height > 0 ? container.height : Infinity;

	if (direction.includes('e')) {
		result.width = clamp(
			rect.width + deltaX,
			minWindowWidth,
			maxRight - rect.left
		);
	}

	if (direction.includes('w')) {
		result.left = Math.max(
			0,
			Math.min(rect.left + deltaX, right - minWindowWidth)
		);
		result.width = right - result.left;
	}

	if (direction.includes('s')) {
		result.height = clamp(
			rect.height + deltaY,
			minWindowHeight,
			maxBottom - rect.top
		);
	}

	if (direction.includes('n')) {
		result.top = Math.max(
			0,
			Math.min(rect.top + deltaY, bottom - minWindowHeight)
		);
		result.height = bottom - result.top;
	}

	return result;
}

/**
 * Offsets a window so that it doesn't exactly cover another one.
 */
export function cascadeWindow(rect: Rect, others: Rect[]): Rect {
	const result = {...rect};

	// Limited so that a crowded screen can't push it away forever.

	for (let i = 0; i < 10; i++) {
		if (
			!others.some(
				other =>
					Math.abs(other.left - result.left) < cascadeOffset / 2 &&
					Math.abs(other.top - result.top) < cascadeOffset / 2
			)
		) {
			break;
		}

		result.left += cascadeOffset;
		result.top += cascadeOffset;
	}

	return result;
}

/** Height of the part of a window that must stay visible behind others. */
const titleBarHeight = 40;

/**
 * Places a new window in the middle of the container, or as close to it as
 * possible without hiding the title bars of windows that are already open.
 */
export function centerWindow(
	{height, width}: Size,
	others: Rect[],
	container: Size
): Rect {
	const size = clampWindow({height, width, left: 0, top: 0}, container);
	const center = {
		...size,
		left: Math.max(0, Math.round((container.width - size.width) / 2)),
		top: Math.max(0, Math.round((container.height - size.height) / 2))
	};

	if (container.width <= 0 || container.height <= 0) {
		return center;
	}

	function hiddenTitles(rect: Rect) {
		return others.filter(
			other =>
				rect.top < other.top + titleBarHeight &&
				rect.top + rect.height > other.top &&
				Math.min(rect.left + rect.width, other.left + other.width) -
					Math.max(rect.left, other.left) >
					other.width / 2
		).length;
	}

	const steps = Array.from({length: 25}, (_, index) => index - 12);
	const candidates = steps
		.flatMap(x => steps.map(y => ({x, y})))
		.sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))
		.map(({x, y}) =>
			clampWindow(
				{
					...center,
					left: center.left + x * titleBarHeight,
					top: center.top + y * titleBarHeight
				},
				container
			)
		);

	return candidates.reduce((best, candidate) =>
		hiddenTitles(candidate) < hiddenTitles(best) ? candidate : best
	);
}

/**
 * Limits the width of the docked column.
 */
export function clampDockWidth(width: number, container: Size) {
	return Math.round(
		clamp(
			width,
			minDockWidth,
			container.width > 0 ? container.width - dockZoneWidth : Infinity
		)
	);
}
