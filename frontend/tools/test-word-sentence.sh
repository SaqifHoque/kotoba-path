#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
sentence_test_dir="$(mktemp -d)"
trap 'rm -rf "$sentence_test_dir"' EXIT
./node_modules/.bin/tsc src/app/features/reading/word-sentence.ts --rootDir src/app/features --outDir "$sentence_test_dir" --module commonjs --target ES2022 --skipLibCheck --strict
node tools/test-word-sentence.cjs "$sentence_test_dir"
