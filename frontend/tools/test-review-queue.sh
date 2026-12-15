#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
queue_test_dir="$(mktemp -d)"
trap 'rm -rf "$queue_test_dir"' EXIT
./node_modules/.bin/tsc src/app/features/reviews/review-queue.ts src/app/features/reviews/review-session.ts --rootDir src/app/features --outDir "$queue_test_dir" --module commonjs --target ES2022 --skipLibCheck --strict
node tools/test-review-queue.cjs "$queue_test_dir"
