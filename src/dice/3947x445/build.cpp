// Densify an equal-strength construction using central gaps and unit
// transports. Input: a word of die IDs in order of increasing face labels,
// split into two matched halves surrounding a permutation containing each die
// once.
#include <algorithm>
#include <array>
#include <cassert>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <iostream>
#include <numeric>
#include <queue>
#include <random>
#include <string>
#include <vector>
using namespace std;
constexpr int N = 3947, O = (N - 1) / 2;
int d, B, M, gaps;
int8_t wins[N][N];
int16_t slack[N][N];
int residual[N];
vector<int> w;
int label(int i) {
  if (i < B)
    return 1 + i;
  if (i >= B + N)
    return 1 + i + 2 * gaps;
  int h = i - B - O;
  return 1 + i + gaps + (h < 0 ? -1 : 1) * ((abs(h) * gaps + O / 2) / O);
}
void build() {
  bool s[N] = {};
  for (int i = 1; i < N; i++)
    s[i * i % N] = true;
  for (int i = 0; i < N; i++)
    for (int j = 0; j < N; j++)
      wins[i][j] = s[(j - i + N) % N] ? 1 : -1;
  int seen[N] = {};
  for (int i = B; i < B + N; i++) {
    int a = w[i];
    assert(++seen[a] == 1);
    for (int j = i + 1; j < B + N; j++) {
      int b = w[j];
      slack[a][b] = slack[b][a] = -(wins[a][b] == 1);
    }
  }
  vector<int> t(N), p(B), q(B + 1), nxt(B + 1), prv(B + 1);
  for (int i = 0; i < B; i++) {
    int a = w[i];
    assert(t[a] < d / 2);
    p[a * (d / 2) + t[a]++] = i + 1;
    q[i + 1] = a;
    nxt[i] = i + 1;
    prv[i + 1] = i;
  }
  prv[0] = B;
  fill(t.begin(), t.end(), 0);
  long long inv = 0;
  for (int i = M - 1; i >= B + N; i--) {
    int a = w[i];
    assert(t[a] < d / 2);
    int x = p[a * (d / 2) + t[a]++];
    for (int j = prv[x]; j; j = prv[j]) {
      int b = q[j];
      if (a != b)
        slack[a][b] = slack[b][a] = slack[a][b] + wins[a][b];
      inv++;
    }
    nxt[prv[x]] = nxt[x];
    prv[nxt[x]] = prv[x];
  }
  assert(!nxt[0]);
  int loss = 0;
  for (int i = 0; i < N; i++)
    for (int j = 0; j < i; j++)
      loss += max(0, -slack[i][j]);
  cerr << "inversions " << inv << " loss " << loss << endl;
  if (loss)
    exit(3);
}
bool safe(int a, int b) {
  return a != b && (wins[a][b] > 0 || slack[a][b] > 0);
}
void flip(int i) {
  int a = w[i], b = w[i + 1];
  assert(safe(a, b));
  slack[a][b] += wins[a][b];
  slack[b][a] = slack[a][b];
  residual[a]++;
  residual[b]--;
  swap(w[i], w[i + 1]);
}
long long diff() {
  long long r = 0;
  for (int x : residual)
    r += abs(x);
  return r / 2;
}
struct Edge {
  int j, b, r, pos;
};
constexpr int S = N, F = N + 1;
vector<Edge> g[N + 2];
int level[N + 2], it[N + 2];
void edge(int x, int y, int r, int i) {
  int a = g[x].size(), b = g[y].size();
  g[x].push_back({y, b, r, i});
  g[y].push_back({x, a, 0, -1});
}
int dfs(int x, int f) {
  if (x == F)
    return f;
  for (int &i = it[x]; i < int(g[x].size()); i++) {
    auto &e = g[x][i];
    if (!e.r || level[e.j] != level[x] + 1)
      continue;
    int a = dfs(e.j, min(f, e.r));
    if (a) {
      e.r -= a;
      g[e.j][e.b].r += a;
      return a;
    }
  }
  return 0;
}
int matched(int parity) {
  for (auto &v : g)
    v.clear();
  static int seen[N][N];
  static int pass = 0;
  ++pass;
  for (int i = 0; i < N; i++) {
    if (residual[i] < 0)
      edge(S, i, -residual[i], -1);
    else if (residual[i] > 0)
      edge(i, F, residual[i], -1);
  }
  for (int i = parity; i + 1 < M; i += 2) {
    if (i >= B - 1 && i < B + N)
      continue;
    int a = w[i], b = w[i + 1];
    if (safe(a, b) && seen[a][b] != pass) {
      edge(a, b, 1, i);
      seen[a][b] = seen[b][a] = pass;
    }
  }
  int count = 0;
  while (true) {
    fill(begin(level), end(level), -1);
    fill(begin(it), end(it), 0);
    queue<int> Q;
    Q.push(S);
    level[S] = 0;
    while (!Q.empty()) {
      int x = Q.front();
      Q.pop();
      if (x == F)
        break;
      for (auto &e : g[x])
        if (e.r && level[e.j] < 0) {
          level[e.j] = level[x] + 1;
          Q.push(e.j);
        }
    }
    if (level[F] < 0)
      break;
    while (int a = dfs(S, 1 << 26))
      count += a;
  }
  for (int i = 0; i < N; i++)
    for (auto &e : g[i])
      if (e.pos >= 0 && !e.r)
        flip(e.pos);
  return count;
}
int main(int argc, char **argv) {
  if (argc < 2)
    return 2;
  d = atoi(argv[1]);
  B = N * (d / 2);
  M = N * d;
  w.resize(M);
  if (d % 2 != 1 || d < 3 || d > 481)
    return 2;
  if (argc > 3 && string(argv[3]) == "--binary") {
    if (fread(w.data(), sizeof(int), M, stdin) != (size_t)M ||
        getc(stdin) != EOF)
      return 2;
  } else {
    for (int &x : w)
      if (scanf("%d", &x) != 1)
        return 2;
    char extra;
    if (scanf(" %c", &extra) == 1)
      return 2;
  }
  for (int x : w)
    if (x < 0 || x >= N)
      return 2;
  build();
  long long goal = 1LL * d * (M + 1) / 2;
  for (int i = 0; i < M; i++)
    residual[w[i]] += i + 1;
  for (int &r : residual)
    r -= goal;
  double x = 0, y = 0;
  for (int i = -O; i <= O; i++) {
    x -= double(i) * residual[w[B + O + i]];
    y += i * i;
  }
  gaps = argc > 2 && string(argv[2]) != "auto" ? atoi(argv[2])
                                               : max(0, int(lround(x / y * O)));
  if (gaps < 0 || gaps > M)
    return 4;
  cerr << "mean correction " << gaps << " initial " << diff();
  goal += 1LL * d * gaps;
  for (int i = 0; i < M; i++)
    residual[w[i]] += label(i) - i - 1 - gaps;
  cerr << " remaining " << diff() << endl;
  for (int pass = 0; pass < 30 && diff(); pass++) {
    int changes = 0;
    for (int j = 0; j < M - 1; j++) {
      int i = pass % 2 ? M - 2 - j : j;
      if (i >= B - 1 && i < B + N)
        continue;
      int a = w[i], b = w[i + 1];
      bool ok = pass < 2 ? (residual[a] < 0 && residual[b] > 0)
                         : (residual[b] - residual[a] >= 2);
      if (ok && safe(a, b))
        flip(i), changes++;
    }
    if (pass >= 2 && pass % 3 == 2 && diff())
      matched(pass % 2);
    cerr << pass << " swapped " << changes << " remaining " << diff() << endl;
    if (!changes && pass > 5)
      break;
  }
  if (diff())
    return 5;
  vector<vector<int>> faces(N);
  for (int i = 0; i < M; i++)
    faces[w[i]].push_back(label(i));
  for (auto &row : faces) {
    assert(int(row.size()) == d &&
           accumulate(row.begin(), row.end(), 0LL) == goal);
    printf(">%d\n", int(&row - faces.data()));
    for (int i = 0; i < d; i++)
      printf("%d%c", row[i], i + 1 == d || (i + 1) % 10 == 0 ? '\n' : ' ');
  }
  cerr << "sum " << goal << " mean " << goal / d << " omitted labels "
       << 2 * gaps << endl;
}
