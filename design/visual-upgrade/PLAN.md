# Visual upgrade: plan for the next session

Branch `usability`, desktop app only. The layout stays; colors and fonts change.
Direction approved by the professor on 2026-12-19, from
`reference-command-bar.png` with the changes below.

## Decisions (approved)

1. Dark theme from the reference, and it becomes the default. A matching light
   theme stays available for classroom projectors.
2. Orange is only for what is active, selected, or the main action. Icons are
   cream like the text.
3. The small bar above a toolbar button means **the window it opens is open**.
   One color (orange). No bar otherwise.
4. Corner brackets mark the selected tab or toggle, and nothing else.
5. Glow only on From Start. Circuit art only on the start screen.
6. Unavailable buttons fade.
7. Barlow Condensed for toolbars, tabs, window titles, buttons, and passage
   names, slightly larger than today's text. Passage text keeps the font chosen
   in Preferences, and code keeps its monospaced font.
8. Map: navy grid, slightly lighter cards, orange outline on selected passages.
   Tag colors stay color strips; only selection gets an outline.

## Assets (ready)

| File | Use |
|---|---|
| `src/fonts/barlow-condensed-*.woff2` | Weights 400, 500, 600; Latin and Latin Extended. Works offline. |
| `src/fonts/barlow-condensed-LICENSE.txt` | SIL Open Font License. Must ship with the fonts. |
| `theme.css` | Font faces and the `--ui-*` colors for both themes |
| `controls.css` | Each button state: normal, hover, focus, unavailable, main action, selected, window open |
| `graph-paper-dark.svg`, `graph-paper-light.svg` | Map background |
| `circuit-lines.svg` | Start screen background |
| `asset-sheet.html` | All of it on one page; open in a browser |
| `desktop-check/run.sh` | Tests a separate copy of the desktop app |

Text colors measure at least 4.5:1 against their backgrounds, and orange lines
at least 3:1. Recheck if a color changes. These files are not used by the app yet.

## Step 1: sample, then stop for approval

Build `sample.html` here: the real story screen with both toolbar rows, map with
linked passages (one selected, two tagged), a passage editor, and the Images &
Sounds window, with a dark/light switch. Use real labels and Tabler icons. Show a
picture of it and **wait for the professor's yes before Step 2.** This is the only
planned stop.

## Step 2: restyle the app

Keep the new `--ui-*` colors separate from the palette in
`src/styles/colors.css`: `--blue`, `--orange`, and `--green` are also tag and code
colors. Change the interface's uses of blue, not the meaning of blue.

1. **Foundation.** Move the font faces into `src/styles/typography.css` (font
   paths become `../fonts/`) and the `--ui-*` colors into `src/styles/colors.css`.
   Set page background, text, and shadows (`depth.css`).
2. **Buttons and tabs.** `components/control/icon-button-link.css`,
   `components/route-toolbar/route-toolbar.css`,
   `twine121/story-launch/pinned-test-buttons.css`,
   `routes/story-edit/toolbar/zoom-buttons.css`. From Start is filled; Current is
   not. Check the toolbar at 1100px wide.
3. **Window-open bar.** Add a `windowOpen` prop to `IconButton`, set from
   `useDialogsContext().dialogs` by matching `component` (and `storyId`). Buttons
   in `routes/story-edit/toolbar/story/` (Find and Replace, Details, Passage Tags,
   JavaScript, Stylesheet, Images & Sounds, Screen Layout), the library's Story
   Tags and Import, and the app's Preferences and similar. Passage > Edit shows it
   when the selected passage's editor is open. Say it to screen readers too. Add
   tests.
4. **Windows and fields.** `container/dialog-card`, `container/card`,
   `dialogs/context/dialog-window.css`, `text-input`, `text-select`,
   `color-select`, `code-area`, `fuzzy-finder`, `twine121/assets`,
   `twine121/layout`, `twine121/code-editor`.
5. **Map.** `passage-map.css` and the two graph papers, `passage-card.css`,
   `selectable-card.css`, `marquee-selection.css`, link connector styles. The
   start and broken-link markers must stay easy to tell apart.
6. **Tags and code colors.** Look at every tag color and `codemirror-theme.css` on
   the new backgrounds; adjust only what is hard to read. Harlowe's toolbar and
   code colors come from the story format and follow `appTheme`; check, don't edit.
7. **Start screen.** Add the circuit art behind it; keep its own character art.
8. **Default theme.** `store/prefs/defaults.ts` is `system` today; make it `dark`.
   Anyone who has run Twine121 may have `system` saved, so find out what is saved
   and decide how they move over without overriding a theme they picked.

Find leftover blue with:
`grep -rnE 'var\(--(dark-|light-|faint-)?blue' src --include='*.css' --include='*.tsx'`

## Step 3: verify

- `npx tsc --noEmit`, `npx eslint src`, full jest. `marqueeable-passage-map` fails
  on and off without these changes (5 of 12 runs on commit `ada053f7`); fix that
  test first so results can be trusted.
- `bash design/visual-upgrade/desktop-check/run.sh WORK_FOLDER`, with a check that
  covers: both themes on every screen, bars appearing and clearing as windows open,
  close, dock, and collapse, unavailable buttons, keyboard focus, a map with many
  tagged passages, and the fonts loading offline.
- Compare before and after pictures. Commit on `usability` after each verified part.

## Out of scope

Layout changes, the web version, exported stories (students' games keep their own
look), and new installers. Pushing to GitHub needs the professor's yes.
