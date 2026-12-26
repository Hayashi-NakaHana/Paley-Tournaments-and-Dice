from baseline import *

ROOT = Path(__file__).resolve().parents[2]
(ROOT / "work/search").mkdir(parents=True, exist_ok=True)
os.chdir(ROOT / "work/search")
H = np.flatnonzero(Q)
N = len(H)
V = np.arange(P)
inv = [0] + [pow(i, -1, P) for i in range(1, P)]


def read(f):
    a = np.fromstring(Path(f).read_text(), sep=" ", dtype=int)[2:]
    assert np.array_equal(np.sort(a), V)
    return a


def profile(row):
    r = np.argsort(row)
    return np.array(
        [np.count_nonzero(r[i * H % P] > r[(i + 1) * H % P]) for i in range(P)]
    )


def solve(row, t, w, seconds):
    base = profile(row)
    m = cp_model.CpModel()
    invp = {}
    terms = [[] for _ in V]
    for u in range(P):
        for v in range(u + 1, min(P, u + w + 1)):
            z = m.NewBoolVar("")
            invp[u, v] = z
            m.AddHint(z, 0)
            a, b = int(row[u]), int(row[v])
            if Q[(b - a) % P]:
                terms[a * inv[(b - a) % P] % P].append(z)
            else:
                terms[b * inv[(a - b) % P] % P].append(-z)
    for (u, v), a in invp.items():
        for j in range(v + 1, min(P, v + w + 1)):
            b = invp[v, j]
            c = invp.get((u, j))
            m.AddBoolOr([a.Not(), b.Not()] + ([] if c is None else [c]))
            if c is not None:
                m.AddBoolOr([a, b, c.Not()])
    for i, x in enumerate(terms):
        m.Add(sum(x) >= t - int(base[i]))
    s = cp_model.CpSolver()
    s.parameters.num_search_workers = 4
    s.parameters.max_time_in_seconds = seconds
    status = s.Solve(m)
    print(time.ctime(), "SAT", t, w, s.StatusName(status), flush=True)
    if status not in (cp_model.FEASIBLE, cp_model.OPTIMAL):
        return None
    pos = V.copy()
    for (u, v), z in invp.items():
        if s.Value(z):
            pos[u] += 1
            pos[v] -= 1
    assert np.array_equal(np.sort(pos), V)
    a = row[np.argsort(pos)]
    assert profile(a).min() >= t
    return a


def export(row, t):
    remove = 2 * (t - 987)
    d = N - remove + 2
    out = Path(f"dice-{P}x{d}.txt.gz")
    with open(f"order-{d}.txt", "w") as f:
        print(N, 1, file=f)
        print(*row, file=f)
    # Pair of opposite ranks. A variable final gap cancels the original row sum.
    kept = H[remove:]
    table = np.empty((P, d), dtype=np.int64)
    r = np.argsort(row)
    for j, h in enumerate(kept):
        table[:, j] = j * P + 1 + r[V * h % P]
    need = table[:, :-2].sum(1)
    gap = need.max() - need
    ix = np.lexsort((V, gap))
    rank = np.argsort(ix)
    table[:, -2] = (d - 2) * P + P - rank
    table[:, -1] = (d - 1) * P + 1 + rank + gap
    assert len(set(table.sum(1))) == 1
    tmp = out.with_suffix(".tmp")
    with gzip.open(tmp, "wt", compresslevel=1) as f:
        np.savetxt(f, table, fmt="%d")
    proc = subprocess.Popen(["gzip", "-dc", str(tmp)], stdout=subprocess.PIPE)
    data = subprocess.check_output(["./verify", str(d)], stdin=proc.stdout, text=True)
    if proc.wait():
        raise RuntimeError("gzip")
    total, mn, mx, last = map(int, data.split())
    os.replace(tmp, out)
    info = dict(
        dice=P,
        faces=d,
        sum=total,
        mean=str(Fraction(total, d)),
        min_pair_wins=mn,
        max_pair_wins=mx,
        denominator=d * d,
        pairs=P * N,
        distinct=P * d,
        max_label=last,
        file=out.name,
    )
    atomic(f"verification-{d}.json", info)
    atomic("best.json", info)
    print(info, flush=True)


if __name__ == "__main__":
    a = read(
        "strong5.txt"
        if Path("strong5.txt").exists()
        else ROOT / "src/dice/order-1965.txt"
    )
    for t in [992, 991, 990, 989, 988, 987]:
        b = solve(a, t, 3, 15)
        if b is not None:
            export(b, t)
            break
