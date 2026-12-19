import {fileUrl} from '../file-url';

describe('fileUrl', () => {
	it.each([
		['/Users/me/Story #1/images/a b?.png', 'file:///Users/me/Story%20%231/images/a%20b%3F.png'],
		['C:\\Users\\me\\images\\a.png', 'file:///C:/Users/me/images/a.png']
	])('converts %s', (path, url) => expect(fileUrl(path)).toBe(url));
});
