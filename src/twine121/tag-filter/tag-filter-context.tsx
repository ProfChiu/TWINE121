import * as React from 'react';
import {Story, storyPassageTags} from '../../store/stories';

export interface TagFilterContextProps {
	/** Tags to show. If empty, then nothing is filtered. */
	filter: string[];
	setFilter: (tags: string[]) => void;
}

/**
 * Which passage tags the story map is showing. This isn't saved, so a story
 * always opens with all of its passages visible.
 */
export const TagFilterContext = React.createContext<TagFilterContextProps>({
	filter: [],
	setFilter: () => {}
});

TagFilterContext.displayName = 'TagFilter';

export const TagFilterContextProvider: React.FC = ({children}) => {
	const [filter, setFilter] = React.useState<string[]>([]);
	const value = React.useMemo(() => ({filter, setFilter}), [filter]);

	return (
		<TagFilterContext.Provider value={value}>
			{children}
		</TagFilterContext.Provider>
	);
};

export interface UseTagFilterProps extends TagFilterContextProps {
	/** Adds a tag to the filter, or removes it if it's already there. */
	toggle: (tag: string) => void;
}

/**
 * Returns the tag filter for a story. Tags which are no longer on any passage
 * are ignored, so that renaming or deleting one can't hide the entire map.
 */
export function useTagFilter(story: Story): UseTagFilterProps {
	const {filter: savedFilter, setFilter} = React.useContext(TagFilterContext);
	const filter = React.useMemo(() => {
		if (savedFilter.length === 0) {
			return savedFilter;
		}

		const usedTags = storyPassageTags(story);

		return savedFilter.filter(tag => usedTags.includes(tag));
	}, [savedFilter, story]);

	return {
		filter,
		setFilter,
		toggle: tag =>
			setFilter(
				filter.includes(tag)
					? filter.filter(other => other !== tag)
					: [...filter, tag]
			)
	};
}
