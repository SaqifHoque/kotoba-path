#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
record_test_dir="$(mktemp -d)"
trap 'rm -rf "$record_test_dir"' EXIT
./node_modules/.bin/tsc src/app/features/associations/subject-study-record.ts src/app/features/reviews/review-queue.ts src/app/features/reviews/review-session.ts --rootDir src/app/features --outDir "$record_test_dir" --module commonjs --target ES2022 --skipLibCheck --strict
node tools/test-subject-record.cjs "$record_test_dir"
