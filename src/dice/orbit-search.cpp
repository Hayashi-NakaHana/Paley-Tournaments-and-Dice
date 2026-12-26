#include <algorithm>
#include <array>
#include <chrono>
#include <cmath>
#include <cstdio>
#include <fstream>
#include <iostream>
#include <numeric>
#include <random>
#include <vector>
using namespace std;
constexpr int p = 3947;
using Perm = array<int, p>;
int main(int argc, char **argv) {
  if (argc != 6 && argc != 7) {
    cerr << "usage: orbit_search orbit_size templates seconds seed output\n";
    return 2;
  }
  const int g = stoi(argv[1]), k = stoi(argv[2]), seconds = stoi(argv[3]);
  const uint64_t seed = stoull(argv[4]);
  const string out = argv[5];
  const int d = g * k;
  if (((p - 1) / 2) % g || d % 2 == 0)
    return 2;
  mt19937_64 rng(seed);
  vector<int> H;
  bool qr[p] = {};
  for (int a = 1; a < p; ++a)
    qr[a * a % p] = true;
  for (int a = 1; a < p; ++a) {
    int t = 1;
    for (int j = 0; j < g; ++j)
      t = t * a % p;
    if (t == 1)
      H.push_back(a);
  }
  static int cls[p][p];
  fill(&cls[0][0], &cls[0][0] + p * p, -1);
  int nc = 0;
  for (int a = 0; a < p; ++a)
    for (int b = 0; b < p; ++b)
      if (a != b && qr[(b - a + p) % p] && cls[a][b] < 0) {
        for (int h : H) {
          cls[a * h % p][b * h % p] = cls[b * h % p][a * h % p] = nc;
        }
        ++nc;
      }
  if (nc * g != p * (p - 1) / 2)
    return 3;
  vector<Perm> perms(k), bestperms;
  vector<int> counts(nc);
  const int target =
      (d + 1) / 2 + atoi(getenv("EXTRA") ? getenv("EXTRA") : "0");
  auto penalty = [&](int c) {
    int defect = max(0, target - c);
    return defect * defect;
  };
  auto recalc = [&]() {
    fill(counts.begin(), counts.end(), 0);
    for (const Perm &v : perms)
      for (int i = 0; i < p; ++i)
        for (int j = i + 1; j < p; ++j)
          if (qr[(v[i] - v[j] + p) % p])
            ++counts[cls[v[i]][v[j]]];
    int s = 0;
    for (int c : counts)
      s += penalty(c);
    return s;
  };
  auto save = [&]() {
    string tmp = out + ".tmp";
    {
      ofstream file(tmp);
      file << g << ' ' << k << '\n';
      for (auto &perm : bestperms) {
        for (int x : perm)
          file << x << ' ';
        file << '\n';
      }
    }
    rename(tmp.c_str(), out.c_str());
  };
  int best = 1 << 29;
  auto start = chrono::steady_clock::now();
  uint64_t steps = 0;
  int restarts = 0;
  if (argc == 7) {
    ifstream src(argv[6]);
    int gg = 0, kk = 0;
    src >> gg >> kk;
    if (src && gg == g && kk == k) {
      for (auto &v : perms)
        for (int &x : v)
          src >> x;
      if (src) {
        bestperms = perms;
        best = recalc();
        save();
        if (best == 0)
          return 0;
      }
    }
  }
  vector<int> delta(nc), touched;
  vector<bool> marked(nc);
  touched.reserve(2 * p);
  while (chrono::duration<double>(chrono::steady_clock::now() - start).count() <
         seconds) {
    ++restarts;
    if (bestperms.empty() || restarts % 10 == 0) {
      for (auto &v : perms) {
        iota(v.begin(), v.end(), 0);
        shuffle(v.begin(), v.end(), rng);
      }
      if (restarts == 1 && g == (p - 1) / 2 && k == 1) {
        auto &v = perms[0];
        sort(v.begin(), v.end(), [](int a, int b) {
          return ((p + 1) / 2 - a - 1 + p) % p < ((p + 1) / 2 - b - 1 + p) % p;
        });
      }
    } else
      perms = bestperms;
    int cost = recalc();
    const int cycle =
        2000000; // ~1 cycle at low orbit size is still inexpensive.
    for (int it = 0; it < cycle; ++it) {
      if (cost < best) {
        best = cost;
        bestperms = perms;
        if (best < 30 || steps % 500 == 0)
          save();
        if (best < 10 || best % 10 == 0 || steps < 10000)
          cerr << "g=" << g << " d=" << d << " steps=" << steps
               << " best=" << best << "\n";
        if (best == 0)
          return 0;
      }
      if ((it & 1048575) == 0 &&
          chrono::duration<double>(chrono::steady_clock::now() - start)
                  .count() >= seconds)
        return 1;
      ++steps;
      double frac = double(it) / cycle;
      double temperature = 2.1 * pow(0.12, frac);
      int which = int(rng() % k);
      auto &v = perms[which];
      int a = int(rng() % (p - 1)), b = a + 1;
      if (rng() % 12 == 0) {
        b = min(p - 1, a + 1 + int(rng() % 10));
      }
      auto change = [&](int x, int y) {
        int c = cls[x][y];
        if (!marked[c]) {
          touched.push_back(c);
          marked[c] = true;
        }
        delta[c] += qr[(y - x + p) % p] ? 1 : -1;
      };
      // v lists small-to-large labels. Reversing x before y changes the win of
      // x over y by +1 if x->y.
      change(v[a], v[b]);
      for (int z = a + 1; z < b; ++z) {
        change(v[a], v[z]);
        change(v[z], v[b]);
      }
      int dc = 0;
      for (int c : touched)
        if (delta[c]) {
          dc += penalty(counts[c] + delta[c]) - penalty(counts[c]);
        }
      bool accept = dc <= 0 || generate_canonical<double, 53>(rng) <
                                   exp(-double(dc) / temperature);
      if (accept) {
        for (int c : touched)
          if (delta[c]) {
            counts[c] += delta[c];
            delta[c] = 0;
          }
        swap(v[a], v[b]);
        cost += dc;
      } else
        for (int c : touched)
          delta[c] = 0;
      for (int c : touched)
        marked[c] = false;
      touched.clear();
      // cost is rechecked periodically to catch incremental bookkeeping errors.
      if ((it & 1048575) == 0) {
        int exact = recalc();
        if (exact != cost) {
          cerr << "mismatch " << exact << " " << cost << '\n';
          return 4;
        }
      }
    }
  }
  save();
  cerr << "ended best=" << best << " steps=" << steps << "\n";
  return best ? 1 : 0;
}
