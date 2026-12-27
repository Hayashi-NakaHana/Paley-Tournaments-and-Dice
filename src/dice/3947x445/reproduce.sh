#!/bin/sh
set -eu
cd "$(dirname "$0")"
root=../../..
table="$root/Dice/3947x445/dice-3947x445.txt"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
c++ -O3 -std=c++17 build.cpp -o "$tmp/build"
"$tmp/build" 445 826 <order.txt >"$tmp/table"
cmp "$table" "$tmp/table"
echo "PASS. Regenerated the complete table from the order of face labels."
