import {IconPlus} from '@tabler/icons';
import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {isValidTagName} from '../../util/tag';
import type {AutocompleteMetadata} from '../control/autocomplete-text-input';
import {AutocompleteTextInput} from '../control/autocomplete-text-input';
import {IconButton} from '../control/icon-button';

export interface TagNameFormProps {
	/** Tag names to offer as the user types. */
	completions: string[];
	id: string;
	onAdd: (name: string) => void;
	/** Names that can't be entered because they've already been added. */
	usedNames: string[];
}

/**
 * A text field and button for entering the name of a tag.
 */
export const TagNameForm: React.FC<TagNameFormProps> = props => {
	const {completions, id, onAdd, usedNames} = props;
	const [name, setName] = React.useState('');
	const {t} = useTranslation();
	const valid = isValidTagName(name);
	const used = usedNames.includes(name);

	function handleChange(
		event: React.ChangeEvent<HTMLInputElement>,
		metadata: AutocompleteMetadata
	) {
		const value = event.target.value.replace(/\s/g, '-');

		if (metadata.autocompleted) {
			onAdd(value);
			setName('');
			return;
		}

		setName(value);
	}

	function handleSubmit(event: React.FormEvent) {
		event.preventDefault();

		if (valid && !used) {
			onAdd(name);
			setName('');
		}
	}

	return (
		<form className="tag-name-form" onSubmit={handleSubmit}>
			<AutocompleteTextInput
				completions={completions}
				id={id}
				onChange={handleChange}
				value={name}
			>
				{t('components.tagCardButton.tagNameLabel')}
			</AutocompleteTextInput>
			<IconButton
				buttonType="submit"
				disabled={!valid || used}
				icon={<IconPlus />}
				label={t('common.add')}
				variant="create"
			/>
			{used && <p>{t('components.tagCardButton.alreadyAdded')}</p>}
		</form>
	);
};
