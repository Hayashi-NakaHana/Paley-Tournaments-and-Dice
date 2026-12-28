# 71 dice with 11 faces each

[Face labels](dice-71x11.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/71x11/dice-71x11.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 71

Each die has **9 faces from permutations and two balancing faces**. Each multiplier orders all 71 dice once. The sum of a die's ranks determines where its first balancing face goes. Placing the second balancing faces in reverse order gives every die the same sum. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 71`. The first number is the number of permutations, `n = 9`. The next 9 numbers are their multipliers, in order.

1. For each multiplier `a`, list all die IDs in increasing order of `(−a*i) mod p`. Use residues from 0 to 70. These residues are the zero-based ranks of die `i`.
2. For each die, sum its 9 ranks to obtain `S`. The multipliers sum to a multiple of `p`, so `S/p` is an integer. Insert one extra copy of the die ID after exactly `n − S/p` complete lists. At each boundary, insert IDs in increasing order.
3. Append the inserted IDs in reverse order of insertion. Number all positions from 1. The positions occupied by an ID are the face labels of that die.

```text
9 18 16 58 12 4 49 3 10 43
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 71 |
| Faces per die | 11 |
| Labels, each used exactly once | 1 to 781 |
| Sum on every die | 4,301 |
| Mean on every die | 391 |
| Unordered pairs checked | 2,485 |
| Equally likely outcomes per pair | 121 |
| Least winning probability | 61/121 ≈ 50.41322314% |
| Greatest winning probability | 62/121 ≈ 51.23966942% |
| Pairs reversed by column voting | 298 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 71 is a nonzero square. This construction gives an upper bound of 11 faces per die.

For example, die 66 beats die 1 in 61 outcomes and loses in 60. Comparing only the same positions in the sorted rows would give die 66 just 4 wins in 11 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 11 space-separated integers up to the next header. The IDs range from 0 to 70. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 71;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-71
./build/verify-71 11 Dice/71x11/dice-71x11.txt
```

The pipeline sets the order to 71 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
