import classNames from 'classnames';
import * as React from 'react';
import {Point} from '../../util/geometry';
import {DocumentTitle} from '../document-title/document-title';
import './main-content.css';

export interface MainContentProps
	extends React.ComponentPropsWithoutRef<'div'> {
	grabbable?: boolean;
	/**
	 * Pixels to leave free at the left for docked dialogs. Scrolling can't reveal
	 * anything to the left of the content's start, so dialogs can't cover it there.
	 */
	leftInset?: number;
	padded?: boolean;
	title?: string;
}

export const MainContent = React.forwardRef<HTMLDivElement, MainContentProps>(
	(props, ref) => {
		const {children, grabbable, leftInset = 0, title} = props;
		const lastLeft = React.useRef<number>();
		const containerRef = React.useRef<HTMLDivElement>(null);
		const className = classNames('main-content', {
			padded: props.padded ?? true
		});

		React.useImperativeHandle(
			ref,
			() => containerRef.current as HTMLDivElement
		);

		// Keep what the user was looking at in the same place on the screen when the
		// inset changes.

		React.useLayoutEffect(() => {
			if (containerRef.current) {
				const {left} = containerRef.current.getBoundingClientRect();

				if (lastLeft.current !== undefined && left !== lastLeft.current) {
					containerRef.current.scrollLeft += left - lastLeft.current;
				}

				lastLeft.current = left;
			}
		}, [leftInset]);

		React.useEffect(() => {
			if (containerRef.current) {
				containerRef.current.focus();
			}
		}, []);

		React.useEffect(() => {
			const container = containerRef.current;
			let dragScrollStart: Point;
			let dragMouseStart: Point;

			function moveListener(event: PointerEvent) {
				if (container) {
					container.scrollLeft =
						dragScrollStart.left + (dragMouseStart.left - event.clientX);
					container.scrollTop =
						dragScrollStart.top + (dragMouseStart.top - event.clientY);
				}
			}

			function stopGrab(event: PointerEvent) {
				if (!container) {
					return;
				}

				container.releasePointerCapture(event.pointerId);
				container.removeEventListener('pointerleave', stopGrab);
				container.removeEventListener('pointermove', moveListener);
				container.style.cursor = '';
				event.preventDefault();
			}

			function upListener(event: PointerEvent) {
				if (event.button === 2) {
					stopGrab(event);
				}
			}

			function downListener(event: PointerEvent) {
				if (event.button !== 2 || !container) {
					return;
				}

				container.setPointerCapture(event.pointerId);
				container.addEventListener('pointerleave', stopGrab);
				container.addEventListener('pointermove', moveListener);
				container.addEventListener('pointerup', upListener);
				container.style.cursor = 'grabbing';
				dragScrollStart = {
					left: container.scrollLeft,
					top: container.scrollTop
				};
				dragMouseStart = {left: event.clientX, top: event.clientY};
				event.preventDefault();
			}

			function ignoreContext(event: Event) {
				event.preventDefault();
			}

			if (grabbable && container) {
				container.addEventListener('pointerdown', downListener);
				container.addEventListener('contextmenu', ignoreContext);
				return () => {
					container.removeEventListener('pointerdown', downListener);
					container.removeEventListener('contextmenu', ignoreContext);
				};
			}
		}, [grabbable]);

		return (
			<div
				className={className}
				ref={containerRef}
				style={
					leftInset > 0
						? {left: `calc(${leftInset}px + 2 * var(--grid-size))`}
						: undefined
				}
			>
				{title && (
					<>
						<DocumentTitle title={title} />
						<h1>{title}</h1>
					</>
				)}
				{children}
			</div>
		);
	}
);
