# 2003 dice with 171 faces each

[Face labels](dice-2003x171.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/2003x171/dice-2003x171.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 2003

Each die has **84 pairs of faces and three middle faces**. Two lists of offsets generate blocks of 84 IDs on opposite sides of the three middle lists. The two sides use the same step and run in opposite directions. Moving one ID across each right-hand block boundary saves two faces per die compared with retaining another pair of offsets.

This table uses 2 fewer faces per die than the [173-face construction](../2003x173/). GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Use `p = 2003` and `H = 1001`. The first line gives the block width `k = 84`, step `s = 658`, middle shift `c = 231` and move length `b = 15`. The next 84 rows give two ordered columns of offsets, `L` and `R`. Reduce every die ID modulo `p`.

1. Form the left blocks for `q = 0, …, p−1`. Each block lists `L[j] + q*s` in the order of the first column. Form the right blocks using `R[j] + q*s` in the order of the second column, with `q` running from `p−1` down to 0.
2. Make three middle lists, each with `q = 0, …, p−1`. Their entries are `c − q`, `c + H − q` and `c + (H+1)*(q+1)`, respectively.
3. Concatenate the left blocks, middle lists and right blocks. At the start of each right block, take the ID immediately before the block and move it past the first `b` entries of that block. Keep their relative order. Number the final positions from 1 to get the face labels.

```text
84 658 231 15
1685 1453
721 1563
1477 1590
1300 867
231 1236
921 1633
267 1321
1496 1092
578 1241
832 1080
1278 16
1428 43
858 1203
1654 1354
1839 1524
1661 1269
1737 1424
1691 73
1203 1309
1546 168
1309 1485
1597 1317
1759 1516
1424 13
1721 1588
1754 1051
290 1770
1798 843
843 1959
1253 170
88 1038
1772 1689
1826 1754
1837 1597
1930 1798
1906 85
105 1661
1038 1278
1317 159
1689 1335
1354 1841
1750 1882
122 28
1770 33
1453 1654
261 1248
638 1826
160 1477
1241 122
390 176
1588 832
1248 1906
1841 1428
1882 160
85 858
584 1546
1236 191
1051 261
1080 581
13 1721
28 1772
159 1750
1590 285
73 1253
1524 1691
33 1759
581 584
1335 267
1516 1837
1269 578
168 1737
1321 105
1959 1496
1092 1839
43 390
170 721
1485 1300
191 1685
1563 921
176 88
285 638
16 1930
867 290
1633 231
```

The following Python 3 script reads the parameters from this README. Run it in the same directory as the README to print the complete table in TXT format.

```python
from pathlib import Path

md = Path("README.md").read_text(encoding="utf-8")
fence = "`" * 3
data = md.split(fence + "text\n", 1)[1].split(fence, 1)[0].strip()

def matrix(block):
    return [list(map(int, line.split())) for line in block.splitlines()]

p = 2003
parts = data.split("\n\n")
(k, s, c, b), *pairs = matrix(parts[0])
L, R = zip(*pairs)
H = p // 2
mid = [[(c - q) % p for q in range(p)],
       [(c + H - q) % p for q in range(p)],
       [(c + (H+1)*(q+1)) % p for q in range(p)]]
word = [(x + q*s) % p for q in range(p) for x in L]
for order in mid:
    word.extend(order)
word.extend((x + q*s) % p for q in reversed(range(p)) for x in R)
for j in range((k+3)*p, len(word), k):
    word[j-1:j+b] = word[j:j+b] + [word[j-1]]

dice = [[] for _ in range(p)]
for label, i in enumerate(word, 1):
    dice[i].append(label)

assert len(dice) == 2003 and all(len(r) == 171 for r in dice)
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
| Dice | 2,003 |
| Faces per die | 171 |
| Labels, each used exactly once | 1 to 342,513 |
| Sum on every die | 29,284,947 |
| Mean on every die | 171,257 |
| Unordered pairs checked | 2,005,003 |
| Equally likely outcomes per pair | 29,241 |
| Least winning probability | 14621/29241 ≈ 50.00170993% |
| Greatest winning probability | 14624/29241 ≈ 50.01196949% |
| Pairs reversed by column voting | 824,782 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 2003 is a nonzero square. This construction gives an upper bound of 171 faces per die.

For example, die 132 beats die 0 in 14,621 outcomes and loses in 14,620. Comparing only the same positions in the sorted rows would give die 132 just 84 wins in 171 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 171 space-separated integers up to the next header. The IDs range from 0 to 2002. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 2003;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-2003
./build/verify-2003 171 Dice/2003x171/dice-2003x171.txt
```

The pipeline sets the order to 2003 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
