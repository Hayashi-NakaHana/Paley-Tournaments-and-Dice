# 271 dice with 29 faces each

[Face labels](dice-271x29.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/271x29/dice-271x29.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 271

Each die has **27 faces from 18 groups and two balancing faces**. Each of the first three groups interleaves four shifted copies of the die order. The remaining 15 groups list each die once. The two balancing faces give all dice the same sum.

This table uses 2 fewer faces per die than the [31-face construction](../271x31/). GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 271`. The first line gives `C = 49`. Each remaining line describes one group, with a multiplier `a` followed by `k` offsets in units of 1/256 of a position.

1. For each group, compute `z = (u − 256*a*i) mod (256*p)` for every die ID `i` and every offset `u` in the group. List the IDs in increasing order of the nonnegative residues `z`. Keep the groups in file order.
2. For each die, sum `k*floor(z/256)` over all its entries, using the width `k` of the corresponding group. Call the sum `V`. Insert one extra copy of that ID at the boundary where the widths of all preceding groups sum to `C − floor(V/p)`. At each boundary, insert IDs in increasing order.
3. Append the inserted IDs in reverse order of insertion. Number all positions from 1. The positions occupied by an ID are the face labels of that die.

```text
49
114 30976 55042 15619 46593
211 68608 23298 53251 14849
217 256 24322 54275 15873
88 5120
25 34560
134 1280
229 57856
81 20480
90 29184
139 0
195 46592
98 18432
36 55040
158 5376
179 45056
34 64256
100 19456
40 48384
```

The following Python 3 script reads the parameters from this README. Run it in the same directory as the README to print the complete table in TXT format.

```python
from pathlib import Path

md = Path("README.md").read_text(encoding="utf-8")
fence = "`" * 3
data = md.split(fence + "text\n", 1)[1].split(fence, 1)[0].strip()

def matrix(block):
    return [list(map(int, line.split())) for line in block.splitlines()]

p = 271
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

assert len(dice) == 271 and all(len(r) == 29 for r in dice)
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
| Dice | 271 |
| Faces per die | 29 |
| Labels, each used exactly once | 1 to 7,859 |
| Sum on every die | 113,970 |
| Mean on every die | 3,930 |
| Unordered pairs checked | 36,585 |
| Equally likely outcomes per pair | 841 |
| Least winning probability | 421/841 ≈ 50.05945303% |
| Greatest winning probability | 424/841 ≈ 50.41617122% |
| Pairs reversed by column voting | 10,052 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 271 is a nonzero square. This construction gives an upper bound of 29 faces per die.

For example, die 254 beats die 1 in 421 outcomes and loses in 420. Comparing only the same positions in the sorted rows would give die 254 just 10 wins in 29 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 29 space-separated integers up to the next header. The IDs range from 0 to 270. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 271;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-271
./build/verify-271 29 Dice/271x29/dice-271x29.txt
```

The pipeline sets the order to 271 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
