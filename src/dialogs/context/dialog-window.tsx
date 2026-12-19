import classNames from 'classnames';
import * as React from 'react';
import {DraggableCore, DraggableData, DraggableEvent} from 'react-draggable';
import {DockSide} from '../../store/prefs';
import {Rect} from '../../util/geometry';
import {
	clampWindow,
	dockZoneWidth,
	ResizeDirection,
	resizeWindow,
	Size
} from './window-layout';
import './dialog-window.css';

/** Pixels the pointer must move before a press on a title bar is a drag. */
const dragThreshold = 6;

/** Fraction of the container a window may fill when first pulled out. */
const maxInitialHeight = 0.7;
const collapsedInitialHeight = 400;

const allDirections: ResizeDirection[] = [
	'n',
	's',
	'e',
	'w',
	'ne',
	'nw',
	'se',
	'sw'
];

export interface DialogWindowProps {
	/** Position of the window if it's floating. If omitted, it's docked. */
	bounds?: Rect;
	children: (props: {
		dockSide: DockSide;
		floating: boolean;
		onChangeFloating: (value: boolean, side?: DockSide) => void;
	}) => React.ReactNode;
	collapsed: boolean;
	container: Size;
	/** Which side of the screen the docked column is on. */
	dockSide: DockSide;
	dockWidth: number;
	maximized: boolean;
	maximizedStyle: React.CSSProperties;
	onDock: (side: DockSide) => void;
	/** `dragged` is false if the user used a button, not the mouse. */
	onFloat: (bounds: Rect, dragged: boolean) => void;
	onRaise: () => void;
	/** Last floating position of this kind of window. */
	remembered?: Rect;
	zIndex?: number;
}

interface DragStart {
	moved: boolean;
	rect: Rect;
	x: number;
	y: number;
}

/**
 * Places a dialog either in the docked column or in a floating window, and
 * handles moving between the two.
 */
export const DialogWindow: React.FC<DialogWindowProps> = props => {
	const {
		bounds,
		children,
		collapsed,
		container,
		dockSide,
		dockWidth,
		maximized,
		maximizedStyle,
		onDock,
		onFloat,
		onRaise,
		remembered,
		zIndex
	} = props;
	const nodeRef = React.useRef<HTMLDivElement>(null);
	const dragStart = React.useRef<DragStart>();
	const [preview, setPreview] = React.useState<Rect>();
	const [overDock, setOverDock] = React.useState<DockSide>();
	const floating = !!bounds;

	function containerRect() {
		return nodeRef.current!.closest('.dialogs')!.getBoundingClientRect();
	}

	/**
	 * Works out where a window should be when it leaves the docked column.
	 */
	function initialRect(element: Element): Rect {
		const outer = containerRect();
		const rect = element.getBoundingClientRect();

		return {
			height:
				remembered?.height ??
				(collapsed
					? collapsedInitialHeight
					: Math.min(rect.height, outer.height * maxInitialHeight)),
			left: rect.left - outer.left,
			top: rect.top - outer.top,
			width: remembered?.width ?? rect.width
		};
	}

	function handleChangeFloating(value: boolean, side = dockSide) {
		if (!value) {
			onDock(side);
			return;
		}

		const element = nodeRef.current?.firstElementChild;

		if (element) {
			const rect = initialRect(element);

			// Move it clear of the docked column so it's obvious what happened.

			onFloat(
				clampWindow(
					remembered ?? {
						...rect,
						left:
							rect.left +
							(dockSide === 'left' ? rect.width : -rect.width) / 2,
						top: rect.top + 40
					},
					container
				),
				false
			);
		}
	}

	function handleMoveStart(event: DraggableEvent, data: DraggableData) {
		const card = (event.target as Element).closest('.dialog-card');

		if (maximized || !card) {
			return false;
		}

		const rect = bounds ? clampWindow(bounds, container) : initialRect(card);

		if (!bounds) {
			// If the window will be narrower than the column, keep it under the
			// pointer.

			const pointerLeft = data.x - containerRect().left;

			if (pointerLeft > rect.left + rect.width) {
				rect.left = pointerLeft - rect.width / 2;
			}
		}

		dragStart.current = {rect, moved: false, x: data.x, y: data.y};
	}

	function movedTo(data: DraggableData) {
		const {rect, x, y} = dragStart.current!;
		const outer = containerRect();
		let overDock: DockSide | undefined;

		if (data.x < outer.left + dockZoneWidth) {
			overDock = 'left';
		} else if (data.x > outer.right - dockZoneWidth) {
			overDock = 'right';
		}

		return {
			overDock,
			rect: {...rect, left: rect.left + data.x - x, top: rect.top + data.y - y}
		};
	}

	function handleMove(event: DraggableEvent, data: DraggableData) {
		const start = dragStart.current;

		if (!start) {
			return;
		}

		if (
			!start.moved &&
			Math.hypot(data.x - start.x, data.y - start.y) < dragThreshold
		) {
			return;
		}

		start.moved = true;

		const result = movedTo(data);

		setPreview(result.rect);
		setOverDock(result.overDock);
	}

	function handleMoveStop(event: DraggableEvent, data: DraggableData) {
		const start = dragStart.current;

		if (start?.moved) {
			const result = movedTo(data);

			if (!result.overDock) {
				onFloat(clampWindow(result.rect, container), true);
			} else if (floating || result.overDock !== dockSide) {
				onDock(result.overDock);
			}
		}

		dragStart.current = undefined;
		setPreview(undefined);
		setOverDock(undefined);
	}

	function handleResizeStart(event: DraggableEvent, data: DraggableData) {
		if (!bounds) {
			return false;
		}

		dragStart.current = {
			moved: false,
			rect: clampWindow(bounds, container),
			x: data.x,
			y: data.y
		};
	}

	function resizedTo(direction: ResizeDirection, data: DraggableData) {
		const {rect, x, y} = dragStart.current!;

		return resizeWindow(
			rect,
			direction,
			data.x - x,
			data.y - y,
			container
		);
	}

	function handleResizeStop(direction: ResizeDirection, data: DraggableData) {
		if (dragStart.current) {
			onFloat(resizedTo(direction, data), true);
		}

		dragStart.current = undefined;
		setPreview(undefined);
	}

	const style: React.CSSProperties = {};

	if (maximized) {
		Object.assign(style, maximizedStyle, {zIndex: 1 + (zIndex ?? 0)});
	} else if (bounds) {
		const {height, left, top, width} =
			preview ?? clampWindow(bounds, container);

		Object.assign(style, {left, top, width, zIndex: 1 + (zIndex ?? 0)});

		if (!collapsed) {
			style.height = height;
		}
	}

	// A collapsed window only has a title bar, so its height can't change.

	const directions: ResizeDirection[] = collapsed ? ['e', 'w'] : allDirections;

	return (
		<>
			<DraggableCore
				cancel="button, input, select, a"
				handle=".dialog-card:not(.background) > .card > h2"
				nodeRef={nodeRef}
				offsetParent={document.body}
				onDrag={handleMove}
				onStart={handleMoveStart}
				onStop={handleMoveStop}
			>
				<div
					className={classNames('dialog-window', {
						collapsed,
						docked: !floating && !maximized,
						floating: floating && !maximized,
						maximized
					})}
					onFocusCapture={floating || maximized ? onRaise : undefined}
					onMouseDownCapture={floating || maximized ? onRaise : undefined}
					ref={nodeRef}
					style={style}
				>
					{children({
						dockSide,
						floating,
						onChangeFloating: handleChangeFloating
					})}
					{floating &&
						!maximized &&
						directions.map(direction => (
							<DraggableCore
								key={direction}
								offsetParent={document.body}
								onDrag={(event, data) => {
									if (dragStart.current) {
										setPreview(resizedTo(direction, data));
									}
								}}
								onStart={handleResizeStart}
								onStop={(event, data) => handleResizeStop(direction, data)}
							>
								<div className={`dialog-window-resizer ${direction}`} />
							</DraggableCore>
						))}
				</div>
			</DraggableCore>
			{preview && !floating && !overDock && (
				<div className="dialog-window-ghost" style={preview} />
			)}
			{preview && overDock && (
				<div
					className="dialog-dock-hint"
					style={{[overDock]: 0, width: dockWidth}}
				/>
			)}
		</>
	);
};
