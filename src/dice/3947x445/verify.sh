#!/bin/sh
set -eu
cd "$(dirname "$0")"
root=../../..
table="$root/Dice/3947x445/dice-3947x445.txt"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
c++ -O3 -std=c++17 verify.cpp -o "$tmp/verify"
"$tmp/verify" 445 "$table" > "$tmp/actual.json"
cmp "$root/data/verification-3947x445.json" "$tmp/actual.json"
cat "$tmp/actual.json"
