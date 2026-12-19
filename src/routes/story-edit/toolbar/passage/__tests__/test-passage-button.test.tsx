import {fireEvent, render, screen} from '@testing-library/react';
import {axe} from 'jest-axe';
import * as React from 'react';
import {useStoriesContext} from '../../../../../store/stories';
import {
	FakeStateProvider,
	FakeStateProviderProps,
	fakeStory
} from '../../../../../test-util';
import {useStoryLaunch} from '../../../../../store/use-story-launch';
import {
	TestPassageButton,
	TestPassageButtonProps
} from '../test-passage-button';

jest.mock('../../../../../store/use-story-launch');

const TestTestPassageButton: React.FC<
	Partial<TestPassageButtonProps>
> = props => {
	const {stories} = useStoriesContext();

	return <TestPassageButton story={stories[0]} {...props} />;
};

describe('<TestPassageButton>', () => {
	let testStory: jest.Mock;

	beforeEach(() => {
		testStory = jest.fn().mockResolvedValue(undefined);
		(useStoryLaunch as jest.Mock).mockReturnValue({testStory});
	});

	function renderComponent(
		props?: Partial<TestPassageButtonProps>,
		contexts?: FakeStateProviderProps
	) {
		return render(
			<FakeStateProvider {...contexts}>
				<TestTestPassageButton {...props} />
			</FakeStateProvider>
		);
	}

	it('is disabled when the passage prop is undefined', () => {
		renderComponent({passage: undefined});
		expect(
			screen.getByText('routes.storyEdit.toolbar.testFromHere')
		).toBeDisabled();
	});

	it('tests the story from the passage when clicked', () => {
		const story = fakeStory();

		renderComponent({passage: story.passages[0]}, {stories: [story]});
		expect(testStory).not.toHaveBeenCalled();
		fireEvent.click(screen.getByText('routes.storyEdit.toolbar.testFromHere'));
		expect(testStory.mock.calls).toEqual([[story.id, story.passages[0].id]]);
	});

	it('is accessible', async () => {
		const {container} = renderComponent();

		expect(await axe(container)).toHaveNoViolations();
	});
});
