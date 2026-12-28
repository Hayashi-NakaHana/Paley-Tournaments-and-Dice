# 199 dice with 25 faces each

[Face labels](dice-199x25.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/199x25/dice-199x25.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 199

Each die has **23 faces from permutations and two balancing faces**. Each multiplier orders all 199 dice once. The sum of a die's ranks determines where its first balancing face goes. Placing the second balancing faces in reverse order gives every die the same sum. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 199`. The first number is the number of permutations, `n = 23`. The next 23 numbers are their multipliers, in order.

1. For each multiplier `a`, list all die IDs in increasing order of `(−a*i) mod p`. Use residues from 0 to 198. These residues are the zero-based ranks of die `i`.
2. For each die, sum its 23 ranks to obtain `S`. The multipliers sum to a multiple of `p`, so `S/p` is an integer. Insert one extra copy of the die ID after exactly `n − S/p` complete lists. At each boundary, insert IDs in increasing order.
3. Append the inserted IDs in reverse order of insertion. Number all positions from 1. The positions occupied by an ID are the face labels of that die.

```text
23 33 7 4 125 188 178 184 63 1 117 72 35 122 115 98 121 114 32 47 91 10 180 53
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 199 |
| Faces per die | 25 |
| Labels, each used exactly once | 1 to 4,975 |
| Sum on every die | 62,200 |
| Mean on every die | 2,488 |
| Unordered pairs checked | 19,701 |
| Equally likely outcomes per pair | 625 |
| Least winning probability | 313/625 ≈ 50.08000000% |
| Greatest winning probability | 317/625 ≈ 50.72000000% |
| Pairs reversed by column voting | 3,163 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 199 is a nonzero square. This construction gives an upper bound of 25 faces per die.

For example, die 6 beats die 51 in 313 outcomes and loses in 312. Comparing only the same positions in the sorted rows would give die 6 just 9 wins in 25 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 25 space-separated integers up to the next header. The IDs range from 0 to 198. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 199;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-199
./build/verify-199 25 Dice/199x25/dice-199x25.txt
```

The pipeline sets the order to 199 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
