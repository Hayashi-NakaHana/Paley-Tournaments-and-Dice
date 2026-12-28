# 1163 dice with 111 faces each

[Face labels](dice-1163x111.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/1163x111/dice-1163x111.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Seven players · Paley tournament of order 1163

Each die has **54 pairs of faces and three middle faces**. Moving to the next die shifts every offset by one modulo 1163. Within each pair, the low label and the high label move in opposite directions by the same amount. The three middle labels also have a constant sum.

The [construction notes](../../src/dice/cyclic/) explain the cyclic method for 3947 dice. This table uses 54 offsets and two rankings of those offsets. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 1163`, `k = 54` and `H = 581`. The first line gives the number of pairs and the search loss (zero). Each remaining line gives one triple `u r s`. Use residues from 0 to 1162.

1. For die `i` and each triple, set `v = (i + u) mod p`. Take the two labels `k*v + k − r` and `111*p − k*v − s`.
2. Set `z = (−i) mod p`. Add `k*p + 1 + z`, `k*p + p + 1 + ((z + H) mod p)` and `k*p + 3*p − ((2*z) mod p)`.
3. Sort the 111 labels in increasing order.

```text
54 0
275 19 12
828 39 36
326 5 18
520 26 22
257 0 8
800 47 33
670 35 53
815 38 38
280 11 13
369 29 27
600 33 34
461 16 32
298 2 14
341 32 10
491 41 4
732 23 29
753 48 46
241 25 1
334 31 28
836 21 49
594 27 43
539 34 26
636 18 37
348 20 25
499 44 31
358 45 19
570 49 17
157 8 50
748 7 45
253 1 41
551 46 16
812 10 44
343 36 15
261 37 2
709 52 23
630 6 24
803 14 51
11 51 11
1027 12 39
448 43 9
959 24 6
533 30 30
245 28 5
442 15 47
340 17 21
333 40 20
797 3 35
696 22 40
209 9 52
811 42 7
519 50 0
469 13 42
749 4 48
760 53 3
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 1,163 |
| Faces per die | 111 |
| Labels, each used exactly once | 1 to 129,093 |
| Sum on every die | 7,164,717 |
| Mean on every die | 64,547 |
| Unordered pairs checked | 675,703 |
| Equally likely outcomes per pair | 12,321 |
| Least winning probability | 6161/12321 ≈ 50.00405811% |
| Greatest winning probability | 6164/12321 ≈ 50.02840679% |
| Pairs reversed by column voting | 303,011 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 1163 is a nonzero square. This construction gives an upper bound of 111 faces per die.

For example, die 0 beats die 933 in 6,161 outcomes and loses in 6,160. Comparing only the same positions in the sorted rows would give die 0 just 54 wins in 111 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 111 space-separated integers up to the next header. The IDs range from 0 to 1162. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 1163;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-1163
./build/verify-1163 111 Dice/1163x111/dice-1163x111.txt
```

The pipeline sets the order to 1163 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
