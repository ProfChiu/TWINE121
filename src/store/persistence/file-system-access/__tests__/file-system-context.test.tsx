import {isElectronRenderer} from '../../../../util/is-electron';
import {isFileSystemAccessSupported} from '../file-system-context';

jest.mock('../../../../util/is-electron');

describe('isFileSystemAccessSupported()', () => {
	const isElectronRendererMock = isElectronRenderer as jest.Mock;

	beforeEach(() => {
		(window as any).showDirectoryPicker = jest.fn();
	});

	afterEach(() => {
		delete (window as any).showDirectoryPicker;
	});

	it('is true in a browser that has the directory picker', () => {
		isElectronRendererMock.mockReturnValue(false);
		expect(isFileSystemAccessSupported()).toBe(true);
	});

	it('is false in a browser without the directory picker', () => {
		isElectronRendererMock.mockReturnValue(false);
		delete (window as any).showDirectoryPicker;
		expect(isFileSystemAccessSupported()).toBe(false);
	});

	it('is false in Electron even though the picker exists there', () => {
		isElectronRendererMock.mockReturnValue(true);
		expect(isFileSystemAccessSupported()).toBe(false);
	});
});
