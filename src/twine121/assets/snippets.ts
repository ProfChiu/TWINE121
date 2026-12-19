import {StoryAsset} from '../../electron/main-process/story-assets.types';

/**
 * Returns the path to use for an asset in a passage, escaping characters that
 * would end it early. Others, like spaces, are left readable.
 */
export function assetSrc({relativePath}: Pick<StoryAsset, 'relativePath'>) {
	return relativePath.replace(
		/[%#?'"]/g,
		character => `%${character.charCodeAt(0).toString(16).toUpperCase()}`
	);
}

/**
 * Returns the code that shows an image or plays a sound in a passage. Images use
 * the class="scene" convention that LearnTwine Ch. 7 teaches, so that Screen
 * Layout can set the space below them. Chapbook has no equivalent, so this uses
 * its own image insert there.
 */
export function assetSnippet(asset: StoryAsset, chapbook: boolean) {
	const src = assetSrc(asset);

	if (asset.kind === 'sounds') {
		return `<audio controls src="${src}"></audio>`;
	}

	if (chapbook) {
		const alt = asset.name.replace(/\.[^.]+$/, '').replace(/'/g, '’');

		return `{embed image: '${src}', alt: '${alt}'}`;
	}

	return `<img class="scene" src="${src}">`;
}
