# 47 dice with 7 faces each

[Face labels](dice-47x7.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/47x7/dice-47x7.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 47

Read the **329 faces in order of increasing label**. The resulting list of die IDs determines every win count. Spacing the labels four units apart leaves room for small adjustments that equalize the sums without changing this order. The adjustments range from −3 to 3. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

The first block gives the die ID at each position. The second block gives corrections for 15 dice.

1. At zero-based position `j`, assign the tentative label `4*j + 1` to the indicated die.
2. A correction row begins with the die ID. Add the next seven numbers to its seven labels in their original order. For every unlisted ID, all seven corrections are zero.
3. Keep the gaps between labels. Compressing the labels to consecutive ranks changes the sums.

```text
12 0 45 44 41 39 38 37 36 35 34 33 32 31 30 29 28 27 26 25 24
23 22 21 20 19 18 17 16 15 14 13 12 11 10 9 8 7 6 5 4 3
2 1 46 43 43 27 11 42 40 42 26 10 41 25 9 40 24 8 39 23 7
38 22 6 37 21 5 36 20 4 35 19 3 34 18 2 33 17 1 32 16 0
31 15 46 30 14 45 29 13 44 17 30 3 23 43 16 36 9 29 2 22 42
15 35 8 28 1 21 41 14 34 7 27 0 20 40 13 33 6 26 46 19 39
12 32 5 25 45 18 38 11 31 4 24 44 17 37 28 10 11 5 46 40 34
28 22 16 10 4 45 39 33 27 21 15 9 3 44 38 32 26 20 14 8 2
43 37 31 25 19 13 7 1 42 36 30 24 18 12 6 0 41 35 29 13 35
18 1 31 14 44 27 10 40 23 6 36 19 2 32 15 45 28 11 41 24 7
37 20 3 33 16 46 29 12 42 25 8 38 21 4 34 17 0 30 13 43 26
9 39 22 23 5 46 32 18 4 37 23 9 42 28 14 0 33 19 5 38 24
10 43 29 15 1 34 20 6 39 25 11 44 30 16 2 35 21 7 40 26 12
45 31 17 3 36 22 8 41 8 31 7 30 6 29 5 28 4 27 3 26 2
25 1 24 0 23 46 22 45 21 44 20 43 19 42 18 41 17 40 16 39 15
38 14 37 13 36 12 35 11 34 10 33 9 27 32

0 -3 -3 -2 -2 -2 -2 -2
5 -1 -1 -1 -1 0 0 0
10 -1 -1 -1 -1 0 0 0
11 1 1 1 1 1 1 2
13 0 0 0 1 1 1 1
16 0 -1 0 0 0 0 1
17 0 0 0 1 1 1 1
27 2 2 1 2 1 2 2
32 -1 -1 -1 -1 0 0 0
40 0 0 0 1 1 1 1
41 -1 -1 -1 -1 0 0 0
43 3 3 2 3 3 3 3
44 -2 -2 -2 -2 -2 -1 -1
45 -2 -2 -2 -2 -2 -1 -1
46 0 0 0 1 1 1 1
```

The following Python 3 script reads the parameters from this README. Run it in the same directory as the README to print the complete table in TXT format.

```python
from pathlib import Path

md = Path("README.md").read_text(encoding="utf-8")
fence = "`" * 3
data = md.split(fence + "text\n", 1)[1].split(fence, 1)[0].strip()

def matrix(block):
    return [list(map(int, line.split())) for line in block.splitlines()]

order, changes = data.split("\n\n")
fix = {i: offsets for i, *offsets in matrix(changes)}
dice = [[] for _ in range(47)]
for j, i in enumerate(map(int, order.split())):
    adjustment = fix.get(i, [0] * 7)[len(dice[i])]
    dice[i].append(4 * j + 1 + adjustment)

assert len(dice) == 47 and all(len(r) == 7 for r in dice)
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
| Dice | 47 |
| Faces per die | 7 |
| Distinct labels | 329 |
| Label range | 1 to 1,313, with gaps |
| Sum on every die | 4,599 |
| Mean on every die | 657 |
| Unordered pairs checked | 1,081 |
| Equally likely outcomes per pair | 49 |
| Least winning probability | 25/49 ≈ 51.02040816% |
| Greatest winning probability | 27/49 ≈ 55.10204082% |
| Pairs reversed by column voting | 26 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 47 is a nonzero square. This construction gives an upper bound of 7 faces per die.

For example, die 23 beats die 1 in 25 outcomes and loses in 24. Comparing only the same positions in the sorted rows would give die 23 just 3 wins in 7 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 7 space-separated integers up to the next header. The IDs range from 0 to 46. All faces are equiprobable, and the two dice are rolled independently. Keep the labels as written to preserve the equal sums.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 47;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-47
./build/verify-47 7 Dice/47x7/dice-47x7.txt
```

The pipeline sets the order to 47 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
