#include <algorithm>
#include <array>
#include <cstdint>
#include <iostream>
#include <string>
#include <vector>
using namespace std;
using U = uint64_t;
int p, w, t, lim, passno;
vector<int> invv, q, vals, counts, order;
vector<U> lose;
bool beats(int i, int j) { return q[j - i + p]; }
int norm(int a, int b, int c) {
  if (!beats(a, b))
    swap(a, b);
  return (int64_t)(c - a + p) * invv[b - a + p] % p;
}
bool ok(int a, int b, int c) {
  return norm(a, b, c) >= t && norm(a, c, b) >= t && norm(b, c, a) >= t;
}
struct Group {
  vector<int> ids;
  vector<U> table, fix;
  int m;
  U *row(int x) { return table.data() + (size_t)x * m; }
  void build() {
    m = max(1, (int(ids.size()) + 63) / 64);
    table.assign(size_t(p) * m, 0);
    fix.resize(m);
    for (int i = 0; i < (int)ids.size(); i++) {
      int j = ids[i];
      U bit = U(1) << (i % 64);
      for (int x = 0; x < p; x++)
        if (beats(j, x))
          row(x)[i / 64] |= bit;
    }
  }
};
Group g[4]; // 0 beats 0,1,t. Others miss just one.
vector<U> masks[5], ys;
int pop(const U *a, const U *b, int m) {
  int n = 0;
  for (int j = 0; j < m; j++)
    n += __builtin_popcountll(a[j] & b[j]);
  return n;
}
int group(int i) { return i < 3 ? i + 1 : 0; }
int hits(int i, int x) {
  Group &h = g[group(i)];
  return pop(h.row(x), masks[i].data(), h.m);
}
bool complete(int a, int b, int n) {
  int h[5] = {0, 0, 0, 0, 0};
  for (int i = 0; i < 5; i++) {
    Group &u = g[group(i)];
    U *A = u.row(a), *B = u.row(b);
    for (int j = 0; j < u.m; j++) {
      U z = i == 3 ? (~A[j] & B[j]) : i == 4 ? (A[j] & ~B[j]) : (A[j] & B[j]);
      masks[i][j] = z;
      h[i] += __builtin_popcountll(z);
    }
    if (h[i] < (n + 1) / 2)
      return false;
  }
  int perm[] = {0, 1, 2, 3};
  sort(perm, perm + 4, [&](int i, int j) { return h[i] < h[j]; });
  Group &u = g[0];
  auto &C = u.fix;
  for (int j = 0; j < u.m; j++)
    C[j] = u.row(a)[j] & u.row(b)[j];
  for (int x : order) {
    if (counts[x] < n)
      break;
    if (x == a || x == b || x == t)
      continue;
    int k = pop(u.row(x), C.data(), u.m);
    if (2 * k > n)
      continue;
    int need = n - k;
    bool bad = false;
    for (int i : perm)
      if (hits(i, x) < need) {
        bad = true;
        break;
      }
    if (bad)
      continue;
    // A survivor i in C beating x must not beat y.
    fill(ys.begin(), ys.end(), ~U(0));
    for (int j = 0; j < u.m && !bad; j++) {
      U v = C[j] & u.row(x)[j];
      while (v) {
        int i = u.ids[64 * j + __builtin_ctzll(v)];
        v &= v - 1;
        const U *line = lose.data() + size_t(i) * w;
        U any = 0;
        for (int z = 0; z < w; z++)
          any |= (ys[z] &= line[z]);
        if (!any) {
          bad = true;
          break;
        }
      }
    }
    if (bad)
      continue;
    for (int j = 0; j < w; j++)
      for (U z = ys[j]; z; z &= z - 1) {
        int y = 64 * j + __builtin_ctzll(z);
        if (y >= p || y < 2 || y == t || y == a || y == b || y == x)
          continue;
        cout << "FOUND 0 1 " << t << " " << a << " " << b << " " << x << " "
             << y << endl;
        return true;
      }
  }
  return false;
}
void prepare(int T) {
  t = T;
  vals.clear();
  if (!ok(0, 1, t))
    return;
  for (int x = t + 1; x < p; x++)
    if (ok(0, 1, x) && ok(0, t, x) && ok(1, t, x))
      vals.push_back(x);
  if (vals.size() < 2)
    return;
  for (auto &u : g)
    u.ids.clear();
  for (int i = 0; i < p; i++) {
    int j = (!beats(i, 0)) + 2 * (!beats(i, 1)) + 4 * (!beats(i, t));
    if (j == 0 || j == 1 || j == 2 || j == 4)
      g[j == 4 ? 3 : j].ids.push_back(i);
  }
  for (auto &u : g)
    u.build();
  for (int i = 0; i < 5; i++)
    masks[i].resize(g[group(i)].m);
}
int main(int argc, char **argv) {
  p = stoi(argv[1]);
  w = (p + 63) / 64;
  lim = p / 40;
  invv.resize(2 * p);
  q.resize(2 * p);
  counts.resize(p);
  ys.resize(w);
  for (int i = 1; i < p; i++) {
    q[int64_t(i) * i % p] = 1;
    invv[i] = i == 1 ? 1 : p - int64_t(p / i) * invv[p % i] % p;
  }
  for (int i = 0; i < p; i++) {
    invv[i + p] = invv[i];
    q[i + p] = q[i];
  }
  lose.assign(size_t(p) * w, 0);
  for (int i = 0; i < p; i++)
    for (int j = 0; j < p; j++)
      if (!beats(i, j))
        lose[size_t(i) * w + j / 64] |= U(1) << (j % 64);
  int T, start, end;
  while (cin >> T >> start >> end >> passno) {
    if (t != T)
      prepare(T);
    long long num = 0, full = 0;
    if (vals.size() >= 2)
      for (int a : vals)
        if (a >= start && a < end) {
          auto &u = g[0];
          bool ready = false;
          for (int b : vals)
            if (b > a && ok(0, a, b) && ok(1, a, b) && ok(t, a, b)) {
              ++num;
              int n = pop(u.row(a), u.row(b), u.m);
              if ((passno == 0 && n > lim) || (passno == 1 && n <= lim))
                continue;
              ++full;
              if (!ready) {
                order.clear();
                for (int x = 2; x < p; x++) {
                  counts[x] = pop(u.row(a), u.row(x), u.m);
                  if (passno != 1 || counts[x] > lim)
                    order.push_back(x);
                }
                sort(order.begin(), order.end(),
                     [](int i, int j) { return counts[i] > counts[j]; });
                ready = true;
              }
              if (complete(a, b, n))
                return 0;
            }
        }
    cout << "DONE " << num << " " << full << endl;
  }
}
