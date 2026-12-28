# Cyclic constructions for 3947 dice

[Face tables](../../../Dice/) · [Python generator](make_table.py) · [C++ search](search.cpp) · [Direct verifier](../verify-pairs.cpp)

## Regenerating a table

From the repository root, use Python 3 to regenerate the text from a small file of offsets. The second command compiles the independent C++17 verifier and compares the full output against the published report.

```sh
sh src/dice/cyclic/reproduce.sh 351
sh src/dice/verify.sh 351
```

## Reading the parameters

Let $p=3947$ and $H=1973$. A parameter file starts with the number $m$ of offsets and an integer loss. Only zero loss is accepted. The remaining $m$ lines give triples $(u_a,r_a,s_a)$, where $0\leq u_a<p$. The $r$ and $s$ columns are permutations of $0,\ldots,m-1$. Write $[t]_p$ for the least nonnegative residue. Die $i$ has $D=2m+3$ equiprobable faces.

For each triple set $v_a=[i+u_a]_p$ and use the two labels

$$
m v_a+m-r_a,\qquad mp+3p+m(p-1-v_a)+m-s_a.
$$

Put $z=[-i]_p$. The three remaining labels are

$$
mp+1+z,\qquad mp+1+p+[z+H]_p,\qquad mp+3p-[2z]_p.
$$

As $i$ varies, each $v_a$ traverses all residues. The two permutations therefore fill the low and high intervals exactly once. The three middle rows each fill a separate interval of length $p$. Together the labels run from 1 to $pD$ with no gaps or ties. Each low and high pair has constant sum. The three middle labels also have constant sum since $z+[z+H]_p-[2z]_p=H$. Hence every die has mean $(pD+1)/2$.

## Comparing two dice

For $d=[j-i]_p\ne 0$, write $W(i,j)$ for the number of ordered face pairs won by die $i$. Brackets around a logical condition indicate 1 for true and 0 for false. Then

$$
W(i,j)=\frac{D^2-1}{2}+[d\le H]+
\sum_{a,b:\,[u_a-u_b]_p=d}\big([r_a<r_b]+[s_a<s_b]-1\big).
$$

All comparisons between different intervals split evenly. In the middle three positions, the number of same-position wins is $2$ for $1\le d\le H$ and $1$ otherwise. To see this, take the three within-interval ranks modulo $p$ as $z,[z+H]_p,[-2z-1]_p$. Their sum is constant. The three changes in rank from $j$ to $i$ have positive residues $d,d,[-2d]_p$. Their ordinary signed sum is zero, so the number of negative changes equals the sum of those residues divided by $p$.

In the low and high intervals the group orders are reversed. Unequal groups give one win and one loss. Equal groups occur precisely at $[u_a-u_b]_p=d$ and contribute the two rank tests in the formula. This reduces the search to 1973 opposite pairs of differences. The direct verifier separately counts all outcomes for all 7,787,431 unordered pairs using the delivered integers.

## Search

The search keeps two rankings of the offsets. At each step it can slide an offset in a ranking or delete it and try replacements. For a proposed offset it sweeps the possible insertion ranks and updates the cost of each position in the second ranking. The loss is the sum, over the 1973 favored differences, of the number of extra wins needed to reach $(D^2+1)/2$. The annealing schedule occasionally permits a larger loss.

Compile the search with assertions enabled. This example loads the published 351-face parameters, checks their loss and writes them out again.

```sh
mkdir -p work/cyclic
c++ -O3 -std=c++17 src/dice/cyclic/search.cpp -o work/cyclic/search
work/cyclic/search 174 0 110 7 0.6 0.3 work/cyclic/check.txt data/offsets-3947x351.txt
cmp data/offsets-3947x351.txt work/cyclic/check.txt
```

Arguments are the offset count, iteration limit, seed, probes per move, starting temperature, ending temperature, output file and optional input checkpoint. Omitting the checkpoint starts a greedy search. Reducing the offset count by one removes two faces per die. A nonzero loss at the end of a run leaves the question open. For any new zero-loss result, regenerate the table with `make_table.py` and run the direct verifier.
