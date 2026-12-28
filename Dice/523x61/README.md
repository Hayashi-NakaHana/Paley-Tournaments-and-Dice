# 523 dice with 61 faces each

[Face labels](dice-523x61.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/523x61/dice-523x61.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 523

Each die has **29 pairs of faces and three middle faces**. Moving to the next die shifts every offset by one modulo 523. Within each pair, the low label and the high label move in opposite directions by the same amount. The three middle labels also have a constant sum.

The [construction notes](../../src/dice/cyclic/) explain the cyclic method for 3947 dice. This table uses 29 offsets and two rankings of those offsets. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 523`, `k = 29` and `H = 261`. The first line gives the number of pairs and the search loss (zero). Each remaining line gives one triple `u r s`. Use residues from 0 to 522.

1. For die `i` and each triple, set `v = (i + u) mod p`. Take the two labels `k*v + k − r` and `61*p − k*v − s`.
2. Set `z = (−i) mod p`. Add `k*p + 1 + z`, `k*p + p + 1 + ((z + H) mod p)` and `k*p + 3*p − ((2*z) mod p)`.
3. Sort the 61 labels in increasing order.

```text
29 0
353 6 3
286 2 26
413 3 12
30 16 20
22 15 19
95 26 16
44 25 15
73 24 8
508 7 17
72 23 18
498 11 14
11 18 10
482 19 9
356 0 5
78 22 24
515 13 11
335 10 2
495 8 7
367 12 4
336 17 0
304 4 28
415 27 13
57 21 22
48 28 6
66 1 23
492 20 1
17 5 25
100 14 27
52 9 21
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 523 |
| Faces per die | 61 |
| Labels, each used exactly once | 1 to 31,903 |
| Sum on every die | 973,072 |
| Mean on every die | 15,952 |
| Unordered pairs checked | 136,503 |
| Equally likely outcomes per pair | 3,721 |
| Least winning probability | 1861/3721 ≈ 50.01343725% |
| Greatest winning probability | 1863/3721 ≈ 50.06718624% |
| Pairs reversed by column voting | 58,893 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 523 is a nonzero square. This construction gives an upper bound of 61 faces per die.

For example, die 105 beats die 25 in 1,862 outcomes and loses in 1,859. Comparing only the same positions in the sorted rows would give die 105 just 29 wins in 61 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 61 space-separated integers up to the next header. The IDs range from 0 to 522. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 523;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-523
./build/verify-523 61 Dice/523x61/dice-523x61.txt
```

The pipeline sets the order to 523 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
