import * as React from 'react';
import classNames from 'classnames';
import {useTranslation} from 'react-i18next';
import {
	IconAppWindow,
	IconChevronDown,
	IconChevronUp,
	IconLayoutSidebar,
	IconLayoutSidebarRight,
	IconMaximize,
	IconMinimize,
	IconX
} from '@tabler/icons';
import {DockSide} from '../../../store/prefs/prefs.types';
import {Card} from '../card';
import {IconButton} from '../../control/icon-button';
import './dialog-card.css';
import useErrorBoundary from 'use-error-boundary';
import {ErrorMessage} from '../../error';

export interface DialogCardProps {
	className?: string;
	collapsed: boolean;
	/**
	 * Which side of the screen docked dialogs are on.
	 */
	dockSide?: DockSide;
	fixedSize?: boolean;
	/**
	 * Is this in a floating window? Only used if `onChangeFloating` is set.
	 */
	floating?: boolean;
	headerAction?: React.ReactNode;
	headerLabel: string;
	headerDisplayLabel?: React.ReactNode;
	highlighted?: boolean;
	maximizable?: boolean;
	maximized?: boolean;
	onChangeCollapsed: (value: boolean) => void;
	/**
	 * Called when the user asks to float the dialog or dock it at a side. If
	 * omitted, the dialog can't be moved.
	 */
	onChangeFloating?: (value: boolean, side?: DockSide) => void;
	onChangeHighlighted: (value: boolean) => void;
	onChangeMaximized: (value: boolean) => void;
	onClose: (event?: React.KeyboardEvent | React.MouseEvent) => void;
}

export const DialogCard: React.FC<DialogCardProps> = props => {
	const {
		children,
		className,
		collapsed,
		dockSide,
		fixedSize,
		floating,
		headerAction,
		headerDisplayLabel,
		headerLabel,
		highlighted,
		maximizable,
		maximized,
		onChangeCollapsed,
		onChangeFloating,
		onChangeHighlighted,
		onChangeMaximized,
		onClose
	} = props;
	const {didCatch, ErrorBoundary, error} = useErrorBoundary();
	const {t} = useTranslation();

	React.useEffect(() => {
		if (error) {
			console.error(error);
		}
	}, [error]);

	React.useEffect(() => {
		if (highlighted) {
			const timeout = window.setTimeout(() => onChangeHighlighted(false), 400);

			return () => window.clearTimeout(timeout);
		}
	}, [highlighted, onChangeHighlighted]);

	const calcdClassName = classNames('dialog-card', className, {
		collapsed,
		highlighted,
		'fixed-size': fixedSize,
		maximized,
		movable: !!onChangeFloating
	});

	function handleKeyDown(event: React.KeyboardEvent) {
		if (event.key === 'Escape') {
			onClose(event);
		}
	}

	return (
		<div
			aria-label={headerLabel}
			role="dialog"
			className={calcdClassName}
			onKeyDown={handleKeyDown}
		>
			<Card floating>
				<h2>
					<div className="dialog-card-header">
						{headerDisplayLabel ?? headerLabel}
					</div>
					{headerAction && (
						<div className="dialog-card-header-action">{headerAction}</div>
					)}
					<div className="dialog-card-header-controls">
						{onChangeFloating && !maximized && (
							<>
								{!floating && (
									<IconButton
										icon={<IconAppWindow />}
										iconOnly
										label={t('components.dialogCard.float')}
										onClick={() => onChangeFloating(true)}
										tooltipPosition="bottom"
									/>
								)}
								{(floating || dockSide !== 'left') && (
									<IconButton
										icon={<IconLayoutSidebar />}
										iconOnly
										label={t('components.dialogCard.dockLeft')}
										onClick={() => onChangeFloating(false, 'left')}
										tooltipPosition="bottom"
									/>
								)}
								{(floating || dockSide === 'left') && (
									<IconButton
										icon={<IconLayoutSidebarRight />}
										iconOnly
										label={t('components.dialogCard.dockRight')}
										onClick={() => onChangeFloating(false, 'right')}
										tooltipPosition="bottom"
									/>
								)}
							</>
						)}
						{maximizable && (
							<IconButton
								icon={maximized ? <IconMinimize /> : <IconMaximize />}
								iconOnly
								label={
									maximized ? t('common.unmaximize') : t('common.maximize')
								}
								onClick={() => onChangeMaximized(!maximized)}
								tooltipPosition="bottom"
							/>
						)}
						<IconButton
							icon={collapsed ? <IconChevronUp /> : <IconChevronDown />}
							iconOnly
							label={collapsed ? t('common.expand') : t('common.collapse')}
							onClick={() => onChangeCollapsed(!collapsed)}
							tooltipPosition="bottom"
						/>
						<IconButton
							icon={<IconX />}
							iconOnly
							label={t('common.close')}
							onClick={onClose}
							tooltipPosition="bottom"
						/>
					</div>
				</h2>
				{didCatch ? (
					<ErrorMessage>
						{t('components.dialogCard.contentsCrashed')}
					</ErrorMessage>
				) : (
					<ErrorBoundary>{!collapsed && children}</ErrorBoundary>
				)}
			</Card>
		</div>
	);
};
