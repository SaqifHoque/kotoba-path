#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
kana_test_dir="$(mktemp -d)"
trap 'rm -rf "$kana_test_dir"' EXIT
./node_modules/.bin/tsc src/app/shared/kana-input/kana-input.ts src/app/features/learn/answer-checker.ts --rootDir src/app --outDir "$kana_test_dir" --module commonjs --target ES2022 --skipLibCheck --strict
NODE_PATH="$PWD/node_modules" node tools/test-kana-input.cjs "$kana_test_dir"
