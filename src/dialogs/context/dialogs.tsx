import * as React from 'react';
import {useScrollbarSize} from 'react-scrollbar-size';
import {CSSTransition, TransitionGroup} from 'react-transition-group';
import {useDialogsContext} from '.';
import {setPref, usePrefsContext} from '../../store/prefs';
import {Rect} from '../../util/geometry';
import {Dialog} from '../dialogs.types';
import {dockDialog, floatDialog} from './action-creators';
import {DialogWindow} from './dialog-window';
import {DockResizer} from './dock-resizer';
import {cascadeWindow, clampWindow, Size} from './window-layout';
import './dialogs.css';

// TODO move this to separate module to avoid circular dep
const DialogTransition: React.FC = props => (
	<CSSTransition classNames="pop" timeout={200} {...props}>
		{props.children}
	</CSSTransition>
);

export const Dialogs: React.FC = () => {
	const {height, width} = useScrollbarSize();
	const {dispatch: prefsDispatch, prefs} = usePrefsContext();
	const {dispatch, dialogs} = useDialogsContext();
	const containerRef = React.useRef<HTMLDivElement>(null);
	const [container, setContainer] = React.useState<Size>({height: 0, width: 0});

	// Set only while the user is dragging the edge of the docked column.
	const [draggedWidth, setDraggedWidth] = React.useState<number>();
	const dockWidth = draggedWidth ?? prefs.dialogWidth;

	// Track container size so that floating windows always stay reachable.

	React.useLayoutEffect(() => {
		function measure() {
			const {clientHeight = 0, clientWidth = 0} = containerRef.current ?? {};

			setContainer(current =>
				current.height === clientHeight && current.width === clientWidth
					? current
					: {height: clientHeight, width: clientWidth}
			);
		}

		measure();
		window.addEventListener('resize', measure);
		return () => window.removeEventListener('resize', measure);
	}, [height, width]);

	const hasDocked = dialogs.some(
		dialog => !dialog.floating && !dialog.maximized
	);
	const containerStyle: React.CSSProperties = {
		paddingLeft: `calc(100% - (${dockWidth}px + 2 * (var(--grid-size))))`,
		marginBottom: height,
		marginRight: width
	};
	const maximizedStyle: React.CSSProperties = {
		marginRight: hasDocked ? `calc(${dockWidth}px + var(--grid-size))` : 0
	};

	function rememberLayout({component}: Dialog, bounds?: Rect) {
		const name = component.displayName;
		const previous = name && prefs.dialogLayouts?.[name];

		if (!name || (!bounds && !previous)) {
			return;
		}

		prefsDispatch(
			setPref('dialogLayouts', {
				...prefs.dialogLayouts,
				[name]: {...(previous || bounds!), ...bounds, floating: !!bounds}
			})
		);
	}

	function handleFloat(index: number, bounds: Rect, dragged: boolean) {
		// If the user placed the window themselves, leave it exactly there.

		const others = dialogs.flatMap(({floating}, otherIndex) =>
			floating && otherIndex !== index ? [floating] : []
		);
		const placed = dragged
			? bounds
			: clampWindow(cascadeWindow(bounds, others), container);

		dispatch(floatDialog(index, placed));
		rememberLayout(dialogs[index], placed);
	}

	function handleDock(index: number) {
		dispatch(dockDialog(index));
		rememberLayout(dialogs[index]);
	}

	return (
		<div className="dialogs" ref={containerRef} style={containerStyle}>
			<TransitionGroup component={null}>
				{dialogs.map((dialog, index) => {
					const managementProps = {
						collapsed: dialog.collapsed,
						highlighted: dialog.highlighted,
						maximized: dialog.maximized,
						onChangeCollapsed: (collapsed: boolean) =>
							dispatch({type: 'setDialogCollapsed', collapsed, index}),
						onChangeHighlighted: (highlighted: boolean) =>
							dispatch({type: 'setDialogHighlighted', highlighted, index}),
						onChangeMaximized: (maximized: boolean) =>
							dispatch({type: 'setDialogMaximized', maximized, index}),
						onChangeProps: (props: Record<string, any>) =>
							dispatch({type: 'setDialogProps', index, props}),
						onClose: () => dispatch({type: 'removeDialog', index})
					};

					return (
						<DialogTransition key={dialog.id ?? index}>
							<DialogWindow
								bounds={dialog.floating}
								collapsed={dialog.collapsed}
								container={container}
								dockWidth={dockWidth}
								maximized={dialog.maximized}
								maximizedStyle={maximizedStyle}
								onDock={() => handleDock(index)}
								onFloat={(bounds, dragged) =>
									handleFloat(index, bounds, dragged)
								}
								onRaise={() => dispatch({type: 'raiseDialog', index})}
								remembered={
									prefs.dialogLayouts?.[dialog.component.displayName ?? '']
								}
								zIndex={dialog.zIndex}
							>
								{windowProps => (
									<dialog.component
										{...dialog.props}
										{...managementProps}
										{...windowProps}
									/>
								)}
							</DialogWindow>
						</DialogTransition>
					);
				})}
			</TransitionGroup>
			{hasDocked && (
				<DockResizer
					container={container}
					onChange={setDraggedWidth}
					onCommit={value => {
						setDraggedWidth(undefined);
						prefsDispatch(setPref('dialogWidth', value));
					}}
					right={dockWidth - width}
					width={dockWidth}
				/>
			)}
		</div>
	);
};
