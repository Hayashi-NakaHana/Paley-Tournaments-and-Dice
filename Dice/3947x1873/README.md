# 3947 × 1873

This is the table used in the [English preprint](../../proof/paper/main.pdf). The interactive companion now uses the [351-face construction](../3947x351/).

## Construction Information

Jianhua Lin · 22 December 2026 · Eight players · Paley tournament of order 3947

The search started from permutations related by multiplication by nonzero squares. Simulated annealing and OR-Tools CP-SAT produced a template with enough margin to remove layers. CP-SAT then repaired pairwise results after further deletions. Two opposite-order layers equalized the sums. The final labels realize the full tournament. The minimum possible face count is open.

[Download the complete table](dice-3947x1873.txt). A header such as `>0` starts a die. Read space-separated integers until the next header. IDs run from 0 to 3946. A line may wrap after any complete label, with a limit of 100 ASCII characters. Faces are equiprobable and rolls independent.

## Mathematical Properties

| Quantity | Value |
|---|---:|
| Dice | 3,947 |
| Faces per die | 1,873 |
| Globally distinct positive labels | 7,392,731 |
| Smallest label | 1 |
| Largest label | 7,439,799 |
| Sum per die | 6,923,312,693 |
| Common mean | 6923312693 / 1873 |
| Minimum favored win probability | 1754065 / 3508129 |
| Maximum favored win probability | 1754106 / 3508129 |
| Pairs checked | 7,787,431 |

Die i beats j when j − i is a nonzero square modulo 3947. Each probability compares just two dice. From the repository root, run the original layer-specific check. The repository now uses an uppercase `D` in `Dice/`. Use the path below for the command in the preprint’s appendix.

```sh
c++ -std=c++17 -O3 src/verify-dice.cpp -o verify-dice
./verify-dice < Dice/3947x1873/dice-3947x1873.txt
```

The expected output is `6923312693 1754065 1754106 7439799`.
