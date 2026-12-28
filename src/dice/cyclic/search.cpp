// Character tournament over F_p. Two orderings of t offsets determine a
// pair of exactly complementary bands with freely chosen internal ranks.
// The three central ranks realize precisely the forward semicircle.
#include <algorithm>
#include <array>
#include <cassert>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <numeric>
#include <random>
#include <string>
#include <vector>
using namespace std;
constexpr int P = 3947, H = P / 2, M = 384;
int K, coeff[P * 2], x[M], ord[2][M], rnk[2][M], n;
int margin[H + 1], need[H + 1], loss, wrong;
int bad[H + 1], where[H + 1];
mt19937 gen;
inline int ur(int m) { return (uint64_t(gen()) * m) >> 32; }
inline int sgn(int a) { return (a > 0) - (a < 0); }
inline int edge(int a, int b) { return coeff[a - b + P]; }
inline int mod(int v) { return v < 0 ? v + P : v >= P ? v - P : v; }
inline int penalty(int h) { return max(-h, 0); }
// A signed difference adds a unit to, or takes one from, its margin.
void impact(int a) {
  if (!a)
    return;
  int h = abs(a), z = margin[h], c = z + sgn(a);
  if (c < 0 && z >= 0) {
    where[h] = wrong;
    bad[wrong++] = h;
  }
  if (c >= 0 && z < 0) {
    int i = where[h], k = bad[--wrong];
    where[k] = i;
    bad[i] = k;
  }
  loss += penalty(c) - penalty(z);
  margin[h] = c;
}
void setup() {
  bool q[P] = {};
  for (int i = 1; i < P; i++)
    q[i * i % P] = 1;
  for (int i = 0; i < P; i++)
    coeff[i] = coeff[P + i] = min(i, P - i) * (q[i] ? 1 : -1);
  for (int i = 1; i <= H; i++) {
    need[i] = !q[i];
    if (need[i])
      impact(-i);
  }
}
void check() {
  int test[H + 1] = {};
  bool was[2][M] = {};
  for (int p = 0; p < 2; p++)
    for (int j = 0; j < n; j++) {
      int a = ord[p][j];
      assert(!was[p][a] && rnk[p][a] == j);
      was[p][a] = true;
    }
  for (int i = 0; i < n; i++) {
    int a = ord[0][i];
    for (int j = 0; j < i; j++) {
      int b = ord[0][j];
      if (rnk[1][b] < rnk[1][a]) {
        int d = edge(x[b], x[a]);
        test[abs(d)] += sgn(d);
      }
    }
  }
  int z = 0, u = 0;
  for (int i = 1; i <= H; i++) {
    assert(test[i] - need[i] == margin[i]);
    z += penalty(margin[i]);
    u += margin[i] < 0;
  }
  assert(z == loss && u == wrong);
}
void put(int a, int v, int f, int g) {
  for (int i = 0; i < n; i++) {
    int b = ord[0][i];
    if ((i >= f) == (rnk[1][b] >= g))
      impact((i >= f ? 1 : -1) * edge(v, x[b]));
  }
  x[a] = v;
  for (int p = 0; p < 2; p++) {
    int k = p ? g : f;
    for (int j = n; j > k; j--) {
      int u = ord[p][j - 1];
      ord[p][j] = u;
      rnk[p][u] = j;
    }
    rnk[p][a] = k;
    ord[p][k] = a;
  }
  n++;
}
void drop(int a) {
  int f = rnk[0][a], g = rnk[1][a];
  for (int j = 0; j < n; j++)
    if (j != f) {
      int b = ord[0][j];
      if ((j > f) == (rnk[1][b] > g))
        impact((j > f ? -1 : 1) * edge(x[a], x[b]));
    }
  n--;
  for (int p = 0; p < 2; p++) {
    for (int j = rnk[p][a]; j < n; j++) {
      int u = ord[p][j + 1];
      ord[p][j] = u;
      rnk[p][u] = j;
    }
  }
}
struct Choice {
  int f, g, v, best = 100000, ties = 0;
  void offer(int a, int b, int w, int z) {
    if (z > best)
      return;
    if (z < best)
      best = z, ties = 0;
    if (!ur(++ties))
      f = a, g = b, v = w;
  }
};
// For an offset v, sweep all insertion ranks in the first ordering.
// costs[j] + base is the loss for inserting at rank j in the second.
// Entries sharing the same difference must be updated together.
struct Cursor {
  int16_t costs[M + 1];
  int base, off;
  int head[H + 1] = {}, nxt[M + 1], delta[M + 1], which[M + 1], row[M],
               init[H + 1];
  inline void changeRange(int left, int right, int diff) {
    if (!diff)
      return;
    for (int i = left; i < right; i++)
      costs[i] += diff;
  }
  void assess(int v, Choice &best) {
    int total = loss;
    for (int j = n; j >= 1; j--) {
      int b = ord[1][j - 1];
      int a = edge(v, x[b]), h = abs(a);
      if (!head[h])
        init[h] = margin[h];
      delta[j] = sgn(a);
      which[j] = h;
      nxt[j] = head[h];
      head[h] = j;
      total += penalty(init[h] + delta[j]) - penalty(init[h]);
      init[h] += delta[j];
      row[rnk[0][b]] = j;
    }
    costs[0] = total;
    for (int j = 1; j <= n; j++) {
      int h = which[j];
      total += penalty(init[h] - delta[j]) - penalty(init[h]);
      init[h] -= delta[j];
      costs[j] = total;
    }
    for (int j = 1; j <= n; j++)
      init[which[j]] += delta[j];
    base = 0;
    for (int i = 0; i <= n; i++) {
      if ((i == 0 || delta[row[i - 1]] <= 0) &&
          (i == n || delta[row[i]] >= 0)) {
        int16_t small = costs[0];
        for (int j = 1; j <= n; j++)
          small = min(small, costs[j]);
        if (small + base <= best.best) {
          int l = ur(n + 1), j = l;
          while (costs[j] != small)
            if (++j > n)
              j = 0;
          best.offer(i, j, v, small + base);
        }
      }
      if (i == n)
        break;
      int j = row[i], h = which[j], d = delta[j], z = init[h];
      init[h] -= d;
      int prev = 0;
      if (!nxt[head[h]]) {
        int u = penalty(z - d) - penalty(z),
            w = penalty(z - 2 * d) - penalty(z - d);
        base += w;
        changeRange(0, j, u - w);
      } else {
        for (int t = head[h]; t; t = nxt[t]) {
          int c = penalty(z - d) - penalty(z);
          changeRange(prev, t, c);
          z -= delta[t];
          prev = t;
        }
        changeRange(prev, n + 1, penalty(z - d) - penalty(z));
      }
    }
    for (int j = 1; j <= n; j++)
      head[which[j]] = 0;
  }
};
Cursor cur;
int power[2 * M + 1];
// Try sliding one offset past its neighbors in one ordering.
void slide(int i, int p, double T) {
  int t = rnk[p][i], low = 0, idx = t, ties = 1;
  auto scan = [&](int step) {
    int a = t, score = 0;
    for (int j = 1; j <= n; j++) {
      a += step;
      if (a < 0 || a >= n)
        break;
      int e = -step * edge(x[i], x[ord[p][a]]), h = abs(e);
      power[j] = e;
      score += penalty(margin[h] + sgn(e)) - penalty(margin[h]);
      margin[h] += sgn(e);
      if (score <= low) {
        if (score < low)
          low = score, ties = 0;
        if (!ur(++ties))
          idx = a;
      }
      if (score > low + 4)
        break;
    }
    for (int b = t + step; b != a + step && b >= 0 && b < n; b += step) {
      int e = power[abs(b - t)];
      margin[abs(e)] -= sgn(e);
    }
  };
  scan(1);
  scan(-1);
  if (idx == t && ur(1000) < int(T * 300)) {
    int s = ur(2) ? 1 : -1;
    if (t + s >= 0 && t + s < n) {
      int e = -s * edge(x[i], x[ord[p][t + s]]);
      if (e > 0 || margin[abs(e)] > 0 || ur(100000) < 100000 * exp(-1 / T))
        idx = t + s;
    }
  }
  if (idx == t)
    return;
  int step = sgn(idx - t);
  for (int j = t; j != idx; j += step) {
    int b = ord[p][j + step];
    impact(-step * edge(x[i], x[b]));
    ord[p][j] = b;
    rnk[p][b] = j;
  }
  ord[p][idx] = i;
  rnk[p][i] = idx;
}
void save(const string &dest) {
  auto tmp = dest + ".tmp";
  FILE *f = fopen(tmp.c_str(), "w");
  assert(f);
  fprintf(f, "%d %d\n", n, loss);
  for (int i = 0; i < n; i++)
    fprintf(f, "%d %d %d\n", x[i], rnk[0][i], rnk[1][i]);
  fclose(f);
  if (rename(tmp.c_str(), dest.c_str()))
    abort();
}
void read(const string &src) {
  int len, old;
  FILE *f = fopen(src.c_str(), "r");
  if (!f)
    abort();
  if (fscanf(f, "%d%d", &len, &old) != 2)
    abort();
  int v[M], f0[M], f1[M];
  if (len >= M || len < 1)
    abort();
  for (int i = 0; i < len; i++)
    if (fscanf(f, "%d %d %d", &v[i], &f0[i], &f1[i]) != 3)
      abort();
  fclose(f);
  for (int i = 0; i < len; i++) {
    int a = 0, b = 0;
    if (v[i] < 0 || v[i] >= P || f0[i] < 0 || f0[i] >= len || f1[i] < 0 ||
        f1[i] >= len)
      abort();
    for (int j = 0; j < i; j++) {
      if (f0[j] == f0[i] || f1[j] == f1[i])
        abort();
      a += f0[j] < f0[i];
      b += f1[j] < f1[i];
    }
    put(i, v[i], a, b);
  }
  if (loss != old)
    abort();
  while (n > K)
    drop(n - 1);
}
void init(int draws) {
  for (int i = n; i < K; i++) {
    Choice q;
    if (!i)
      put(i, ur(P), 0, 0);
    else {
      int sample = draws;
      if (draws < 1)
        sample = 1;
      for (int j = 0; j < sample; j++) {
        int v = ur(P);
        if (draws == P)
          v = j;
        else if (j % 3 && wrong) {
          int h = bad[ur(wrong)];
          v = mod(x[ur(n)] + (ur(2) ? h : -h));
        }
        cur.assess(v, q);
      }
      put(i, q.v, q.f, q.g);
      assert(loss == q.best);
    }
    if (i % 20 == 19)
      fprintf(stderr, "built %d loss %d\n", n, loss);
  }
  check();
}
int main(int argc, char **argv) {
  if (argc < 8 || argc > 9) {
    fprintf(stderr,
            "usage: search m steps seed probes T0 T1 output [checkpoint]\n");
    return 2;
  }
  K = atoi(argv[1]);
  int iters = atoi(argv[2]);
  gen.seed(atoi(argv[3]));
  int probes = atoi(argv[4]);
  double T0 = atof(argv[5]), T1 = atof(argv[6]);
  string dest = argv[7];
  if (K < 1 || K >= M || iters < 0 || probes < 1 || !(T0 > 0 && T1 > 0))
    return 2;
  setup();
  if (argc > 8)
    read(argv[8]);
  init(P);
  using clk = chrono::steady_clock;
  auto start = clk::now();
  int best = loss;
  save(dest);
  int accept = 0, rise = 0;
  for (int step = 1; step <= iters && loss; step++) {
    double T = T0 * pow(T1 / T0, double(step) / iters);
    if (step % 10000 == 0) {
      check();
      fprintf(stderr,
              "step %d loss %d bad %d best %d accepts %d up %d time %.3f\n",
              step, loss, wrong, best, accept, rise,
              chrono::duration<double>(clk::now() - start).count());
    }
    for (int j = 0; j < 6 && loss; j++)
      slide(ur(n), ur(2), T);
    if (!loss) {
      best = 0;
      save(dest);
      break;
    }
    int a = ur(n);
    if (ur(3) == 1) {
      for (int j = 1; j < 3; j++) {
        int b = ur(n);
        if (abs(rnk[0][b] + rnk[1][b] + 1 - n) <
            abs(rnk[0][a] + rnk[1][a] + 1 - n))
          a = b;
      }
    }
    int old = loss, f = rnk[0][a], g = rnk[1][a], value = x[a];
    drop(a);
    Choice q;
    int cap = int(-T * log((gen() + 0.5) * 0x1p-32));
    for (int j = 0; j < probes && q.best >= old; j++) {
      int h = wrong ? bad[ur(wrong)] : 1;
      int b = ord[0][ur(n)];
      int v = (j == 0 && ur(6) == 0) ? value
              : ur(5)                ? mod(x[b] + (ur(2) ? h : -h))
                                     : ur(P);
      cur.assess(v, q);
    }
    if (q.best <= old + cap) {
      put(a, q.v, q.f, q.g);
      accept++;
      rise += loss > old;
      if (loss != q.best)
        abort();
    } else
      put(a, value, f, g);
    if (loss < best) {
      best = loss;
      save(dest);
      check();
    }
  }
  check();
  fprintf(stderr, "end %d best %d wrong %d time %.3f\n", loss, best, wrong,
          chrono::duration<double>(clk::now() - start).count());
  return best != 0;
}
