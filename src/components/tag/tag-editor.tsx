import * as React from 'react';
import {useTranslation} from 'react-i18next';
import classNames from 'classnames';
import {IconArrowMerge, IconEye, IconTrash, IconWriting} from '@tabler/icons';
import {colors, Color} from '../../util/color';
import {isValidTagName} from '../../util/tag';
import {ConfirmButton} from '../control/confirm-button';
import {IconButton} from '../control/icon-button';
import {MenuButton} from '../control/menu-button';
import {PromptButton, PromptValidationResponse} from '../control/prompt-button';
import {TextSelect} from '../control/text-select';
import './tag-editor.css';

export interface TagEditorProps {
	allTags: string[];
	color?: Color;
	/** How many passages use the tag. If omitted, this isn't shown. */
	count?: number;
	name: string;
	onChangeColor: (color: Color) => void;
	onChangeName: (name: string) => void;
	/** If omitted, the tag can't be deleted. */
	onDelete?: () => void;
	/** If omitted, the tag can't be merged into another. */
	onMerge?: (otherName: string) => void;
	/** Called to show or stop showing passages with the tag. */
	onToggleShown?: () => void;
	/** Are passages with the tag being shown? */
	shown?: boolean;
}

export const TagEditor: React.FC<TagEditorProps> = props => {
	const {
		allTags,
		color,
		count,
		name,
		onChangeColor,
		onChangeName,
		onDelete,
		onMerge,
		onToggleShown,
		shown
	} = props;
	const [newName, setNewName] = React.useState(name);
	const {t} = useTranslation();

	function validate(value: string): PromptValidationResponse {
		if (value !== name && allTags.includes(value)) {
			return {message: t('components.tagEditor.alreadyExists'), valid: false};
		}

		if (!isValidTagName(value.replace(/\s/g, '-'))) {
			return {
				message: t('components.tagCardButton.invalidName'),
				valid: false
			};
		}

		return {valid: true};
	}

	return (
		<div className="tag-editor">
			<span className={classNames('tag-name', `color-${props.color}`)}>
				{props.name}
			</span>
			{count !== undefined && (
				<IconButton
					disabled={count === 0}
					icon={<IconEye />}
					label={t('components.tagEditor.passageCount', {count})}
					onClick={onToggleShown}
					selectable
					selected={shown}
				/>
			)}
			<PromptButton
				icon={<IconWriting />}
				label={t('common.rename')}
				onChange={e => setNewName(e.target.value.replace(/\s/g, '-'))}
				onSubmit={() => onChangeName(newName)}
				prompt={t('common.renamePrompt', {name})}
				value={newName}
				validate={validate}
			/>
			<TextSelect
				onChange={e => onChangeColor(e.target.value)}
				options={colors
					// An unused tag is only remembered by its color, so it needs one.
					.filter(color => color !== 'none' || count !== 0)
					.map(color => ({
						label: t(`colors.${color}`),
						value: color
					}))}
				value={color ?? ''}
			>
				{t('common.color')}
			</TextSelect>
			{onMerge && (
				<MenuButton
					disabled={allTags.length < 2}
					icon={<IconArrowMerge />}
					iconOnly
					items={allTags
						.filter(tag => tag !== name)
						.map(tag => ({label: tag, onClick: () => onMerge(tag)}))}
					label={t('components.tagEditor.merge')}
				/>
			)}
			{onDelete && (
				<ConfirmButton
					confirmIcon={<IconTrash />}
					confirmLabel={t('common.delete')}
					confirmVariant="danger"
					icon={<IconTrash />}
					iconOnly
					label={t('common.delete')}
					onConfirm={onDelete}
					prompt={t('components.tagEditor.deletePrompt', {name})}
				/>
			)}
		</div>
	);
};
