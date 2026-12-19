// Copy this for each check, and replace the part between the two marks.
// Run it with run.sh, which explains the rest.
const [root, desk] = process.argv.slice(2);
const {_electron} = require(root + '/node_modules/playwright-core');
const fs = require('fs'), path = require('path');
const home = path.join(desk, 'home'); fs.rmSync(home, {recursive: true, force: true});
let failed = 0;
const ok = (n, p, i) => { if (!p) failed++; console.log(`${p ? 'PASS' : 'FAIL'} ${n} ${i === undefined ? '' : JSON.stringify(i)}`); };
const launch = async () => {
	const app = await _electron.launch({executablePath: root + '/node_modules/electron/dist/Electron.app/Contents/MacOS/Electron', args: ['--mute-audio', path.join(desk, 'wrapper.js')], env: {...process.env, T121_HOME: home}, timeout: 40000});
	const page = await app.firstWindow(); page.setDefaultTimeout(8000);
	const errors = []; page.on('pageerror', e => errors.push(e.message));
	const s = page.locator('.twine121-start-screen'); await s.waitFor(); await s.getByRole('button', {name: /start/i}).first().click(); await s.waitFor({state: 'detached'});
	return {app, page, errors};
};
(async () => {
	let {app, page, errors} = await launch();
	const shot = n => page.screenshot({path: `${desk}/shots/${n}.png`});
	const btn = (n, scope = page) => scope.getByRole('button', {name: n, exact: true});
	const tab = n => page.getByRole('tab', {name: n, exact: true}).click();
	const dlg = n => page.getByRole('dialog', {name: n, exact: true});
	const win = n => page.locator('.dialog-window', {has: dlg(n)});
	const settled = () => page.waitForFunction(() => !document.querySelector('.pop-enter-active,.pop-exit-active,.rising,.fade-out-exit-active'));
	const sizes = {};
	const measure = async n => { sizes[n] = await dlg(n).evaluate(e => { const c = e.querySelector('.card-content') || e; const r = e.getBoundingClientRect(); let b = 0; c.querySelectorAll('*').forEach(x => { b = Math.max(b, x.getBoundingClientRect().bottom); }); return {w: Math.round(r.width), h: Math.round(r.height), overflow: c.scrollHeight - c.clientHeight, spare: Math.round(r.bottom - b)}; }); };
	const offCenter = n => dlg(n).evaluate(e => { const r = e.getBoundingClientRect(), o = document.querySelector('.dialogs').getBoundingClientRect(); return [Math.round(r.left + r.width / 2 - o.left - o.width / 2), Math.round(r.top + r.height / 2 - o.top - o.height / 2)]; });
	try {

		// --- the check starts here
		await shot('library');
		await tab('Story'); await btn('New').click();
		await page.getByRole('textbox', {name: /What should your story/}).fill('Look'); await btn('Create').click();
		await page.locator('.passage-card').first().waitFor(); await shot('map');
		await tab('Story'); await btn('JavaScript').click(); await settled(); await shot('window');
		ok('JavaScript window opens', (await dlg('Story JavaScript').count()) === 1);
		ok('no page errors', !errors.length, errors.slice(0, 4));
		// --- the check ends here
	} catch (e) { ok('script finished', false, e.message.slice(0, 900)); await shot('z-error').catch(() => {}); }
	console.log('sizes', JSON.stringify(sizes, null, 0).replace(/\},/g, '},\n'));
	await app.close().catch(() => {}); console.log(failed ? `${failed} FAILED` : 'ALL PASSED'); process.exit(failed ? 1 : 0);
})().catch(e => { console.log('launch failed', e.message.slice(0, 1500)); process.exit(2); });
