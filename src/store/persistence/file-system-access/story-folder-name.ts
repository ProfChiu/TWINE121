import {Story} from '../../stories/stories.types';

export function storyFolderName(story: Story): string {
	return story.name.replace(/[^\w. -]/g, '_');
}

export function storyDataFileName(story: Story): string {
	return storyFolderName(story) + '.html';
}
