# 1163 dice with 109 faces each

[Face labels](dice-1163x109.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/1163x109/dice-1163x109.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Seven players · Paley tournament of order 1163

Each die has **53 pairs of faces and three middle faces**. Two lists of offsets generate blocks of 53 IDs on opposite sides of the three middle lists. The two sides use the same step and run in opposite directions. Moving one ID across each right-hand block boundary saves two faces per die compared with retaining another pair of offsets.

This table uses 2 fewer faces per die than the [111-face construction](../1163x111/). GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Use `p = 1163` and `H = 581`. The first line gives the block width `k = 53`, step `s = 262`, middle shift `c = 644` and move length `b = 45`. The next 53 rows give two ordered columns of offsets, `L` and `R`. Reduce every die ID modulo `p`.

1. Form the left blocks for `q = 0, …, p−1`. Each block lists `L[j] + q*s` in the order of the first column. Form the right blocks using `R[j] + q*s` in the order of the second column, with `q` running from `p−1` down to 0.
2. Make three middle lists, each with `q = 0, …, p−1`. Their entries are `c − q`, `c + H − q` and `c + (H+1)*(q+1)`, respectively.
3. Concatenate the left blocks, middle lists and right blocks. At the start of each right block, take the ID immediately before the block and move it past the first `b` entries of that block. Keep their relative order. Number the final positions from 1 to get the face labels.

```text
53 262 644 45
403 493
454 954
1152 360
644 1006
593 327
410 414
363 721
612 410
805 415
664 351
715 569
352 694
672 910
830 467
335 136
348 348
902 527
820 335
493 366
624 563
563 363
822 702
829 664
630 630
794 431
918 829
569 794
643 624
922 815
204 533
431 454
467 643
327 823
815 830
888 805
527 837
823 593
702 612
721 820
360 865
694 883
136 888
883 1152
351 822
954 715
1006 352
415 204
533 918
837 672
414 403
366 902
865 922
910 644
```

The following Python 3 script reads the parameters from this README. Run it in the same directory as the README to print the complete table in TXT format.

```python
from pathlib import Path

md = Path("README.md").read_text(encoding="utf-8")
fence = "`" * 3
data = md.split(fence + "text\n", 1)[1].split(fence, 1)[0].strip()

def matrix(block):
    return [list(map(int, line.split())) for line in block.splitlines()]

p = 1163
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

assert len(dice) == 1163 and all(len(r) == 109 for r in dice)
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
| Dice | 1,163 |
| Faces per die | 109 |
| Labels, each used exactly once | 1 to 126,767 |
| Sum on every die | 6,908,856 |
| Mean on every die | 63,384 |
| Unordered pairs checked | 675,703 |
| Equally likely outcomes per pair | 11,881 |
| Least winning probability | 5941/11881 ≈ 50.00420840% |
| Greatest winning probability | 5944/11881 ≈ 50.02945880% |
| Pairs reversed by column voting | 276,722 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 1163 is a nonzero square. This construction gives an upper bound of 109 faces per die.

For example, die 6 beats die 0 in 5,941 outcomes and loses in 5,940. Comparing only the same positions in the sorted rows would give die 6 just 53 wins in 109 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 109 space-separated integers up to the next header. The IDs range from 0 to 1162. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 1163;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-1163
./build/verify-1163 109 Dice/1163x109/dice-1163x109.txt
```

The pipeline sets the order to 1163 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
