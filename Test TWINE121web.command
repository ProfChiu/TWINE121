#!/bin/bash
cd "$(dirname "$0")/dist/TWINE121web"
echo "Starting TWINE121web at http://localhost:3000"
echo "Opening in Chrome..."
echo "Close this window to stop the server."
echo ""
open -a "Google Chrome" "http://localhost:3000"
python3 -m http.server 3000
