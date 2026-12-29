# 3947 dice with 301 faces each

[Face labels](dice-3947x301.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/3947x301/dice-3947x301.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Eight players · Paley tournament of order 3947

Each die has **149 pairs of faces and three additional faces**. Two sequences of blocks shift the die IDs by 1,580 in opposite directions modulo 3,947. Two short rearrangements correct the comparisons at the ends of the blocks. Six adjacent swaps then give every die the same sum.

This table uses 8 fewer faces per die than the [309-face construction](../3947x309/). GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 3947` and `H = 1973`. The first line gives the block width `k = 149`, step `s = 1580` and shift `c = 340`. Each of the next 149 lines gives `L startL R startR` for one column. Reduce all die IDs modulo `p`.

1. Generate lists A and B separately. Visit integer block indices `q` in increasing order. Within each block, visit the columns in file order. For A, append `L + q*s` when `startL ≤ q < startL + p`. For B, append `R − (q+1)*s` when `startR ≤ q < startR + p`. A column with a negative start contributes an entry before block zero.
2. For `q = 0, …, p−1`, form three lists U, V and W with entries `c − q`, `c + H − q` and `c + (H+1)*(q+1)`, respectively. Concatenate **A, V, B, W, U** in that order.
3. The second data block contains two replacements. Skip the number of entries given at the start of the row, then overwrite the following entries with the remaining IDs on that row. For every `j` in the last block, swap positions `j` and `j+1`, counting from 1. The final positions occupied by an ID are its face labels.

```text
149 1580 340
1123 1 3455 1
3304 0 2594 0
2470 0 1539 0
716 0 3056 0
272 0 2612 0
47 0 3267 0
2691 0 2020 0
363 0 2703 0
377 0 1091 0
1313 0 302 0
751 0 903 0
1875 0 99 0
3243 0 3160 0
131 0 3476 0
1138 0 839 0
1108 0 2260 0
2201 0 1147 0
3345 0 975 0
334 0 747 0
1524 0 2877 0
2788 0 2445 0
1101 0 3069 0
1147 0 1297 0
2363 0 620 0
2478 0 3764 0
960 0 1826 0
903 0 193 0
747 0 1125 0
2414 0 3753 0
944 0 908 0
141 0 1228 0
3829 0 2831 0
639 0 856 0
908 0 3872 0
232 0 1054 0
2331 0 2671 0
1040 0 1084 0
659 0 1900 0
947 0 1171 0
2095 0 2150 0
982 0 1127 0
1033 0 423 0
964 0 1020 0
1629 0 3093 0
1206 0 1392 0
1898 0 976 0
2777 0 964 0
2605 0 2141 0
970 0 1218 0
976 0 2029 0
2028 0 1644 0
2616 0 2743 0
2438 0 1225 0
1059 0 982 0
1669 0 1706 0
1358 0 2098 0
1702 0 1145 0
1765 0 970 0
1199 0 1914 0
3233 0 3068 0
1125 0 1418 0
2914 0 2681 0
1914 0 1199 0
1084 0 2525 0
1127 0 1782 0
1267 0 2193 0
1372 0 1517 0
1145 0 1059 0
2150 0 1929 0
2565 0 2923 0
1623 0 1541 0
1251 0 2465 0
1218 0 2792 0
1958 0 1961 0
1482 0 1623 0
2603 0 1251 0
1541 0 947 0
2327 0 1358 0
2704 0 2605 0
2829 0 209 0
1807 0 1267 0
2923 0 1372 0
2141 0 1482 0
2158 0 1807 0
2743 0 960 0
2895 0 1886 0
2098 0 3183 0
3267 0 944 0
3183 0 2158 0
209 0 1958 0
1517 0 3233 0
1171 0 377 0
1374 0 1040 0
2874 0 3037 0
1225 0 1838 0
2819 0 1669 0
3037 0 1206 0
1020 0 2438 0
1706 0 2859 0
423 0 2327 0
1838 0 1374 0
1054 0 2565 0
1644 0 1033 0
2445 0 1765 0
2029 0 1524 0
1418 0 2603 0
620 0 2777 0
2193 0 2691 0
2859 0 2895 0
2465 0 47 0
856 0 141 0
2525 0 334 0
1826 0 1147 0
1886 0 2616 0
2681 0 2829 0
2612 0 1313 0
975 0 2095 0
1900 0 1702 0
1228 0 2704 0
1929 0 2414 0
2671 0 659 0
1782 0 2819 0
2792 0 2028 0
302 0 2331 0
839 0 3829 0
3069 0 1898 0
193 0 232 0
1922 0 1108 0
3093 0 639 0
1147 0 2914 0
1297 0 1101 0
1961 0 2478 0
3753 0 3304 0
3068 0 2874 0
1539 0 2313 0
2831 0 272 0
3872 0 363 0
1091 0 3243 0
3476 0 2201 0
2877 0 2363 0
3056 0 716 0
1392 0 1629 0
2594 0 751 0
2020 0 2788 0
3160 0 1138 0
2260 0 2470 0
3764 0 131 0
3893 -1 3345 0
99 0 342 -1

588101 2313 2466 1123
1180152 2314 341 342 1875 2315

838366 586789 405762 280029 885983 707279
```

The following Python 3 script reads the parameters from this README. Run it in the same directory as the README to print the complete table in TXT format.

```python
from pathlib import Path

md = Path("README.md").read_text(encoding="utf-8")
fence = "`" * 3
data = md.split(fence + "text\n", 1)[1].split(fence, 1)[0].strip()

def matrix(block):
    return [list(map(int, line.split())) for line in block.splitlines()]

p, H = 3947, 1973
first, repairs, swaps = data.split("\n\n")
(k, s, c), *columns = matrix(first)
def side(b):
    pairs = [row[2*b:2*b+2] for row in columns]
    starts = [t for x, t in pairs]
    for q in range(min(starts), max(starts) + p):
        for x, t in pairs:
            if t <= q < t + p:
                yield (x + q*s if b == 0 else x - (q+1)*s) % p

word = list(side(0))
word.extend((c + H - q) % p for q in range(p))
word.extend(side(1))
word.extend((c + (H+1)*(q+1)) % p for q in range(p))
word.extend((c - q) % p for q in range(p))
for skip, *ids in matrix(repairs):
    word[skip:skip+len(ids)] = ids
for j in map(int, swaps.split()):
    word[j-1], word[j] = word[j], word[j-1]

dice = [[] for _ in range(p)]
for label, i in enumerate(word, 1):
    dice[i].append(label)

assert len(dice) == 3947 and all(len(r) == 301 for r in dice)
assert len({sum(r) for r in dice}) == 1
for i, row in enumerate(dice):
    print(">" + str(i))
    for j in range(0, len(row), 10):
        print(*row[j:j+10])
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 3,947 |
| Faces per die | 301 |
| Labels, each used exactly once | 1 to 1,188,047 |
| Sum on every die | 178,801,224 |
| Mean on every die | 594,024 |
| Unordered pairs checked | 7,787,431 |
| Equally likely outcomes per pair | 90,601 |
| Least winning probability | 45301/90601 ≈ 50.00055187% |
| Greatest winning probability | 45304/90601 ≈ 50.00386309% |
| Pairs reversed by column voting | 3,392,318 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 3947 is a nonzero square. This construction gives an upper bound of 301 faces per die.

For example, die 156 beats die 0 in 45,301 outcomes and loses in 45,300. Comparing only the same positions in the sorted rows would give die 156 just 149 wins in 301 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 301 space-separated integers up to the next header. The IDs range from 0 to 3946. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
c++ -std=c++17 -O3 src/dice/verify-pairs.cpp -o build/verify-3947
./build/verify-3947 301 Dice/3947x301/dice-3947x301.txt
```

The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
