# 991 dice with 99 faces each

[Face labels](dice-991x99.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/991x99/dice-991x99.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 991

Each die has **48 pairs of faces and three middle faces**. Moving to the next die shifts every offset by one modulo 991. Within each pair, the low label and the high label move in opposite directions by the same amount. The three middle labels also have a constant sum.

The [construction notes](../../src/dice/cyclic/) explain the cyclic method for 3947 dice. This table uses 48 offsets and two rankings of those offsets. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 991`, `k = 48` and `H = 495`. The first line gives the number of pairs and the search loss (zero). Each remaining line gives one triple `u r s`. Use residues from 0 to 990.

1. For die `i` and each triple, set `v = (i + u) mod p`. Take the two labels `k*v + k − r` and `99*p − k*v − s`.
2. Set `z = (−i) mod p`. Add `k*p + 1 + z`, `k*p + p + 1 + ((z + H) mod p)` and `k*p + 3*p − ((2*z) mod p)`.
3. Sort the 99 labels in increasing order.

```text
48 0
4 28 31
912 7 12
866 12 3
366 34 36
940 24 22
347 22 47
355 32 41
883 9 8
173 18 20
358 47 14
261 29 38
981 26 0
134 8 40
354 33 19
361 43 33
934 10 6
160 31 7
215 25 24
391 45 30
913 21 9
99 36 27
258 16 29
955 40 26
18 41 21
223 46 10
7 30 2
112 14 34
58 42 11
939 38 5
956 11 28
293 19 43
771 0 23
331 27 16
182 44 4
982 17 17
862 23 15
161 13 44
462 39 18
881 20 25
317 15 46
691 5 32
791 35 1
819 1 35
968 37 13
831 2 37
906 4 45
922 3 39
313 6 42
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 991 |
| Faces per die | 99 |
| Labels, each used exactly once | 1 to 98,109 |
| Sum on every die | 4,856,445 |
| Mean on every die | 49,055 |
| Unordered pairs checked | 490,545 |
| Equally likely outcomes per pair | 9,801 |
| Least winning probability | 4901/9801 ≈ 50.00510152% |
| Greatest winning probability | 4903/9801 ≈ 50.02550760% |
| Pairs reversed by column voting | 218,495 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 991 is a nonzero square. This construction gives an upper bound of 99 faces per die.

For example, die 0 beats die 921 in 4,901 outcomes and loses in 4,900. Comparing only the same positions in the sorted rows would give die 0 just 48 wins in 99 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 99 space-separated integers up to the next header. The IDs range from 0 to 990. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 991;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-991
./build/verify-991 99 Dice/991x99/dice-991x99.txt
```

The pipeline sets the order to 991 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
