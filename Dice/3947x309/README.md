# 3947 dice with 309 faces each

[Face labels](dice-3947x309.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/3947x309/dice-3947x309.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Eight players · Paley tournament of order 3947

Each die has **153 pairs of faces and three middle faces**. Moving to the next die shifts every offset by one modulo 3947. Within each pair, the low label and the high label move in opposite directions by the same amount. The three middle labels also have a constant sum.

This table uses 42 fewer faces per die than the [351-face construction](../3947x351/). The [construction notes](../../src/dice/cyclic/) explain the formula and the search over offsets and rankings. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 3947`, `k = 153` and `H = 1973`. The first line gives the number of pairs and the search loss (zero). Each remaining line gives one triple `u r s`. Use residues from 0 to 3946.

1. For die `i` and each triple, set `v = (i + u) mod p`. Take the two labels `k*v + k − r` and `309*p − k*v − s`.
2. Set `z = (−i) mod p`. Add `k*p + 1 + z`, `k*p + p + 1 + ((z + H) mod p)` and `k*p + 3*p − ((2*z) mod p)`.
3. Sort the 309 labels in increasing order.

```text
153 0
3476 66 37
374 67 75
711 106 39
255 75 67
1296 133 89
392 79 52
3300 59 51
1235 118 117
524 116 53
814 112 80
776 84 82
266 77 45
809 97 83
679 96 68
1181 93 88
3278 69 30
89 63 61
419 81 78
3204 35 20
469 105 91
187 89 62
3295 48 50
2877 109 4
127 64 56
997 132 58
593 78 100
3381 62 73
1137 129 81
499 76 93
2945 40 72
2231 101 47
890 85 98
1431 47 139
1168 130 77
3738 27 57
166 72 70
362 70 65
932 100 63
245 82 90
3318 88 24
3276 65 6
3433 37 85
3377 115 34
849 121 97
3498 102 43
817 125 54
1266 142 71
1148 74 103
1027 107 79
2840 26 60
3116 95 27
14 56 96
3256 83 41
3831 80 94
3935 119 48
1228 141 69
3816 104 26
3260 111 16
3284 113 32
3541 117 23
964 123 76
341 110 44
496 92 66
445 108 22
112 126 33
3449 43 92
878 61 110
500 60 106
927 91 87
3214 53 74
1167 137 46
1375 5 138
3570 134 9
2602 90 3
3255 55 99
2415 114 15
3166 30 84
3890 42 105
818 103 36
1314 45 122
2276 122 38
1259 73 127
312 68 64
2482 120 42
2133 98 49
1925 71 101
1367 86 120
1812 87 55
2838 41 59
3807 136 29
389 94 40
3911 58 121
227 54 130
1096 1 107
1191 38 111
1205 46 118
3614 12 86
457 50 114
315 139 25
2337 44 108
534 57 95
3150 39 134
1915 124 13
2811 99 21
59 21 150
661 29 136
1156 131 19
2519 52 104
724 19 116
3945 138 28
2130 128 18
1783 0 143
1934 20 109
3186 31 141
2647 25 140
2259 24 124
599 135 5
480 4 123
1238 17 132
567 10 133
2858 49 119
3753 33 126
2761 28 135
846 127 31
1288 150 35
2062 6 125
3744 16 131
35 143 14
1707 32 115
2221 140 11
2356 36 113
2108 7 145
124 147 12
3252 8 148
3053 34 112
3456 15 129
2726 151 8
1085 51 102
2121 14 147
2918 18 142
1141 11 128
576 146 0
351 9 152
3034 22 151
792 149 7
3156 148 1
2172 2 149
1404 23 144
3417 3 137
3496 13 146
1932 145 17
76 144 10
2341 152 2
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 3,947 |
| Faces per die | 309 |
| Labels, each used exactly once | 1 to 1,219,623 |
| Sum on every die | 188,431,908 |
| Mean on every die | 609,812 |
| Unordered pairs checked | 7,787,431 |
| Equally likely outcomes per pair | 95,481 |
| Least winning probability | 47741/95481 ≈ 50.00052366% |
| Greatest winning probability | 47744/95481 ≈ 50.00366565% |
| Pairs reversed by column voting | 3,596,078 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 3947 is a nonzero square. This construction gives an upper bound of 309 faces per die.

For example, die 79 beats die 0 in 47,741 outcomes and loses in 47,740. Comparing only the same positions in the sorted rows would give die 79 just 153 wins in 309 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 309 space-separated integers up to the next header. The IDs range from 0 to 3946. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
c++ -std=c++17 -O3 src/dice/verify-pairs.cpp -o build/verify-3947
./build/verify-3947 309 Dice/3947x309/dice-3947x309.txt
```

The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
