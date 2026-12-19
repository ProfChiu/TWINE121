import {getDirectoryHandle} from './file-io';

const STORIES_DIR = 'Stories';
const SHIM_ASSET_KINDS = ['images', 'sounds'];

/**
 * Matches src="..."/href="..." both as literal HTML attributes and as the
 * HTML-entity-escaped form found inside <tw-passagedata>. Twine121's
 * publishPassage() runs the entire passage source (which may contain raw
 * <img>/<audio> tags a student typed) through lodash's escape() before
 * writing it into the story file, so a real file looks like:
 *   &lt;img src=&quot;images/foo.jpg&quot;&gt;
 * The story format's runtime JS unescapes this and renders it into the live
 * DOM after the page loads--so a purely static/string-based fix must handle
 * both the literal and escaped quoting to catch passage-authored images.
 */
const ATTR_PATTERN = /(src|href)=(&quot;|&#39;|"|')([\s\S]*?)\2/g;

/**
 * Matches CSS url(...) references (quoted or escaped-quoted)--e.g. a story's
 * stylesheet setting a background image. The stylesheet is inserted into the
 * file raw (not escaped), but a background set via inline passage style
 * would go through the same escape() as any other passage HTML, so both
 * quote forms are matched here too.
 */
const CSS_URL_QUOTED_PATTERN = /url\(\s*(&quot;|&#39;|"|')([\s\S]*?)\1\s*\)/g;

/**
 * Matches CSS url(...) references with no quotes at all, e.g. url(images/bg.jpg).
 */
const CSS_URL_UNQUOTED_PATTERN = /url\(\s*([^"'()\s][^)]*?)\s*\)/g;

function isEmbeddable(path: string) {
	return !/^(https?:|data:|#|blob:|mailto:|javascript:)/i.test(path);
}

function collectPaths(html: string, pattern: RegExp, groupIndex: number) {
	const paths: string[] = [];
	let match: RegExpExecArray | null;

	pattern.lastIndex = 0;
	while ((match = pattern.exec(html))) {
		const path = match[groupIndex];

		if (isEmbeddable(path)) {
			paths.push(path);
		}
	}

	return paths;
}

/**
 * Replaces relative asset references (e.g. src="images/foo.jpg" or CSS
 * url(images/bg.jpg)) in published story HTML with data URIs read from the
 * story's own folder, and injects a runtime shim that resolves any relative
 * "images/"/"sounds/" reference set later by custom JavaScript (e.g. a
 * hand-built minigame that does `img.src = 'images/' + name + '.png'` at
 * runtime--no static text substitution can catch a path assembled from
 * variables, since the full string never appears literally in the file).
 * This is needed because a blob: URL opened for Play/Test/Proof has no
 * filesystem context to resolve relative paths against--unlike the Electron
 * app, which writes the preview HTML into the story's own folder so relative
 * paths resolve on disk.
 */
export async function embedLocalAssets(
	html: string,
	storyFolder: string
): Promise<string> {
	const root = getDirectoryHandle();

	if (!root) return html;

	let storyDir: FileSystemDirectoryHandle;

	try {
		const storiesDir = await root.getDirectoryHandle(STORIES_DIR);

		storyDir = await storiesDir.getDirectoryHandle(storyFolder);
	} catch {
		return html;
	}

	const paths = new Set<string>([
		...collectPaths(html, ATTR_PATTERN, 3),
		...collectPaths(html, CSS_URL_QUOTED_PATTERN, 2),
		...collectPaths(html, CSS_URL_UNQUOTED_PATTERN, 1)
	]);

	const replacements = new Map<string, string>();

	await Promise.all(
		Array.from(paths).map(async path => {
			try {
				const dataUri = await readAssetAsDataUri(storyDir, path);

				if (dataUri) {
					replacements.set(path, dataUri);
				}
			} catch {
				// Asset not found--leave the original reference in place.
			}
		})
	);

	let result = html;

	if (replacements.size > 0) {
		ATTR_PATTERN.lastIndex = 0;
		result = result.replace(ATTR_PATTERN, (full, attr, quote, path) => {
			const dataUri = replacements.get(path);

			return dataUri ? `${attr}=${quote}${dataUri}${quote}` : full;
		});

		CSS_URL_QUOTED_PATTERN.lastIndex = 0;
		result = result.replace(CSS_URL_QUOTED_PATTERN, (full, quote, path) => {
			const dataUri = replacements.get(path);

			return dataUri ? `url(${quote}${dataUri}${quote})` : full;
		});

		CSS_URL_UNQUOTED_PATTERN.lastIndex = 0;
		result = result.replace(CSS_URL_UNQUOTED_PATTERN, (full, path) => {
			const dataUri = replacements.get(path);

			return dataUri ? `url(${dataUri})` : full;
		});
	}

	const assetMap = await buildFullAssetMap(storyDir);

	if (Object.keys(assetMap).length > 0) {
		result = injectShimIntoHead(result, buildShimScript(assetMap));
	}

	return result;
}

/**
 * Reads every file in the story's images/ and sounds/ subfolders into a
 * {relativePath: dataURI} map, for the runtime shim to fall back on when a
 * reference wasn't found as literal text in the published HTML.
 */
async function buildFullAssetMap(
	storyDir: FileSystemDirectoryHandle
): Promise<Record<string, string>> {
	const map: Record<string, string> = {};

	for (const kind of SHIM_ASSET_KINDS) {
		let kindDir: FileSystemDirectoryHandle;

		try {
			kindDir = await storyDir.getDirectoryHandle(kind);
		} catch {
			continue;
		}

		for await (const entry of kindDir.values()) {
			if (entry.kind !== 'file') continue;

			try {
				const fileHandle = entry as FileSystemFileHandle;
				const file = await fileHandle.getFile();

				map[`${kind}/${entry.name}`] = await blobToDataUri(file);
			} catch {
				// Skip files that fail to read rather than aborting the whole map.
			}
		}
	}

	return map;
}

/**
 * Returns a <script> tag that patches HTMLImageElement/HTMLMediaElement's
 * src setter, Element.setAttribute, and Element.innerHTML/insertAdjacentHTML
 * so any relative "images/"/"sounds/" reference assigned at runtime--however
 * it was constructed--resolves to the matching embedded data URI instead of
 * trying (and failing) to fetch a path that doesn't exist relative to a
 * blob: URL.
 */
function buildShimScript(assetMap: Record<string, string>): string {
	const json = JSON.stringify(assetMap).replace(/</g, '\\u003c');

	return `<script>(function(){
var ASSETS = ${json};
function resolve(v) {
	if (typeof v !== 'string' || v.length === 0) return v;
	var key = v.replace(/^(\\.\\/)+/, '');
	return Object.prototype.hasOwnProperty.call(ASSETS, key) ? ASSETS[key] : v;
}
function patchSrcProperty(ctor) {
	if (!ctor || !ctor.prototype) return;
	var desc = Object.getOwnPropertyDescriptor(ctor.prototype, 'src');
	if (!desc || !desc.set) return;
	Object.defineProperty(ctor.prototype, 'src', {
		configurable: true,
		enumerable: desc.enumerable,
		get: desc.get,
		set: function (value) { desc.set.call(this, resolve(value)); }
	});
}
patchSrcProperty(window.HTMLImageElement);
patchSrcProperty(window.HTMLMediaElement);
patchSrcProperty(window.HTMLSourceElement);
var origSetAttribute = Element.prototype.setAttribute;
Element.prototype.setAttribute = function (name, value) {
	if ((name === 'src' || name === 'href') && typeof value === 'string') {
		value = resolve(value);
	}
	return origSetAttribute.call(this, name, value);
};
function rewriteHtmlString(str) {
	if (typeof str !== 'string') return str;
	if (str.indexOf('images/') === -1 && str.indexOf('sounds/') === -1) return str;
	return str
		.replace(/((?:src|href)=)(["'])([\\s\\S]*?)\\2/g, function (full, attr, quote, path) {
			var resolved = resolve(path);
			return resolved !== path ? attr + quote + resolved + quote : full;
		})
		.replace(/url\\(\\s*(["']?)([^"')]+)\\1\\s*\\)/g, function (full, quote, path) {
			var resolved = resolve(path);
			return resolved !== path ? 'url(' + quote + resolved + quote + ')' : full;
		});
}
var innerHTMLDesc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML') ||
	Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'innerHTML');
if (innerHTMLDesc && innerHTMLDesc.set) {
	Object.defineProperty(Element.prototype, 'innerHTML', {
		configurable: true,
		enumerable: innerHTMLDesc.enumerable,
		get: innerHTMLDesc.get,
		set: function (value) { innerHTMLDesc.set.call(this, rewriteHtmlString(value)); }
	});
}
var origInsertAdjacentHTML = Element.prototype.insertAdjacentHTML;
Element.prototype.insertAdjacentHTML = function (position, text) {
	return origInsertAdjacentHTML.call(this, position, rewriteHtmlString(text));
};
})();</script>`;
}

function injectShimIntoHead(html: string, shimScript: string): string {
	const headIndex = html.indexOf('<head>');

	if (headIndex === -1) {
		return shimScript + html;
	}

	const insertAt = headIndex + '<head>'.length;

	return html.slice(0, insertAt) + shimScript + html.slice(insertAt);
}

async function readAssetAsDataUri(
	storyDir: FileSystemDirectoryHandle,
	relativePath: string
): Promise<string | null> {
	// Strip a leading "./" (and any repeats of it)--common when a student
	// types a path like "./images/foo.jpg" by hand. FileSystemDirectoryHandle
	// rejects "." as a segment name outright, so this must be normalized away
	// before splitting into path segments.
	const normalized = relativePath.replace(/^(\.\/)+/, '');
	const parts = normalized.split('/').filter(Boolean);
	let dir = storyDir;

	for (let i = 0; i < parts.length - 1; i++) {
		dir = await dir.getDirectoryHandle(parts[i]);
	}

	const fileHandle = await dir.getFileHandle(parts[parts.length - 1]);
	const file = await fileHandle.getFile();

	return blobToDataUri(file);
}

function blobToDataUri(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();

		reader.onload = () => resolve(reader.result as string);
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(blob);
	});
}
