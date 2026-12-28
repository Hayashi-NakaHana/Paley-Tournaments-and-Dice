# 2003 dice with 173 faces each

[Face labels](dice-2003x173.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/2003x173/dice-2003x173.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 2003

Each die has **85 pairs of faces and three middle faces**. Moving to the next die shifts every offset by one modulo 2003. Within each pair, the low label and the high label move in opposite directions by the same amount. The three middle labels also have a constant sum.

The [construction notes](../../src/dice/cyclic/) explain the cyclic method for 3947 dice. This table uses 85 offsets and two rankings of those offsets. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 2003`, `k = 85` and `H = 1001`. The first line gives the number of pairs and the search loss (zero). Each remaining line gives one triple `u r s`. Use residues from 0 to 2002.

1. For die `i` and each triple, set `v = (i + u) mod p`. Take the two labels `k*v + k − r` and `173*p − k*v − s`.
2. Set `z = (−i) mod p`. Add `k*p + 1 + z`, `k*p + p + 1 + ((z + H) mod p)` and `k*p + 3*p − ((2*z) mod p)`.
3. Sort the 173 labels in increasing order.

```text
85 0
1718 4 21
177 52 37
1812 7 27
649 44 71
686 46 62
415 34 59
1843 37 30
1970 19 40
694 64 65
800 66 72
1975 24 41
314 45 52
162 32 43
205 57 49
249 59 51
406 63 50
44 12 55
1419 29 17
734 15 68
1742 39 26
1422 18 25
121 31 42
579 61 67
233 41 57
550 40 84
1881 42 35
349 71 39
1833 9 54
73 50 2
1827 5 34
767 28 80
342 69 47
762 36 76
1365 38 3
1844 23 45
1160 56 56
1990 25 60
1898 48 12
244 62 18
164 70 10
668 17 44
282 60 24
750 55 20
1613 35 9
253 43 22
487 16 61
97 49 32
1145 72 29
413 22 82
1835 14 64
231 53 23
166 51 15
457 65 28
1918 30 48
725 74 46
526 82 36
575 73 31
1713 58 1
923 26 75
518 8 63
1915 54 4
479 20 70
755 33 38
952 27 58
266 68 13
312 67 19
1960 10 73
682 13 78
965 47 53
1171 75 33
1930 21 66
1425 76 14
1736 78 16
1136 2 81
703 81 7
1987 3 74
1082 79 5
370 1 79
318 84 6
1282 83 8
440 6 83
1772 80 0
911 11 77
507 77 11
1114 0 69
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 2,003 |
| Faces per die | 173 |
| Labels, each used exactly once | 1 to 346,519 |
| Sum on every die | 29,973,980 |
| Mean on every die | 173,260 |
| Unordered pairs checked | 2,005,003 |
| Equally likely outcomes per pair | 29,929 |
| Least winning probability | 14965/29929 ≈ 50.00167062% |
| Greatest winning probability | 14968/29929 ≈ 50.01169434% |
| Pairs reversed by column voting | 906,142 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 2003 is a nonzero square. This construction gives an upper bound of 173 faces per die.

For example, die 61 beats die 0 in 14,965 outcomes and loses in 14,964. Comparing only the same positions in the sorted rows would give die 61 just 85 wins in 173 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 173 space-separated integers up to the next header. The IDs range from 0 to 2002. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 2003;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-2003
./build/verify-2003 173 Dice/2003x173/dice-2003x173.txt
```

The pipeline sets the order to 2003 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
