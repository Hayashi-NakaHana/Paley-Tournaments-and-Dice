# 3923 dice with 313 faces each

[Face labels](dice-3923x313.txt) · [Download TXT](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/3923x313/dice-3923x313.txt) · [Verification](#file-format-and-verification)

## Construction Information

Jianhua Lin · 29 December 2026 (UTC+8) · Paley tournament of order 3923

Each die has **155 pairs of faces and three middle faces**. Moving to the next die shifts every offset by one modulo 3923. Within each pair, the low label and the high label move in opposite directions by the same amount. The three middle labels also have a constant sum.

The [construction notes](../../src/dice/cyclic/) explain the cyclic method for 3947 dice. This table uses 155 offsets and two rankings of those offsets. GPT assisted with programming and verification.

<details>
<summary>Construction parameters and how to regenerate the labels</summary>

Set `p = 3923`, `k = 155` and `H = 1961`. The first line gives the number of pairs and the search loss (zero). Each remaining line gives one triple `u r s`. Use residues from 0 to 3922.

1. For die `i` and each triple, set `v = (i + u) mod p`. Take the two labels `k*v + k − r` and `313*p − k*v − s`.
2. Set `z = (−i) mod p`. Add `k*p + 1 + z`, `k*p + p + 1 + ((z + H) mod p)` and `k*p + 3*p − ((2*z) mod p)`.
3. Sort the 313 labels in increasing order.

```text
155 0
2169 75 63
2376 101 72
2909 103 81
2685 96 74
3434 57 106
2969 106 89
3035 124 94
3454 112 138
2611 86 51
3171 128 103
1654 83 49
2296 94 64
2788 108 77
2949 126 78
3189 122 109
1537 85 50
2550 93 68
2095 82 61
1224 63 40
1927 102 37
1991 80 25
1525 69 48
1520 72 55
1011 59 28
3049 89 95
2057 60 66
1445 76 32
2032 90 82
2331 100 130
2815 65 97
1274 45 62
3003 109 85
1217 99 21
1590 67 52
2301 119 60
1363 42 70
2778 149 42
2872 78 116
2709 88 67
1649 55 79
1627 110 39
1829 79 102
1775 34 86
2782 87 112
856 52 73
2080 61 76
2307 53 93
1657 68 92
1570 62 80
1106 24 69
1514 73 75
2766 64 84
1675 77 96
321 50 56
3705 84 117
1787 74 71
1196 105 11
1369 58 91
1818 116 53
324 92 7
2067 107 38
1611 91 43
1847 71 105
1272 120 35
1813 81 58
1834 66 111
3138 70 133
1544 117 65
1579 54 87
774 39 104
1845 49 101
2325 35 99
2104 44 83
422 95 54
595 41 100
1978 40 110
1252 29 98
2773 104 23
2906 154 45
3174 47 119
1428 21 90
547 115 18
1094 98 4
1487 30 122
1480 38 88
2083 97 59
1456 111 12
2790 114 20
3142 125 41
1956 127 31
420 113 24
3038 138 34
1470 147 26
1984 118 46
2260 148 57
3059 137 47
2193 134 9
1165 136 33
3629 141 36
456 121 22
3083 46 124
3651 142 30
2695 135 10
1488 56 120
1288 133 5
1715 43 125
2116 146 15
3164 153 44
2191 123 27
2744 130 1
1749 151 17
2921 11 145
2179 33 144
1858 48 113
1701 139 6
804 12 108
1329 140 29
3545 36 118
1473 22 115
1478 37 121
3640 25 114
3702 51 150
1879 6 140
3210 145 2
329 5 107
1382 132 19
936 8 128
880 7 136
503 9 129
2361 10 131
3419 18 123
3356 23 141
2617 129 16
705 31 154
1396 143 3
2228 16 146
2034 13 149
1590 17 151
2642 32 127
36 28 147
1223 27 135
1501 15 132
3121 131 13
3838 150 14
408 19 139
118 0 142
2580 14 126
51 26 137
3542 20 153
1435 3 143
3025 152 0
174 1 152
2779 144 8
101 2 148
1714 4 134
```

</details>

## Mathematical Properties

| Property | Value |
| --- | ---: |
| Dice | 3,923 |
| Faces per die | 313 |
| Labels, each used exactly once | 1 to 1,227,899 |
| Sum on every die | 192,166,350 |
| Mean on every die | 613,950 |
| Unordered pairs checked | 7,693,003 |
| Equally likely outcomes per pair | 97,969 |
| Least winning probability | 48985/97969 ≈ 50.00051037% |
| Greatest winning probability | 48989/97969 ≈ 50.00459329% |
| Pairs reversed by column voting | 3,558,172 |

For distinct i and j, die i wins more than half the time exactly when (j − i) mod 3923 is a nonzero square. This construction gives an upper bound of 313 faces per die.

For example, die 235 beats die 0 in 48,985 outcomes and loses in 48,984. Comparing only the same positions in the sorted rows would give die 235 just 155 wins in 313 comparisons and reverse the result.

## File format and verification

A header such as `>0` starts a record. Read all 313 space-separated integers up to the next header. The IDs range from 0 to 3922. All faces are equiprobable, and the two dice are rolled independently.

Run the following commands from the repository root with a C++17 compiler and a POSIX shell.

```sh
mkdir -p build
sed 's/^constexpr int N = 3947;$/constexpr int N = 3923;/' src/dice/verify-pairs.cpp |
  c++ -std=c++17 -O3 -x c++ - -o build/verify-3923
./build/verify-3923 313 Dice/3923x313/dice-3923x313.txt
```

The pipeline sets the order to 3923 in the source passed to the compiler, leaving the original file unchanged. The [verifier](../../src/dice/verify-pairs.cpp) reads the TXT directly, checks distinct labels and equal sums, and tests every pair against the Paley tournament. It runs offline and prints the full distribution of win counts.
