# 3923 dice with 309 faces each

[Face labels](dice-3923x309.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/3923x309/dice-3923x309.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 3923

Each die has **153 pairs of faces and three middle faces**. Two lists of offsets generate blocks of 153 IDs on opposite sides of the three middle lists. The two sides use the same step and run in opposite directions. Moving one ID across each right-hand block boundary saves two faces per die compared with retaining another pair of offsets.

This table uses 4 fewer faces per die than the [313-face construction](../3923x313/). GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Use `p = 3923` and `H = 1961`. The first line gives the block width `k = 153`, step `s = 993`, middle shift `c = 2829` and move length `b = 16`. The next 153 rows give two ordered columns of offsets, `L` and `R`. Reduce every die ID modulo `p`.

1. Form the left blocks for `q = 0, …, p−1`. Each block lists `L[j] + q*s` in the order of the first column. Form the right blocks using `R[j] + q*s` in the order of the second column, with `q` running from `p−1` down to 0.
2. Make three middle lists, each with `q = 0, …, p−1`. Their entries are `c − q`, `c + H − q` and `c + (H+1)*(q+1)`, respectively.
3. Concatenate the left blocks, middle lists and right blocks. At the start of each right block, take the ID immediately before the block and move it past the first `b` entries of that block. Keep their relative order. Number the final positions from 1 to get the face labels.

```text
153 993 2829 16
1017 2352
2174 1889
85 2071
294 381
1163 3557
759 2333
1145 3887
272 1346
1663 3218
2453 1695
1807 1002
2222 3683
885 1646
1228 221
1730 1744
2594 567
2635 3515
802 1562
864 1402
2758 2044
1179 469
1306 594
752 2700
1967 3872
974 785
781 2422
1732 889
888 1592
734 3420
3467 1281
2379 504
2651 2987
1622 2208
1939 840
2105 2436
3376 2445
1133 218
3503 283
469 2435
2296 749
2467 2065
1135 378
920 1141
1856 2450
1150 3119
954 2089
2727 1945
1014 734
2829 2076
1996 3594
1547 3149
1840 489
1592 752
2706 2094
1238 1051
3501 2078
1627 2671
1373 3328
3599 888
1891 1598
874 2248
2312 874
1214 1616
1312 1108
1141 2266
2386 2554
2269 2443
1828 2495
2110 2344
2094 954
218 2148
1932 920
1051 1157
2248 1819
2136 1891
2478 1135
1754 1843
2403 1014
2409 2274
2076 2353
2266 974
1157 2409
2333 1238
785 3067
2353 1547
1843 1866
2398 2136
1108 2817
1866 2560
2699 1373
2089 1214
2554 2379
2912 1627
489 1663
1616 1754
3067 2649
2344 1828
2435 1622
221 2110
2078 1840
3602 3602
2274 2105
2065 2403
840 3501
749 2333
2560 1312
2649 2269
1819 2398
1945 864
3328 1939
2208 759
3149 2386
2443 1017
3218 2312
2445 1145
1598 2699
378 1856
2148 2296
1744 1996
1281 2651
2436 272
889 294
3872 885
283 2758
2817 2478
1646 1967
2671 2912
2495 1932
594 3599
3887 2594
2700 1732
381 2453
567 3467
3515 781
2450 3503
3683 1150
504 2706
2333 1133
1695 802
1889 3376
2422 1179
3119 2174
1002 1807
1562 1306
3420 85
2987 2467
2044 2727
1346 1228
3594 1730
2071 1163
3557 2222
2352 2635
1402 2829
```

The following Python 3 script reads the parameters from this README. Run it in the same directory as the README to print the complete table in TXT format.

```python
from pathlib import Path

md = Path("README.md").read_text(encoding="utf-8")
fence = "`" * 3
data = md.split(fence + "text\n", 1)[1].split(fence, 1)[0].strip()

def matrix(block):
    return [list(map(int, line.split())) for line in block.splitlines()]

p = 3923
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

assert len(dice) == 3923 and all(len(r) == 309 for r in dice)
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
| Dice | 3,923 |
| Faces per die | 309 |
| Labels, each used exactly once | 1 to 1,212,207 |
| Sum on every die | 187,286,136 |
| Mean on every die | 606,104 |
| Unordered pairs checked | 7,693,003 |
| Equally likely outcomes per pair | 95,481 |
| Least winning probability | 47741/95481 ≈ 50.00052366% |
| Greatest winning probability | 47744/95481 ≈ 50.00366565% |
| Pairs reversed by column voting | 3,283,528 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 3923 is a nonzero square. This construction gives an upper bound of 309 faces per die.

For example, die 260 beats die 0 in 47,741 outcomes and loses in 47,740. Comparing only the same positions in the sorted rows would give die 260 just 153 wins in 309 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 309 space-separated integers up to the next header. The IDs range from 0 to 3922. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 3923;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-3923
./build/verify-3923 309 Dice/3923x309/dice-3923x309.txt
```

The pipeline sets the order to 3923 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
