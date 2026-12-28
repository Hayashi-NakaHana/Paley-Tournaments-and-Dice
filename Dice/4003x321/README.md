# 4003 dice with 321 faces each

[Face labels](dice-4003x321.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/4003x321/dice-4003x321.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 4003

Each die has **159 pairs of faces and three middle faces**. Moving to the next die shifts every offset by one modulo 4003. Within each pair, the low label and the high label move in opposite directions by the same amount. The three middle labels also have a constant sum.

The [construction notes](../../src/dice/cyclic/) explain the cyclic method for 3947 dice. This table uses 159 offsets and two rankings of those offsets. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 4003`, `k = 159` and `H = 2001`. The first line gives the number of pairs and the search loss (zero). Each remaining line gives one triple `u r s`. Use residues from 0 to 4002.

1. For die `i` and each triple, set `v = (i + u) mod p`. Take the two labels `k*v + k − r` and `321*p − k*v − s`.
2. Set `z = (−i) mod p`. Add `k*p + 1 + z`, `k*p + p + 1 + ((z + H) mod p)` and `k*p + 3*p − ((2*z) mod p)`.
3. Sort the 321 labels in increasing order.

```text
159 0
1202 84 48
2884 154 87
1084 99 34
885 92 19
903 29 36
2624 121 90
2016 108 65
2289 120 71
1381 104 37
2019 112 52
1626 100 47
2455 122 75
2704 133 105
1634 105 59
1010 77 38
1390 113 53
1050 64 29
1352 74 63
1064 65 58
2833 140 68
1350 102 43
2109 93 79
2201 117 57
1007 61 45
1091 67 67
2861 148 51
2305 129 54
1093 82 18
1105 118 39
3709 85 41
1653 96 50
959 73 31
1190 78 46
2477 106 83
2826 81 93
2887 130 102
1188 68 78
2872 97 100
2160 80 82
1930 98 69
1480 95 66
1308 103 64
2088 116 11
2009 47 84
2868 87 106
2893 101 115
887 60 28
1364 123 9
1085 79 61
1664 132 40
2448 90 112
1511 126 72
995 34 89
2657 88 97
1835 89 91
1951 58 60
1888 49 81
1450 86 96
1180 36 98
881 110 21
2619 76 86
2062 107 70
404 115 49
2762 137 30
3514 111 42
1700 91 74
1509 125 33
2164 143 44
1801 114 62
1400 75 94
1162 56 77
998 44 108
1262 48 92
3181 149 56
2435 119 2
2476 127 35
875 131 1
3975 50 85
1244 25 80
2803 124 26
997 109 25
1340 83 118
3911 72 55
3437 139 22
2245 135 20
2260 128 12
3756 53 99
595 35 95
1546 144 32
1462 37 101
505 54 124
1741 57 135
2971 71 109
2661 70 104
1495 51 103
2524 66 107
2787 136 27
2389 146 10
101 152 14
2553 157 24
973 138 13
2505 153 17
2209 33 128
2966 69 127
411 156 6
1791 59 120
1853 42 122
1422 45 123
925 41 116
1097 22 117
3214 16 111
359 23 121
338 62 76
574 12 114
1478 46 143
453 13 138
1249 39 136
3215 52 110
940 134 5
1113 38 113
632 141 16
2227 43 149
1641 55 139
3557 14 134
1766 30 145
3511 158 8
3152 151 23
3700 9 144
3719 28 146
613 31 125
847 8 140
1259 6 132
1981 27 133
3623 94 73
1365 2 147
3140 63 88
3552 19 148
700 32 126
1074 142 7
2829 10 153
3573 20 130
2050 40 119
3679 18 155
2305 17 142
2647 150 15
3647 5 131
2356 7 141
2730 147 3
1213 15 151
3918 145 4
179 1 150
2212 155 0
273 21 129
1271 26 152
2171 24 137
1915 11 158
3973 3 157
1450 0 154
2323 4 156
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 4,003 |
| Faces per die | 321 |
| Labels, each used exactly once | 1 to 1,284,963 |
| Sum on every die | 206,236,722 |
| Mean on every die | 642,482 |
| Unordered pairs checked | 8,010,003 |
| Equally likely outcomes per pair | 103,041 |
| Least winning probability | 51521/103041 ≈ 50.00048524% |
| Greatest winning probability | 51525/103041 ≈ 50.00436719% |
| Pairs reversed by column voting | 3,781,532 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 4003 is a nonzero square. This construction gives an upper bound of 321 faces per die.

For example, die 28 beats die 7 in 51,521 outcomes and loses in 51,520. Comparing only the same positions in the sorted rows would give die 28 just 158 wins in 321 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 321 space-separated integers up to the next header. The IDs range from 0 to 4002. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 4003;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-4003
./build/verify-4003 321 Dice/4003x321/dice-4003x321.txt
```

The pipeline sets the order to 4003 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
