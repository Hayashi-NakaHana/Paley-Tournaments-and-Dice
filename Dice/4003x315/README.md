# 4003 dice with 315 faces each

[Face labels](dice-4003x315.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/4003x315/dice-4003x315.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 4003

Each die has **156 pairs of faces and three middle faces**. Two lists of offsets generate blocks of 156 IDs on opposite sides of the three middle lists. The two sides use the same step and run in opposite directions. Moving one ID across each right-hand block boundary saves two faces per die compared with retaining another pair of offsets.

This table uses 6 fewer faces per die than the [321-face construction](../4003x321/). GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Use `p = 4003` and `H = 2001`. The first line gives the block width `k = 156`, step `s = 81`, middle shift `c = 3590` and move length `b = 5`. The next 156 rows give two ordered columns of offsets, `L` and `R`. Reduce every die ID modulo `p`.

1. Form the left blocks for `q = 0, …, p−1`. Each block lists `L[j] + q*s` in the order of the first column. Form the right blocks using `R[j] + q*s` in the order of the second column, with `q` running from `p−1` down to 0.
2. Make three middle lists, each with `q = 0, …, p−1`. Their entries are `c − q`, `c + H − q` and `c + (H+1)*(q+1)`, respectively.
3. Concatenate the left blocks, middle lists and right blocks. At the start of each right block, take the ID immediately before the block and move it past the first `b` entries of that block. Keep their relative order. Number the final positions from 1 to get the face labels.

```text
156 81 3590 5
3822 656
2351 2831
1814 1321
3168 1700
942 3621
1605 991
3438 982
573 2676
3363 365
2137 3664
1055 2019
1702 3762
3523 2940
2350 3194
3353 2434
3396 2249
1020 3499
2639 1244
1168 2702
2628 2110
3742 3510
456 415
243 1917
3790 3685
3590 1791
584 3434
1383 3666
3914 3529
724 2220
2661 3222
3180 3616
537 1486
2670 666
2666 476
3277 3574
3187 1351
47 2312
65 3625
989 3839
3393 3162
986 3772
2402 1192
3593 126
29 3460
2900 3492
869 2044
3438 2281
3359 2900
556 3187
3699 3482
22 2650
3162 3724
3222 693
559 2436
3627 3350
3837 3955
3983 499
35 3282
3508 917
3379 749
904 3407
458 2639
169 799
3282 2936
3747 2511
452 3359
199 1333
249 3420
3350 1006
3420 3983
100 1027
139 3379
636 1139
2511 928
401 1210
331 1173
415 3747
486 3391
3391 3463
843 3508
1028 372
3407 928
499 3393
1021 3914
3463 2670
2436 3593
749 3837
1006 1158
522 35
3482 522
1132 2661
885 22
928 1021
372 169
1333 199
799 401
1164 1166
2281 3277
2650 3353
3724 249
1158 65
1166 3523
3625 100
3434 3627
1027 486
476 458
2312 556
928 636
3492 3363
3460 3396
1139 415
666 1028
3616 3699
2220 885
1227 1383
693 452
2936 559
126 1227
1321 1164
1791 29
1173 3438
1244 1132
2249 2351
917 2628
982 2666
3574 3180
1917 869
2044 47
1700 331
2940 537
3529 986
3510 843
3499 139
1192 724
3955 243
1486 573
1210 904
656 942
3685 456
365 584
3839 2350
3664 989
3666 1020
2676 1168
1351 2137
3194 1814
3772 3742
2702 3168
3621 3438
3762 3790
991 1055
2110 1605
2831 3822
2019 2402
2434 1702
415 3590
```

The following Python 3 script reads the parameters from this README. Run it in the same directory as the README to print the complete table in TXT format.

```python
from pathlib import Path

md = Path("README.md").read_text(encoding="utf-8")
fence = "`" * 3
data = md.split(fence + "text\n", 1)[1].split(fence, 1)[0].strip()

def matrix(block):
    return [list(map(int, line.split())) for line in block.splitlines()]

p = 4003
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

assert len(dice) == 4003 and all(len(r) == 315 for r in dice)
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
| Dice | 4,003 |
| Faces per die | 315 |
| Labels, each used exactly once | 1 to 1,260,945 |
| Sum on every die | 198,598,995 |
| Mean on every die | 630,473 |
| Unordered pairs checked | 8,010,003 |
| Equally likely outcomes per pair | 99,225 |
| Least winning probability | 49613/99225 ≈ 50.00050391% |
| Greatest winning probability | 49616/99225 ≈ 50.00352734% |
| Pairs reversed by column voting | 3,554,564 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 4003 is a nonzero square. This construction gives an upper bound of 315 faces per die.

For example, die 43 beats die 0 in 49,613 outcomes and loses in 49,612. Comparing only the same positions in the sorted rows would give die 43 just 156 wins in 315 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 315 space-separated integers up to the next header. The IDs range from 0 to 4002. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 4003;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-4003
./build/verify-4003 315 Dice/4003x315/dice-4003x315.txt
```

The pipeline sets the order to 4003 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
