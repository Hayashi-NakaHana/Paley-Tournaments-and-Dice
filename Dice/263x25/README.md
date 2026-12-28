# 263 dice with 25 faces each

[Face labels](dice-263x25.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/263x25/dice-263x25.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 263

Each die has **23 faces from permutations and two balancing faces**. Each multiplier orders all 263 dice once. The sum of a die's ranks determines where its first balancing face goes. Placing the second balancing faces in reverse order gives every die the same sum. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 263`. The first number is the number of permutations, `n = 23`. The next 23 numbers are their multipliers, in order.

1. For each multiplier `a`, list all die IDs in increasing order of `(−a*i) mod p`. Use residues from 0 to 262. These residues are the zero-based ranks of die `i`.
2. For each die, sum its 23 ranks to obtain `S`. The multipliers sum to a multiple of `p`, so `S/p` is an integer. Insert one extra copy of the die ID after exactly `n − S/p` complete lists. At each boundary, insert IDs in increasing order.
3. Append the inserted IDs in reverse order of insertion. Number all positions from 1. The positions occupied by an ID are the face labels of that die.

```text
23 50 64 206 129 178 48 70 207 181 157 153 75 162 249 203 22 179 1 156 122 176 36 69
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 263 |
| Faces per die | 25 |
| Labels, each used exactly once | 1 to 6,575 |
| Sum on every die | 82,200 |
| Mean on every die | 3,288 |
| Unordered pairs checked | 34,453 |
| Equally likely outcomes per pair | 625 |
| Least winning probability | 313/625 ≈ 50.08000000% |
| Greatest winning probability | 317/625 ≈ 50.72000000% |
| Pairs reversed by column voting | 5,659 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 263 is a nonzero square. This construction gives an upper bound of 25 faces per die.

For example, die 57 beats die 12 in 314 outcomes and loses in 311. Comparing only the same positions in the sorted rows would give die 57 just 9 wins in 25 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 25 space-separated integers up to the next header. The IDs range from 0 to 262. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 263;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-263
./build/verify-263 25 Dice/263x25/dice-263x25.txt
```

The pipeline sets the order to 263 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
