#!/bin/sh
# Compile once, then count every pair in each requested 3947-die table.
set -eu
cd "$(dirname "$0")/../.."
if [ "$#" -lt 1 ]; then
  echo "usage: sh src/dice/verify.sh FACE_COUNT ..." >&2
  exit 2
fi
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
c++ -O3 -std=c++17 src/dice/verify-pairs.cpp -o "$tmp/verify"
for m in "$@"; do
  case "$m" in ''|*[!0-9]*) echo "invalid face count" >&2; exit 2;; esac
  "$tmp/verify" "$m" "Dice/3947x$m/dice-3947x$m.txt" > "$tmp/actual.json"
  cmp "data/verification-3947x$m.json" "$tmp/actual.json"
  cat "$tmp/actual.json"
done
