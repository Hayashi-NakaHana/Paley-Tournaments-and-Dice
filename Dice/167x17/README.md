# 167 dice with 17 faces each

[Face labels](dice-167x17.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/167x17/dice-167x17.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 167

Each die has **15 faces from permutations and two balancing faces**. Each multiplier orders all 167 dice once. The sum of a die's ranks determines where its first balancing face goes. Placing the second balancing faces in reverse order gives every die the same sum. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 167`. The first number is the number of permutations, `n = 15`. The next 15 numbers are their multipliers, in order.

1. For each multiplier `a`, list all die IDs in increasing order of `(−a*i) mod p`. Use residues from 0 to 166. These residues are the zero-based ranks of die `i`.
2. For each die, sum its 15 ranks to obtain `S`. The multipliers sum to a multiple of `p`, so `S/p` is an integer. Insert one extra copy of the die ID after exactly `n − S/p` complete lists. At each boundary, insert IDs in increasing order.
3. Append the inserted IDs in reverse order of insertion. Number all positions from 1. The positions occupied by an ID are the face labels of that die.

```text
15 58 22 89 84 38 94 27 112 121 126 31 49 32 12 107
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 167 |
| Faces per die | 17 |
| Labels, each used exactly once | 1 to 2,839 |
| Sum on every die | 24,140 |
| Mean on every die | 1,420 |
| Unordered pairs checked | 13,861 |
| Equally likely outcomes per pair | 289 |
| Least winning probability | 145/289 ≈ 50.17301038% |
| Greatest winning probability | 148/289 ≈ 51.21107266% |
| Pairs reversed by column voting | 2,147 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 167 is a nonzero square. This construction gives an upper bound of 17 faces per die.

For example, die 165 beats die 1 in 145 outcomes and loses in 144. Comparing only the same positions in the sorted rows would give die 165 just 6 wins in 17 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 17 space-separated integers up to the next header. The IDs range from 0 to 166. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 167;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-167
./build/verify-167 17 Dice/167x17/dice-167x17.txt
```

The pipeline sets the order to 167 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
