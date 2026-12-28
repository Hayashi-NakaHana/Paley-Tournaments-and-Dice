# 743 dice with 77 faces each

[Face labels](dice-743x77.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/743x77/dice-743x77.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 743

Each die has **75 faces from 65 groups and two balancing faces**. The first 63 groups list every die once. Each of the last two groups interleaves six shifted copies of a die order. The two balancing faces bring all dice to the same sum. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 743`. The first line gives `C = 80`. Each remaining line describes one group, with a multiplier `a` followed by `k` offsets. Offsets are in units of 1/256 of a position.

1. For each group, compute `z = (u − 256*a*i) mod (256*p)` for every die ID `i` and every offset `u` in the group. List the IDs in increasing order of the nonnegative residues `z`. Keep the groups in file order.
2. For each die, sum `k*floor(z/256)` over all its entries, using the width `k` of the corresponding group. Call the sum `V`. Insert one extra copy of that ID at the boundary where the widths of all preceding groups sum to `C − floor(V/p)`. At each boundary, insert IDs in increasing order.
3. Append the inserted IDs in reverse order of insertion. Number all positions from 1. The positions occupied by an ID are the face labels of that die.

```text
80
142 0
105 0
491 0
159 0
510 0
262 0
560 0
195 0
275 0
83 0
98 0
62 0
297 0
476 0
606 0
626 0
578 0
396 0
387 0
260 0
119 0
172 0
33 0
218 0
517 0
691 0
422 0
176 0
76 0
412 0
200 0
263 0
409 0
653 0
216 0
2 0
441 0
279 0
222 0
656 0
506 0
123 0
256 0
723 0
48 0
182 0
9 0
127 0
141 0
304 0
162 0
57 0
309 0
150 0
383 0
121 0
276 0
675 0
609 0
173 0
625 0
729 0
628 0
2 120576 110337 2 18179 143620 102405
741 120064 110081 2 18435 143876 102917
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 743 |
| Faces per die | 77 |
| Labels, each used exactly once | 1 to 57,211 |
| Sum on every die | 2,202,662 |
| Mean on every die | 28,606 |
| Unordered pairs checked | 275,653 |
| Equally likely outcomes per pair | 5,929 |
| Least winning probability | 2965/5929 ≈ 50.00843313% |
| Greatest winning probability | 2970/5929 ≈ 50.09276438% |
| Pairs reversed by column voting | 76,858 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 743 is a nonzero square. This construction gives an upper bound of 77 faces per die.

For example, die 52 beats die 560 in 2,965 outcomes and loses in 2,964. Comparing only the same positions in the sorted rows would give die 52 just 25 wins in 77 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 77 space-separated integers up to the next header. The IDs range from 0 to 742. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 743;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-743
./build/verify-743 77 Dice/743x77/dice-743x77.txt
```

The pipeline sets the order to 743 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
