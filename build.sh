#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

package="dist/$(node -p "const p = require('./package.json'); p.name + '-' + p.version").tgz"
# A failed build must not leave an older package behind
rm -f "$package"

npm ci
npm test

mkdir -p dist
tar -czf "$package" server.js package.json package-lock.json README.md src public db
echo "Built $package"
