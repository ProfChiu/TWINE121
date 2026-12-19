// Runs Twine121 against temporary folders only, so no real stories are touched.
const {app, BrowserWindow} = require('electron');
const fs = require('fs'), path = require('path');
if (!process.env.T121_HOME) throw new Error('Start this with run.sh');
for (const name of ['documents', 'userData']) {
	const folder = path.join(process.env.T121_HOME, name);
	fs.mkdirSync(folder, {recursive: true});
	app.setPath(name, folder);
}
BrowserWindow.prototype.show = function () { this.showInactive(); };
app.on('web-contents-created', (event, contents) => { contents.openDevTools = () => {}; });
require(path.join(__dirname, 'app/main/src/electron/main-process/index.js'));
