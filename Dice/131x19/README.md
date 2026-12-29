# 131 dice with 19 faces each

[Face labels](dice-131x19.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/131x19/dice-131x19.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 131

Each die has **17 faces from eight groups and two balancing faces**. Five groups contain two copies of each die, two groups contain one copy each, and one group contains five. The balancing lists appear at selected boundaries between groups. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 131`. The first line specifies the order of the groups and balancing lists. Each remaining line gives a multiplier `a` followed by `k` offsets in units of 1/256 of a position.

1. For a group, compute `z = (u − 256*a*i) mod (256*p)` for every die ID `i` and every offset `u`. Sort the entries by increasing `z` to form a list of IDs.
2. For each die, sum `k*floor(z/256)` over all its entries, using the width of each group. Divide this total by `p` and round down to get its class `h`.
3. Read the first line from left to right. A positive number selects the list with that multiplier. A negative number `−h` selects all IDs in class `h`, in increasing order on its first appearance and decreasing order on its second. Number the positions of this combined list from 1 to get the face labels.

```text
-25 20 -23 -24 58 -22 91 -20 129 -18 -19 -21 -26 -26 1 -21 65 -19 36 -18 -20 -22 -24 59 -23 -25
65 2816 17409
129 18688 33281
91 26367 1024
58 15872 24065
59 27136
36 18176
20 2816 16641
1 31996 18688 26884 7944 1036
```

The following Python 3 script reads the parameters from this README. Run it in the same directory as the README to print the complete table in TXT format.

```python
from pathlib import Path

md = Path("README.md").read_text(encoding="utf-8")
fence = "`" * 3
data = md.split(fence + "text\n", 1)[1].split(fence, 1)[0].strip()

def matrix(block):
    return [list(map(int, line.split())) for line in block.splitlines()]

p = 131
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
seen = set()
for item in plan:
    if item > 0:
        word.extend(orders[item])
    else:
        ids = [i for i in range(p) if value[i] // p == -item]
        word.extend(reversed(ids) if item in seen else ids)
        seen.add(item)

dice = [[] for _ in range(p)]
for label, i in enumerate(word, 1):
    dice[i].append(label)

assert len(dice) == 131 and all(len(r) == 19 for r in dice)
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
| Dice | 131 |
| Faces per die | 19 |
| Labels, each used exactly once | 1 to 2,489 |
| Sum on every die | 23,655 |
| Mean on every die | 1,245 |
| Unordered pairs checked | 8,515 |
| Equally likely outcomes per pair | 361 |
| Least winning probability | 181/361 ≈ 50.13850416% |
| Greatest winning probability | 183/361 ≈ 50.69252078% |
| Pairs reversed by column voting | 2,977 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 131 is a nonzero square. This construction gives an upper bound of 19 faces per die.

For example, die 2 beats die 67 in 181 outcomes and loses in 180. Comparing only the same positions in the sorted rows would give die 2 just 6 wins in 19 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 19 space-separated integers up to the next header. The IDs range from 0 to 130. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 131;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-131
./build/verify-131 19 Dice/131x19/dice-131x19.txt
```

The pipeline sets the order to 131 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
