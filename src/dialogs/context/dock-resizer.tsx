import * as React from 'react';
import {DraggableCore} from 'react-draggable';
import {useTranslation} from 'react-i18next';
import {clampDockWidth, minDockWidth, Size} from './window-layout';

const keyboardStep = 20;

export interface DockResizerProps {
	container: Size;
	/** Called continuously during a drag. */
	onChange: (width: number) => void;
	/** Called once a change is finished. */
	onCommit: (width: number) => void;
	/** Distance from the right edge of the container. */
	right: number;
	width: number;
}

/**
 * The draggable left edge of the docked column.
 */
export const DockResizer: React.FC<DockResizerProps> = props => {
	const {container, onChange, onCommit, right, width} = props;
	const start = React.useRef({width, x: 0});
	const {t} = useTranslation();

	const widthAt = (x: number) =>
		clampDockWidth(start.current.width + start.current.x - x, container);

	function handleKeyDown(event: React.KeyboardEvent) {
		const change = {ArrowLeft: keyboardStep, ArrowRight: -keyboardStep}[
			event.key
		];

		if (change) {
			event.preventDefault();
			onCommit(clampDockWidth(width + change, container));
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
				style={{right}}
				tabIndex={0}
			/>
		</DraggableCore>
	);
};
