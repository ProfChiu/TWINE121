import * as React from 'react';
import {useDock} from '../../dialogs';
import {Story} from '../../store/stories';
import {Point} from '../../util/geometry';

export function useViewCenter(
	story: Story,
	elementRef: React.RefObject<HTMLElement>
) {

	// Dialogs docked on the right cover part of the map. Ones on the left don't,
	// because the map moves over to make room for them.

	const {right: covered} = useDock();

	const getCenter = React.useCallback(() => {
		if (!elementRef.current) {
			throw new Error(
				'Asked for the center of an element, but it does not exist in the DOM yet'
			);
		}

		return {
			left:
				(elementRef.current.scrollLeft + elementRef.current.clientWidth / 2) /
				story.zoom,
			top:
				(elementRef.current.scrollTop + elementRef.current.clientHeight / 2) /
				story.zoom
		};
	}, [elementRef, story.zoom]);

	const setCenter = React.useCallback(
		({left, top}: Point) => {
			if (!elementRef.current) {
				throw new Error(
					'Asked to set the center of an element, but it does not exist in the DOM yet'
				);
			}

			const {height, width} = elementRef.current.getBoundingClientRect();
			const scroll = {
				left: (left - width / story.zoom / 2) * story.zoom,
				top: (top - height / story.zoom / 2) * story.zoom
			};

			scroll.left += covered / 2;

			elementRef.current.scrollTo(scroll);
		},
		[covered, elementRef, story.zoom]
	);

	return {getCenter, setCenter};
}
