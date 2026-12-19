import escapeRegExp from 'lodash/escapeRegExp';
import {StoryAsset} from '../../electron/main-process/story-assets.types';
import {Passage, Story} from '../../store/stories/stories.types';
import {MANAGED_CSS_BEGIN, MANAGED_CSS_END} from '../layout/generate-css';
import {
	extractSoundDefines,
	removeManagedSoundBlock
} from '../passage-sounds/install-sound-library';
import {assetSrc} from './snippets';

export interface AssetUsage {
	passages: Passage[];
	/** Places outside of passages. */
	places: ('javaScript' | 'layout' | 'stylesheet')[];
}

/**
 * Splits the CSS that the Screen Layout window manages from the user's own.
 */
function splitStylesheet(stylesheet: string) {
	const begin = stylesheet.indexOf(MANAGED_CSS_BEGIN);
	const end = stylesheet.indexOf(MANAGED_CSS_END, begin);

	return begin === -1 || end === -1
		? {layout: '', own: stylesheet}
		: {
				layout: stylesheet.slice(begin, end),
				own: stylesheet.slice(0, begin) + stylesheet.slice(end)
		  };
}

/**
 * Finds where a story uses an image or sound. This can't find ones whose paths
 * are put together by code, so finding nothing isn't proof that it's unused.
 */
export function findAssetUsage(story: Story, asset: StoryAsset): AssetUsage {
	const paths = [
		asset.relativePath,
		encodeURI(asset.relativePath),
		assetSrc(asset)
	].map(escapeRegExp);

	// The path must stand on its own, not be the end of a longer one like
	// https://example.com/images/cave.png.

	const patterns = [
		new RegExp(`(?:^|[^\\w/.-])(?:\\./)?(?:${paths.join('|')})(?![\\w-])`)
	];

	// Sounds can also be played by a short name defined in Story JavaScript.

	if (asset.kind === 'sounds') {
		const defines = extractSoundDefines(story.script);
		const names = Object.keys(defines)
			.filter(name => defines[name] === asset.relativePath)
			.map(escapeRegExp);

		if (names.length > 0) {
			patterns.push(
				new RegExp(
					`(?:SFX\\.play\\(|\\{\\s*play sound:)\\s*['"](?:${names.join(
						'|'
					)})['"]`,
					'i'
				)
			);
		}
	}

	const isUsedIn = (text: string) =>
		patterns.some(pattern => pattern.test(text));
	const {layout, own} = splitStylesheet(story.stylesheet);
	const places: AssetUsage['places'] = [];

	if (isUsedIn(layout)) {
		places.push('layout');
	}

	if (isUsedIn(own)) {
		places.push('stylesheet');
	}

	// Being defined in the sound library doesn't mean a sound is ever played.

	if (isUsedIn(removeManagedSoundBlock(story.script))) {
		places.push('javaScript');
	}

	return {
		passages: story.passages.filter(passage => isUsedIn(passage.text)),
		places
	};
}
