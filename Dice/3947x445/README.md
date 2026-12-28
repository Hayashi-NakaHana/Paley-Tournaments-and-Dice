# 3947 dice with 445 faces each

[Face labels](dice-3947x445.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/3947x445/dice-3947x445.txt) · [Verification report](../../data/verification-3947x445.json) · [Explore dice 533 and 235](https://hayashi-nakahana.github.io/Paley-Tournaments-and-Dice/atlas.html?q=3947&faces=445&die=533&vs=235)

Jianhua Lin · 28 December 2026 · Eight players · Paley tournament of order 3947

A later [351-face construction](../3947x351/) uses cyclic shifts. The minimum remains open. GPT assisted with the implementation and verification.

Die IDs run from 0 to 3946. The file `dice-3947x445.txt` uses a header `>i` followed by the 445 equiprobable faces of die i in increasing order. Line breaks inside a record are for readability. All 1,756,415 labels are distinct positive integers, ranging from 1 to 1,758,067 with 1,652 integers omitted.

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Sum on every die | 391,170,130 |
| Mean on every die | 879,034 |
| Unordered pairs checked | 7,787,431 |
| Outcomes per pair | 198,025 |
| Least winning probability | 99013/198025 ≈ 50.00025249% |
| Greatest winning probability | 99020/198025 ≈ 50.00378740% |
| Opposite decisions under column voting | 3,154,356 |

For all distinct i and j, die i beats die j more than half the time if and only if (j − i) mod 3947 is a nonzero square. This realizes the full directed Paley tournament. The audit tests the directions, with no separate search over subsets of seven vertices.

Die 533 beats die 235 by just one outcome, with 99,013 wins and 99,012 losses. Comparing only the 445 aligned faces gives 220 wins and reverses this result. The audit counts all outcomes by merging two sorted lists. See the [complete histogram](../../data/verification-3947x445.json).

## Construction Information

The starting point was [Youhua Li's 481-face table](https://github.com/YouhuaLi/Intransitive_dice/blob/78d15b7f848c91f0906b07307c02ebafe8d0bedd/best_results/paley_3947_481.txt) and the [FAS annealing approach](https://github.com/YouhuaLi/Intransitive_dice/blob/78d15b7f848c91f0906b07307c02ebafe8d0bedd/bilevel/fas_anneal.cpp). The supplied data retain the original vertex numbering.

On 28 December 2026 (UTC+8), Jianhua Lin reduced the face count by 36. Simulated annealing and local repairs reordered the lower and upper halves of the labels around one middle face per die. Moving faces across the original layer boundaries made additional reductions possible. Integer gaps and adjacent swaps then equalized the sums while preserving every winning direction.

[Construction and search code](../../src/dice/3947x445/) · [Upstream MIT notice](../../src/dice/3947x445/LICENSE-YouhuaLi) · [Earlier 1873-face table](../3947x1873/)

## Reproduce and verify

Run both commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
sh src/dice/3947x445/verify.sh
sh src/dice/3947x445/reproduce.sh
```

The first command reads the delivered text directly. It checks record boundaries, positivity, distinctness, equal sums, the quadratic-residue rule for every pair and the recorded histogram. The second rebuilds the table from the saved order and checks it byte for byte. Both run offline.
