# 71 dice with 9 faces each

[Face labels](dice-71x9.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/71x9/dice-71x9.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 71

Each die has **seven faces from permutations and two balancing faces**. Each multiplier orders all 71 dice once. The sum of a die's ranks determines where its first balancing face goes. The reverse order of the second balancing faces gives every die the same sum.

This table uses 2 fewer faces per die than the [11-face construction](../71x11/). GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 71`. The first number is the number of permutations `n = 7`. The next seven numbers are their multipliers, in order.

1. For each multiplier `a`, list all die IDs in increasing order of `(−a*i) mod p`. Use residues from 0 to 70. These residues are the zero-based ranks of die `i`.
2. Sum the seven ranks of each die to obtain `S`. The multipliers sum to a multiple of `p`, so `S/p` is an integer. Insert one extra copy of that ID after exactly `n − S/p` complete lists. At each boundary, insert IDs in increasing order.
3. Append the inserted IDs in reverse order of insertion. Number all positions from 1. The positions occupied by an ID are the face labels of that die.

```text
7 1 20 30 32 37 45 48
```

The following Python 3 script reads the parameters from this README. Run it in the same directory as the README to print the complete table in TXT format.

```python
from pathlib import Path

md = Path("README.md").read_text(encoding="utf-8")
fence = "`" * 3
data = md.split(fence + "text\n", 1)[1].split(fence, 1)[0].strip()

def matrix(block):
    return [list(map(int, line.split())) for line in block.splitlines()]

p = 71
n, *a = map(int, data.split())
cut = [n - sum((-u*i) % p for u in a) // p for i in range(p)]
word, first = [], []
for j in range(n + 1):
    new = [i for i in range(p) if cut[i] == j]
    first.extend(new)
    word.extend(new)
    if j < n:
        word.extend(sorted(range(p), key=lambda i: (-a[j]*i) % p))
word.extend(reversed(first))

dice = [[] for _ in range(p)]
for label, i in enumerate(word, 1):
    dice[i].append(label)

assert len(dice) == 71 and all(len(r) == 9 for r in dice)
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
| Dice | 71 |
| Faces per die | 9 |
| Labels, each used exactly once | 1 to 639 |
| Sum on every die | 2,880 |
| Mean on every die | 320 |
| Unordered pairs checked | 2,485 |
| Equally likely outcomes per pair | 81 |
| Least winning probability | 41/81 ≈ 50.61728395% |
| Greatest winning probability | 42/81 ≈ 51.85185185% |
| Pairs reversed by column voting | 291 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 71 is a nonzero square. This construction gives an upper bound of 9 faces per die.

For example, die 34 beats die 8 in 41 outcomes and loses in 40. Comparing only the same positions in the sorted rows would give die 34 just 3 wins in 9 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 9 space-separated integers up to the next header. The IDs range from 0 to 70. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 71;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-71
./build/verify-71 9 Dice/71x9/dice-71x9.txt
```

The pipeline sets the order to 71 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
