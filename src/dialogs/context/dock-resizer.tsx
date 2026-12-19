import * as React from 'react';
import {DraggableCore} from 'react-draggable';
import {useTranslation} from 'react-i18next';
import {DockSide} from '../../store/prefs';
import {clampDockWidth, minDockWidth, Size} from './window-layout';

const keyboardStep = 20;

export interface DockResizerProps {
	container: Size;
	/** Called continuously during a drag. */
	onChange: (width: number) => void;
	/** Called once a change is finished. */
	onCommit: (width: number) => void;
	/** Distance from the side of the container the column is on. */
	offset: number;
	side: DockSide;
	width: number;
}

/**
 * The draggable inner edge of the docked column.
 */
export const DockResizer: React.FC<DockResizerProps> = props => {
	const {container, onChange, onCommit, offset, side, width} = props;
	const start = React.useRef({width, x: 0});
	const {t} = useTranslation();

	// Which way the pointer has to move to make the column wider.
	const direction = side === 'left' ? 1 : -1;

	const widthAt = (x: number) =>
		clampDockWidth(
			start.current.width + direction * (x - start.current.x),
			container
		);

	function handleKeyDown(event: React.KeyboardEvent) {
		const change = {ArrowLeft: -keyboardStep, ArrowRight: keyboardStep}[
			event.key
		];

		if (change) {
			event.preventDefault();
			onCommit(clampDockWidth(width + direction * change, container));
		}
	}

	return (
		<DraggableCore
			offsetParent={document.body}
			onDrag={(event, data) => onChange(widthAt(data.x))}
			onStart={(event, data) => {
				start.current = {width, x: data.x};
			}}
			onStop={(event, data) => {
				// A plain click shouldn't change anything.

				if (data.x !== start.current.x) {
					onCommit(widthAt(data.x));
				}
			}}
		>
			<div
				aria-label={t('components.dialogCard.resizeColumn')}
				aria-orientation="vertical"
				aria-valuemin={minDockWidth}
				aria-valuemax={Math.max(width, container.width)}
				aria-valuenow={width}
				className="dialog-dock-resizer"
				onKeyDown={handleKeyDown}
				role="separator"
				style={{[side]: offset}}
				tabIndex={0}
			/>
		</DraggableCore>
	);
};
