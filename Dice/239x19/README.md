# 239 dice with 19 faces each

[Face labels](dice-239x19.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/239x19/dice-239x19.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 239

Each die has **17 faces from 16 groups and two balancing faces**. The first group interleaves two copies of the die order, offset by 86½ positions. Each of the next 15 groups lists every die once. The two balancing faces bring all dice to the same sum. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 239`. The first line gives `C = 15`. Each remaining line describes one group, with a multiplier `a` followed by `k` offsets. Offsets are in units of 1/256 of a position.

1. For each group, compute `z = (u − 256*a*i) mod (256*p)` for every die ID `i` and every offset `u` in the group. List the IDs in increasing order of the nonnegative residues `z`. Keep the groups in file order.
2. For each die, sum `k*floor(z/256)` over all its entries, using the width `k` of the corresponding group. Call the sum `V`. Insert one extra copy of that ID at the boundary where the widths of all preceding groups sum to `C − floor(V/p)`. At each boundary, insert IDs in increasing order.
3. Append the inserted IDs in reverse order of insertion. Number all positions from 1. The positions occupied by an ID are the face labels of that die.

```text
15
1 0 22144
220 0
29 0
176 0
213 0
192 0
60 0
81 0
216 0
161 0
18 0
225 0
218 0
33 0
34 0
32 0
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 239 |
| Faces per die | 19 |
| Labels, each used exactly once | 1 to 4,541 |
| Sum on every die | 43,149 |
| Mean on every die | 2,271 |
| Unordered pairs checked | 28,441 |
| Equally likely outcomes per pair | 361 |
| Least winning probability | 181/361 ≈ 50.13850416% |
| Greatest winning probability | 185/361 ≈ 51.24653740% |
| Pairs reversed by column voting | 4,672 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 239 is a nonzero square. This construction gives an upper bound of 19 faces per die.

For example, die 35 beats die 99 in 181 outcomes and loses in 180. Comparing only the same positions in the sorted rows would give die 35 just 6 wins in 19 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 19 space-separated integers up to the next header. The IDs range from 0 to 238. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 239;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-239
./build/verify-239 19 Dice/239x19/dice-239x19.txt
```

The pipeline sets the order to 239 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
