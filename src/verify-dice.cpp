#include <algorithm>
#include <cstdint>
#include <iostream>
#include <vector>
using namespace std;
int main(int argc, char **argv) {
  constexpr int p = 3947;
  int d = argc == 1 ? 1873 : stoi(argv[1]);
  if (d <= 0 || d > 3947)
    return 1;
  bool raw = argc > 1;
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  vector<int> qr(p), lo(d, INT32_MAX), hi(d);
  vector<int32_t> a(p * d);
  long long goal = 0;
  for (int i = 0; i < p; i++) {
    if (!raw) {
      string header;
      if (!(cin >> header) || header != ">" + to_string(i))
        return 8;
    }
    long long s = 0;
    for (int k = 0; k < d; k++) {
      int x;
      if (!(cin >> x) || x <= 0)
        return 2;
      a[i * d + k] = x;
      lo[k] = min(lo[k], x);
      hi[k] = max(hi[k], x);
      s += x;
    }
    if (i && s != goal)
      return 3;
    goal = s;
    if (i)
      qr[i * i % p] = 1;
  }
  string extra;
  if (cin >> extra)
    return 4;
  for (int k = 0; k < d; k++) {
    if (k && hi[k - 1] >= lo[k])
      return 5;
    vector<int> v;
    for (int i = 0; i < p; i++)
      v.push_back(a[i * d + k]);
    sort(v.begin(), v.end());
    if (adjacent_find(v.begin(), v.end()) != v.end())
      return 6;
  }
  int mn = d, mx = 0;
  for (int i = 0; i < p; i++)
    for (int j = i + 1; j < p; j++) {
      int c = 0;
      auto x = a.data() + i * d, y = a.data() + j * d;
      for (int k = 0; k < d; k++)
        c += x[k] > y[k];
      if (!qr[j - i])
        c = d - c;
      if (c * 2 <= d) {
        cerr << i << ' ' << j << ' ' << c;
        return 7;
      }
      mn = min(mn, c);
      mx = max(mx, c);
    }
  if (!raw &&
      (goal != 6923312693LL || mn != 937 || mx != 978 || hi.back() != 7439799))
    return 9;
  cout << goal << " " << mn + d * (d - 1) / 2 << " " << mx + d * (d - 1) / 2
       << " " << hi.back() << endl;
}
