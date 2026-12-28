#!/bin/sh
set -eu
cd "$(dirname "$0")/../../.."
m=${1:-351}
case "$m" in ''|*[!0-9]*) echo "invalid face count" >&2; exit 2;; esac
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
python3 src/dice/cyclic/make_table.py "data/offsets-3947x$m.txt" > "$tmp/table"
cmp "Dice/3947x$m/dice-3947x$m.txt" "$tmp/table"
echo "PASS. Reconstructed all 3947 dice, each with $m faces."
