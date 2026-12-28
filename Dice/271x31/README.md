# 271 dice with 31 faces each

[Face labels](dice-271x31.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/271x31/dice-271x31.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 271

Each die has **29 faces from permutations and two balancing faces**. Each multiplier orders all 271 dice once. The sum of a die's ranks determines where its first balancing face goes. Placing the second balancing faces in reverse order gives every die the same sum. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 271`. The first number is the number of permutations, `n = 29`. The next 29 numbers are their multipliers, in order.

1. For each multiplier `a`, list all die IDs in increasing order of `(−a*i) mod p`. Use residues from 0 to 270. These residues are the zero-based ranks of die `i`.
2. For each die, sum its 29 ranks to obtain `S`. The multipliers sum to a multiple of `p`, so `S/p` is an integer. Insert one extra copy of the die ID after exactly `n − S/p` complete lists. At each boundary, insert IDs in increasing order.
3. Append the inserted IDs in reverse order of insertion. Number all positions from 1. The positions occupied by an ID are the face labels of that die.

```text
29 129 220 18 41 11 205 228 174 85 39 223 70 40 167 45 151 163 198 106 17 62 265 177 128 136 16 67 100 242
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 271 |
| Faces per die | 31 |
| Labels, each used exactly once | 1 to 8,401 |
| Sum on every die | 130,231 |
| Mean on every die | 4,201 |
| Unordered pairs checked | 36,585 |
| Equally likely outcomes per pair | 961 |
| Least winning probability | 481/961 ≈ 50.05202914% |
| Greatest winning probability | 486/961 ≈ 50.57232050% |
| Pairs reversed by column voting | 5,981 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 271 is a nonzero square. This construction gives an upper bound of 31 faces per die.

For example, die 165 beats die 175 in 481 outcomes and loses in 480. Comparing only the same positions in the sorted rows would give die 165 just 11 wins in 31 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 31 space-separated integers up to the next header. The IDs range from 0 to 270. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 271;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-271
./build/verify-271 31 Dice/271x31/dice-271x31.txt
```

The pipeline sets the order to 271 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
