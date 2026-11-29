#!/bin/sh
# Rebuild the self-hosted Tailwind CSS (pinned CLI version). Run from the repo root.
set -e
cd "$(dirname "$0")/.."
npx --yes tailwindcss@3.4.17 -c tailwind.config.js -i css/input.css -o css/tailwind.css --minify
