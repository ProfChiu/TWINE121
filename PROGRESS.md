# Twine121 — Progress

## 2026-12-19 (usability branch: visual upgrade planned)
- Accomplished: turned the professor's command bar proposal into an approved direction, prepared the assets (Barlow Condensed fonts with license, dark and light colors, button styles, map grids, circuit art, "before" pictures), and wrote the execution plan. The app itself looks the same so far.
- Decisions: dark theme becomes the default, with a matching light theme; orange only for active, selected, or main action; the small bar above a button means its window is open, in one color; Barlow Condensed for the interface but not for passage text or code.
- Verified: text and line contrast in both themes; fonts load; the desktop test helper now lives in `design/visual-upgrade/desktop-check/` and passes.
- Next: follow `design/visual-upgrade/PLAN.md`. Step 1 is a sample screen for the professor to approve before the app is restyled.

## 2026-12-19 (usability branch: JavaScript and Stylesheet windows)
- Accomplished: both windows now have line numbers, collapse arrows, Collapse All / Expand All, Tidy Up, Find and Replace, matching and auto-closing brackets, and a plain-language message for the first mistake with its line number.
- Decisions: code stays as real lines (professor's request), so the sound library is now added as its readable source instead of one 27,000-character line, and starts collapsed. It adds about 55 KB to stories that use Add Sound. Older stories switch over when Tidy Up is clicked or a sound is added. Tidy Up, Replace and Find leave the parts Twine121 manages alone.
- Added: js-beautify and acorn (both work offline).
- Verified: tsc, eslint and 283 of 284 test suites pass, plus 29 checks in an isolated copy of the desktop app, including the sound library loading under Harlowe's and Chapbook's way of running it. The failing suite, marqueeable-passage-map, is unreliable without these changes too (5 of 12 runs failed on the previous commit).
- Next: fix that unreliable test; colors and fonts when the reference image arrives.

## 2026-12-19 (usability branch: Images & Sounds usage and Add to Passage)
- Accomplished: each image and sound lists where it's used (passages, Screen Layout, Story Stylesheet, Story JavaScript). Clicking a passage name opens it and finds it on the map, and deleting a file in use says where it will stop working. "Insert" and "Insert as Anchor" are now one "Add to Passage" button that adds at the cursor of the passage used last, or "Copy Code" if none is open.
- Decisions: "Anchor" wording is gone: the Screen Layout slider is "Space Below Images" and the Add Image option is "Above Text". Unused files say "No use found" because paths built by code can't be detected; nothing is deleted automatically.
- Fixed along the way: code for files with #, ?, % or quotes in their names now loads in the story.
- Verified: tsc, eslint and all 283 test suites pass (2 new tests were corrected after the full run and rerun with the twine121 suites), plus 11 checks in an isolated copy of the desktop app.
- Next: professor tries it in the desktop app; colors and fonts when the reference image arrives.

## 2026-12-19 (usability branch: adjustment windows, left dock, asset previews)
- Accomplished: every window except passage editors now opens floating in the middle of the screen, offset so title bars stay visible. Windows can dock on the left or right (buttons, or drag to that edge), and the map moves over so a left dock never hides passages. Images & Sounds shows image previews (click to enlarge) and plays sounds.
- Decisions: adjustment windows always reopen centered and floating, remembering only their size (professor: they are opened briefly, then closed). All docked windows share one side, which is remembered.
- Fixed along the way: files in stories with # in the name now load in previews and Screen Layout; hidden files like .DS_Store are no longer listed as images.
- Verified: 281 test suites, tsc and eslint pass, plus 23 checks in an isolated copy of the real desktop app (temporary folders, no real stories touched).
- Next: professor tries it in the desktop app; colors and fonts when the reference image arrives.

## 2026-12-19 (usability branch: tag management)
- Accomplished: Passage Tags is now a full manager (create, rename, recolor, merge, delete, passage counts). A Tags button on the Passage tab tags all selected passages at once. Filter by Tag fades passages without the tag, with a bar to select the matches or clear the filter. Passage editors show tags as chips, and existing tags can be added with one click.
- Decisions: the filter isn't saved, so a story always opens with everything visible. Tags no passage uses are remembered by their color, so they can't be set to "No Color".
- Verified: 280 test suites, tsc and eslint pass, plus 18 checks in a real browser. The desktop code compiles, but the new windows and tags haven't been tried in the desktop app.
- Known limit: Screen Layout backgrounds refer to tags by name, so renaming, merging or deleting a tag doesn't update them.
- Next: try both features in the desktop app; start colors and fonts when the professor's reference image arrives.

## 2026-12-19 (usability branch: window management)
- Accomplished: windows still open docked on the right, and can now be pulled out to float by dragging the title bar or with a button. Floating windows move, resize, come to the front when clicked, and dock again at the right edge. The docked column resizes by dragging its edge. Popping out a stack of passages takes only the front one, so passages can sit side by side. Tool windows reopen where they were left; passages always open docked.
- Also fixed: an old error ("onBlur is not a function") when leaving the Story JavaScript or Stylesheet editor, and a tooltip warning.
- Decisions: positions are saved per kind of window in a new `dialogLayouts` preference. Docked windows can't be reordered, and open passages aren't shown as tabs.
- Verified: 278 test suites, tsc and eslint pass, plus 19 checks with a real mouse in a browser. Not yet tried in the desktop app.
- Next: tag management.

## 2026-12-19 (usability branch: scope agreed)
- Accomplished: merged the README cover image added on GitHub on 2026-12-12 and pushed `main` (2.1.0). `usability` starts from the same commit and is local only.
- Decisions (the professor's choices): windows start docked and can be pulled out to float, then snapped back. Tags get a full manager (create, rename, recolor, merge, delete, usage counts), tagging many passages at once, filtering the map by tag, and visible tag chips in the passage editor. The visual upgrade keeps the current layout and changes colors and fonts, based on a reference image the professor will supply.
- Verified: tsc and eslint clean. The full jest run had one failure, the known flaky `marqueeable-passage-map` suite, which then passed 3 of 3 runs alone.
- Next: build window management, then tags; start colors and fonts when the reference image arrives.

## 2026-12-19 (version 2.1.0, usability branch started)
- Accomplished: bumped Twine121 to 2.1.0 on `main` and started the `usability` branch from it.
- Decisions: 2.1.0 because 2.0.0 was the web version's label and the last desktop release was 1.0.0. `package.json` stays at 2.12.0, the upstream Twine version. A branch is used here at the professor's request, an exception to the main-only rule.
- Next: on `usability`, improve window management, tag management and the UI's look. Agree on the scope of each before building.

## 2026-12-19 (desktop launch crash fixed: damaged Electron install)
- Accomplished: `Launch Twine121.command` crashed with "Library not loaded: libffmpeg.dylib". The symlinks inside `node_modules/electron/dist` had turned into empty folders, probably from a move or copy of the project. Replaced it with the checksum-verified v41.2.0 copy already in `~/Library/Caches/electron`; no app code changed.
- Verified: Electron starts and loads a test window. Twine121 itself still needs a live launch.
- Next: if this crash returns after moving or restoring the folder, repair Electron the same way (or delete `node_modules` and run `npm install`).

## 2026-12-19 (web version on hold, desktop focus, git cleaned up)
- Accomplished: committed all work left over since 2026-08-16. Removed `dist/` and `electron-build/` (old web build, zip, August desktop files). Fixed two desktop problems the web work caused: the "only saved in the browser" banner would have shown in the desktop app, and the web build step no longer copied the app files into the desktop build. Updated the 4 outdated test suites and added one for the desktop check.
- Decisions: the web version (TWINE121web) is on hold and the desktop version is the focus, per the professor. Web code stays in the repo, inactive on desktop; its rename/migration data-loss issues stay open. Restored `Launch Twine121.command`. `_Example/` and `assets/_UNUSED/` are git-ignored and stay on this Mac only.
- Verified: eslint, tsc and all 276 test suites pass; renderer and main process both build. The desktop app was not launched and no installers were built.
- Next: launch the desktop app for a live check, then pick the next desktop work (first-passage music bug is the known open one). Nothing pushed to GitHub yet.

## 2026-12-19 (status review, no code changed)
- Accomplished: reviewed the log against the source. tsc and eslint clean; jest has 9 failing tests in 4 suites (state-loader, use-story-launch, assets-button, test-passage-button), all repeatable when run alone.
- Found (from reading the code, not reproduced in a browser): renaming a story in the web version deletes its images/sounds (`write-queue.ts` handleRenameDir); a capitalization-only rename may delete the whole story folder on Mac/Windows; browser-only stories are not copied over when a folder is connected; failed saves only reach the console.
- Also open: all web-version work since 2026-08-16 is uncommitted; `dist/TWINE121web.zip` is the Sep 11 build, older than `dist/TWINE121web/` (Sep 15); README still describes only the desktop builds; first-passage music bug still deferred.
- Next: fix rename first, then localStorage migration and save-failure warning, update the 4 test suites, rebuild the zip, commit.

## 2026-09-15 (HTML story format, reconnect flow, working Play/Test on SCAD webspace)
- Accomplished: fixed several bugs found while testing TWINE121web live on SCAD's webspace (facultypages.scad.edu). (1) Stories were saving as `.json` — switched to the same Twine HTML archive format (`<tw-storydata>`) the Electron app uses, via `publishStory()`/`publishStoryWithFormat()` on save and `importStories()` on load, so story folders now look like the desktop version's (`Stories/[Name]/[Name].html`). (2) Folder memory was broken on browser restart — Chrome drops filesystem permission on restart and the old code silently fell back to an empty localStorage view; added a `needs-permission` status with a one-click "Reconnect" affordance, and fixed `StateLoader` to wait for the filesystem check to resolve before loading (it was racing ahead and loading from localStorage before the reconnect could complete). (3) "From Start"/"Current"/"Proof" test buttons failed with "no story with ID X" — web version used to `window.open('#/stories/id/test')`, which opens a fresh app tab that re-parses stories with new UUIDs; switched to generating the story HTML directly and opening it as a `blob:` URL, matching Electron's scratch-file approach. (4) Test/Play showed broken images — Twine HTML-escapes passage source text when writing `<tw-passagedata>` (so authored `<img src="images/x.jpg">` becomes `src=&quot;images/x.jpg&quot;` in the file, unescaped only at runtime by the story format's JS), so relative image paths never resolve from a blob URL anyway; added `embed-assets.ts`, which reads each referenced image/sound from the story's own folder and inlines it as a data URI before opening the blob — the regex had to match both literal and HTML-entity-escaped attribute quoting to catch passage-authored `<img>` tags. Also toned down the connected-folder banner (was a bright green box that read poorly and was off-brand) to a subtle one-line "Saving to **[folder]**" in muted white.
- Decisions: image/sound asset management (uploading/importing) stays Electron-only by design (`useStoryAssets` is explicitly gated on `isElectronRenderer()`) — out of scope for the web pivot; students place images directly in `Stories/[Name]/images/` (e.g. copied from an existing desktop project) and the app reads them from there.
- Verified end-to-end on SCAD's actual webspace (not just localhost): connect folder → create story → close/reopen browser → reconnect → story persists → Play/Test opens correctly with images/sounds intact.
- Next: nothing outstanding from this session. Consider deleting the old Electron scaffolding once the web version has been used in a real class session.

## 2026-09-11 (Phase 2 — per-story named folders, save-folder banner, rebuild)
- Accomplished: implemented Phase 2 of the web pivot. Stories now save to per-story named folders (`Stories/[SanitizedName]/[SanitizedName].json`) with `images/` and `sounds/` subdirectories, matching the Electron version's layout. Story renames copy data to new folder and delete the old one (File System Access API has no rename). Added a prominent save-folder banner on the story list screen — warns when no folder is connected ("Your stories are only saved in the browser") with a "Save to Documents" button, shows a green confirmation when connected. Fixed lint errors (unused imports in load.ts and save-middleware.ts) and eliminated a Vite dynamic-import warning. Clean build: dist/TWINE121web/ (2.7 MB zip).
- Decisions: banner placement on story list route (the main screen), not the start screen — students see it every time they open the app. Used same name-sanitization pattern as Electron: `story.name.replace(/[^\w. -]/g, '_')`. Migration from old flat-UUID layout handled by fallback scan in load.ts.
- Next: deploy TWINE121web.zip to SCAD webspace and test end-to-end on a classroom Win11 PC.

## 2026-09-11 (pivot to web app — TWINE121web with File System Access API)
- Accomplished: pivoted from Electron desktop app to a pure web app ("TWINE121web") to bypass SmartScreen blocking the unsigned .exe on SCAD Win11 workstations. Cleaned up the project folder: deleted 36 Dropbox conflict files, removed 1.6 GB of Electron build artifacts (dist/electron/), removed stale zip archives, moved reference folders (Reference_Voice, ReferenceStartScreen, Launch Twine121.command) into _reference/. Tagged current state as `v1.0.0-electron`. Built a new File System Access API persistence backend (14 new files under src/store/persistence/file-system-access/) that saves stories, prefs, and story formats as JSON files in a student-chosen folder (e.g. Documents/TWINE121web) — directory handle persists in IndexedDB across sessions. The existing pluggable persistence architecture made this clean: Electron → File System Access API → localStorage, chosen automatically. Added a "Save to Documents" button in the toolbar's pinned controls area. Built and zipped: dist/TWINE121web/ (6 MB) + dist/TWINE121web.zip (2.7 MB), ready to deploy on SCAD webspace.
- Decisions: bumped Twine121 version from 1.0.0 to 2.0.0 for the web pivot. Build output renamed from dist/web/ to dist/TWINE121web/. Kept Electron source scaffolding (electron-build/, tsconfig.electron.json, src/electron/) in place for now — can remove after web version is proven. File System Access API requires Chrome/Edge (fine for SCAD workstations); falls back to localStorage on Firefox/Safari.
- Next: deploy TWINE121web.zip to SCAD webspace and test on a classroom Win11 PC. Verify the File System Access API flow end-to-end: student opens URL → clicks "Save to Documents" → picks folder → creates a story → data persists in Documents. Consider migrating localStorage data to the file system on first connect.

## 2026-08-16 (committed everything, rebuilt and republished both installers)
- Accomplished: staged and pushed the day's remaining uncommitted work (26 files--the welcome
  route removal, the credits page, all the layout/font passes, the updated mascot art) to `main`
  as one commit. Rebuilt both the Mac and Windows installers from that commit and replaced the
  `1.0.0` release's assets on GitHub with the new builds (`gh release upload --clobber`)--same
  file names, new content, download counts reset to 0.
- Decisions: left the `1.0.0` git tag pointing at the original commit rather than moving it to
  today's HEAD--tried, and Claude Code's auto-mode classifier blocked the force-push needed to do
  that (moving a tag rewrites a published ref). Not worth pushing on: the tag pointing at older
  source while newer binaries sit on the same release is a minor cosmetic mismatch, not something
  that affects what a student actually downloads and runs.
- Verified: full test suite, tsc, and eslint clean before committing (one pre-existing flaky test
  on the full run--confirmed passing in isolation, same `marqueeable-passage-map.test.tsx` flake
  noted several times today, not caused by this work). Build log clean for both platforms, no
  Electron re-downloads needed since the binaries were already cached from earlier builds today.
  Confirmed via the GitHub API that both release assets now have new checksums and sizes matching
  the fresh local build output.
- Next: nothing outstanding. Everything from today is committed, pushed, and the public release
  is current.

## 2026-08-16 (start screen: 7th "Credits" page ends the onboarding panel instead of looping)
- Accomplished: added a final page to the onboarding panel--Created by (Wan Chiu), Version,
  Based on, Original project (a real link to klembot/twinejs, opens in a new tab), and License
  (GPL-3.0, now on `twine121Info` alongside the other identity fields, matching package.json's
  own `license` field). Reaching it is the actual end now: the Next button gets a `disabled`
  attribute and a greyed-out style, and clicking it does nothing further--no more wrapping back to
  page 1, which is what happened before this page existed. This effectively brings back the
  Version/Based On/Original Project info that got trimmed down to just a version subscript
  earlier today, just relocated to a page you reach deliberately instead of a permanent fixture.
- Decisions: new test added to `twine121-info.test.ts` asserting `twine121Info.license` matches
  package.json's `license` field, so the two can't silently drift apart the way the version
  numbers are deliberately allowed to (twine121Info's version is supposed to differ from
  package.json's--the license should not).
- Verified: live in a real browser--clicking Next six times lands on "Credits" showing all five
  fields with the correct values, the Next button is genuinely disabled (not just styled to look
  it--checked the DOM `disabled` property), clicking it does nothing, and the repo link opens
  `github.com/klembot/twinejs` in a new tab while leaving the screen up. 275 suites, tsc and
  eslint clean (one unrelated pre-existing flaky test on the full run, confirmed passing in
  isolation--same `marqueeable-passage-map.test.tsx` flakiness noted before).
- Next: nothing outstanding here. Still uncommitted on `main`.

## 2026-08-16 (start screen: dropped a font weight, narrower onboarding panel, updated mascot art)
- Accomplished: three more things. First, updated `assets/start-pose1.png` with a refined version
  of the mascot--same canvas size and silhouette bounding box as before, so no CSS positioning
  needed to change; just re-vendored the file. Second, discussed the start screen's font weight
  count (5 total: Display 700/900, Meta 400/600/700) and, on the professor's go-ahead, dropped
  Rajdhani 600--the subtitle and the Next button now use 700, same weight as the `<strong>`
  emphasis already inside the onboarding card text, rather than a separate near-identical weight.
  Deleted the now-unused `rajdhani-600.woff2` file. Third, from an annotated screenshot: narrowed
  the onboarding panel (`left: 66%` instead of `56%`, about a 20% width reduction).
- Decisions: narrowing the panel while keeping the same font size meant longer paragraphs wrapped
  to more lines than before--live-checked and found the longest page (the two-sentence autosave/
  browser-storage paragraph) overflowed by 23px at the new width. Fixed by reclaiming space from
  the panel's own margins (moved `top` from 42% to 38%, `bottom` from 27% to 25.5%) rather than
  widening it back out or shrinking the type, since the professor asked specifically for narrower,
  not smaller text. First attempt at the new margins overcorrected into a 7px overlap with the
  Start button row--caught by measurement, not by eye, and rebalanced.
- Verified: live across the same five viewport sizes as the last two rounds of changes--zero
  overflow on all 6 pages at every size, positive (non-overlapping) gaps above and below the panel
  everywhere, bold emphasis inside the card text now visibly using the same weight as the subtitle
  (confirming the font consolidation rendered correctly, not just compiled cleanly). 275 suites /
  1956 tests, tsc and eslint clean.
- Next: nothing outstanding here. Still uncommitted on `main`.

## 2026-08-16 (start screen: flush-right pill/Start button, dropped "Click Anywhere", fixed a real overlap)
- Accomplished: from an annotated screenshot--the "A TEACHING FORK OF TWINE" pill and the Start
  button are now flush with the frame's right edge (previously the pill was left-padded rather
  than aligned, and Start was horizontally centered around 74%). Removed the "CLICK ANYWHERE" hint
  text entirely, plus its now-dead CSS (`@keyframes ...-hint-pulse`, the `.twine121-start-screen-hint`
  rule, its reduced-motion entry) and its locale key. The subtitle/onboarding-panel overlap visible
  in that screenshot is fixed--the panel's `top` moved from 32% to 42%, well clear of the head
  block's actual bottom edge.
- Decisions: didn't fully pin down why the screenshot showed overlap when my own live checks at
  1440x900 and 1100x700 right after the previous change showed a clean gap--the frame's aspect
  ratio is fixed (1600:845 always), so relative positions should be identical at any window size,
  and re-testing five different viewport shapes just now (including short/wide ones) reproduced no
  overlap at the old spacing either. Likely an Electron window that predated the rebuild. Fixed it
  anyway with a wide safety margin rather than chasing the exact cause, since the fix is free and
  low-risk.
- Verified: live in a real browser across five viewport sizes (1440x900, 1100x700, 1000x700,
  1000x650, and a short 1280x620)--identical results at every size: 55px gap between the subtitle
  and the panel, 19px gap above the Start button, pill and Start button both flush to the same
  right margin, zero text overflow on all 6 onboarding pages, hint fully gone from the DOM. 275
  suites, tsc and eslint clean. (Full-suite jest runs hit a different unrelated test failing each
  time--`ai-disclaimer-dialog.test.tsx` once, `back-button.test.tsx` the next--each passes cleanly
  in isolation; this is the same pre-existing worker-pool flakiness noted earlier today and in
  prior sessions, not caused by this work.)
- Next: nothing outstanding here. Still uncommitted on `main`.

## 2026-08-16 (start screen polish: subtitle grouped with the wordmark, bigger onboarding panel)
- Accomplished: three small layout changes to the onboarding panel added earlier today. The
  subtitle ("A teaching fork of Twine, built for GAME 121.") moved out of the info block and into
  the head block, right under the TWINE121 wordmark, right-aligned to match it--previously there
  was a wide empty gap between the wordmark and the subtitle. The onboarding panel now fills the
  full space between the head block and the CTA row (anchored by top/bottom percentages instead of
  a fixed cqh height), instead of a fixed height that left the same info block far smaller than the
  frame comfortably allowed. Its background is now transparent instead of a translucent black fill,
  so it reads as part of the same surface as the frame instead of a separate boxed panel--only a
  thin border still marks its edges as a "window."
- Verified live in a real browser at two window widths: all 6 onboarding pages still fit with zero
  overflow at the larger panel size (confirmed via `scrollHeight`/`clientHeight`, not just
  eyeballed)--the extra room actually gives real breathing space now instead of exactly fitting.
  Comfortable ~19px gap above the Start button row on every page. 275 suites / 1956 tests, tsc and
  eslint clean.
- Next: nothing outstanding here. Still uncommitted on `main`.

## 2026-08-16 (old welcome screen folded into the start screen; meta rows trimmed to a version tag)
- Accomplished: removed the separate first-run "Hi!/New here?/autosave/That's it!" welcome
  route entirely (it gated the whole app behind a `welcomeSeen` pref until seen)--its content
  wasn't discarded, though. All four original card texts (kept verbatim, same locale strings, out
  of respect for upstream's original authors) now live inside a small paginated panel on the
  TWINE121 start screen itself, in the space the old Version/Last Updated/Based On/Original
  Project meta table used to occupy. A Next button pages through them (with a 1-based "n / 6"
  counter, wrapping back to page 1 after the last); clicking Start still skips past all of it
  immediately from any page, same as before. The meta table is gone--only the version number
  survives, as a small "v1.0.0" subscript in the frame's bottom-right corner.
- Decisions: the two 3-paragraph cards (autosave/browser-storage) needed splitting to fit the
  panel. First tried grouping 2 of the 3 paragraphs per page--live-verified that overflowed and
  silently clipped text with no scroll affordance visible to the user. Fixed by splitting to one
  paragraph per page instead (6 pages total, not 4), which is also literally what was asked for
  ("for long paragraph, add another section"). Bumped the panel's height and trimmed a gap
  elsewhere in the layout to give it breathing room without colliding with the Start button row.
  Caught a second live-only bug the same way: the "New here?" page's Cookbook link had no
  `target="_blank"`, so clicking it would have navigated the whole app away to twinery.org instead
  of opening a tab--added it to the locale string, matching how the (now-removed) GitHub link
  handled this. `welcomeSeen` is removed from the prefs store entirely (defaults, types, fakes)
  since nothing gates on it anymore; `src/routes/welcome/` and `src/components/welcome/` are
  deleted.
- Verified: live in a real browser, not just tests--stepped through all 6 pages at the final
  sizing and confirmed zero overflow and a clean gap above the Start button on every one
  (measured via `scrollHeight`/`clientHeight`, not eyeballed); confirmed the Cookbook link opens a
  new tab and leaves the screen up; confirmed Next and the Cookbook link never dismiss the screen
  while a background click still does. 275 suites / 1956 tests, tsc and eslint clean. (One
  transient failure in `marqueeable-passage-map.test.tsx` on the full-suite run, unrelated to any
  of this--passes cleanly in isolation, same pre-existing flakiness noted before.)
- Next: nothing outstanding here. Everything is still uncommitted on `main`--say the word to
  commit and push.

## 2026-08-16 (collapsed the fork to one branch, repo renamed to TWINE121)
- Accomplished: the fork had inherited 32 stale branches from upstream at some point (old PR
  branches like `fix-story-deletion`, `add-pwa`, several `dependabot/*` dependency bumps, plus a
  separate `main` that had drifted from `develop`)--none of it was our work, and it cluttered the
  branch switcher. Verified first that this was safe to clean up: no open PRs on the fork, no
  branch protection, and `twine121` already contained every commit `develop` had (confirmed via
  `git log origin/twine121..origin/develop`, empty). Deleted the stale `main`, pushed `twine121`'s
  content into a fresh `main`, set it as the repo's default branch, then deleted the other 31
  branches. Repository is now a single `main` branch holding all of Twine121's work--this is also
  what fixes the README problem from earlier today: since GitHub renders the front page from the
  default branch, and `develop` (the old default) never had the Twine121 README, only branches you
  explicitly visited showed it. Now the front page shows it directly. Also renamed the GitHub
  repository itself from `twinejs` to `TWINE121` (`github.com/ProfChiu/TWINE121`)--updated the
  local git remote and the three places that hardcoded the old URL (`twine121-info.ts`'s
  `forkRepoUrl`, `package.json`'s `repository.url`, and the README's download link).
- Decisions: two of the git operations (deleting/recreating `main`, changing the default branch)
  were blocked by Claude Code's own auto-mode safety classifier as too destructive to run
  unattended, even with the professor's explicit go-ahead already given in chat--the professor
  ran those two commands himself via the `!` prefix, then work continued normally. Deleting the
  other 31 branches and the repo rename went through directly since they were run after that.
- Verified: `git ls-remote --heads origin` shows exactly one branch (`main`); `gh repo view` confirms
  the new name, default branch, and that it's still public; the GitHub API's `/readme` endpoint
  resolves against the new default branch; the existing `1.0.0` release and its two installer
  assets are still reachable under the new repo name (tags aren't affected by branch or repo
  renames). GitHub auto-redirects the old `ProfChiu/twinejs` URL, so anything already shared
  under the old name keeps working.
- Next: nothing outstanding here. The old `github.com/ProfChiu/twinejs` links will keep
  redirecting indefinitely per GitHub's normal behavior, but worth using the new
  `ProfChiu/TWINE121` URL going forward.

## 2026-08-16 (app icon, first packaged Mac/Windows builds, GitHub release)
- Accomplished: gave Twine121 its own app icon (`assets/ICON_v2.png`, 1024x1024, the nurse
  mascot on a solid blue field with no wordmark) after an earlier draft (`assets/ICON.png`, a
  wordmark + dense crosshatching on a two-tone gray inset) failed a small-size check--simulated
  downscale to 32px and 16px showed it dissolving into unreadable gray noise. v2 holds up as a
  clear silhouette at both sizes. Wired it into the actual build (`icons/app-release.png` for
  macOS, and a hand-generated multi-resolution `icons/app-release-no-padding.ico` for Windows--
  no ImageMagick on this machine, so used Python/Pillow instead, which embeds correctly). First
  successful packaged builds for both platforms: `Twine121-2.12.0-macOS.dmg` (universal,
  arm64+x64) and `Twine121-2.12.0-Windows.exe` (NSIS installer). Tagged `1.0.0` (matching
  `twine121Info.version`, not package.json's upstream 2.12.0) and published both installers as
  GitHub Release assets on `github.com/ProfChiu/twinejs`. Also rewrote the root `README.md` with
  a Twine121 section and a Download pointer to this repo's own Releases page--framed generically
  as "a friendlier fork of Twine," no SCAD or class-number mentions, per direct instruction.
  Committed and pushed everything still outstanding from the day's earlier work too (the
  HTML/CSS start screen rebuild, self-hosted fonts, backdrop transparency)--none of it had been
  committed yet.
- Decisions: the first packaging attempt (unsigned Mac + Windows, no code-signing creds present)
  failed partway through the Windows step with a corrupted `resources/app.asar` and a stray
  Dropbox-conflict-looking file (`dxcompiler 2.dll`)--root cause is that this project directory
  lives inside a live Dropbox sync folder, and Dropbox appears to interfere with electron-builder
  writing large intermediate files mid-build (this likely also explains an earlier corrupted
  Electron zip download the same day). Fix: pointed electron-builder's `directories.output` at a
  scratch path outside Dropbox for the packaging step only (source files, web build, and
  electron-main build stay in place)--rebuild succeeded clean on the first retry. Left
  `assets/ICON.png` (the rejected v1) and `ReferenceStartScreen/` untracked rather than
  committing dead-end material, matching how `Mockup.psd` was already handled.
- Verified: `tsc --noEmit` and `npm run lint` clean before committing; extracted the built
  macOS app's actual `.icns` back out to a PNG and visually confirmed the intended artwork is
  what's embedded, not a stale or wrong file.
- Next: neither installer is code-signed (no Apple Developer or Windows signing cert configured
  here)--students will see a one-time Gatekeeper/SmartScreen warning, noted in the README. Say
  the word if a real signing credential becomes available later.

## 2026-08-16 (start screen rebuilt as real HTML/CSS, not a PNG)
- Accomplished: replaced the flat `start.png` start screen with a genuine markup version, ported
  from the Claude Design export in `ReferenceStartScreen/TWINE121-title-snippet.html` (the
  17.8 MB `-standalone.html` in that folder turned out to be an internal Claude Design bundler
  artifact--`__bundler/manifest` script tags, no usable markup--so it was not used). Version,
  date, "Based on Twine 2.12.0", and the GitHub link are now real text/`<a>` driven by
  `twine121Info`, not pixels baked into an image--the maintenance debt logged yesterday
  ("re-export the PNG on every version bump") is gone; bumping `twine121-info.ts` is enough.
  Layout uses CSS container-query units (`cqw`/`cqh`) inside the card, so it scales cleanly with
  window size instead of just clamping like the old raster image did. Added a subtle floating
  animation on the mascot and a short scale-pulse on the Start button on click (both skipped
  under `prefers-reduced-motion`); the Start button now animates for ~200ms before the screen
  closes rather than closing instantly. `assets/mascot/nurse-action.png` in the reference export
  turned out to be byte-identical to `start-pose1.png`, already vendored--no new art needed.
  M PLUS Rounded 1c (700/900) and Rajdhani (400/600/700), Latin subset only, are self-hosted at
  `src/twine121/about/fonts/` (~90 KB total) so the screen never depends on a live fetch to
  Google Fonts.
- Decisions: kept everything for this screen self-contained under `src/twine121/about/`--markup,
  CSS, and fonts together--specifically so it stays easy to keep editing (the professor's ask).
  Meta rows (Version/Last updated/Based on/Original project) are a plain array literal in
  `start-screen.tsx`; adding a row is adding one object plus one locale key, no new abstraction.
  Fetched full Latin-subset font files rather than hyper-subsetting to today's exact on-screen
  characters--the professor plans to keep changing this copy, and a subset locked to today's text
  would silently show a fallback face for any future character outside it.
- Verified live in a real browser at two window widths: both self-hosted font families report
  loaded (`document.fonts.check`) and are actually applied (`getComputedStyle().fontFamily`); the
  mascot carries the float animation; clicking the original-project link opens
  `github.com/klembot/twinejs` in a new tab and leaves the screen up; clicking the Start button
  shows the `is-pressed` class before the screen closes (confirmed screen stays up through the
  ~200ms animation, then closes); clicking the background dismisses immediately. 277 suites /
  1967 tests, tsc and eslint clean.
- Next: nothing outstanding on the start screen. `ReferenceStartScreen/` (still untracked, 18 MB)
  is now fully superseded--say the word to delete it. Everything here is still uncommitted.

## 2026-08-16 (start screen backdrop + first push to GitHub)
- Accomplished: start screen backdrop is now 50% transparent (`rgba(5, 5, 5, 0.5)` instead of
  solid `#050505`), so the library and toolbar show through dimmed around the artwork — verified
  live at 1440×900. Then committed **all** uncommitted work — Phase 0 through the start screen,
  121 files — as one commit and pushed `twine121` to `origin` (ProfChiu/twinejs), which had no
  such branch before. Commit `92aa2c8c`; branch now tracks `origin/twine121`.
- Decisions: one commit rather than reconstructed per-phase commits — the file changes are
  interleaved across phases, so split commits would be guesswork and wouldn't individually build.
  Per-session history lives here in PROGRESS.md instead. Excluded from the commit and left
  untracked: `assets/Mockup.psd` (4.5 MB working file) and `ReferenceStartScreen/` (18 MB, the
  superseded Claude Design export) — say the word to add either. `.claude/` (a machine-local
  lock file) is now gitignored. `assets/*.png` were committed as the splash's source art.
- Note: `start.png` has a drop shadow baked into its transparent margin. Invisible against the
  old solid backdrop; at 50% it reads as a dark halo past the plate's rounded corners. Looks
  intentional, so left alone — removing it means re-exporting the PNG, not a CSS change.
- Verified before pushing: 277 suites / 1965 tests passing, `tsc --noEmit` clean, eslint clean.
- Next: optional 2× re-export of start.png; confirm 1.0.0 as the Twine121 version number.

## 2026-08-16 (start screen replaced with the designed artwork)
- Accomplished: replaced yesterday's HTML startup dialog with `assets/start.png` (the Claude
  Design comp) shown full-window on a near-black stage. Click anywhere / Escape / Enter / Space
  dismisses. A transparent hotspot sits over the `github.com/klembot/twinejs` text drawn into the
  artwork and opens the repo; it stops propagation so the screen stays up while the browser takes
  focus. New `start-screen.tsx` + `.css`; deleted `startup-dialog.tsx`. The AI Use Disclaimer
  dialog is unchanged and now has its own toolbar button (the artwork has no link for it), and
  "Show the Twine121 start screen at launch" moved to Preferences.
- Decisions (professor's call, this session): use the flat image as-is rather than porting the
  exported HTML/CSS — the point is to signal "custom fork", not pixel-perfect responsiveness.
  Consequences accepted and to revisit: the version, date, and "Based on Twine 2.12.0" are baked
  into the PNG, so **`start.png` must be re-exported whenever the version changes** (`twine121-info.ts`
  still holds the real values and feeds the hotspot's URL); and the art is 1066×581, so it will
  look soft scaled up on large/Retina displays — a 2× re-export fixes that whenever wanted.
  Mascot/text overlap in the artwork is intentional, not a bug. All webfont work from the earlier
  plan is moot — the type is pixels now.
- Verified live in a real browser: hotspot centre lands at 79.8%/61.0% of the artwork and holds
  at two window sizes (measured against the link's true position, 71.5%–88.2% horizontally);
  clicking it opens a new tab to the repo and leaves the screen up; clicking elsewhere dismisses;
  Escape dismisses; reopen from "About Twine121" works; the new "AI Use Disclaimer" toolbar button
  opens the dialog. 277 suites / 1965 tests, tsc and eslint clean. (One transient `tag-editor`
  worker failure on the first full run; passes in isolation and on rerun — same pre-existing
  flakiness noted before, unrelated.)
- Next: optional 2× re-export of start.png; commit when ready (still nothing committed on `twine121`).

## 2026-08-15 (TWINE121 startup popup + AI Use Disclaimer)
- Accomplished: new centered startup modal (`src/twine121/about/`) — title TWINE121,
  `start-pose1.png` on the left, what it forks from, links to klembot/twinejs and this fork,
  version/last-updated/based-on facts, GPL-3.0 + not-endorsed-by-Twinery note. A footer link
  opens a second popup, **AI Use Disclaimer**, using `start-nurse.png`: what was built with AI
  assistance (per-story folders, asset manager, Layout designer, Add Image/Sound, test buttons,
  this popup), how the work was directed and reviewed by a human, who is accountable, and why
  disclose. Shows every launch with a "Show this at startup" checkbox (new `showTwine121Startup`
  pref); reopenable any time via a new "About Twine121" button in the Twine121 toolbar tab.
- Decisions: **Twine121 now carries its own version (v1.0.0, `twine121-info.ts`), separate from
  package.json's 2.12.0** — that number is upstream Twine's and moves on merge, so showing it as
  "the Twine121 version" would be false; the dialog shows both. Bump `version`/`lastUpdated`
  there by hand at release. Disclaimer is about the app only (no course-policy content, per your
  call). Built as a modal shell rather than the app's DialogCard — that's a side panel and can't
  carry a full-height graphic. Art sits on a fixed light plate in both themes because the PNGs
  are black line art on transparency.
- Verified live in a real browser (headless Chrome, isolated profile): both popups render,
  images load, links resolve, Escape/scrim/buttons close, checkbox persists to local storage,
  no auto-open after opting out, reopen from the toolbar works, dark theme and narrow/stacked
  layouts both correct. **The live pass caught a real crash unit tests could not**: the provider
  was mounted outside the app's `<Suspense>` boundary and `useTranslation()` suspends, so the
  app fell into its error boundary on launch — fixed by moving it inside. 32 new tests
  (including a locale-key coverage test, since react-i18next is mocked and would hide typos);
  full suite 277 suites / 1970 tests, tsc and eslint clean.
- Next: confirm you want v1.0.0 as the Twine121 version number, then commit (still nothing
  committed on `twine121`).

## 2026-08-07 (follow-up — fixed Screen Layout crash on existing stories)
- Bug (reported): clicking Screen Layout threw `TypeError: Cannot read properties of undefined
  (reading 'map')`. Cause: `useLayoutTokens` loaded a saved `twine121.json` layout wholesale;
  sidecars saved before this session lack `passageBackgrounds`, so `tokens.passageBackgrounds`
  was undefined and the new tag→image list did `.map` on it. (Older tokens like `alignLeft`
  dodged this only because they're used in truthy checks, not `.map`.)
- Fix: `useLayoutTokens` now merges the saved layout OVER `defaultLayoutTokens()`, so any token
  added after a sidecar was written gets a default instead of undefined — migration-safe for all
  future tokens. Added a `?? []` guard in `generate-css` too. Regression test added (older
  sidecar → passageBackgrounds:[], leftGap:0). 93 layout tests + tsc + eslint clean.
- Restart the app (start:electron rebuilds) to pick up the fix — the crash is in the built bundle.

## 2026-08-07 (Layout Designer — per-tag passage backgrounds + Left Gap)
- Accomplished: two Harlowe-only additions to the Layout Designer. (1) **Per-tag passage
  backgrounds** — a repeatable "tag → image" list; each row emits
  `tw-passage[tags~="<tag>"]{ background-image: linear-gradient(scrim,scrim), url('images/..') }`
  (confirmed from the Harlowe runtime that it puts a `tags` attribute on `tw-passage`; the
  scrim = backgroundColor@50% keeps text legible). (2) **Left Gap** slider on top of the
  existing alignLeft toggle: when Align-Left is on, a gap (px) sets `tw-passage{margin:0 auto 0
  <gap>px}`, and `tw-story{padding-left:0}` is emitted (when no left panel) so gap 0 sits truly
  flush against the window edge; if a left panel is reserved, the gap adds on top of it.
- Files: `layout-tokens.ts` (new `leftGap`, `passageBackgrounds[]` tokens + PassageBackground
  type), `generate-css.ts` (margin/padding + per-tag rules, reusing `hexToRgba`),
  `layout-designer-dialog.tsx` (Left Gap slider + tag/image list reusing the image picker),
  `layout-mock-preview.tsx` (preview honors leftGap), `layout-designer-dialog.css`,
  `en-US.json`. Chapbook shows the existing "not supported" note for both.
- Verified: 92 layout tests (added generate-css cases for gap 0/flush, gap>0, panel+gap,
  per-tag rules + skipping incomplete rows; fixed one pre-existing alignLeft dialog test that
  asserted the managed block before any control change). Web tsc + eslint clean; full suite +
  electron tsc running. Did NOT run a live in-app browser check (budget) — the one external
  fact, Harlowe's `tags` attribute, is confirmed at the source level; offer a live check if wanted.

## KNOWN BUG (logged 2026-08-07, not yet fixed) — Add Sound music on the FIRST node
- Symptom (reported by professor): with the fixed Add Sound wrapper, music placed on the
  **second** passage plays correctly, but music placed on the **very first** passage does
  not. Deferred by the professor — log only, do NOT spend budget chasing it now.
- Likely cause (hypothesis, unverified): the only gesture that can unlock first-passage
  audio is the click that *also navigates away* from the first passage. Our capture-phase
  `onFirstGesture` replays the recorded track on that click, but the same click then drives
  Harlowe to node 2, whose own `<script>SFX.play(...)</script>` runs and likely supersedes
  or stops the just-started node-1 track (different/same sound, or an implicit stop). Net:
  node-1 music has ~no dwell time after the unlocking gesture. Second-node music works
  because the player already interacted (page has user activation) so it plays immediately.
- Directions to try when revisited: (1) don't stop/replace an already-playing track when
  node 2 requests the *same* sound (dedupe by name — skip if that Howl is already playing);
  (2) consider a Harlowe `startup`/`header`-tagged setup passage pattern for opening music;
  (3) or advise authors to start opening music on node 2 after a "Begin" click. Reproduce
  with the real click→navigate flow (not a synthetic keydown, which doesn't navigate).

## 2026-08-07 (Add Sound — Howler-powered SFX/music, both formats · Phase 4 first library)
- Accomplished: new "Add Sound ▾" button in the passage-edit toolbar (beside Add Image)
  opens a "Sound Console" popup — pick/import a sound, Play/Stop, Loop vs Play-once,
  Volume, optional Stop-after-N-seconds — that inserts a format-correct trigger at the
  cursor AND idempotently installs vendored Howler.js core (v2.2.4, MIT) + a thin
  window.SFX wrapper into the story's Story JavaScript. Harlowe →
  `<script>SFX.play('name',{...})</script>`; Chapbook → a custom `{play sound:'name',...}`
  insert registered via engine.extend (guarded so the same block is inert in Harlowe). All
  six verbs work identically in both formats. New `src/twine121/passage-sounds/`; reuses the
  existing sounds-import backend, `isChapbookFormat`, and the layout designer's managed-block
  pattern. Chapbook definitions rely on testing from the startup node (per your call — the
  editor-side "test from any node" injection was designed but deferred).
- Decisions: chose Howler over a hand-rolled wrapper (autoplay-unlock/mobile/overlap); one
  guarded managed block for both formats rather than branching; console uses the proven
  portal+outside-click pattern from the image menu.
- Verified: confirmed from runtime source that both formats run Story JS on load, Harlowe runs
  passage `<script>`, and the Chapbook custom-insert API, before building. 28 new tests + full
  271 suites/1922 tests, both tsc, eslint all clean. A syntax-validity test caught a real
  shipping bug — a plain template literal ate Howler's regex backslashes (`/OPR\/(\d+)/` →
  `/OPR/(d+)/`); re-vendored as a JSON-encoded string and confirmed intact in a real
  production web build's bundle. Real Howler+SFX load in jsdom without error.
- Not done: live audio playback in a running app — same CDP limits as prior features (native
  file picker can't be scripted; autoplay needs a user gesture), so that's your real-hardware
  step. Nothing committed yet (all on `twine121`).
- Next: your live playback check; commit when ready.

## 2026-08-07 (follow-up 3 — fixed Add Sound / Howler in the TEST project)
- Problem: the Add Sound (Howler) system still played nothing in Stories/test even after
  the earlier eager-preload + html5:true fixes and an added autoplay queue. Diagnosed live
  via CDP over file:// on the real test.html: `SFX.play` works perfectly when called during
  a user gesture (played `unity` live), so Howler/paths/loading are fine. The bug was the
  autoplay-unlock QUEUE itself — it decided what to replay from Howler's `playerror` event,
  which races Howler's internal load queue (esp. large files), so on the first real gesture
  it replayed nothing or re-blocked. Confirmed: neither click nor keydown started the queued
  sounds, yet a fresh `SFX.play` inside the same gesture did.
- Fix (`install-sound-library.ts` SFX wrapper): stop relying on `playerror`. Now every play
  requested before the first interaction is recorded (latest per name); on the first
  click/tap/key we stop+replay them fresh inside the gesture (proven reliable). Simpler and
  race-free. Regenerated the managed block in both test.html and _preview.html so the TEST
  project works now (source-of-truth is test.html; _preview regenerates on Test anyway).
- Verified live on the actual test.html: before any interaction both sounds blocked
  ([false,false]); after the first keypress both play and advance ([true,true], seek 2.12),
  no double-play. 29 passage-sounds tests + tsc + eslint clean. Restart notes: any story
  edited with Add Sound from now on gets the fixed wrapper; existing stories need their
  block regenerated (re-click Add Sound, or it was done here directly).

## 2026-08-07 (follow-up 2 — fixed the Cyberpunk story's silent music)
- Diagnosed live (headless Chrome, CDP, real file:// on the actual published story): the
  "Cyberpunk 2088 SP26 v5 - Harlowe" story uses its OWN hand-written `playsound` (not the
  Add Sound/Howler wrapper — 0 `SFX.play` refs). The script, paths, and playback are all
  correct; the silence was purely browser autoplay policy — music starts on the opening
  passage before any click, so `mus.play()` is rejected (NotAllowedError) and the script
  logged "Music blocked" but never retried.
- Fix: added a first-gesture audio-unlock to that story's Story JavaScript (the
  `twine-user-script` block in its .html, app closed): new `_armAudioUnlock` helper, the
  music `.catch` now queues the blocked track (`_pendingMusic`) and arms the unlock, and
  stopmusic/stopsound/stopallsounds clear the pending track. SFX left as-is (already
  gesture-triggered). Verified end-to-end: with real autoplay policy the music is blocked
  + queued on load, then a genuine CDP click starts it (playing, currentTime advancing,
  queue drained). Story script still syntax-valid. Durable — the editor re-emits
  story.script verbatim on save. (Also flagged a pre-existing typo: one cue points at
  sounds/unityx.mp3; the file is unity.mp3.)

## 2026-08-07 (follow-up — fixed silent playback you reported)
- Bug: your test story played no sound. Reproduced live in a real browser over file://
  (how Test/Play opens the preview) via headless-Chrome CDP. Two real causes in the SFX
  wrapper: (1) `define` created the Howl LAZILY on first play, so `preload:true` never ran
  ahead of time — the first play raced an unloaded sound and the deferred play (fired from
  the load callback, outside the click's call stack) silently never started; (2) Howler's
  default Web Audio loads via XHR, which is blocked on file:// (a plain <audio>/media
  element is not — the reason LearnTwine used <audio> tags).
- Fix (`install-sound-library.ts` SFX wrapper): create each Howl EAGERLY in `define`
  (real preload at story start) and force `html5: true` (media-element playback, reliable
  on file://). Verified end-to-end from the actual shipped source over file://: state
  "loaded" at play, 'play' event fires, playing()===true, no errors. 28 passage-sounds
  tests + tsc + eslint still clean.
- Still inherent (not a bug): browsers block autoplay until the player interacts, so a
  sound on the very FIRST passage won't fire until a click/keypress — put audio on a
  passage reached via a link, or after a "Begin" click. Restart the app (start:electron
  rebuilds) to pick up the fix.

## 2026-08-06 (Phase 3 follow-up #4 — pinned "From Start"/"Current" test buttons)
- Accomplished: from your mockup, added two always-visible, high-contrast pill buttons
  (`src/twine121/story-launch/`) to the story-edit toolbar's pinned controls (next to
  Zoom/Undo-Redo), so testing — the highest-frequency author action — never requires
  switching tabs. "From Start" always launches from `story.startPassage`. "Current"
  reads the front id of the open `PassageEditStack` dialog via `DialogsContext` (no new
  state needed — that ordering already existed) and greys out when no passage editor is
  open. Along the way, found and fixed a real latent bug while making "always available"
  true for From Start: the Delete/Backspace hotkey in `delete-passages-button.tsx` bypassed
  the button's own disabled guard, so selecting the start passage and hitting Delete could
  silently orphan `story.startPassage`. Fixed by having the hotkey handler check the same
  guard the button already enforces.
- Verified live via CDP: button enable/disable transitions on opening/closing a passage
  editor, Current launches the focused passage (confirmed `startnode` in the generated
  preview HTML matches the open passage's `pid`), and the hotkey fix blocks deleting the
  start passage while still allowing normal passage deletion. Also 268/268 test suites and
  `tsc --noEmit` pass.
- Incident, self-caught and corrected: first verification attempt tried to isolate the
  Electron run by setting `HOME` to a scratch dir before launch — this **did not work**
  (Electron resolves `documents` via a native macOS API, not the `HOME` env var), so the
  app briefly ran against your real `~/Documents/Twine121` library: it wrote one disposable
  `_preview.html` into the real `test` story folder (removed) and ran its normal
  auto-backup/prune cycle a cycle early (nothing lost — pruned entry was itself just an
  older auto-backup). Caught it by reading the electron log before proceeding further,
  stopped, reported it to you in full rather than continuing or minimizing it. Rebuilt
  verification using a real isolation mechanism instead: `story-directory.ts` already
  supports `storyLibraryFolderPath`/`backupFolderPath` app prefs settable via CLI args
  (`--storyLibraryFolderPath=...`), which Electron actually honors, no source changes
  needed. Reran all live checks against a copied story in a genuinely separate scratch
  folder; confirmed nothing touched the real library the second time.
- Decisions: kept the existing Build-tab Test/Play and Passage-tab "Test From Here"
  buttons in place — not removed, per earlier discussion, since you hadn't asked for that.
- Next: no open items from this feature. Still nothing committed to git — all Phase 0-3
  work plus this session's changes remain uncommitted on the `twine121` branch, awaiting
  your go-ahead. Phase 4 (curated JS library catalog) is still next up when you're ready;
  it starts with a ~30 min spike testing whether Harlowe/Chapbook execute multiple
  `<script role="script">` tags.

## 2026-08-05 (Phase 3 follow-up #3 — "Add Image" toolbar button in the passage editor)
- Accomplished: after you reported the crash-fixed right-click menu still didn't open on
  your real hardware right-click, you proposed (with a screenshot) putting an "Add Image"
  button directly in the passage editor's own toolbar instead. Built it: new
  `AddPassageImageButton` reuses the existing, already-proven `MenuButton` dropdown
  (rather than a custom popup), wired into `PassageToolbar` between Rename and Test From
  Here. Clicking it shows the same four alignment options (Anchor, Float Left, Float
  Right, Centered); picking one opens the native file picker and inserts the image HTML.
- Improvement over the original design, not just a relocation: because the passage
  toolbar already holds the passage's live CodeMirror `editor` instance, images now
  insert **at the cursor position** via `editor.replaceSelection()` instead of always
  being appended to the end of the passage text (a known limitation of the right-click
  version, which could open on a passage that wasn't even being edited).
- Verified live end-to-end via CDP against an isolated `/tmp` story library (never your
  real folder): created a story, selected its passage, opened the passage editor,
  confirmed "Add Image" renders in the toolbar, clicked it, confirmed all four alignment
  options appear, clicked one, confirmed the native file picker opens and the renderer
  stays fully responsive afterward (no crash) — same click-through limitation as before
  means the picker itself can't be scripted, but everything up to and through triggering
  it is now confirmed working. Full regression also clean: 266 suites / 1862 tests,
  lint, and both electron + web `tsc --noEmit`.
- Open question for you, not resolved unilaterally: the right-click menu on the passage
  card still exists in the codebase as a second entry point to the same feature, but its
  reliability on real hardware is now in doubt (crash fixed, but the popup-not-opening
  report came after that fix, on a real right-click, and was never independently
  reproduced). The toolbar button doesn't have that risk — it's a normal button click.
  Worth deciding whether to keep right-click as a redundant/optional path, or drop it and
  make the toolbar button the only entry point.
- Next: awaiting your decision on the right-click entry point above. Phase 4 (curated JS
  library catalog) remains the last planned phase. Nothing new committed to git yet.

## 2026-08-05 (bug fix — right-click menu crashed the app on selection)
- Accomplished: fixed a real crash in the just-shipped right-click "Add Image" menu,
  found after you reported the popup was missing. Root cause: `PassageImageMenu` closed
  itself via a plain `document.addEventListener('click', ...)` at the bubble phase,
  which raced React 16's own document-level synthetic event delegation for the *same*
  click on an alignment button--both paths tried to close/unmount the portaled menu at
  once, throwing `NotFoundError: Failed to execute 'removeChild' on 'Node'` and dropping
  the whole app into its error boundary ("Something went wrong and Twine can't
  continue"). That crash, not a rendering bug, is almost certainly what read as "the
  popup is missing." Fix: moved outside-click detection to a capture-phase `mousedown`
  listener that checks `contains()` against a ref on the menu itself--outside presses
  close immediately there and never race a button's own onClick, since exactly one path
  ever calls onClose() per interaction now.
- Verified live: reproduced the exact crash first (real hardware click via CDP's Input
  domain, not a scripted DOM event--jsdom-based unit tests never exercise this race,
  which is why the original test suite passed despite the bug), confirmed the same
  interaction after the fix leaves the app fully functional and closes the menu cleanly.
  Tests updated to match the new mousedown-based mechanism and to assert onClose fires
  exactly once, not just "at least once."
- Open item, not yet resolved: while debugging, CDP's simulated hardware right-click
  didn't reliably reach the passage card's onContextMenu handler the same way a
  scripted `dispatchEvent()` call does, even when landing on a genuine child of the
  card. Couldn't fully determine whether that's purely a limitation of driving
  Electron's remote debugging protocol (most likely, given real OS right-click input
  doesn't route through CDP's Input domain the same way) or a hint of something else
  format/input-method specific (trackpad two-finger-tap vs. mouse vs. Ctrl+click all
  register as "right-click" on macOS but could plausibly differ at the edges). Asked
  you to retest with the crash fix in place--if the popup still doesn't appear after
  this, that's the next thing to chase, with your exact input method as a starting
  clue.
- Next: awaiting your retest. Phase 4 (curated JS library catalog) still the last
  planned phase after this settles. Nothing new committed to git yet.

## 2026-08-05 (Phase 3 follow-up #2 — right-click "Add Image" on passage cards)
- Accomplished: right-click any passage card → a popup with four options (Anchor,
  Float Left, Float Right, Centered) → native file picker → chosen image(s) get
  format-agnostic `<img>` HTML appended to that passage's text, showing up in the
  text editor immediately (whether or not it's currently open). Supports "1 or more"
  naturally since the underlying file picker already allows multi-select — each
  chosen file gets its own line with the same alignment. New
  `src/twine121/passage-images/`: `alignedImageSnippet()` (pure), `useAddPassageImage`
  (hook wrapping import + undoable dispatch), `PassageImageMenu` (portal-rendered
  positioned popup). Threaded a new optional `onAddImage` prop through
  PassageCard → PassageCardGroup → PassageMap → MarqueeablePassageMap →
  story-edit-route (undefined outside Electron, which hides the feature rather than
  showing a broken action). 17 new tests, full suite 1855 passing, lint and both tsc
  configs clean.
- Decisions: tested live (not assumed) whether raw HTML with inline styles
  (`style="float:left"` etc.) actually renders in Chapbook passages before building
  anything — it does, Chapbook doesn't strip or escape it. That meant no format
  branching was needed for this feature at all, simpler than the earlier anchor-image
  work. "Anchor" alignment reuses the exact `class="scene"` markup the Images & Sounds
  panel's "Insert as Anchor" already produces (not a second competing mechanism), so
  it still respects the Layout Designer's Anchor Image Gap control; the other three
  alignments are plain per-image inline styles, deliberately not run through the
  Layout Designer since they're a one-image choice, not a story-wide setting. New
  images append to the end of the passage's text (no cursor-position targeting) since
  the menu can open on a passage that isn't even open for editing. Popup renders via
  a React portal straight into document.body--confirmed live that the passage map's
  CSS transform (for zoom) would otherwise make position:fixed math resolve against
  the wrong ancestor, not the viewport.
- Verified live: right-clicked a real passage card, confirmed the menu appears with
  the correct four labels, confirmed via computed styles that it's a genuine
  document.body child using position:fixed (not trapped by the zoom transform), and
  confirmed outside-click closes it. Did not click through into the native file
  picker live (same constraint as Phase 1's asset import testing--no way to drive an
  OS-native dialog via CDP without risking a hang); that leg of the flow is instead
  verified against the real Redux reducer and updatePassage action creator (not
  mocked) in the automated suite.
- Next: Phase 4 (curated JS library catalog) still the last planned phase. Nothing new
  committed to git yet.

## 2026-08-05 (Phase 3 follow-up — per-passage anchor images)
- Accomplished: added the anchor-image feature you asked for after testing Phase 3 —
  each passage can now carry its own image that the following text positions itself
  below, with a tunable gap. Reuses LearnTwine Ch. 7's own verified `class="scene"`
  convention rather than inventing new markup. New "Anchor Image Gap" slider in Screen
  Layout (placed where you circled it, right under Font) generates
  `tw-passage img.scene { display:block; max-width:100%; margin:0 auto <gap>px; }` in
  the managed stylesheet block. New "Insert as Anchor" button next to each image in
  Images & Sounds copies format-aware markup to the clipboard: Harlowe
  `<img class="scene" src="...">`, Chapbook `{embed image: '...', alt: '...'}` (Ch. 7's
  own verified Chapbook insert). 21 new tests, full suite 1834 passing, lint and both
  tsc configs clean.
- Decisions: confirmed with you first that this was per-passage (a different image per
  scene) rather than one story-wide image, since the two readings meant materially
  different implementations. Chapbook has no verified per-image spacing config key, so
  the gap control shows the same "Chapbook doesn't support this" note as the other
  Harlowe-only controls — the insert-as-anchor snippet still works there (via
  Chapbook's own `{embed image}`), just without gap control. Kept the anchor image's
  own sizing (block, max-width 100%, centered) fixed rather than adding a
  frame/border token — matches exactly what was asked, no scope creep.
- Verified live: set the gap to a distinctive 77px in the real running app, confirmed
  the exact value flowed into the generated Story Stylesheet, then inserted the
  class="scene" markup into a real passage, hit Test From Here, and confirmed the
  generated preview file contains both the image markup and the matching CSS rule
  together with a real image file at the referenced path.
- Next: Phase 4 (curated JS library catalog) still the last planned phase. Nothing new
  committed to git yet.

## 2026-08-05 (Phase 3 — reprioritized ahead of Phase 2)
- Accomplished: Phase 3 (visual layout designer) complete and verified live. Per your
  instruction to prioritize creation over upload (the SCAD Web Uploader tool already
  covers upload — see the reprioritization note below), skipped straight to the
  designer. New `src/twine121/layout/`: preset picker (Visual Novel/Centered
  Book/Sidebar/Full-Bleed) + tunable tokens (font, text size, text/background/link
  color, stage width, dialogue box position/height/padding/opacity, backdrop image
  picked from the story's own images/) over a live mock preview. "Screen Layout"
  toolbar button added next to Stylesheet/Images & Sounds. 76 new tests, all passing;
  full suite 1824/1889; lint and both tsc configs clean.
- **Major discovery, changes the plan's premise:** re-reading LearnTwine's Ch. 7 (the
  plan's own cited source) showed Chapbook doesn't use CSS for this at all — it's
  styled via `config.style.*` key/value lines in the story's **first passage's vars
  section**, a completely different edit target than Harlowe's Story Stylesheet, not
  just a different CSS selector as the original plan assumed. Built both paths for
  real: Harlowe gets generated CSS merged into a managed block at the *top* of the
  stylesheet (discovered mid-build that `@import` must precede every other CSS rule,
  so "append" from the original plan text would have silently broken font loading —
  changed to prepend); Chapbook gets managed `config.style.*` lines merged into the
  start passage's vars section by exact key match, leaving hand-written vars/story
  text untouched, no comment-marker syntax invented. `MANAGED_CHAPBOOK_KEYS` is a
  closed, source-verified list (googleFont, page.font, page.color, backdrop,
  page.verticalAlign, page.link.color) — nothing added without a citation in
  LearnTwine's content. Two font entries (Cinzel/Creepster Chapbook `page.font`
  values) extrapolate the verified `Name/fallback size` pattern to fonts LearnTwine
  only showed on the Harlowe side — flagged as worth a real-Chapbook check later,
  same as press-start-2p/courier-prime (both verified exact).
- Decisions: stage max-width, dialogue box height/padding/opacity, and backdrop
  *image* have no verified Chapbook config equivalent (backdrop only takes a color,
  per LearnTwine Ch. 2's explicit "honest limit") — rather than fabricate a workaround,
  the dialog shows a "Chapbook doesn't support this" note next to those controls
  instead of hiding them, matching the book's own "guide, don't block" + honest-limits
  teaching style. `useLayoutTokens` only writes to the story/passage when a control is
  actually changed, never just from opening the dialog — avoids silently stomping
  hand-written CSS the moment someone views the panel. Found and fixed a real bug
  during test-writing: an early version called `dispatch()` inside a `setState`
  updater function, which React can invoke during its render phase (`react-dom` warned
  "Cannot update a component while rendering a different component") — moved the
  dispatch/sidecar-save side effects into the callback body instead.
- Verified live: launched against an isolated test folder, hand-wrote CSS in the real
  Stylesheet dialog, then opened Screen Layout and switched presets — confirmed via
  the Stylesheet dialog afterward that the managed block sat at the top (import first)
  with the new preset's real generated CSS, and the hand-written rule survived
  untouched below it. Closed and reopened the designer — same token values came back
  (not reset to defaults), confirmed both via the UI and by reading the story's
  `twine121.json` sidecar directly off disk. Did not get to live-verify the Chapbook
  vars-section path through the app's own format-switcher UI (couldn't quickly locate
  that control) — that path is instead verified against the *real* Redux reducer and
  `updatePassage` action creator (not mocked) in the automated test suite, which is
  the load-bearing logic either way.
- Next: Phase 4 (curated JS library catalog) is the last planned phase. Phase 2
  (SFTP) stays deprioritized per your call — SCAD Web Uploader
  (`__SCAD/_CLAUDE/_TOOLS/SFTPUPLOADTOOL/`) already covers it as a separate app;
  integrating it into Twine121 is optional future work, not blocking. Nothing new
  committed to git yet.

## 2026-08-04 (Phase 1)
- Accomplished: Phase 1 complete — per-story folders, the preview-path fix, the asset
  manager, and the reference validator, all built and verified live. Each story now
  lives in `Stories/<name>/` with auto-created `images/`+`sounds/` (created on first
  save via `ensureStoryAssetFolders()`), plus a `twine121.json` sidecar for future
  phases. `loadStories()`/`saveStoryHtml()`/`renameStory()`/`deleteStory()` all rewritten
  around the per-story folder; rename moves the whole folder, delete trashes the whole
  folder. One-time flat→folder migration (`migrateStoriesToFolders()`) runs at startup,
  guarded by a `storiesMigratedToFolders` app pref, after the existing
  `backupStoryDirectory()` call. Play/Test/Proof preview (`openStoryPreview()`, was
  `openWithScratchFile()`) now writes `_preview.html` inside the story's own folder
  instead of a shared Scratch/ folder — this is the fix for the broken-relative-image
  bug found during planning. New `src/twine121/assets/` (renderer): `StoryAssetsDialog`
  (list/import/reveal/delete/insert, wired into the Story toolbar tab as "Images &
  Sounds"), `checkAssetReferences()` (scans passage text + stylesheet for `src=`/CSS
  `url()` references, flags ones that won't resolve, surfaced as a non-blocking
  checklist inside the same dialog — hosted http(s)/data: URLs always pass). New
  main-process files: `story-assets.ts`+`.types.ts`, `story-sidecar.ts`+`.types.ts`,
  6 new IPC channels. 24 new/updated Jest suites, all passing; full project suite
  1768/1834 passing (1 pre-existing flaky drag-selection test, unrelated, confirmed
  passes in isolation); lint clean; both tsc configs clean.
- Decisions: Per your instruction, explicitly did NOT add any import path for existing
  stock-Twine stories from `~/Documents/Twine/` — Twine121 only migrates its own old flat
  layout. "Insert" copies plain `<img src="...">`/`<audio controls src="...">` HTML to
  the clipboard rather than inserting at a passage's CodeMirror cursor — the asset dialog
  is a story-level dialog with no access to whichever passage editor happens to be open
  (no global editor-ref registry exists anywhere in this codebase), and raw HTML tags
  are format-agnostic and match what LearnTwine's Sound & Image chapter already teaches,
  avoiding any risk of fabricating Harlowe/Chapbook macro syntax. `ensureStoryAssetFolders()`
  lives in `story-file.ts` (triggered on save), not `story-directory.ts` as the plan's
  pre-code-read draft assumed — `story-directory.ts` only manages the root library
  folder and has no access to individual `Story` objects. Split `StoryAssetKind`/
  `StoryAsset`/`StorySidecar` into sibling `.types.ts` files (matching the existing
  `stories.types.ts` convention) so shared/renderer code importing them doesn't pull
  `electron`/`fs-extra` runtime imports into the web bundle.
- Verified live (not just unit tests): launched the real Electron app against an
  isolated test Documents folder (never touched the professor's real
  `~/Documents/Twine121/Stories`), driven via Chrome DevTools Protocol. Confirmed:
  flat-file migration into `Stories/<name>/<name>.html` + `images/`+`sounds/`; new-story
  creation produces the same layout; a real `<img src="images/test.png">` passage
  reference resolved correctly in the generated `_preview.html` sitting next to the
  actual image file (the core bug fix); rename moves the entire folder; the Images &
  Sounds dialog lists real files placed directly on disk and its Delete button removes
  the file and live-refreshes the list with no manual reopen needed. One environmental
  slip caught and fixed mid-verification: the first launch didn't override
  `backupFolderPath`, so `backupStoryDirectory()` wrote one harmless backup snapshot to
  the real `~/Documents/Twine121/Backups/` — caught, isolated with `--backupFolderPath`
  on relaunch, and the stray snapshot removed afterward. Clipboard read/write
  (Insert button) couldn't be verified live because CDP-driven automation doesn't hold
  real OS window focus, which Chromium's Clipboard API requires — covered instead by
  the unit tests' mocked clipboard.
- Next: Awaiting go-ahead for Phase 2 (SFTP upload). Still need from you: the SCAD
  server hostname, protocol, auth method, per-student remote path, and public URL
  pattern — Phase 2 can start on a generic profile without these, but the "SCAD" preset
  can't be filled in until supplied. Nothing committed to git yet on the `twine121`
  branch — all Phase 0+1 work is unstaged/uncommitted, awaiting your go-ahead to commit.

## 2026-08-04 (Phase 0)
- Accomplished: Phase 0 complete. Forked klembot/twinejs (v2.12.0, `develop` branch) to
  github.com/ProfChiu/twinejs, cloned into Apps/Twine121/, working branch `twine121`
  created with `upstream` remote wired for future merges. Rebranded to Twine121
  (package.json name/productName, electron-builder appId/artifact names, `common.appName`
  locale key). `npm install` clean (1588 packages). `npm run start:electron` launches
  successfully — verified via live process tree (main + renderer + GPU processes), not
  just log output. Confirmed the rebrand took effect end-to-end: app created
  `~/Documents/Twine121/Stories/` and `~/Documents/Twine121/Backups/` on first run.
- Decisions: Kept `electron.storiesDirectoryName`/`scratchDirectoryName` locale keys
  unchanged ("Stories"/"Scratch") — only `common.appName` needed to change, since both
  folder names are built as `Documents/<appName>/<dirName>`. Did not run `npm audit fix`
  on the 86 pre-existing vulnerabilities in upstream's pinned dependency tree — fixing
  could silently bump majors and break the build; out of scope for a baseline-verification
  phase. Added `Apps/Twine121/` to the parent GAME121 `.gitignore` since it's a separate
  nested git repo.
- Next: Awaiting go-ahead to start Phase 1 (per-story `images/`+`sounds/` folders, the
  scratch-file preview fix, sidecar `twine121.json`, asset import/insert dialog). Also
  still open from plan review: whether Twine121 should one-time-import existing stories
  from stock Twine's `~/Documents/Twine/` folder, not just migrate its own old layout.
