// Independent audit of a FASTA-like dice-3947xK.txt. No dependency on
// the search procedure, auxiliary orders, or a voting interpretation.
#include <algorithm>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <map>
#include <numeric>
#include <stdexcept>
#include <string>
#include <vector>

using namespace std;
constexpr int N = 3947;
using Label = int32_t;

void require(bool ok, const string &msg) {
  if (!ok)
    throw runtime_error(msg);
}

int main(int argc, char **argv) try {
  require(argc == 3, "usage: verify K dice-3947xK.txt");
  int m = stoi(argv[1]);
  require(m > 0 && m <= 10000, "unsupported face count");
  ifstream in(argv[2]);
  require(in.good(), "cannot open data");
  vector<vector<Label>> dice(N, vector<Label>(m));
  vector<Label> all;
  all.reserve(N * m);
  int64_t total = 0;
  string header;
  for (int i = 0; i < N; ++i) {
    require(bool(in >> header) && header == ">" + to_string(i),
            "invalid header, face count or index at die " + to_string(i));
    auto &row = dice[i];
    for (Label &x : row) {
      if (!(in >> x) || x <= 0)
        throw runtime_error("invalid label at die " + to_string(i));
      all.push_back(x);
    }
    require(is_sorted(row.begin(), row.end()), "unsorted die " + to_string(i));
    auto sum = accumulate(row.begin(), row.end(), int64_t(0));
    if (i == 0)
      total = sum;
    require(sum == total, "unequal sum at die " + to_string(i));
  }
  require(!(in >> header), "extra tokens");
  sort(all.begin(), all.end());
  require(adjacent_find(all.begin(), all.end()) == all.end(),
          "duplicate label");

  // The convention is i -> j when (j-i) mod 3947 is a nonzero square.
  vector<bool> square(N);
  for (int i = 1; i < N; i++)
    square[(i * i) % N] = true;
  for (int i = 1; i < N; i++)
    require(square[i] != square[N - i], "invalid tournament");
  int differences = 0, pairs = 0;
  int exw = -1, exl = -1, exwins = 0, excolumns = 0;
  map<int, int> histogram;
  for (int i = 0; i < N; i++)
    for (int j = i + 1; j < N; j++) {
      int w = square[j - i] ? i : j, l = i + j - w;
      const auto &W = dice[w], &L = dice[l];
      // For each W[t], h counts ALL lower labels on L. Processing W in
      // descending order means the pointer h never needs to move up.
      int h = m, wins = 0, votes = 0;
      for (int t = m - 1; t >= 0; --t) {
        while (h && L[h - 1] >= W[t])
          --h;
        wins += h;
        votes += W[t] > L[t];
      }
      if (2 * wins <= m * m)
        throw runtime_error("failed comparison: " + to_string(w) +
                            " must beat " + to_string(l));
      if (2 * votes <= m) {
        if (!differences || votes < excolumns) {
          exw = w;
          exl = l;
          exwins = wins;
          excolumns = votes;
        }
        differences++;
      }
      histogram[wins]++;
      pairs++;
    }
  require(pairs == N * (N - 1) / 2, "missing pairs");
  int64_t g = gcd(total, int64_t(m));
  cout << "{\n  \"status\": \"PASS\",\n  \"dice\": " << N
       << ",\n  \"faces\": " << m << ",\n  \"distinct\": " << all.size()
       << ",\n  \"minimumLabel\": " << all.front()
       << ",\n  \"maximumLabel\": " << all.back() << ",\n  \"sum\": " << total
       << ",\n  \"mean\": \"" << total / g;
  if (g != m)
    cout << "/" << m / g;
  cout << "\",\n  \"pairs\": " << pairs << ",\n  \"denominator\": " << m * m
       << ",\n  \"min\": " << histogram.begin()->first
       << ",\n  \"max\": " << histogram.rbegin()->first
       << ",\n  \"votingDifferences\": " << differences;
  if (differences)
    cout << ",\n  \"example\": {\"winner\": " << exw << ", \"loser\": " << exl
         << ", \"allWins\": " << exwins << ", \"alignedWins\": " << excolumns
         << "}";
  cout << ",\n  \"histogram\": {";
  bool first = true;
  for (auto [wins, count] : histogram) {
    if (!first)
      cout << ",";
    cout << "\n    \"" << wins << "\": " << count;
    first = false;
  }
  cout << "\n  }\n}\n";
  return 0;
} catch (const exception &e) {
  cerr << "FAIL: " << e.what() << "\n";
  return 1;
}
