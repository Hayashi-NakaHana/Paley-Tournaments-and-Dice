# 151 dice with 21 faces each

[Face labels](dice-151x21.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/151x21/dice-151x21.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 151

Each die has **19 faces from permutations and two balancing faces**. Each multiplier orders all 151 dice once. The sum of a die's ranks determines where its first balancing face goes. Placing the second balancing faces in reverse order gives every die the same sum. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 151`. The first number is the number of permutations, `n = 19`. The next 19 numbers are their multipliers, in order.

1. For each multiplier `a`, list all die IDs in increasing order of `(−a*i) mod p`. Use residues from 0 to 150. These residues are the zero-based ranks of die `i`.
2. For each die, sum its 19 ranks to obtain `S`. The multipliers sum to a multiple of `p`, so `S/p` is an integer. Insert one extra copy of the die ID after exactly `n − S/p` complete lists. At each boundary, insert IDs in increasing order.
3. Append the inserted IDs in reverse order of insertion. Number all positions from 1. The positions occupied by an ID are the face labels of that die.

```text
19 22 116 136 43 105 74 80 4 99 42 25 76 138 62 5 118 139 39 36
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 151 |
| Faces per die | 21 |
| Labels, each used exactly once | 1 to 3,171 |
| Sum on every die | 33,306 |
| Mean on every die | 1,586 |
| Unordered pairs checked | 11,325 |
| Equally likely outcomes per pair | 441 |
| Least winning probability | 221/441 ≈ 50.11337868% |
| Greatest winning probability | 224/441 ≈ 50.79365079% |
| Pairs reversed by column voting | 1,794 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 151 is a nonzero square. This construction gives an upper bound of 21 faces per die.

For example, die 119 beats die 8 in 222 outcomes and loses in 219. Comparing only the same positions in the sorted rows would give die 119 just 8 wins in 21 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 21 space-separated integers up to the next header. The IDs range from 0 to 150. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 151;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-151
./build/verify-151 21 Dice/151x21/dice-151x21.txt
```

The pipeline sets the order to 151 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
