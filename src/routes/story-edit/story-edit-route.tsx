import * as React from 'react';
import {useParams} from 'react-router-dom';
import {MainContent} from '../../components/container/main-content';
import {DocumentTitle} from '../../components/document-title/document-title';
import {DialogsContextProvider, useDock} from '../../dialogs';
import { usePrefsContext } from '../../store/prefs';
import {storyWithId} from '../../store/stories';
import {
	UndoableStoriesContextProvider,
	useUndoableStoriesContext
} from '../../store/undoable-stories';
import {MarqueeablePassageMap} from './marqueeable-passage-map';
import {PassageFuzzyFinder} from './passage-fuzzy-finder';
import {StoryEditToolbar} from './toolbar';
import {useAddPassageImage} from '../../twine121/passage-images';
import {
	PassageFocusContextProvider,
	usePassageFocusActions
} from '../../twine121/passage-focus';
import {
	TagFilterBar,
	TagFilterContextProvider,
	useTagFilter
} from '../../twine121/tag-filter';
import {useInitialPassageCreation} from './use-initial-passage-creation';
import {usePassageChangeHandlers} from './use-passage-change-handlers';
import {useViewCenter} from './use-view-center';
import {useZoomShortcuts} from './use-zoom-shortcuts';
import {useZoomTransition} from './use-zoom-transition';
import './story-edit-route.css';

export const InnerStoryEditRoute: React.FC = () => {
	const {storyId} = useParams<{storyId: string}>();
	const {prefs} = usePrefsContext();
	const {stories} = useUndoableStoriesContext();
	const story = storyWithId(stories, storyId);
	const [fuzzyFinderOpen, setFuzzyFinderOpen] = React.useState(false);
	const mainContent = React.useRef<HTMLDivElement>(null);
	const {getCenter, setCenter} = useViewCenter(story, mainContent);
	const {setCenterRef} = usePassageFocusActions();
	const {
		handleDeselectPassage,
		handleDragPassages,
		handleEditPassage,
		handleSelectPassage,
		handleSelectRect
	} = usePassageChangeHandlers(story);
	const visibleZoom = useZoomTransition(story.zoom, mainContent.current);
	const {addImage, available: addImageAvailable} = useAddPassageImage(story);
	const {left: leftInset} = useDock();
	const {filter: tagFilter} = useTagFilter(story);

	React.useEffect(() => {
		setCenterRef.current = setCenter;
	}, [setCenter, setCenterRef]);

	useZoomShortcuts(story);
	useInitialPassageCreation(story, getCenter);

	return (
		<div className="story-edit-route">
			<DocumentTitle title={story.name} />
			<StoryEditToolbar
				getCenter={getCenter}
				onOpenFuzzyFinder={() => setFuzzyFinderOpen(true)}
				story={story}
			/>
			<MainContent
				grabbable
				leftInset={leftInset}
				padded={false}
				ref={mainContent}
			>
				<MarqueeablePassageMap
					container={mainContent}
					formatName={story.storyFormat}
					formatVersion={story.storyFormatVersion}
					onDeselect={handleDeselectPassage}
					onDrag={handleDragPassages}
					onEdit={handleEditPassage}
					onSelect={handleSelectPassage}
					onSelectRect={handleSelectRect}
					onAddImage={addImageAvailable ? addImage : undefined}
					passages={story.passages}
					startPassageId={story.startPassage}
					tagColors={story.tagColors}
					tagDisplay={prefs.passageTagDisplay}
					tagFilter={tagFilter}
					visibleZoom={visibleZoom}
					zoom={story.zoom}
				/>
				<PassageFuzzyFinder
					onClose={() => setFuzzyFinderOpen(false)}
					onOpen={() => setFuzzyFinderOpen(true)}
					open={fuzzyFinderOpen}
					setCenter={setCenter}
					story={story}
				/>
			</MainContent>
			<TagFilterBar leftInset={leftInset} story={story} />
		</div>
	);
};

// This is a separate component so that the inner one can use
// `useDialogsContext()` and `useUndoableStoriesContext()` inside it.

export const StoryEditRoute: React.FC = () => (
	<UndoableStoriesContextProvider>
		<TagFilterContextProvider>
			<PassageFocusContextProvider>
				<DialogsContextProvider>
					<InnerStoryEditRoute />
				</DialogsContextProvider>
			</PassageFocusContextProvider>
		</TagFilterContextProvider>
	</UndoableStoriesContextProvider>
);
