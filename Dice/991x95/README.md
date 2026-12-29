# 991 dice with 95 faces each

[Face labels](dice-991x95.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/991x95/dice-991x95.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 991

Each die has **46 pairs of faces and three middle faces**. Two lists of offsets generate the outer blocks. A small change to each of the three middle orders corrects the comparisons for the difference −3 modulo 991. A final sequence of 203 adjacent swaps equalizes the sums.

This table uses 4 fewer faces per die than the [99-face construction](../991x99/). GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Use `p = 991` and `H = 495`. The first line gives the block width `k = 46`, step `s = 408`, middle shift `c = 160` and move length `b = 12`. The next 46 rows give two ordered columns of offsets, `L` and `R`. Reduce every die ID modulo `p`.

1. Form the left blocks for `q = 0, …, p−1`. Each block lists `L[j] + q*s` in the order of the first column. Form the right blocks using `R[j] + q*s` in the order of the second column, with `q` running from `p−1` down to 0.
2. Make three middle lists, each with `q = 0, …, p−1`. Their entries are `c − q`, `c + H − q` and `c + (H+1)*(q+1)`, respectively. The next three data blocks each contain 991 displacements. In each middle list, fill position `q` from the original position `q + displacement[q]`, with positions counted from zero.
3. Concatenate the left blocks, middle lists and right blocks. At the start of each right block, take the ID immediately before the block and move it past the first `b` entries of that block. Keep their relative order. For each integer `j` in the last data block, swap positions `j` and `j+1` in the combined list, counting from 1. Apply the swaps in the given order. Number the final positions from 1 to get the face labels.

```text
46 408 160 12
66 708
715 948
590 960
788 81
280 14
690 105
468 944
956 190
818 571
974 86
944 956
159 366
9 103
79 234
342 196
86 9
14 321
439 79
271 974
938 938
160 245
379 380
245 426
337 365
365 284
81 448
284 342
196 280
105 715
234 271
948 379
366 420
420 20
380 788
448 427
427 66
708 690
103 439
20 454
960 590
426 160
190 462
462 337
571 468
454 818
321 159

0 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 4
0 3 -1 -1 -5 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3

3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1
2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2
1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3
3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1
2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2
1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3
3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1
2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2
1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3
3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1
2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2
1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3
3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1
2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2
1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3
3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1
2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2
1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3
3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 4 0
3 -1 2 -2 -6 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1
-3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3
-1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2 -2 1 -3 3 -1 2
-2 1 -3

0 0 4 1 -2 2 -1 -4 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2
0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0
2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1
1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2
0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0
2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1
1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2
0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0
2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1
1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2
0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0
2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1
1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2
0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0
2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1
1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2
0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0
2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1
1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2
0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0
2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1
1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2
0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0
2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1
1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2
0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0
2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1
1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2
0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0
2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1
1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2
0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0
2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1
1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2
0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0
2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1
1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2
0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 0 2 -1 1 -2 0 2
-1 1 -2

32957 24387 22041 19695 17349 15003 12657 10311 7965 5619 3273 927 44167 41821
39475 37129 34783 32437 30091 27745 25399 23053 20707 18361 16015 13669 11323 8977
6631 4285 1939 45179 42833 40487 38141 35795 33449 31103 28757 26411 24065 21719
19373 17027 14681 12335 9989 7643 5297 2951 605 43845 41499 39153 36807 34461
32115 29769 27423 25077 22731 20385 18039 15693 13347 11001 8655 6309 3963 1617
44857 1585 40165 37819 35473 33127 30781 28435 26089 23743 21397 19051 16705 14359
12013 9667 7321 4975 2629 43523 41177 38831 36485 34139 31793 29447 27101 24755
22409 20063 17717 15371 13025 10679 8333 5987 3641 1295 44535 42189 39843 37497
35151 32805 30459 28113 25767 23421 21075 18729 16383 14037 11691 9345 6999 4653
2307 45547 43201 40855 38509 36163 33817 29789 29125 26779 24433 22087 19741 17395
15049 12703 10357 8011 5665 3319 973 44213 41867 39521 37175 34829 32483 30137
27791 25445 23099 20753 18407 16061 13715 89461 29861 15823 26655 5067 26615 32989
8951 48375 5197 20077 45863 38639 9687 50141 66241 31555 2603 25833 73269 78753
49267 65367 32429 42511 53637 69737 47051 44443 27515 87125 57639 46775 10955 26701
46571 73315 78799 49313 65413 32383 3431
```

The following Python 3 script reads the parameters from this README. Run it in the same directory as the README to print the complete table in TXT format.

```python
from pathlib import Path

md = Path("README.md").read_text(encoding="utf-8")
fence = "`" * 3
data = md.split(fence + "text\n", 1)[1].split(fence, 1)[0].strip()

def matrix(block):
    return [list(map(int, line.split())) for line in block.splitlines()]

p = 991
parts = data.split("\n\n")
(k, s, c, b), *pairs = matrix(parts[0])
L, R = zip(*pairs)
H = p // 2
mid = [[(c - q) % p for q in range(p)],
       [(c + H - q) % p for q in range(p)],
       [(c + (H+1)*(q+1)) % p for q in range(p)]]

for j, block in enumerate(parts[1:4]):
    shift = list(map(int, block.split()))
    mid[j] = [mid[j][q + shift[q]] for q in range(p)]
word = [(x + q*s) % p for q in range(p) for x in L]
for order in mid:
    word.extend(order)
word.extend((x + q*s) % p for q in reversed(range(p)) for x in R)
for j in range((k+3)*p, len(word), k):
    word[j-1:j+b] = word[j:j+b] + [word[j-1]]
for j in map(int, parts[4].split()):
    word[j-1], word[j] = word[j], word[j-1]

dice = [[] for _ in range(p)]
for label, i in enumerate(word, 1):
    dice[i].append(label)

assert len(dice) == 991 and all(len(r) == 95 for r in dice)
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
| Dice | 991 |
| Faces per die | 95 |
| Labels, each used exactly once | 1 to 94,145 |
| Sum on every die | 4,471,935 |
| Mean on every die | 47,073 |
| Unordered pairs checked | 490,545 |
| Equally likely outcomes per pair | 9,025 |
| Least winning probability | 4513/9025 ≈ 50.00554017% |
| Greatest winning probability | 4515/9025 ≈ 50.02770083% |
| Pairs reversed by column voting | 203,863 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 991 is a nonzero square. This construction gives an upper bound of 95 faces per die.

For example, die 0 beats die 618 in 4,513 outcomes and loses in 4,512. Comparing only the same positions in the sorted rows would give die 0 just 46 wins in 95 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 95 space-separated integers up to the next header. The IDs range from 0 to 990. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 991;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-991
./build/verify-991 95 Dice/991x95/dice-991x95.txt
```

The pipeline sets the order to 991 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
