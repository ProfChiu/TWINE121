import {
	centerWindow,
	cascadeWindow,
	clampDockWidth,
	clampWindow,
	minDockWidth,
	minWindowHeight,
	minWindowWidth,
	resizeWindow
} from '../window-layout';

const container = {height: 800, width: 1000};
const rect = {height: 300, left: 100, top: 100, width: 400};

describe('clampWindow()', () => {
	it('leaves a window that fits alone', () =>
		expect(clampWindow(rect, container)).toEqual(rect));

	it('moves a window back inside its container', () => {
		expect(clampWindow({...rect, left: 900, top: 790}, container)).toEqual({
			...rect,
			left: 600,
			top: 500
		});
		expect(clampWindow({...rect, left: -50, top: -50}, container)).toEqual({
			...rect,
			left: 0,
			top: 0
		});
	});

	it('shrinks a window larger than its container', () =>
		expect(
			clampWindow({height: 2000, left: 5, top: 5, width: 2000}, container)
		).toEqual({height: 800, left: 0, top: 0, width: 1000}));

	it('does nothing if the container has not been measured', () =>
		expect(clampWindow(rect, {height: 0, width: 0})).toEqual(rect));
});

describe('resizeWindow()', () => {
	it('moves only the edges being dragged', () => {
		expect(resizeWindow(rect, 'se', 50, 60, container)).toEqual({
			...rect,
			height: 360,
			width: 450
		});
		expect(resizeWindow(rect, 'nw', 50, 60, container)).toEqual({
			height: 240,
			left: 150,
			top: 160,
			width: 350
		});
		expect(resizeWindow(rect, 'e', 50, 60, container)).toEqual({
			...rect,
			width: 450
		});
	});

	it('keeps the opposite edge in place at the minimum size', () =>
		expect(resizeWindow(rect, 'nw', 1000, 1000, container)).toEqual({
			height: minWindowHeight,
			left: 500 - minWindowWidth,
			top: 400 - minWindowHeight,
			width: minWindowWidth
		}));

	it('stops at the edges of the container', () => {
		expect(resizeWindow(rect, 'se', 5000, 5000, container)).toEqual({
			...rect,
			height: 700,
			width: 900
		});
		expect(resizeWindow(rect, 'nw', -5000, -5000, container)).toEqual({
			height: 400,
			left: 0,
			top: 0,
			width: 500
		});
	});
});

describe('cascadeWindow()', () => {
	it('moves a window that would cover others', () => {
		const second = cascadeWindow(rect, [rect]);

		expect(second).toEqual({...rect, left: 130, top: 130});
		expect(cascadeWindow(rect, [rect, second])).toEqual({
			...rect,
			left: 160,
			top: 160
		});
	});

	it('leaves a window alone if nothing is in the way', () =>
		expect(cascadeWindow(rect, [{...rect, left: 500}])).toEqual(rect));
});

describe('clampDockWidth()', () => {
	it('keeps the column usable and part of the map visible', () => {
		expect(clampDockWidth(10, container)).toBe(minDockWidth);
		expect(clampDockWidth(500.4, container)).toBe(500);
		expect(clampDockWidth(5000, container)).toBe(960);
	});
});

describe('centerWindow()', () => {
	const container = {height: 800, width: 1200};

	it('centers the first window', () =>
		expect(centerWindow({height: 300, width: 400}, [], container)).toEqual({
			height: 300,
			left: 400,
			top: 250,
			width: 400
		}));

	it('never hides the title bar of a window that is open', () => {
		const sizes = [
			{height: 300, width: 400},
			{height: 400, width: 500},
			{height: 300, width: 400}
		];
		const open = sizes.reduce<any[]>(
			(result, size) => [...result, centerWindow(size, result, container)],
			[]
		);

		open.forEach((window, index) =>
			open.slice(0, index).forEach(behind => {
				const covered =
					Math.min(window.left + window.width, behind.left + behind.width) -
					Math.max(window.left, behind.left);

				expect(
					window.top >= behind.top + 40 ||
						window.top + window.height <= behind.top ||
						covered <= behind.width / 2
				).toBe(true);
			})
		);
	});
});
