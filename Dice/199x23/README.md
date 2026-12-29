# 199 dice with 23 faces each

[Face labels](dice-199x23.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/199x23/dice-199x23.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 199

Each die has **21 faces from 16 groups and two balancing faces**. The first group interleaves two copies of the die order. The next 14 groups each list every die once, and the last group interleaves five shifted copies. The two balancing faces give all dice the same sum.

This table uses 2 fewer faces per die than the [25-face construction](../199x25/). GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 199`. The first line gives `C = 30`. Each remaining line describes one group, with a multiplier `a` followed by `k` offsets in units of 1/256 of a position.

1. For each group, compute `z = (u − 256*a*i) mod (256*p)` for every die ID `i` and every offset `u` in the group. List the IDs in increasing order of the nonnegative residues `z`. Keep the groups in file order.
2. For each die, sum `k*floor(z/256)` over all its entries, using the width `k` of the corresponding group. Call the sum `V`. Insert one extra copy of that ID at the boundary where the widths of all preceding groups sum to `C − floor(V/p)`. At each boundary, insert IDs in increasing order.
3. Append the inserted IDs in reverse order of insertion. Number all positions from 1. The positions occupied by an ID are the face labels of that die.

```text
30
98 0 22529
52 0
188 0
65 0
172 0
117 0
125 0
62 0
112 0
91 0
116 0
64 0
180 0
193 0
36 0
1 9484 16656 47892 32260 42760
```

The following Python 3 script reads the parameters from this README. Run it in the same directory as the README to print the complete table in TXT format.

```python
from pathlib import Path

md = Path("README.md").read_text(encoding="utf-8")
fence = "`" * 3
data = md.split(fence + "text\n", 1)[1].split(fence, 1)[0].strip()

def matrix(block):
    return [list(map(int, line.split())) for line in block.splitlines()]

p = 199
plan, *groups = matrix(data)
value = [0] * p
orders = {}
for a, *offsets in groups:
    entries = sorted(((u - 256*a*i) % (256*p), i)
                     for i in range(p) for u in offsets)
    orders[a] = [i for z, i in entries]
    for z, i in entries:
        value[i] += len(offsets) * (z // 256)
word = []
first, at = [], 0
for a, *offsets in groups + [[None]]:
    ids = [i for i in range(p) if plan[0] - value[i] // p == at]
    first.extend(ids)
    word.extend(ids)
    if a is not None:
        word.extend(orders[a])
        at += len(offsets)
word.extend(reversed(first))

dice = [[] for _ in range(p)]
for label, i in enumerate(word, 1):
    dice[i].append(label)

assert len(dice) == 199 and all(len(r) == 23 for r in dice)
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
| Dice | 199 |
| Faces per die | 23 |
| Labels, each used exactly once | 1 to 4,577 |
| Sum on every die | 52,647 |
| Mean on every die | 2,289 |
| Unordered pairs checked | 19,701 |
| Equally likely outcomes per pair | 529 |
| Least winning probability | 265/529 ≈ 50.09451796% |
| Greatest winning probability | 268/529 ≈ 50.66162571% |
| Pairs reversed by column voting | 4,735 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 199 is a nonzero square. This construction gives an upper bound of 23 faces per die.

For example, die 15 beats die 197 in 265 outcomes and loses in 264. Comparing only the same positions in the sorted rows would give die 15 just 8 wins in 23 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 23 space-separated integers up to the next header. The IDs range from 0 to 198. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 199;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-199
./build/verify-199 23 Dice/199x23/dice-199x23.txt
```

The pipeline sets the order to 199 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
