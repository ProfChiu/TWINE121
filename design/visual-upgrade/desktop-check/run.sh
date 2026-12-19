#!/bin/bash
# Builds Twine121 into a temporary folder and runs a check on that copy.
# It never touches dist/, electron-build/, or real stories, so it is safe to
# use while the professor's own copy of Twine121 is open.
#
#   bash design/visual-upgrade/desktop-check/run.sh WORK_FOLDER [CHECK.js]
#
# WORK_FOLDER is a scratch folder outside the project. Pictures are saved in
# WORK_FOLDER/shots.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; root="$(cd "$here/../../.." && pwd)"
[ -n "${1:-}" ] || { echo "Give a scratch folder."; exit 1; }
mkdir -p "$1"; work="$(cd "$1" && pwd)"; check="${2:-$here/check.js}"
case "$work/" in "$root"/*) echo "Use a folder outside the project."; exit 1;; esac
mkdir -p "$work/app" "$work/shots"
cp "$here/wrapper.js" "$work/"; cp "$root/package.json" "$work/app/"; ln -sfn "$root/node_modules" "$work/app/node_modules"
cd "$root"
npx vite build --outDir "$work/app/renderer" --emptyOutDir >"$work/renderer.log" 2>&1 & renderer=$!
npx tsc --project tsconfig.electron.json --outDir "$work/app/main" >"$work/main.log" 2>&1 & main=$!
built=0; wait $renderer || built=1; wait $main || built=1
[ $built = 0 ] || { tail -20 "$work/renderer.log" "$work/main.log"; exit 1; }
node "$check" "$root" "$work"
