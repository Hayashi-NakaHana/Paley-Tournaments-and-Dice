// Two long words of matched face occurrences, with a central permutation.
// Each outer token has a face at either side of the central permutation.
// Both lists run from strong to weak. Only agreements contribute to margins.
#include <algorithm>
#include <array>
#include <cassert>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <functional>
#include <numeric>
#include <queue>
#include <random>
#include <string>
#include <vector>
using namespace std;
constexpr int N = 3947, D = 240, A = N * D + 1;
int k;
int id(int v, int p) { return 1 + v * D + p; }
int die(int a) { return (a - 1) / D; }
mt19937 gen;
int ur(int n) { return (uint64_t(gen()) * uint32_t(n)) >> 32; }
struct Entry {
  int e, h;
  operator int() const { return e; }
};
struct Token {
  int nxt[2] = {}, prv[2] = {};
  vector<Entry> edge;
};
Token node[A];
short price[A];
int recent[A];
vector<int> listx[N];
int central[N];
int8_t win[N][N];
short slack[N][N];
uint8_t sponsor[N][N][2];
vector<int> debt[N];
uint8_t nearCopy[N][N];
int loc[N][N], head[N][N];
vector<int> broken;
long long loss;
struct Arc {
  int u, v, next;
};
vector<Arc> pool(1);
vector<int> recycled;
void link_before(int p, int a, int b) {
  int h = node[b].prv[p];
  node[h].nxt[p] = a;
  node[a].prv[p] = h;
  node[a].nxt[p] = b;
  node[b].prv[p] = a;
}
void unlink_at(int p, int a) {
  int l = node[a].prv[p], r = node[a].nxt[p];
  node[l].nxt[p] = r;
  node[r].prv[p] = l;
}
inline int cost(int m, int d) { return d == 1 ? -(m < 0) : (m <= 0); }
void change(int x, int y, int d) {
  int m = slack[x][y];
  loss += cost(m, d);
  slack[x][y] = slack[y][x] = m + d;
  if ((m < 0) != (m + d < 0)) {
    if (win[x][y] < 0)
      swap(x, y);
    if (m >= 0) {
      debt[x].push_back(y);
      debt[y].push_back(x);
      loc[x][y] = broken.size();
      broken.push_back(x * N + y);
    } else {
      auto removeDebt = [](vector<int> &v, int z) {
        auto it = find(v.begin(), v.end(), z);
        if (it == v.end())
          abort();
        *it = v.back();
        v.pop_back();
      };
      removeDebt(debt[x], y);
      removeDebt(debt[y], x);
      int j = loc[x][y], b = broken.back();
      broken[j] = b;
      loc[b / N][b % N] = j;
      broken.pop_back();
    }
  }
}
inline int &first(int x, int y) { return head[min(x, y)][max(x, y)]; }
void reprice(int e, int factor) {
  auto &a = pool[e];
  int x = die(a.u), y = die(a.v);
  if (x == y)
    return;
  int z = cost(slack[x][y], -win[x][y]) * factor;
  price[a.u] += z;
  price[a.v] += z;
}
void reprice_all(int x, int y, int factor) {
  for (int e = first(x, y); e; e = pool[e].next)
    reprice(e, factor);
}
void add(int a, int b, bool boot = false) {
  int x = die(a), y = die(b);
  assert(a != b);
  int e;
  if (recycled.empty()) {
    e = pool.size();
    pool.push_back({});
  } else {
    e = recycled.back();
    recycled.pop_back();
  }
  if (!boot)
    reprice_all(x, y, -1);
  pool[e] = {a, b, first(x, y)};
  first(x, y) = e;
  node[a].edge.push_back({e, y + 1});
  node[b].edge.push_back({e, -x - 1});
  if (x == y)
    return;
  int z = win[x][y] > 0;
  sponsor[x][y][z] = (a - 1) % D + 1;
  sponsor[y][x][z] = (b - 1) % D + 1;
  if (!boot) {
    change(x, y, win[x][y]);
    reprice_all(x, y, 1);
  } else
    slack[x][y] = slack[y][x] = slack[x][y] + win[x][y];
}
void unlink_edge(int a, int e) {
  auto &v = node[a].edge;
  for (int i = v.size() - 1; i >= 0; i--)
    if (v[i] == e) {
      v[i] = v.back();
      v.pop_back();
      return;
    }
  abort();
}
void del(int e) {
  auto [a, b, nxt] = pool[e];
  int x = die(a), y = die(b);
  reprice_all(x, y, -1);
  int *f = &first(x, y);
  while (*f != e)
    f = &pool[*f].next;
  *f = nxt;
  unlink_edge(a, e);
  unlink_edge(b, e);
  recycled.push_back(e);
  if (x == y)
    return;
  int z = win[x][y] > 0;
  sponsor[x][y][z] = sponsor[y][x][z] = 0;
  for (int i = first(x, y); i; i = pool[i].next) {
    int u = pool[i].u, v = pool[i].v;
    if ((win[die(u)][die(v)] > 0) == z) {
      sponsor[die(u)][die(v)][z] = (u - 1) % D + 1;
      sponsor[die(v)][die(u)][z] = (v - 1) % D + 1;
      break;
    }
  }
  change(x, y, -win[x][y]);
  reprice_all(x, y, 1);
}
void detach(int a) {
  while (node[a].edge.size())
    del(node[a].edge.back());
  if (price[a])
    abort();
  unlink_at(0, a);
  unlink_at(1, a);
}
void clone_at(int a, int b, int sg) {
  int x = die(a);
  assert(x != die(b));
  for (int p = 0; p < 2; p++)
    link_before(p, a, sg > 0 ? b : node[b].nxt[p]);
  for (int e : node[b].edge) {
    auto [u, v, h] = pool[e];
    if (u == b)
      add(a, v);
    else
      add(u, a);
  }
  if (sg > 0)
    add(a, b);
  else
    add(b, a);
}
// Advance a across its neighbor in one list. sg=+1 goes toward stronger.
void advance1(int p, int a, int sg) {
  int b = sg > 0 ? node[a].prv[p] : node[a].nxt[p];
  if (!b)
    abort();
  {
    int x = die(a), y = die(b), e = first(x, y);
    for (; e; e = pool[e].next)
      if ((pool[e].u == a && pool[e].v == b) ||
          (pool[e].u == b && pool[e].v == a))
        break;
    if (e)
      del(e);
    else if (sg > 0)
      add(a, b);
    else
      add(b, a);
  }
  unlink_at(p, a);
  link_before(p, a, sg > 0 ? b : node[b].nxt[p]);
}
void rd(void *p, int sz, int n) {
  if ((int)fread(p, sz, n, stdin) != n) {
    fprintf(stderr, "short read\n");
    exit(3);
  }
}
void init(int from) {
  bool qr[N] = {};
  for (int i = 1; i < N; i++)
    qr[i * i % N] = 1;
  for (int i = 0; i < N; i++)
    for (int j = 0; j < N; j++)
      win[i][j] = qr[(j - i + N) % N] ? 1 : -1;
  if (from > 0) {
    vector<short> order(from * N);
    rd(order.data(), 2, from * N);
    for (int j = 0; j < from; j++) {
      array<int, N> check = {};
      for (int i = 0; i < N; i++) {
        int a = order[j * N + i];
        if (a < 0 || a >= N || check[a]++)
          abort();
      }
    }
    for (int i = 0; i < N; i++)
      central[i] = order[i];
    for (int j = 0; j < (k - 1) / 2; j++)
      for (int i = 0; i < N; i++) {
        link_before(0, id(order[(2 * j + 1) * N + i], j), 0);
      }
    // Rebuild second word with reversed band order, strongest first within a
    // band.
    node[0].nxt[1] = node[0].prv[1] = 0;
    for (int j = k / 2 - 1; j >= 0; j--)
      for (int i = 0; i < N; i++)
        link_before(1, id(order[(2 * j + 2) * N + i], j), 0);
  } else {
    int magic[2];
    rd(magic, 4, 2);
    if (magic[0] != 0x44554f31 || magic[1] != k)
      abort();
    rd(central, 4, N);
    array<int, N> center = {};
    for (int i : central)
      if (i < 0 || i >= N || center[i]++)
        abort();
    array<uint8_t, A> present = {};
    for (int p = 0; p < 2; p++) {
      vector<int> buf(N * (k / 2));
      rd(buf.data(), 4, buf.size());
      vector<int> was(A);
      for (int a : buf) {
        if (a <= 0 || a >= A || was[a]++ || (p && !present[a]))
          abort();
        present[a] = 1;
        link_before(p, a, 0);
      }
    }
  }
  for (int i = 0; i < N; i++)
    for (int j = i + 1; j < N; j++) {
      int x = central[i], y = central[j];
      slack[x][y] = slack[y][x] = -(win[x][y] < 0);
    }
  // Sweep one word and erase from a temporary linked copy of the other.
  vector<int> nex(A), pre(A);
  for (int a = 0; a < A; a++)
    nex[a] = node[a].nxt[1], pre[a] = node[a].prv[1];
  pool.reserve(8500000);
  for (int a = node[0].nxt[0]; a; a = node[a].nxt[0]) {
    listx[die(a)].push_back(a);
    for (int b = nex[a]; b; b = nex[b])
      add(a, b, true);
    nex[pre[a]] = nex[a];
    pre[nex[a]] = pre[a];
  }
  if (nex[0])
    abort();
  for (int x = 0; x < N; x++) {
    if ((int)listx[x].size() != k / 2)
      abort();
    for (int y = 0; y < N; y++)
      if (win[x][y] > 0 && slack[x][y] < 0) {
        debt[x].push_back(y);
        debt[y].push_back(x);
        loss -= slack[x][y];
        loc[x][y] = broken.size();
        broken.push_back(x * N + y);
      }
  }
  for (int e = 1; e < (int)pool.size(); e++)
    reprice(e, 1);
  fprintf(stderr, "load %d loss %lld broken %zu arcs %zu\n", k, loss,
          broken.size(), pool.size() - 1);
}
void save(const string &path, bool word = false) {
  string tmp = path + ".tmp";
  FILE *f = fopen(tmp.c_str(), "wb");
  if (!f)
    abort();
  vector<int> buf;
  if (!word) {
    buf = {0x44554f31, k};
    buf.insert(buf.end(), central, central + N);
    for (int p = 0; p < 2; p++)
      for (int a = node[0].nxt[p]; a; a = node[a].nxt[p])
        buf.push_back(a);
  } else {
    for (int a = node[0].prv[1]; a; a = node[a].prv[1])
      buf.push_back(die(a));
    for (int i = N - 1; i >= 0; i--)
      buf.push_back(central[i]);
    for (int a = node[0].prv[0]; a; a = node[a].prv[0])
      buf.push_back(die(a));
  }
  if (buf.size() != size_t(k * N + 2 * !word) ||
      fwrite(buf.data(), 4, buf.size(), f) != buf.size() || fclose(f) ||
      rename(tmp.c_str(), path.c_str()))
    abort();
}
void reduce(int goal) {
  vector<int> v(N);
  iota(v.begin(), v.end(), 0);
  while (k > goal) {
    shuffle(v.begin(), v.end(), gen);
    int hist[16] = {};
    for (int x : v) {
      auto &q = listx[x];
      int best = 1000, ties = 0, j = 0, rank = 0;
      for (int i = 0; i < int(q.size()); i++) {
        int c = price[q[i]];
        if (c > best)
          continue;
        int r = node[q[i]].edge.size() + ur(5);
        if (c == best && r > rank)
          continue;
        if (c < best || r < rank)
          rank = r, best = c, ties = 0;
        if (!ur(++ties))
          j = i;
      }
      hist[clamp(best + 2, 0, 15)]++;
      detach(q[j]);
      q[j] = q.back();
      q.pop_back();
    }
    k -= 2;
    fprintf(stderr, "reduce %d loss %lld prices(-2..3)", k, loss);
    for (int i = 0; i < 6; i++)
      fprintf(stderr, " %d", hist[i]);
    fprintf(stderr, "\n");
  }
}
int iter;
// Rough bucket positions are used only to suggest local rearrangements.
// The actual order and the objective are checked exactly on each trial.
constexpr int buckets = 18000;
uint8_t hit[N][buckets];
struct Key {
  int r[2];
};
Key keys[A];
int bucket(int a) { return max(0, min(buckets - 1, keys[a].r[0] / 56)); }
void index_now() {
  memset(hit, 0, sizeof(hit));
  memset(nearCopy, 0, sizeof(nearCopy));
  for (int p = 0; p < 2; p++) {
    int previous[10] = {};
    int j = 0;
    for (int a = node[0].nxt[p]; a; a = node[a].nxt[p]) {
      int x = die(a);
      for (int b : previous)
        if (b) {
          int y = die(b);
          nearCopy[x][y] = (a - 1) % D + 1;
          nearCopy[y][x] = (b - 1) % D + 1;
        }
      previous[j] = a;
      if (++j == 10)
        j = 0;
    }
  }
  for (int p = 0; p < 2; p++) {
    int i = 0;
    for (int a = node[0].nxt[p]; a; a = node[a].nxt[p]) {
      keys[a].r[p] = i++;
      if (p == 0)
        hit[die(a)][bucket(a)] = (a - 1) % D + 1;
    }
  }
}
void update_key(int a, int b, int p, int sg, int dist) {
  int x = die(a);
  if (hit[x][bucket(a)] == (a - 1) % D + 1)
    hit[x][bucket(a)] = 0;
  for (int t = 0; t < 2; t++)
    keys[a].r[t] = keys[b].r[t] - sg * (1 + (p == t ? dist : 0));
  hit[x][bucket(a)] = (a - 1) % D + 1;
}
struct Slide {
  int delta = 1000, u = 0, v = 0, p = 0, L = 0, R = 0, ties = 0;
  void attempt(int a, int b, int t, int rng) {
    int x = die(a), y = die(b);
    int z = b;
    int nodes[48], m = 0;
    while (z && m < rng) {
      z = node[z].nxt[t];
      if (!z)
        return;
      if (z == a)
        break;
      int i = die(z);
      if (i == x || i == y || find(nodes, nodes + m, i) != nodes + m)
        return;
      nodes[m++] = i;
    }
    if (z != a)
      return;
    int cost1[48];
    cost1[m] = 0;
    for (int i = m - 1; i >= 0; --i) {
      int h = nodes[i];
      cost1[i] = cost1[i + 1] + cost(slack[x][h], win[x][h]);
    }
    int l = 0, r = 0, pref = 0;
    for (r = 0; r <= m; r++) {
      if (r) {
        int h = nodes[r - 1];
        pref += cost(slack[y][h], -win[y][h]);
        if (cost1[r] < cost1[l] || (cost1[r] == cost1[l] && ur(2)))
          l = r;
      }
      int val = pref + cost1[l] - 1;
      if (val > delta)
        continue;
      if (val < delta)
        ties = 0;
      if (!ur(++ties))
        delta = val, u = a, v = b, p = t, L = m + 1 - l, R = r;
    }
  }
  void search(int x, int y, int rad) {
    for (int a : listx[x]) {
      int q = hit[y][bucket(a)];
      if (!q)
        continue;
      int b = D * y + q;
      for (int t = 0; t < 2; t++) {
        int est = keys[a].r[t] - keys[b].r[t];
        if (est < -4 || est > rad + 4)
          continue;
        attempt(a, b, t, rad);
        if (delta < 0)
          return;
      }
    }
  }
  void apply() {
    long long before = loss;
    for (int j = 0; j < R; j++)
      advance1(p, v, -1);
    for (int j = 0; j < L; j++)
      advance1(p, u, 1);
    keys[v].r[p] += R;
    keys[u].r[p] -= L;
    recent[u] = recent[v] = iter;
    if (loss - before != delta)
      abort();
  }
};

int bias = 0;
struct Plan {
  int delta = 5000, a = 0, b = 0, p = 0, h = 0, sg = 0, ties = 0;
  int feature = -1000000;
  void submit(int z, int u, int v, int t, int dist, int dir, int merit) {
    if (z > delta)
      return;
    int points = bias ? (merit - 2 * int(node[u].edge.size()) + ur(bias) +
                         4 * min(5, int(price[v])))
                      : 0;
    if (z == delta && points < feature)
      return;
    if (z < delta || points > feature)
      ties = 0, feature = points;
    if (!ur(++ties))
      delta = z, a = u, b = v, p = t, h = dist, sg = dir;
  }
  int precise() {
    int x = die(a), c = 0, sz = 0;
    int who[1024], amount[1024];
    auto row = slack[x];
    auto emit = [&](int y, int d) {
      if (x == y)
        return;
      who[sz] = y;
      amount[sz++] = d;
      c += cost(row[y], d);
      row[y] += d;
    };
    for (Entry e : node[a].edge) {
      int y = abs(e.h) - 1;
      emit(y, e.h > 0 ? -win[x][y] : win[x][y]);
    }
    for (Entry e : node[b].edge) {
      int y = abs(e.h) - 1;
      emit(y, e.h > 0 ? win[x][y] : -win[x][y]);
    }
    emit(die(b), 1);
    int u = b;
    for (int j = 0; j < h; j++) {
      u = sg > 0 ? node[u].prv[p] : node[u].nxt[p];
      assert(u && u != a);
      emit(die(u), sg * win[x][die(u)]);
    }
    for (int j = 0; j < -h; j++) {
      u = sg > 0 ? node[u].nxt[p] : node[u].prv[p];
      assert(u && u != a);
      int z = die(u), y = die(b);
      emit(z, -sg * win[x][z]);
      c += cost(slack[y][z], -sg * win[y][z]);
    }
    while (sz) {
      sz--;
      row[who[sz]] -= amount[sz];
    }
    return c;
  }
  void apply() {
    if (!a || a == b)
      abort();
    long long before = loss;
    detach(a);
    clone_at(a, b, sg);
    for (int i = 0; i < h; i++)
      advance1(p, a, sg);
    // A negative distance translates both adjacent endpoints together.
    for (int i = 0; i < -h; i++) {
      advance1(p, b, -sg);
      advance1(p, a, -sg);
    }
    recent[a] = iter;
    update_key(a, b, p, sg, h);
    if (h < 0)
      keys[b].r[p] -= sg * h;
    if (loss - before != delta)
      abort();
  }
};
// Temporarily insert a new copy of x, tracking discounts on the deletion of
// another copy. Its price can drop if the insertion preserves a required win.
struct Trial {
  int x, sg, base, low, score = 0, merit = 0, feats[512];
  int cheap[D + 1], cn = 0;
  int extra[512], signs[512], sz = 0;
  int affected[2048], cnt = 0;
  int16_t *s;
  void start(int u, int dir, int taboo) {
    x = u;
    sg = dir;
    s = slack[x];
    int ties = 0;
    low = 1000;
    base = 0;
    int best = 0;
    for (int a : listx[x]) {
      int c = price[a];
      if (c > low || iter - recent[a] < taboo)
        continue;
      if (c < low)
        cn = 0;
      cheap[cn++] = a;
      int quality = bias ? (int(node[a].edge.size()) + ur(5)) : 0;
      if (c == low && quality > best)
        continue;
      if (c < low || quality < best)
        low = c, ties = 0, best = quality;
      if (!ur(++ties))
        base = a;
    }
  }
  inline void push(int y, int d) {
    if (x == y)
      return;
    extra[sz] = y;
    signs[sz++] = d;
    int m = s[y];
    score += cost(m, d);
    s[y] += d;
    feats[sz - 1] = merit;
    if (bias) {
      merit += d;
      if ((m == 0 && d == 1) || (m == 1 && d == -1)) {
        int ref = sponsor[y][x][1];
        if (ref) {
          int p = price[y * D + ref] + (d < 0);
          merit += d * (p <= 1 ? 16 : p == 2 ? 8 : p == 3 ? 4 : 2);
        }
      }
    }
    int sign = m == 0 ? (d == 1) : m == -d ? (d == -1) : -1;
    if (sign >= 0) {
      int owner = sponsor[x][y][sign];
      if (owner) {
        int a = x * D + owner;
        int f = m == 0 ? -1 : 1;
        price[a] += f;
        affected[cnt++] = f < 0 ? -a : a;
      }
    }
  }
  void pop(int nn, int cc) {
    while (sz > nn) {
      --sz;
      merit = feats[sz];
      int y = extra[sz], d = -signs[sz];
      score += cost(s[y], d);
      s[y] += d;
    }
    while (cnt > cc) {
      int u = affected[--cnt];
      price[abs(u)] -= u < 0 ? -1 : 1;
    }
  }
  void test(Plan &best, int b, int p, int dist) {
    int a = base;
    if (score + low <= best.delta + 1 || cnt) {
      for (int i = 0; i < cnt; i++) {
        int u = affected[i];
        if (u < 0 && price[-u] < price[a])
          a = -u;
      }
      best.submit(score + price[a], a, b, p, dist, sg, merit);
    }
  }
  void probe(Plan &best, int b, int lim, int rad) {
    if (node[b].edge.size() > 105 || !base)
      return;
    push(die(b), 1);
    for (Entry e : node[b].edge) {
      int y = abs(e.h) - 1;
      push(y, e.h > 0 ? win[x][y] : -win[x][y]);
    }
    if (score + low <= lim + 4) {
      test(best, b, 0, 0);
      int nn = sz, cc = cnt;
      for (int p = 0; p < 2; p++) {
        int a = b;
        for (int j = 1; j <= rad; j++) {
          a = sg > 0 ? node[a].prv[p] : node[a].nxt[p];
          if (!a || die(a) == x)
            break;
          int y = die(a);
          push(y, sg * win[x][y]);
          test(best, b, p, j);
          if (score + low > min(lim, best.delta) + 2)
            break;
        }
        pop(nn, cc);
        int y = die(b), other = 0, seen[66];
        a = b;
        for (int j = 1; j <= min(rad, 10); j++) {
          a = sg > 0 ? node[a].nxt[p] : node[a].prv[p];
          if (!a)
            break;
          int z = die(a);
          if (z == x || z == y || find(seen, seen + j - 1, z) != seen + j - 1)
            break;
          seen[j - 1] = z;
          other += cost(slack[y][z], -sg * win[y][z]);
          push(z, -sg * win[x][z]);
          score += other;
          test(best, b, p, -j);
          score -= other;
          if (score + low + other > min(lim, best.delta) + 2)
            break;
        }
        pop(nn, cc);
      }
    }
    pop(0, 0);
    if (score)
      abort();
  }

  // Try positions near another debt, or near the critical neighbor that
  // would lose support if we reused an inexpensive occurrence.
  void force(Plan &best, int y, int cap, int rad, int budget) {
    if (!base || !cn)
      return;
    int tries = 0;
    auto anchor = [&](int z) {
      if (z == x || z == y)
        return;
      int e = first(y, z), p = nearCopy[y][z];
      if (e) {
        int b = die(pool[e].u) == y ? pool[e].u : pool[e].v;
        probe(best, b, cap, rad);
        tries++;
        if ((b - 1) % D + 1 == p)
          p = 0;
      }
      if (p && tries < budget && best.delta >= 0) {
        probe(best, y * D + p, cap, rad);
        tries++;
      }
    };
    int d = debt[x].size();
    if (d > 1) {
      int z = ur(d);
      for (int i = 0; i < d && i < 6 && best.delta >= 0 && tries < budget; i++)
        anchor(debt[x][(z + i) % d]);
    }
    if (low < 1 || best.delta < 0 || tries >= budget)
      return;
    int offset = ur(cn);
    for (int j = 0; j < cn && tries < budget && best.delta >= 0; j++) {
      int a = cheap[(offset + j) % cn];
      for (Entry e : node[a].edge) {
        int z = abs(e.h) - 1;
        if ((e.h > 0 ? 1 : -1) * win[x][z] > 0 && s[z] <= 0 && x != z) {
          anchor(z);
          if (best.delta < 0 || tries >= budget)
            break;
        }
      }
    }
  }
};
// Utility of a token being released from one critical comparison.
int urgency[N], phaseIndex = 0;
void measure() {
  ++phaseIndex;
  for (int x = 0; x < N; x++) {
    int p0 = 0, p1 = 0;
    for (int a : listx[x]) {
      p0 += price[a] < 1;
      p1 += price[a] == 1;
    }
    int t = debt[x].size();
    urgency[x] = 2 + min(12, (3 + 5 * t) / (1 + p0 * 4 + p1));
  }
}
int price_reward(int a, int shift) {
  static int scores[4][10] = {{325, 325, 88, 27, 10, 5, 3, 2, 1, 0},
                              {240, 240, 165, 51, 23, 10, 5, 2, 1, 0},
                              {200, 200, 105, 78, 46, 19, 7, 5, 1, 0},
                              {380, 380, 76, 19, 7, 3, 2, 1, 0, 0}};
  int mode = (phaseIndex % 5) % 4;
  return (scores[mode][clamp(int(price[a]) + shift, 0, 9)] * urgency[die(a)] +
          1) /
         3;
}
int weight(int a, int b, int sg) {
  int x = die(a), y = die(b);
  if (x == y)
    return -100000;
  int m = slack[x][y], d = sg * win[x][y];
  if (d < 0 && m <= 0)
    return -100000;
  if (d > 0 && m < 0)
    return 5000;
  int z = m == 0 || m == 1 ? 1 : 0;
  if ((d > 0 && m == 0) || (d < 0 && m == 1)) {
    for (int e = first(x, y); e; e = pool[e].next) {
      int u = pool[e].u, v = pool[e].v;
      if (win[die(u)][die(v)] < 0)
        continue;
      if (d < 0 && ((u == a && v == b) || (v == a && u == b)))
        continue;
      z += price_reward(u, d < 0) + price_reward(v, d < 0);
    }
  }
  return z * d;
}
// A pivot repositions a token with a single remaining obligation. The
// secondary objective rewards positions that also release other obligations.
struct Pivot {
  int blocked = 0;
  int second = 0;
  int goal = -1;
  static constexpr int BIG = 1000000;
  int x, dir, anchor, old, net, top, who, arm, step, ties;
  int diff[N] = {}, memo[N][2], at[N][2] = {}, turn = 0;
  int previous[512], previousD[512], size = 0;
  int merit(int y, int sign) {
    if (!sign)
      return 0;
    int m = slack[x][y];
    int f = sign > 0;
    if (abs(sign) > 1)
      return -BIG * (max(0, -m - sign) - max(0, -m));
    if (at[y][f] == turn)
      return memo[y][f];
    int val = -BIG * cost(m, sign);
    if ((sign > 0 && m == 0) || (sign < 0 && m == 1)) {
      int w = 2;
      for (int e = first(x, y); e; e = pool[e].next) {
        auto &c = pool[e];
        if (win[die(c.u)][die(c.v)] > 0)
          w += price_reward(c.u, sign < 0) + price_reward(c.v, sign < 0);
      }
      val += sign * w;
    }
    if (y == goal && m <= 0 && sign > 0)
      val += 45000;
    at[y][f] = turn;
    return memo[y][f] = val;
  }
  void push(int token, int relative) {
    int y = die(token);
    if (y == x)
      return;
    int d = relative * win[x][y];
    previous[size] = y;
    previousD[size++] = d;
    int old = diff[y];
    diff[y] += d;
    net += merit(y, diff[y]) - merit(y, old);
    // If this contact becomes the critical support, put it on a
    // heavily constrained occurrence, preserving the weak ones.
    if (slack[x][y] < 0)
      net -= (int(diff[y] > 0) - int(old > 0)) * price_reward(token, 1);
    if (slack[x][y] <= 0)
      net += (int(diff[y] < 0) - int(old < 0)) * price_reward(token, 0);
  }
  void undo(int c, int saved) {
    while (size > c) {
      --size;
      diff[previous[size]] -= previousD[size];
    }
    net = saved;
  }
  void offer(int b, int i, int j, int sec = 0) {
    if (net < top)
      return;
    if (net > top)
      top = net, ties = 0;
    if (!ur(++ties))
      who = b, arm = i, step = j, second = sec;
  }
  void scan(int b) {
    if (b == blocked)
      return;
    if (node[b].edge.size() > 120)
      return;
    push(b, dir);
    for (auto e : node[b].edge) {
      auto z = pool[e.e];
      push(e.h > 0 ? z.v : z.u, e.h > 0 ? 1 : -1);
    }
    if (net >= -4 * BIG) {
      offer(b, 0, 0);
      int t = size, saved = net;
      int firstArm = turn % 2;
      int choice[2] = {}, scr[2] = {saved, saved};
      int cut = anchor == goal || goal < 0 ? 3 * BIG : 4 * BIG;
      for (int h = 0; h < 2; h++) {
        int c = b;
        for (int j = 1; j <= 19; j++) {
          c = dir > 0 ? node[c].prv[h] : node[c].nxt[h];
          if (!c)
            break;
          push(c, dir);
          offer(b, h, j);
          if (net > scr[h]) {
            scr[h] = net;
            choice[h] = j;
          }
          if (net < -cut)
            break;
        }
        undo(t, saved);
        c = b;
        int y = die(b), seen[12];
        for (int j = 1; j <= 11; j++) {
          c = dir > 0 ? node[c].nxt[h] : node[c].prv[h];
          if (!c)
            break;
          int z = die(c);
          if (z == x || z == y || find(seen, seen + j - 1, z) != seen + j - 1)
            break;
          seen[j - 1] = z;
          int gain = weight(b, c, -dir);
          if (gain <= -90000)
            break;
          push(c, -dir);
          net += gain;
          offer(b, h, -j);
          if (net > scr[h]) {
            scr[h] = net;
            choice[h] = -j;
          }
          if (net < -cut)
            break;
        }
        undo(t, saved);
      }
      for (int r = 0; r < 2; r++) {
        int h = firstArm ^ r;
        if (!choice[h])
          continue;
        int c = b, y = die(b), seen[12];
        for (int j = 1; j <= choice[h]; j++) {
          c = dir > 0 ? node[c].prv[h] : node[c].nxt[h];
          push(c, dir);
        }
        for (int j = 1; j <= -choice[h]; j++) {
          c = dir > 0 ? node[c].nxt[h] : node[c].prv[h];
          push(c, -dir);
          net += weight(b, c, -dir);
        }
        int n1 = net, cc = size;
        c = b;
        for (int j = 1; j <= 17; j++) {
          c = dir > 0 ? node[c].prv[1 - h] : node[c].nxt[1 - h];
          if (!c)
            break;
          push(c, dir);
          offer(b, h, choice[h], j);
          if (net < -cut)
            break;
        }
        undo(cc, n1);
        c = b;
        for (int j = 1; j <= 10; j++) {
          c = dir > 0 ? node[c].nxt[1 - h] : node[c].prv[1 - h];
          if (!c)
            break;
          int z = die(c);
          if (z == x || z == y || find(seen, seen + j - 1, z) != seen + j - 1)
            break;
          seen[j - 1] = z;
          int gain = weight(b, c, -dir);
          if (gain <= -90000)
            break;
          push(c, -dir);
          net += gain;
          offer(b, h, choice[h], -j);
          if (net < -cut)
            break;
        }
        undo(t, saved);
        if (goal < 0)
          break;
      }
    }
    undo(0, 0);
  }
  bool run(int a, int trials, int heat, int requested = -1) {
    x = die(a);
    anchor = -1;
    goal = requested;
    int cap = price[a], custom[48], num = 0;
    if ((cap < 1 && requested < 0) || cap > 3 || node[a].edge.size() > 120)
      return false;
    int carry[4], cnt = 0;
    int adj[128], sz = 0;
    for (auto entry : node[a].edge) {
      auto [u, v, h] = pool[entry.e];
      int q = u == a ? v : u;
      adj[sz++] = u == a ? q : -q;
      if (x == die(q))
        continue;
      if (win[die(u)][die(v)] > 0 && slack[x][die(q)] <= 0) {
        anchor = die(q);
        if (cnt < 4)
          carry[cnt++] = anchor;
      }
    }
    if (requested >= 0)
      anchor = requested;
    else if (anchor < 0 || cnt != cap)
      return false;
    // Retrieve near pairs, including pairs straddling a bucket boundary.
    if (cap >= 2 || (cap == 1 && requested >= 0)) {
      int r = ur(cnt);
      int y = cap == 1 ? requested : carry[r],
          z = cap == 1 ? carry[0] : carry[(r + 1) % cnt];
      if (y == z)
        return false;
      if (ur(2))
        swap(y, z);
      anchor = y;
      for (int e = first(y, z); e && num < 20; e = pool[e].next) {
        int b = pool[e].u;
        custom[num++] = die(b) == y ? b : pool[e].v;
      }
      int close = nearCopy[y][z];
      if (close)
        custom[num++] = y * D + close;
      auto &bucketMap = hit[z];
      for (int b : listx[y]) {
        int key = bucket(b);
        for (int delta = 0; delta < (requested >= 0 ? 3 : 1); delta++) {
          int loc = key + (delta == 1 ? -1 : delta == 2 ? 1 : 0);
          if (loc < 0 || loc >= buckets)
            continue;
          int c = bucketMap[loc];
          if (!c)
            continue;
          c += D * z;
          int dist = abs(keys[b].r[0] - keys[c].r[0]);
          if (dist > 32 && abs(keys[b].r[1] - keys[c].r[1]) > 32)
            continue;
          if (cap == 3 && !hit[carry[(r + 2) % cnt]][key])
            continue;
          if (num < 48 && find(custom, custom + num, b) == custom + num)
            custom[num++] = b;
        }
      }
      if (!num)
        return false;
    }
    dir = win[x][anchor];
    int p0 = node[a].nxt[0], p1 = node[a].nxt[1];
    int before = loss;
    int wanted = requested >= 0 ? slack[x][requested] : 0;
    detach(a);
    turn++;
    net = 0;
    for (int j = 0; j < sz; j++)
      push(abs(adj[j]), adj[j] > 0 ? 1 : -1);
    old = net;
    undo(0, 0);
    who = 0;
    top = old - (requested >= 0 ? 40000 : heat ? ur(heat) : 0);
    ties = 1;
    int count = listx[anchor].size();
    int off = ur(count);
    if (num) {
      for (int i = 0; i < num; i++)
        scan(custom[i]);
    } else
      for (int j = 0; j < min(trials, count); j++) {
        int b = listx[anchor][(off + j) % count];
        scan(b);
      }
    if (who) {
      clone_at(a, who, dir);
      for (int j = 0; j < step; j++)
        advance1(arm, a, dir);
      for (int j = 0; j < second; j++)
        advance1(1 - arm, a, dir);
      for (int j = 0; j < -step; j++) {
        advance1(arm, who, -dir);
        advance1(arm, a, -dir);
      }
      for (int j = 0; j < -second; j++) {
        advance1(1 - arm, who, -dir);
        advance1(1 - arm, a, -dir);
      }
      if (loss < before || (loss == before && (requested < 0 || cap == 0 ||
                                               slack[x][requested] > wanted))) {
        update_key(a, who, arm, dir, step);
        return true;
      }
      for (int j = 0; j < -second; j++) {
        advance1(1 - arm, a, dir);
        advance1(1 - arm, who, dir);
      }
      for (int j = 0; j < -step; j++) {
        advance1(arm, a, dir);
        advance1(arm, who, dir);
      }
      detach(a);
    }
    link_before(0, a, p0);
    link_before(1, a, p1);
    for (int j = 0; j < sz; j++)
      if (adj[j] > 0)
        add(a, adj[j]);
      else
        add(-adj[j], a);
    if (loss != before)
      abort();
    return false;
  }
  void pass(int trials, int heat, int tier = 1) {
    vector<int> weak;
    for (auto &q : listx)
      for (int a : q)
        if (price[a] == tier)
          weak.push_back(a);
    shuffle(weak.begin(), weak.end(), gen);
    int changes = 0;
    for (int a : weak)
      if (run(a, trials, heat))
        changes++;
    fprintf(stderr, "pivot %d/%zu probes %d heat %d loss %lld\n", changes,
            weak.size(), trials, heat, loss);
  }
};
Pivot pivot;
// Take a token out and try to fit it back beside a chosen support. Allow
// *both* neighboring orders to change. A bit selects which side of the new
// copy a neighbor goes to. A tight comparison in an order gives a precedence
// implication. The other order gives the complementary implication whenever
// an unfavorable agreement with the new copy would lose a win.
struct Split {
  static constexpr int W = 208, R = 26;
  int stamp[A] = {}, seen[N] = {}, imap[A], labelmap[N], tick = 0;
  int item[W], label[W], pos[2][W], orig[2][W], val[2][W], forced[W];
  int count, active, n[2], mid[2], inside[2][2 * R + 2], dieX, tried = 0,
                                                               fits = 0;
  int want[7], wn;
  struct Action {
    int side, token, steps;
  };
  vector<Action> acts;
  int insert(int a) {
    if (stamp[a] == tick)
      return imap[a];
    int x = die(a);
    if (seen[x] == tick || x == dieX || count == W)
      return -1;
    int j = count++;
    stamp[a] = tick;
    imap[a] = j;
    seen[x] = tick;
    labelmap[x] = j;
    item[j] = a;
    label[j] = x;
    for (int p = 0; p < 2; p++)
      pos[p][j] = orig[p][j] = val[p][j] = -1;
    forced[j] = 0;
    return j;
  }
  bool assign(int p, int i, int v) {
    if (val[p][i] != -1)
      return val[p][i] == v;
    if (pos[p][i] < 0 && v != orig[p][i])
      return false;
    val[p][i] = v;
    int x = label[i];
    // x preceding the new one in both words contributes one win to x.
    if ((!v ? 1 : -1) * win[dieX][x] < 0 && slack[dieX][x] <= 0)
      if (!assign(1 - p, i, 1 - v))
        return false;
    if (pos[p][i] < 0)
      return true;
    int step = v ? -1 : 1;
    for (int g = pos[p][i] + step; g >= 0 && g < n[p]; g += step) {
      int j = inside[p][g];
      if (val[p][j] == v)
        continue;
      int y = label[j];
      if (step * win[x][y] > 0 && slack[x][y] <= 0 && !assign(p, j, v))
        return false;
    }
    return true;
  }
  bool split(int b, int radius) {
    ++tick;
    count = 0;
    tried++;
    for (int p = 0; p < 2; p++) {
      int i = b;
      for (int z = 0; z < radius && node[i].prv[p]; z++)
        i = node[i].prv[p];
      n[p] = 0;
      mid[p] = -1;
      for (; i; i = node[i].nxt[p]) {
        int y = insert(i);
        if (y < 0)
          return false;
        if (i == b)
          mid[p] = n[p] + (win[dieX][die(b)] < 0);
        inside[p][n[p]] = y;
        pos[p][y] = n[p]++;
        orig[p][y] = mid[p] < 0 || pos[p][y] < mid[p];
        if (mid[p] >= 0 && n[p] >= mid[p] + radius + 1)
          break;
      }
    }
    active = count;
    for (Entry e : node[b].edge) {
      auto [u, v, h] = pool[e];
      int i = insert(u == b ? v : u);
      if (i < 0)
        return false;
      orig[0][i] = orig[1][i] = (u != b);
    }
    for (int j = 0; j < wn; j++) {
      int y = want[j];
      if (seen[y] != tick)
        return false;
      int i = labelmap[y];
      int bit = win[dieX][y] < 0;
      forced[i] = 1;
      for (int p = 0; p < 2; p++)
        if (pos[p][i] < 0) {
          if (orig[p][i] < 0)
            orig[p][i] = 1 - orig[1 - p][i];
          if (orig[p][i] != bit)
            return false;
        }
    }
    for (int i = 0; i < count; i++) {
      if (orig[0][i] < 0)
        orig[0][i] = 1 - orig[1][i];
      if (orig[1][i] < 0)
        orig[1][i] = 1 - orig[0][i];
      if (i >= active) {
        if (!forced[i] && (!orig[0][i] ? 1 : -1) * win[dieX][label[i]] < 0 &&
            slack[dieX][label[i]] <= 0)
          return false;
        continue;
      }
      for (int p = 0; p < 2; p++)
        if (pos[p][i] < 0)
          val[p][i] = orig[p][i];
    }
    for (int j = 0; j < wn; j++) {
      int y = want[j], i = labelmap[y];
      int bit = win[dieX][y] < 0;
      if (!assign(0, i, bit) || !assign(1, i, bit))
        return false;
    }
    // Fixed entries outside the two windows can force entries inside.
    for (int i = 0; i < active; i++) {
      for (int p = 0; p < 2; p++)
        if (pos[p][i] < 0 && slack[dieX][label[i]] <= 0 &&
            (!orig[p][i] ? 1 : -1) * win[dieX][label[i]] < 0 &&
            !assign(1 - p, i, 1 - orig[p][i]))
          return false;
    }
    int side = ur(2);
    for (int g = 0; g < 2 * radius + 2; g++) {
      for (int l = 0; l < 2; l++) {
        int p = l ^ side;
        if (g >= n[p])
          continue;
        int j = g & 1 ? n[p] - 1 - g / 2 : g / 2;
        int i = inside[p][j];
        if (val[p][i] < 0 && !assign(p, i, orig[p][i]))
          return false;
      }
    }
    fits++;
    return true;
  }
  void up(int p, int a, int t) {
    if (!t)
      return;
    acts.push_back({p, a, t});
    for (int j = 0; j < t; j++)
      advance1(p, a, 1);
  }
  bool apply(int a, int b, int y, int old, int was) {
    acts.clear();
    clone_at(a, b, win[dieX][die(b)]);
    for (int p = 0; p < 2; p++) {
      int total = 0, prior = 0;
      for (int j = 0; j < n[p]; j++) {
        int i = inside[p][j];
        if (val[p][i])
          up(p, item[i], total + (j >= mid[p]));
        else {
          total++;
          prior += j < mid[p];
        }
      }
      up(p, a, prior);
    }
    if (loss < old || (loss == old && slack[dieX][y] > was)) {
      update_key(a, b, 0, win[dieX][die(b)], 0);
      return true;
    }
    for (int i = (int)acts.size() - 1; i >= 0; i--) {
      auto [p, t, r] = acts[i];
      while (r--)
        advance1(p, t, -1);
    }
    detach(a);
    return false;
  }
  bool run(int a, int y, int r) {
    dieX = die(a);
    int x = dieX;
    if (price[a] < 1 || price[a] > 3 || node[a].edge.size() > 80 || x == y)
      return false;
    int prev[85], cn = 0;
    want[0] = y;
    wn = 1;
    for (Entry e : node[a].edge) {
      auto [u, v, h] = pool[e];
      int t = u == a ? v : u;
      prev[cn++] = u == a ? t : -t;
      int z = die(t);
      if (x != z && slack[x][z] <= 0 && win[die(u)][die(v)] > 0) {
        if (wn > 3 || find(want, want + wn, z) != want + wn)
          return false;
        want[wn++] = z;
      }
    }
    if (wn != price[a] + 1)
      return false;
    int p0 = node[a].nxt[0], p1 = node[a].nxt[1];
    int best = loss, was = slack[x][y];
    int candidates[82], num = 0;
    int first = ur(wn);
    swap(want[first], want[0]);
    int target = want[0];
    auto &q = listx[target];
    int other = want[1];
    auto close = [&](int a, int i) {
      int t = bucket(a);
      for (int j = max(0, t - 1); j <= min(buckets - 1, t + 1); j++) {
        int v = hit[i][j];
        if (!v)
          continue;
        int b = i * D + v;
        if (abs(keys[a].r[0] - keys[b].r[0]) <= r + 22 ||
            abs(keys[a].r[1] - keys[b].r[1]) <= r + 22)
          return true;
      }
      return false;
    };
    for (int b : q) {
      if (!close(b, other))
        continue;
      if (wn >= 3 && !close(b, want[2]))
        continue;
      if (wn >= 4 && !close(b, want[3]))
        continue;
      if (num < 80)
        candidates[num++] = b;
    }
    if (!num)
      return false;
    detach(a);
    int start = ur(num);
    for (int i = 0; i < num; i++) {
      int b = candidates[(i + start) % num];
      if (split(b, r) && apply(a, b, y, best, was))
        return true;
    }
    link_before(0, a, p0);
    link_before(1, a, p1);
    for (int j = 0; j < cn; j++)
      if (prev[j] > 0)
        add(a, prev[j]);
      else
        add(-prev[j], a);
    if (loss != best)
      abort();
    return false;
  }
  // For a required positive agreement with b, every currently locked
  // successor of b in BOTH lists must also follow the insertion. A
  // symmetric test applies to a required predecessor.
  bool exposed(int b) const {
    int y = die(b), d = win[dieX][y];
    for (auto e : node[b].edge) {
      if (e.h * d < 0)
        continue;
      int z = abs(e.h) - 1;
      if (z == dieX || z == y || win[dieX][z] == d || slack[dieX][z] > 0)
        continue;
      if (win[y][z] == d && slack[y][z] <= 0)
        return false;
    }
    return true;
  }
  struct Request {
    int b, t, prio;
  };
  vector<Request> todo;
  int potential[N], tested = 0, opps = 0, tries = 0, passes = 0, burst = 0;
  bool gather(int a, int radius, int bound, int only) {
    int x = die(a);
    dieX = x;
    if (price[a] < 1 || price[a] > bound || node[a].edge.size() > 80)
      return false;
    int prev[85], cn = 0;
    wn = 0;
    for (Entry e : node[a].edge) {
      auto [u, v, h] = pool[e];
      int t = u == a ? v : u;
      prev[cn++] = u == a ? t : -t;
      int z = die(t);
      if (x != z && slack[x][z] <= 0 && win[die(u)][die(v)] > 0) {
        if (wn >= bound || find(want, want + wn, z) != want + wn)
          return false;
        want[wn++] = z;
      }
    }
    if (wn != price[a])
      return false;
    int p0 = node[a].nxt[0], p1 = node[a].nxt[1];
    int old = loss;
    swap(want[0], want[ur(wn)]);
    int y = want[0];
    auto &q = listx[y];
    todo.clear();
    int keep[5] = {};
    for (int j = 0; j < wn; j++) {
      keep[j] = potential[want[j]];
      potential[want[j]] = 0;
    }
    detach(a);
    auto offer = [&](int b, int c) {
      int z = die(c), v = potential[z];
      if (!v || slack[x][z] > 0 || !exposed(c))
        return;
      if (v < 90 && slack[x][z] == 0) {
        int left = sponsor[x][z][1], right = sponsor[z][x][1];
        int t = min(left ? int(price[D * x + left]) : 90,
                    right ? int(price[D * z + right]) : 90);
        if (!t || t > only)
          return;
        v = 86 - t * 17;
      } else if (slack[x][z] >= 0)
        return;
      todo.push_back({b, c, v + ur(13)});
    };
    auto close = [&](int a, int i) {
      int t = bucket(a);
      for (int j = max(0, t - 1); j <= min(buckets - 1, t + 1); j++) {
        int v = hit[i][j];
        if (!v)
          continue;
        int b = i * D + v;
        if ((abs(keys[a].r[0] - keys[b].r[0]) <= radius + 22 ||
             abs(keys[a].r[1] - keys[b].r[1]) <= radius + 22) &&
            exposed(b))
          return true;
      }
      return false;
    };
    for (int b : q) {
      if (wn >= 2 && !close(b, want[1]))
        continue;
      if (wn >= 3 && !close(b, want[2]))
        continue;
      if (!exposed(b))
        continue;
      int c = b;
      for (int p = 0; p < 2; p++) {
        c = node[b].prv[p];
        for (int j = 0; j < radius && c; j++, c = node[c].prv[p]) {
          if (potential[die(c)])
            offer(b, c);
        }
        c = node[b].nxt[p];
        for (int j = 0; j < radius && c; j++, c = node[c].nxt[p]) {
          if (potential[die(c)])
            offer(b, c);
        }
      }
      for (auto e : node[b].edge)
        if (potential[abs(e.h) - 1])
          offer(b, e.h > 0 ? pool[e].v : pool[e].u);
    }
    for (int j = 0; j < wn; j++)
      potential[want[j]] = keep[j];
    tested++;
    if (!todo.empty()) {
      sort(todo.begin(), todo.end(), [](const Request &u, const Request &v) {
        return u.b == v.b ? (u.t == v.t ? u.prio > v.prio : u.t < v.t)
                          : u.b < v.b;
      });
      todo.erase(unique(todo.begin(), todo.end(),
                        [](const Request &u, const Request &v) {
                          return u.b == v.b && u.t == v.t;
                        }),
                 todo.end());
      sort(todo.begin(), todo.end(),
           [](const Request &u, const Request &v) { return u.prio > v.prio; });
      opps += todo.size();
      ++wn;
      for (auto [b, c, priority] : todo) {
        int z = die(c);
        want[wn - 1] = z;
        for (int t : {b, c}) {
          tries++;
          if (split(t, radius) && apply(a, t, z, old, slack[x][z])) {
            passes++;
            return true;
          }
        }
      }
    }
    link_before(0, a, p0);
    link_before(1, a, p1);
    for (int j = 0; j < cn; j++)
      if (prev[j] > 0)
        add(a, prev[j]);
      else
        add(-prev[j], a);
    if (loss != old)
      abort();
    return false;
  }
  void pack(int radius, int donor, int only, int stride = 1) {
    int saved = loss;
    tested = opps = tries = passes = tried = fits = 0;
    vector<int> queue[N], options[N];
    for (int x = 0; x < N; x++)
      for (int a : listx[x]) {
        if (price[a] == donor)
          queue[x].push_back(a);
        if (price[a] < 1 || price[a] > only)
          continue;
        for (auto e : node[a].edge) {
          int y = abs(e.h) - 1;
          if (x == y || slack[x][y] != 0 || (e.h > 0 ? 1 : -1) * win[x][y] < 0)
            continue;
          options[x].push_back(y);
          options[y].push_back(x);
        }
      }
    vector<int> ids(N);
    iota(ids.begin(), ids.end(), 0);
    shuffle(ids.begin(), ids.end(), gen);
    for (int x : ids) {
      if (queue[x].empty() || (debt[x].empty() && options[x].empty()))
        continue;
      fill(potential, potential + N, 0);
      for (int y : options[x])
        potential[y] = 1;
      for (int y : debt[x])
        potential[y] = 100;
      shuffle(queue[x].begin(), queue[x].end(), gen);
      for (int a : queue[x])
        if (price[a] == donor && (stride <= 1 || !ur(stride)))
          gather(a, radius, donor, only);
    }
    fprintf(stderr, "pack r%d d%d t%d %d -> %lld moves %d/%d tries %d/%d\n",
            radius, donor, only, saved, loss, passes, tested, tried, opps);
  }
  void pass(int radius, int tier, int mode) {
    vector<int> weak[N], target;
    int original = loss;
    int success = 0;
    fits = 0;
    tried = 0;
    for (int x = 0; x < N; x++)
      for (int a : listx[x]) {
        if (price[a] > 0 && price[a] <= tier)
          weak[x].push_back(a);
        if (mode >= 1 && price[a] == (mode <= 2 ? 1 : mode <= 4 ? 2 : 3)) {
          for (auto e : node[a].edge) {
            int y = abs(e.h) - 1;
            if (y == x || slack[x][y] != 0 ||
                (e.h > 0 ? 1 : -1) * win[x][y] < 0)
              continue;
            if (mode <= 2 || debt[x].size() || ur(6) == 0)
              target.push_back(y * N + x);
            if (mode % 2 == 0)
              target.push_back(x * N + y);
          }
        }
      }
    if (mode == 0)
      for (int t : broken) {
        target.push_back(t);
        target.push_back((t % N) * N + t / N);
      }
    shuffle(target.begin(), target.end(), gen);
    for (int t : target) {
      int x = t / N, y = t % N;
      if (slack[x][y] >= int(mode > 0))
        continue;
      if (mode >= 3) {
        int a = sponsor[y][x][1], b = sponsor[x][y][1];
        if ((!a || price[y * D + a] > (mode + 1) / 2) &&
            (!b || price[x * D + b] > (mode + 1) / 2))
          continue;
      }
      if (mode == 0 && slack[x][y] >= 0)
        continue;
      auto &q = weak[x];
      int sz = q.size();
      if (!sz)
        continue;
      int offset = ur(sz);
      for (int i = 0; i < sz; i++) {
        int a = q[(i + offset) % sz];
        if (price[a] <= tier && run(a, y, radius)) {
          success++;
          break;
        }
      }
    }
    fprintf(stderr,
            "split r%d tier%d mode%d %d -> %lld success %d/%zu fits %d/%d\n",
            radius, tier, mode, original, loss, success, target.size(), fits,
            tried);
  }
};
Split split;
// A zero-cost occurrence can be reassigned to a critical comparison on a
// different die, releasing a new occurrence there. Route the spare capacity
// toward currently unsatisfied endpoints along short alternating paths.
int true_price(int a) {
  int x = die(a), score = 0;
  for (Entry e : node[a].edge) {
    int y = abs(e.h) - 1;
    if (x == y)
      continue;
    int d = (e.h > 0 ? -1 : 1) * win[x][y];
    score += cost(slack[x][y], d);
    slack[x][y] += d;
  }
  for (Entry e : node[a].edge) {
    int y = abs(e.h) - 1;
    if (x != y)
      slack[x][y] -= (e.h > 0 ? -1 : 1) * win[x][y];
  }
  return score;
}
void route(int times) {
  int left = loss, traffic = 0, gain = 0, failed = 0;
  for (int turn = 0; turn < times && loss; turn++) {
    int next[N], poolFree[N], taken[N] = {};
    vector<int> frontier, free;
    fill(next, next + N, 0);
    int offset = ur(broken.size());
    for (int h = 0; h < (int)broken.size(); h++) {
      int c = broken[(offset + h) % broken.size()];
      int x = c / N, y = c % N;
      if (!next[x]) {
        frontier.push_back(x);
        next[x] = -y - 1;
      }
      if (!next[y]) {
        frontier.push_back(y);
        next[y] = -x - 1;
      }
    }
    for (size_t h = 0; h < frontier.size(); h++) {
      int x = frontier[h];
      int nfree = 0;
      auto &v = listx[x];
      int beg = ur(v.size());
      for (int i = 0; i < (int)v.size(); i++) {
        int a = v[(i + beg) % v.size()];
        if (price[a] > 1)
          continue;
        if (price[a] <= 0 && true_price(a) <= 0) {
          if (!ur(++nfree))
            poolFree[x] = a;
          continue;
        }
        if (price[a] != 1)
          continue;
        for (auto e : node[a].edge) {
          int z = abs(e.h) - 1;
          if (x == z || next[z] || slack[x][z] > 0)
            continue;
          if ((e.h > 0 ? 1 : -1) * win[x][z] < 0)
            continue;
          next[z] = a;
          frontier.push_back(z);
        }
      }
      if (nfree)
        free.push_back(x);
    }
    int made = 0;
    for (int x : free) {
      if (!loss)
        break;
      int a = poolFree[x], v = x;
      bool ok = true;
      for (int i = 0; i < 24; i++) {
        if (taken[v]) {
          ok = false;
          break;
        }
        if (next[v] < 0) {
          if (slack[v][-next[v] - 1] >= 0)
            ok = false;
          break;
        }
        if (i == 23 || !next[v] || price[next[v]] != 1) {
          ok = false;
          break;
        }
        v = die(next[v]);
      }
      if (!ok)
        continue;
      while (a && price[a] <= 0 && true_price(a) <= 0 && loss) {
        int y = next[x] < 0 ? -next[x] - 1 : die(next[x]);
        if (next[x] < 0 && slack[x][y] >= 0)
          break;
        if (next[x] > 0 && (price[next[x]] != 1 || slack[x][y] != 0))
          break;
        taken[x] = 1;
        int old = loss;
        if (!pivot.run(a, k / 2, 0, y)) {
          failed++;
          break;
        }
        ++traffic;
        if (old > loss)
          gain++, made++;
        if (next[x] < 0)
          break;
        a = next[x];
        x = y;
      }
    }
    if (!made || free.empty())
      break;
  }
  fprintf(stderr, "route %d -> %lld moves %d improvements %d skips %d\n", left,
          loss, traffic, gain, failed);
}

// Obtain a spare at either endpoint of a defect. A token constrained by
// two comparisons can be released by routing TWO other spares to it.
struct Supplies {
  struct Offer {
    int token, need[3], size, waiting, cost;
  };
  vector<Offer> offers;
  vector<int> needs[N];
  int plan[N], costs[N], busy[N], round = 0, issued = 0;
  using State = array<int, 3>;
  priority_queue<State, vector<State>, greater<State>> q;
  void map(int depth) {
    offers.clear();
    for (int x = 0; x < N; x++)
      needs[x].clear(), plan[x] = -1, costs[x] = 100000;
    for (int x = 0; x < N; x++) {
      int len = listx[x].size();
      int start = ur(len);
      for (int i = 0; i < len; i++) {
        int a = listx[x][(i + start) % len];
        if (price[a] > depth)
          continue;
        Offer o = {a, {}, 0, 0, 0};
        if (price[a] <= 0) {
          if (true_price(a) > 0)
            continue;
        } else {
          for (Entry e : node[a].edge) {
            int y = abs(e.h) - 1;
            if (y == x || slack[x][y] > 0 || (e.h > 0 ? 1 : -1) * win[x][y] < 0)
              continue;
            if (o.size == 3) {
              o.size = 4;
              break;
            }
            o.need[o.size++] = y;
          }
          if (o.size != price[a] || o.size > depth)
            continue;
        }
        int n = offers.size();
        o.waiting = o.size;
        o.cost = o.size ? 1 + 7 * (o.size - 1) : 1;
        offers.push_back(o);
        if (!o.size)
          q.push({1, int(gen() & 65535), n});
        else
          for (int j = 0; j < o.size; j++)
            needs[o.need[j]].push_back(n);
      }
    }
    while (!q.empty()) {
      auto [c, tie, i] = q.top();
      q.pop();
      int x = die(offers[i].token);
      if (plan[x] >= 0 || c > 100)
        continue;
      plan[x] = i;
      costs[x] = c;
      for (int j : needs[x]) {
        auto &o = offers[j];
        o.cost += c;
        if (!--o.waiting)
          q.push({o.cost, int(gen() & 65535), j});
      }
    }
  }
  int supply(int x) {
    if (busy[x] == round || plan[x] < 0)
      return 0;
    busy[x] = round;
    const auto &o = offers[plan[x]];
    int a = o.token;
    for (int i = 0; i < o.size; i++) {
      if (price[a] <= 0 && true_price(a) <= 0)
        return a;
      int y = o.need[i];
      if (slack[x][y] > 0)
        continue;
      int b = supply(y);
      if (!b)
        return 0;
      if (slack[x][y] > 0)
        continue;
      pivot.blocked = a;
      if (!pivot.run(b, k / 2, 0, x)) {
        pivot.blocked = 0;
        return 0;
      }
      pivot.blocked = 0;
      issued++;
    }
    return true_price(a) <= 0 ? a : 0;
  }
  int pass(int depth) {
    if (!loss)
      return 0;
    ++round;
    auto old = loss;
    issued = 0;
    map(depth);
    vector<State> requests;
    for (int e : broken) {
      int x = e / N, y = e % N;
      if (costs[x] < 100)
        requests.push_back({costs[x], x, y});
      if (costs[y] < 100)
        requests.push_back({costs[y], y, x});
    }
    shuffle(requests.begin(), requests.end(), gen);
    stable_sort(requests.begin(), requests.end(),
                [](auto a, auto b) { return a[0] < b[0]; });
    int converted = 0, maxc = 0, ok = 0;
    for (int x = 0; x < N; x++)
      ok += plan[x] >= 0;
    for (auto [c, x, y] : requests) {
      if (slack[x][y] >= 0 || busy[x] == round)
        continue;
      int a = supply(x);
      if (!a || slack[x][y] >= 0)
        continue;
      if (pivot.run(a, k / 2, 0, y))
        converted++, maxc = max(c, maxc);
    }
    fprintf(stderr,
            "supply%d %lld -> %lld reach %d direct %d routed %d cost %d\n",
            depth, old, loss, ok, converted, issued, maxc);
    if (loss > old)
      abort();
    return int(old - loss);
  }
};
Supplies supplies;

// Exact optimum within short windows for a linearized cost. Use a local
// DAG to prune every order reversing a tight comparison.
struct Window {
  static constexpr int L = 15;
  int id[L], labels[L], w[L][L], must[L], m, p;
  int value[1 << L], tag[1 << L] = {}, next[1 << L], tick = 1;
  int dp(int mask) {
    if (!mask)
      return 0;
    if (tag[mask] == tick)
      return value[mask];
    int best = -100000000, tie = 0;
    for (int bits = mask; bits; bits &= bits - 1) {
      int i = __builtin_ctz(bits);
      if (must[i] & mask)
        continue;
      int rem = mask ^ (1 << i), v = dp(rem);
      for (int b = mask & ((1 << i) - 1); b; b &= b - 1)
        v += w[i][__builtin_ctz(b)];
      if (v < best)
        continue;
      if (v > best)
        tie = 0, best = v;
      if (!ur(++tie))
        next[mask] = i;
    }
    tag[mask] = tick;
    return value[mask] = best;
  }
  int solve(int noise) {
    ++tick;
    for (int i = 0; i < m; i++) {
      must[i] = 0;
      for (int j = 0; j < i; j++) {
        int score = weight(id[i], id[j], 1);
        if (score <= -90000)
          must[i] |= 1 << j;
        else
          w[i][j] = score + (noise ? ur(1 + 2 * noise) - noise : 0);
      }
    }
    int mask = (1 << m) - 1, swaps = 0;
    if (!dp(mask) && !ur(3))
      return 0;
    while (mask) {
      int i = next[mask];
      int h = __builtin_popcount(mask & ((1 << i) - 1));
      for (int j = 0; j < h; j++)
        advance1(p, id[i], 1);
      swaps += h;
      mask ^= 1 << i;
    }
    return swaps;
  }
  void scan(int side, int len, int noise) {
    p = side;
    long long old = loss;
    int c = node[0].nxt[p], swaps = 0;
    for (int h = ur(len); h-- && c;)
      c = node[c].nxt[p];
    while (c) {
      m = 0;
      while (c && m < len) {
        int x = die(c);
        if (find(labels, labels + m, x) != labels + m)
          break;
        labels[m] = x;
        id[m++] = c;
        c = node[c].nxt[p];
      }
      if (m > 1)
        swaps += solve(noise);
    }
    if (loss > old)
      abort();
    fprintf(stderr, "window %d side %d noise %d swaps %d loss %lld\n", len,
            side, noise, swaps, loss);
  }
};
Window window;

int batch = 0;
void vent(int sweeps, int bg) {
  auto stat = [](int changed) {
    int hist[12] = {}, best[10] = {};
    for (auto &v : listx) {
      int lo = 30;
      for (int a : v) {
        int p = price[a];
        hist[clamp(p, 0, 11)]++;
        lo = min(lo, p);
      }
      best[clamp(lo, 0, 9)]++;
    }
    fprintf(stderr, "moves %d loss %lld slots %d %d %d %d %d dice %d %d %d\n",
            changed, loss, hist[0], hist[1], hist[2], hist[3], hist[4], best[0],
            best[1], best[2]);
  };
  stat(0);
  measure();
  if (batch % 5 == 0) {
    int side = ur(2), len = 10 + ur(5), noise = batch % 10 ? ur(7) : 0;
    window.scan(side, len, noise);
    window.scan(1 - side, len, noise);
    index_now();
    pivot.pass(0, ur(14), 2);
  }
  {
    if (batch % 3 == 0)
      pivot.pass(batch ? 50 : 66, batch ? ur(24) : 3);
    if (batch == 0)
      stat(1);
  }
  batch++;
  vector<int> all;
  all.reserve(N * (k / 2));
  if (batch > 1 && batch % 2 == 0)
    sweeps = 1;
  for (int i = 0; i < sweeps; i++) {
    int h = i + bg;
    int p = (h + h / 2) % 2, sg = (h / 2 % 2) ? 1 : -1;
    int changed = 0;
    // Scan every local insertion until the first forbidden crossing.
    all.clear();
    for (int a = node[0].nxt[p]; a; a = node[a].nxt[p])
      all.push_back(a);
    if (sg < 0)
      reverse(all.begin(), all.end());
    for (int a : all) {
      int best = 0, pos = 0, score = 0, ties = 0;
      int u = a, other = die(a), was[40];
      for (int dist = 1; dist <= 16; dist++) {
        u = sg > 0 ? node[u].prv[p] : node[u].nxt[p];
        if (!u)
          break;
        int y = die(u);
        if (y == other || find(was, was + dist - 1, y) != was + dist - 1)
          break;
        was[dist - 1] = y;
        int gain = weight(a, u, sg);
        if (gain < -99000)
          break;
        score += gain;
        if (score < best)
          continue;
        if (score > best)
          best = score, ties = 0;
        if (ur(++ties) == 0)
          pos = dist;
      }
      if (best > 0 || (pos && ur(100) < 20)) {
        for (int j = 0; j < pos; j++)
          advance1(p, a, sg);
        changed += pos;
      }
    }
    if (i == sweeps - 1)
      stat(changed);
  }
  for (int p = 0; p < 3 && loss; p++) {
    int r = 10 + ur(7);
    if (p == 0 && batch % 4 == 1)
      split.pack(r, 2, 2);
    split.pack(r, 1, p == 1 && batch % 3 == 1 ? 3 : 2);
    if (!loss)
      break;
    if (p == 0 && batch % 4 == 2)
      split.pass(r, 2, 0);
    if (p == 0 && batch % 3 == 1)
      split.pass(r, 1, 2);
    for (int c = 0; c < 6 && loss; c++) {
      int got = supplies.pass(c == 0 ? 2 : 3);
      if (c && got < 5)
        break;
    }
  }
  index_now();
}

// Before forcing all deletions, allow each label to surrender its spare
// when the local network has one available. Temporary unequal multiplicities
// are confined to this preconditioner. The objective still uses the final
// central comparison and net agreements, so any token with no agreements
// is equivalent to a virtual placeholder.
int dropOne(int final) {
  ++supplies.round;
  supplies.issued = 0;
  supplies.map(3);
  vector<int> order;
  for (int x = 0; x < N; x++)
    if (int(listx[x].size()) > final && supplies.plan[x] >= 0)
      order.push_back(x);
  shuffle(order.begin(), order.end(), gen);
  stable_sort(order.begin(), order.end(), [](int x, int y) {
    return supplies.costs[x] < supplies.costs[y];
  });
  int used = 0, was = loss;
  for (int x : order) {
    int a = supplies.supply(x);
    if (!a || true_price(a) > 0)
      continue;
    detach(a);
    auto &v = listx[x];
    auto at = find(v.begin(), v.end(), a);
    if (at == v.end())
      abort();
    *at = v.back();
    v.pop_back();
    ++used;
  }
  if (loss > was)
    abort();
  fprintf(stderr, "budget available %zu deleted %d routed %d loss %lld\n",
          order.size(), used, supplies.issued, loss);
  return used;
}
void budget(int final, int waves) {
  int m = final / 2;
  int remain = (k / 2 - m) * N;
  for (int i = 0; i < waves && remain; i++) {
    measure();
    if (i > 0) {
      index_now();
      for (int x = 0; x < N; x++)
        if (int(listx[x].size()) > m)
          urgency[x] += 8;
      if (i % 4 == 2) {
        int h = ur(2);
        window.scan(h, 12, 0);
        window.scan(1 - h, 12, 0);
        index_now();
      }
      if (i % 2 == 1)
        pivot.pass(0, 8, 2);
      pivot.pass(58, 5, 1);
      if (i % 4 == 2)
        split.pack(12, 2, 2);
      split.pack(11 + ur(5), 1, 2);
      if (i % 2 == 0)
        split.pass(12 + ur(4), 1, 2);
    }
    int one = remain;
    for (int j = 0; j < 7 && remain; j++) {
      int got = dropOne(m);
      remain -= got;
      if (got < 10)
        break;
    }
    fprintf(stderr, "wave %d left %d reduced %d\n", i, remain, one - remain);
  }
  vector<int> order(N);
  iota(order.begin(), order.end(), 0);
  shuffle(order.begin(), order.end(), gen);
  for (int x : order) {
    auto &v = listx[x];
    while (int(v.size()) > m) {
      int best = 1 << 28, ties = 0, h = 0;
      for (int j = 0; j < int(v.size()); j++) {
        int a = v[j];
        int c = 1000 * price[a] + int(node[a].edge.size()) + ur(6);
        if (c > best)
          continue;
        if (c < best)
          best = c, ties = 0;
        if (!ur(++ties))
          h = j;
      }
      detach(v[h]);
      v[h] = v.back();
      v.pop_back();
    }
  }
  k = final;
  fprintf(stderr, "budget completed %d loss %lld\n", k, loss);
}

int main(int argc, char **argv) {
  if (argc < 9) {
    fprintf(stderr,
            "search profile-size-or-0 target steps seed probes Tbegin Tend "
            "out.duo [starting-faces] [radius] [interval] [initial-sweeps] "
            "[refresh-sweeps] [preconditioning-rounds]\n");
    return 2;
  }
  int old = atoi(argv[1]), goal = atoi(argv[2]), steps = atoi(argv[3]);
  gen.seed(atoi(argv[4]));
  int draws = atoi(argv[5]);
  double t0 = atof(argv[6]), t1 = atof(argv[7]);
  string path = argv[8];
  k = argc > 9 ? atoi(argv[9]) : goal;
  int rad = argc > 10 ? atoi(argv[10]) : 11;
  if (goal < 3 || goal % 2 != 1 || goal > k || k > 2 * D + 1 || k % 2 == 0 ||
      old < 0 || old > 2 * D + 1 || (old && k > old))
    return 2;
  if (steps < 0 || draws < 1 || rad < 0 || rad > 64 || !isfinite(t0) ||
      !isfinite(t1) || t0 <= 0 || t1 <= 0 || t0 > 10 || t1 > 10)
    return 2;
  init(old);
  if (goal < k && argc > 14 && atoi(argv[14]) > 0)
    budget(goal, atoi(argv[14]));
  else
    reduce(goal);
  int interval = argc > 11 ? atoi(argv[11]) : 160000;
  int before = argc > 12 ? atoi(argv[12]) : 6;
  int refill = argc > 13 ? atoi(argv[13]) : 4;
  if (before > 0 && loss)
    vent(before, 0);
  else
    index_now();

  using clk = chrono::steady_clock;
  auto st = clk::now();
  save(path);
  int best = loss, sv = best, last = 0, act = 0, up = 0;
  double T = t0;
  for (iter = 1; iter <= steps && loss; iter++) {
    if (iter % 50000 == 0)
      fprintf(stderr, "%d loss %lld min %d accept %d uphill %d secs %.2f\n",
              iter, loss, best, act, up,
              chrono::duration<double>(clk::now() - st).count());
    if (interval > 0 && iter % interval == 0) {
      vent(refill, ur(4));
      if (!loss) {
        best = 0;
        break;
      }
      if (loss < sv) {
        save(path);
        sv = loss;
        best = min(best, sv);
      }
    }
    if (iter % 2048 == 1)
      T = t0 * pow(t1 / t0, double(iter) / steps);
    int cap = int(-T * log((gen() + .5) * 0x1p-32));
    int e = broken[ur(broken.size())], w = e / N, l = e % N;
    Slide slide;
    if (ur(100) < 85)
      slide.search(w, l, 16);
    if (slide.delta < 0) {
      slide.apply();
      act++;
    } else {
      bias = ur(100) < 75 ? 14 : 0;
      Trial X, Y;
      int tab = ur(100) < 72 ? min(iter / 2, 768) : 0;
      X.start(w, 1, tab);
      Y.start(l, -1, tab);
      Plan p;
      if (ur(2)) {
        X.force(p, l, cap, rad, draws / 2);
        if (p.delta >= 0)
          Y.force(p, w, cap, rad, draws / 2);
      } else {
        Y.force(p, w, cap, rad, draws / 2);
        if (p.delta >= 0)
          X.force(p, l, cap, rad, draws / 2);
      }
      for (int h = 0; h < (draws + 1) / 2 && p.delta >= 0; h++) {
        int j = ur(k / 2);
        if (h > 0 && h * 4 < draws * 3) {
          int j2 = ur(k / 2);
          if (node[listx[l][j2]].edge.size() + node[listx[w][j2]].edge.size() <
              node[listx[l][j]].edge.size() + node[listx[w][j]].edge.size())
            j = j2;
        }
        X.probe(p, listx[l][j], cap, rad);
        if (p.delta < 0)
          break;
        Y.probe(p, listx[w][j], cap, rad);
      }
      if (p.delta <= cap)
        p.delta = p.precise();
      if (slide.delta < p.delta || (slide.delta == p.delta && !ur(3))) {
        if (slide.delta > cap)
          continue;
        slide.apply();
        act++;
        up += slide.delta > 0;
      } else {
        if (p.delta > cap)
          continue;
        up += p.delta > 0;
        act++;
        p.apply();
      }
    }
    if (loss < best) {
      best = loss;
      if (!best || (sv - best >= max(1, sv / 7) && iter - last > 5000)) {
        save(path);
        sv = best;
        last = iter;
      }
    }
  }
  fprintf(stderr, "end %d loss %lld min %d accept %d up %d secs %.2f\n",
          iter - 1, loss, best, act, up,
          chrono::duration<double>(clk::now() - st).count());
  if (!loss || loss < sv)
    save(path);
  if (!loss)
    save(path + ".word", true);
  return loss != 0;
}
