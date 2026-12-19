/**
 * Returns a URL for a file on the user's computer. Story folders are named after
 * their story, so characters with a meaning in URLs, like # and ?, are common.
 */
export function fileUrl(absolutePath: string) {
	const path = absolutePath
		.replace(/\\/g, '/')
		.split('/')
		.map(encodeURIComponent)
		.join('/')
		// Windows drive letters.
		.replace(/^([A-Za-z])%3A/, '$1:');

	return path.startsWith('/') ? `file://${path}` : `file:///${path}`;
}
