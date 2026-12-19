import {DialogCardProps} from '../components/container/dialog-card';
import {Rect} from '../util/geometry';

export interface DialogComponentProps
	extends Omit<DialogCardProps, 'headerLabel'> {
	onChangeProps: (props: Record<string, any>) => void;
}

export interface Dialog {
	/**
	 * Is the dialog collapsed? (only showing its title bar)
	 */
	collapsed: boolean;
	/**
	 * Component to render.
	 */
	component: React.ComponentType<any>;
	/**
	 * Position of the dialog's window if it's floating. If undefined, the dialog
	 * is docked in the column at the side of the screen.
	 */
	floating?: Rect;
	/**
	 * Is the dialog highlighted? This is used to call attention to one when the
	 * user asks to re-open it.
	 */
	highlighted: boolean;
	/**
	 * Identifies the dialog for as long as it's open.
	 */
	id?: string;
	/**
	 * Is the dialog maximized? Although only one dialog can be maximized at a
	 * time, this is an attribute so that when a dialog is un-minimized, it goes
	 * back to its previous position.
	 */
	maximized: boolean;
	/**
	 * Props to apply to the component.
	 */
	props?: Record<string, any>;
	/**
	 * Stacking order among floating dialogs. Higher is closer to the front.
	 */
	zIndex?: number;
}

export type DialogsState = Dialog[];

export type DialogsAction =
	| {
			type: 'addDialog';
			component: React.ComponentType<any>;
			/**
			 * Where to float the dialog. If this key is absent altogether, then the
			 * dialog reopens the way the user last left it. If it's present but
			 * undefined, the dialog is always docked.
			 */
			floating?: Rect;
			id?: string;
			props?: Record<string, any>;
	  }
	| {type: 'raiseDialog'; index: number}
	| {type: 'removeDialog'; index: number}
	| {type: 'setDialogCollapsed'; collapsed: boolean; index: number}
	| {type: 'setDialogFloating'; floating?: Rect; index: number}
	| {type: 'setDialogHighlighted'; highlighted: boolean; index: number}
	| {type: 'setDialogMaximized'; maximized: boolean; index: number}
	| {type: 'setDialogProps'; index: number; props: Record<string, any>};