# Reproducing the 445-face construction

[Face table and properties](../../../Dice/3947x445/) · [Verification report](../../../data/verification-3947x445.json) · [Upstream MIT notice](LICENSE-YouhuaLi)

Run `sh reproduce.sh` to rebuild the table byte for byte from `order.txt`. Run `sh verify.sh` to audit all pairwise comparisons independently. The scripts work in this directory and require a C++17 compiler.

## Construction

The starting point was [Youhua Li's 481-face table](https://github.com/YouhuaLi/Intransitive_dice/blob/78d15b7f848c91f0906b07307c02ebafe8d0bedd/best_results/paley_3947_481.txt) and the [FAS annealing approach](https://github.com/YouhuaLi/Intransitive_dice/blob/78d15b7f848c91f0906b07307c02ebafe8d0bedd/bilevel/fas_anneal.cpp). The supplied data retain the original vertex numbering.

The reduction searches over two outer lists of matched face occurrences and a central permutation. Each die appears (445 − 1)/2 times in each outer list. A copy can move beside a different copy, even across the old layer boundaries.

For two dice, comparing the middle faces supplies the initial advantage. Every pair of outer tokens contributes four comparisons. The two comparisons across the center cancel each other. If the two within-list comparisons agree, they add one win above the even split for the favored die. If they disagree, their net effect is zero. The remaining comparisons between the center and an outer pair cancel. This permits local updates without restricting either list to disjoint voting bands.

For a proof of this accounting, put m = 222. Let c be 1 if i wins the central comparison and 0 otherwise. Let T be the number of agreements for i minus the number for j among the m² pairs of matched occurrences. The exact win count is

    W(i,j) = 2m² + 2m + c + T.

Indeed the two same-side comparisons contribute m² + T in total. The cross-side comparisons contribute m², and the comparisons involving exactly one center contribute 2m. The threshold for a strict win is 2m² + 2m + 1. Pairing the two sets of occurrences of any die differently leaves W unchanged.

For each Paley edge the penalty is max(0, 99013 − W(i,j)). The search uses the sum of these penalties. Simulated annealing sometimes accepts an increase. Other moves change the order near a tight comparison so that a different occurrence can cover it. An occurrence is free if removing it from both outer lists would leave all current penalties unchanged. A free occurrence can be reassigned to support a comparison and thereby release another one. The later solver versions search for short chains of these transfers. Success is certified by inspecting the actual final labels.

To repair a comparison, the algorithm can reposition two faces of the same die together. It may also rearrange their neighbors. In each outer list, a bit records whether a nearby occurrence must precede the insertion. A locked comparison between two neighbors gives a precedence constraint. If a particular neighbor would cause a loss by preceding the new token in both lists, placing it first in one list forces it to follow the new token in the other. The opposite case is analogous. Propagating these implications can satisfy two or more requirements with one token. Candidate moves are checked against the current win counts.

The saved word lists die indices in ascending order of unbalanced labels. Integer gaps near the central permutation compensate for systematic rank-sum bias. The last discrepancies are removed by adjacent swaps and integral flows on disjoint candidate swaps. Each unit moves one point of face sum between two dice. Changes that would destroy a strict win are forbidden. The packaged replay fixes the half-gap parameter at 826.

## Exploring other face counts

`reproduce/search.cpp` contains a research version of the compression solver. A separate run may follow a different path. The exact replay above starts after the stochastic part. To try a new search with the pinned 481-face file, put it beside the following commands in this directory. The example uses a finite budget and might leave unresolved comparisons.

```sh
python3 import_li.py paley_3947_481.txt > start.bin
c++ -std=c++17 -O3 search.cpp -o search
./search 481 479 1000000 419 18 0.15 0.11 run.duo 481 12 110000 6 4 < start.bin
```

The search parameters are input band count (0 for a native checkpoint), target faces, steps, seed, samples per direction, starting and ending temperatures, checkpoint path, starting face count, slide limit, sweep interval, initial sweeps, and refresh sweeps. The final optional parameter sets the number of preconditioning rounds that remove spare occurrences before forced deletions. A nonzero exit status means that a valid answer has not been certified. Recheck a successful word using the builder and independent verifier. Native binary checkpoints are intended for local continuation.

To start directly from the 445-face solution, run the following commands in this directory. The upstream data file is unnecessary for this path. After compiling the solver, restore the checkpoint and confirm that its loss is zero. The optional final command tries to remove two faces.

```sh
c++ -std=c++17 -O3 search.cpp -o search
python3 from_word.py order.txt > warm.duo
./search 0 445 0 3 23 0.15 0.12 check.duo 445 12 100000 0 0 < warm.duo
./search 0 443 3000000 137 13 0.15 0.12 next.duo 445 11 45000 4 2 8 < warm.duo
```

Only on successful termination of the last command, try the equal-sum construction and independently verify the resulting file. Equalization can fail on other words. A checkpoint with positive loss is never evidence of impossibility.

```sh
c++ -std=c++17 -O3 build.cpp -o build
c++ -std=c++17 -O3 ../verify-pairs.cpp -o verify
./build 443 auto --binary < next.duo.word > candidate.txt && ./verify 443 candidate.txt
```
