English · [简体中文](readme_zh.md)

# Paley Tournaments and Dice

[Interactive website](https://hayashi-nakahana.github.io/Paley-Tournaments-and-Dice/) · [English paper (PDF)](proof/paper/main.pdf) · [TeX and bibliography](proof/paper/)

**Jianhua Lin** · Independent Researcher · [hayasi25252@outlook.com](mailto:hayasi25252@outlook.com)

Pick seven of the 3947 dice. There is always another die that beats each of them individually with probability greater than one half. The advantage can be as small as one extra winning outcome in 3,508,129 rolls of a pair, counting all possible combinations.

## Computational result

Our exhaustive computation gives **a(7) = 3947** for the minimum order of a Paley tournament with Schütte’s property S₇. This is a proposed extension of [OEIS A362137](https://oeis.org/A362137).

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| a(n) | 1 | 3 | 7 | 19 | 67 | 331 | 1163 | **3947** |

For a finite field of order q congruent to 3 modulo 4, draw an arrow from i to j if j − i is a nonzero square. Property S₇ means that every seven vertices have a common predecessor. The minimum here is specific to Paley tournaments. For arbitrary tournaments it gives an upper bound of 3947 on the minimum order.

| Evidence | Scope |
|---|---|
| [Prime orders](data/prime-counterexamples.csv) | 277 explicit seven-sets with no common predecessor |
| [Other prime powers](data/prime-power-counterexamples.json) | 27, 243, 343, 1331 and 2187 |
| [Order 3947](data/result.json) | C++ search completed 167,953 blocks with 1,025,445,938 five-set visits |
| [Dice](dice/3947x1873/) | 3947 equal-mean dice, 1873 faces each, all pairs verified |

The positive result comes from the C++ search. The separate SAT search did not complete. The [English manuscript](proof/paper/main.pdf) describes the search. [Lean formalization](proof/lean/) is planned. No formal certificate or independent implementation of the positive search is claimed.

## Verification

Run from the repository root with Python 3.9+ and a C++17 compiler. Keep Python assertions enabled.

```sh
shasum -a 256 -c data/SHA256SUMS
python3 src/check.py
c++ -std=c++17 -O3 src/verify-dice.cpp -o verify-dice
./verify-dice < dice/3947x1873/dice-3947x1873.txt
```

The quick check verifies all 282 smaller orders and checks the block index. The dice checker reports the common sum, smallest and largest favored win counts, and largest label. Expect `6923312693 1754065 1754106 7439799`.

To repeat the entire positive search, allow many hours. The replay uses the original engine. Each block must finish with the recorded visit count.

```sh
c++ -std=c++17 -O3 src/engine.cpp -o engine
python3 src/check.py --replay
```

The manual **Full C++ replay** workflow divides the same work into 16 shards. All 16 must pass. Checking the log alone does not repeat the search.

## Dice and interactive companion

The [dice archive](dice/) retains selected personal constructions, including historical entries when improved. Equal means, distinct positive labels and equal face probabilities matter when comparing constructions. Any tournament satisfying the required Schütte property qualifies. The 1873-face result is an upper bound. No global face-count record is asserted.

To run the bilingual simulation locally, use the following commands and open [localhost](http://127.0.0.1:8047/).

```sh
python3 src/site.py
python3 -m http.server 8047 --directory _site --bind 127.0.0.1
```

Select **GitHub Actions** as the Pages source for deployment. [Website](website/) contains the English and Chinese interface, two selection modes, four computer strategies and theoretical and observed statistics. All die IDs start at 0. A pairwise advantage does not guarantee first place.

The 14 interactive chapters run from a three-die cycle to the 3947-vertex graph. Open `atlas.html?q=3947&die=0&vs=1` on the built site to inspect labels. The build generates groups of 16 rows for on-demand access. The game runs on the main page at `#play`.

The seven-die example is due to M. Oskar van Deventer. The 19-die data follow [Michael Purcell, Table 7](https://doi.org/10.1080/00029890.2023.2178218). The examples for 67, 331 and 1163 preserve the column orders from [SteefCoder’s FAS results](https://github.com/SteefCoder/nontransitive-dice/tree/42eb35998dff284a7852084a4422971bd167b7b9/tournaments/n-player/best_results), located through [Youhua Li’s survey](https://github.com/YouhuaLi/Intransitive_dice). We assigned new integer labels to equalize means. Run `node website/verify.mjs` for the six smaller tables. [Greedy Queens](https://greedyqueens.com/) inspired the interactive presentation.

## Search tools

For a new stochastic run use Python 3.11, gzip and [the pinned packages](src/dice/requirements.txt) in a virtual environment. The recorded template allows a restart without repeating annealing. The optimizer runs for up to eight hours and writes only in `work/search`. Search parameters include a 45,000-defect cutoff. A new search can produce different labels or stop at a different face count.

```sh
python3 -m pip install -r src/dice/requirements.txt
mkdir -p work/search
c++ -O3 -std=c++17 src/verify-dice.cpp -o work/search/verify
python3 src/dice/compress.py
python3 src/dice/optimize.py
```

For a fresh template, before compression run the commands below. The second seed search needs the first output. File format for these internal templates is a group size, a permutation count, then the permutations.

```sh
c++ -O3 -std=c++17 src/dice/orbit-search.cpp -o work/search/orbit
(cd work/search && ./orbit 1973 1 90 5643 seed.txt && EXTRA=5 ./orbit 1973 1 90 187 strong5.txt seed.txt)
```

## Credits and licensing

Jianhua Lin directed the research and supplied the methods. GPT assisted with implementation, counterexample verification and preparation of the materials. See [CITATION.cff](CITATION.cff) for attribution.

[MIT](LICENSE) covers original code and workflows. [CC BY 4.0](LICENSE-CC-BY-4.0) covers original writing and data where applicable. Third-party materials retain their respective rights.
