# 3947 dice with 351 faces each

[Face labels](dice-3947x351.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/3947x351/dice-3947x351.txt) · [Interactive example](https://hayashi-nakahana.github.io/Paley-Tournaments-and-Dice/atlas.html?q=3947&faces=351&die=273&vs=2) · [Verification report](../../data/verification-3947x351.json)

## Construction Information

Jianhua Lin · 28 December 2026 (UTC+8) · Eight players · Paley tournament of order 3947

Each die uses **174 pairs of faces and three middle faces**. Moving from die i to the next die shifts every offset by one modulo 3947. The low and high groups move in opposite directions, so every pair keeps the same sum. The three middle faces also have a constant sum.

A greedy search and simulated annealing selected the offsets and two rankings. This allowed the search to work with 1973 pairs of opposite differences. GPT assisted with programming and verification. The [construction notes](../../src/dice/cyclic/) give the formula and search method. The [small parameter file](../../data/offsets-3947x351.txt) suffices to regenerate every label.

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 3,947 |
| Faces per die | 351 |
| Labels, each used exactly once | 1 to 1,385,397 |
| Sum on every die | 243,137,349 |
| Mean on every die | 692,699 |
| Unordered pairs checked | 7,787,431 |
| Equally likely outcomes per pair | 123,201 |
| Least winning probability | 61601/123201 ≈ 50.00040584% |
| Greatest winning probability | 61606/123201 ≈ 50.00446425% |
| Pairs reversed by column voting | 3,608,152 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 3947 is a nonzero square. The construction gives a feasible upper bound. The minimum face count is open.

For example, die 273 beats die 2 in 61,601 outcomes and loses in 61,600. Comparing just the same positions of the sorted rows would give die 273 only 173 wins in 351 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 351 space-separated integers up to the next header. The IDs range from 0 to 3946. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with Python 3 and a C++17 compiler.

```sh
sh src/dice/cyclic/reproduce.sh 351
sh src/dice/verify.sh 351
```

The first command checks the difference formula and regenerates the TXT byte for byte. The second reads the actual face labels, checks sums and distinctness, and verifies every pair against the Paley tournament. Both run offline.
