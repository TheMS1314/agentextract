#!/usr/bin/env bash
# Execute from the extracted evidence directory with Node 22, npm, Python and git installed.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
python3 "$here/verify_values.py"
out=$(mktemp -d)
echo "Using $out"
git clone -q https://github.com/agentmail-to/agentextract.git "$out/checkout"
cd "$out/checkout"
git checkout --detach 495b7b107b2d408df9cae7fc6db5c9335bd72291
npm ci --no-audit --no-fund
npm run build
mv dist dist-base
git apply --check "$here/agentextract-iso-dates.patch"
git apply "$here/agentextract-iso-dates.patch"
npm run build
npm run typecheck
TZ=UTC node "$here/reproduce.cjs"
TZ=UTC node "$here/bench.cjs" 7 | tee "$out/utc.jsonl"
TZ=America/Los_Angeles node "$here/bench.cjs" 1 > "$out/pacific.jsonl"
TZ=Asia/Kolkata node "$here/bench.cjs" 1 > "$out/india.jsonl"
node_modules/.bin/vitest run --maxWorkers=1 --testTimeout=30000
