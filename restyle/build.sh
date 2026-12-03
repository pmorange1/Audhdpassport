#!/bin/sh
# One build, one output, two served copies. Needs python3 and Node 20+.
set -e
cd "$(dirname "$0")"
python3 patch.py original-index.html /tmp/gp-build.html
node --expose-internals slim.js /tmp/gp-build.html ../frontend/index.html
cp ../frontend/index.html ../frontend/public/globetrotter-passport-index.html
