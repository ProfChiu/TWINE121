import {StoryAsset} from '../../../electron/main-process/story-assets.types';
import {Story} from '../../../store/stories/stories.types';
import {fakePassage, fakeStory} from '../../../test-util';
import {MANAGED_CSS_BEGIN, MANAGED_CSS_END} from '../../layout/generate-css';
import {mergeSoundLibrary} from '../../passage-sounds/install-sound-library';
import {assetSnippet} from '../snippets';
import {findAssetUsage} from '../usage';
import {checkAssetReferences} from '../validate';

const asset = (kind: 'images' | 'sounds', name: string): StoryAsset => ({
	kind,
	name,
	absolutePath: `/story/${kind}/${name}`,
	relativePath: `${kind}/${name}`
});

function story(texts: string[], props: Partial<Story> = {}): Story {
	return {
		...fakeStory(0),
		script: '',
		stylesheet: '',
		...props,
		passages: texts.map((text, index) =>
			fakePassage({name: `p${index}`, text})
		)
	};
}

const used = (value: Story, item: StoryAsset) => {
	const {passages, places} = findAssetUsage(value, item);

	return [...passages.map(({name}) => name), ...places];
};

describe('findAssetUsage', () => {
	const cave = asset('images', 'cave.png');
	const theme = asset('sounds', 'Main Theme.mp3');

	it.each([
		['HTML', '<img src="images/cave.png">'],
		['a ./ path', `<img src='./images/cave.png'>`],
		['Chapbook', `{embed image: 'images/cave.png'}`],
		['CSS', '<div style="background: url(images/cave.png)">']
	])('finds an image in %s', (name, text) =>
		expect(used(story([text, 'other']), cave)).toEqual(['p0'])
	);

	it.each([
		'https://example.com/images/cave.png',
		'images/cave.png-old',
		'images/big-cave.png',
		'my-images/cave.png',
		'images/cavexpng'
	])('does not mistake %s for it', text =>
		expect(used(story([`<img src="${text}">`]), cave)).toEqual([])
	);

	it('tells Screen Layout apart from the stylesheet', () => {
		const rule = `body { background: url('images/cave.png'); }`;
		const managed = `${MANAGED_CSS_BEGIN}\n${rule}\n${MANAGED_CSS_END}`;

		expect(used(story([], {stylesheet: managed}), cave)).toEqual(['layout']);
		expect(used(story([], {stylesheet: rule}), cave)).toEqual(['stylesheet']);
		expect(
			used(story([], {stylesheet: `${managed}\n${rule}`}), cave)
		).toEqual(['layout', 'stylesheet']);
	});

	it('finds sounds played by name, but not ones only defined or stopped', () => {
		const script = mergeSoundLibrary('', 'main-theme', theme.relativePath);

		expect(
			used(
				story(
					[
						`<script>SFX.play('main-theme', {loop: true})</script>`,
						`{play sound: 'main-theme'}`,
						`<script>SFX.stop('main-theme')</script>`,
						`<script>SFX.play('main-theme-2')</script>`
					],
					{script}
				),
				theme
			)
		).toEqual(['p0', 'p1']);
		expect(used(story([], {script}), theme)).toEqual([]);
	});

	it.each(['cave #1.png', "Bob's 100%?.png"])(
		'writes code for %s that works and is recognized',
		name => {
			const image = asset('images', name);

			for (const chapbook of [true, false]) {
				const snippet = assetSnippet(image, chapbook);
				const value = story([snippet]);

				expect(snippet).not.toMatch(/images\/[^"',]*[#?]/);
				expect(used(value, image)).toEqual(['p0']);
				expect(checkAssetReferences(value, [image])).toEqual([]);
			}
		}
	);
});
