from compress import *
import collections


def publish(R):
    d = len(R) + 2
    out = Path(f"dice-{P}x{d}.txt.gz")
    table = np.empty((P, d), dtype=np.int64)
    for j, row in enumerate(R):
        table[:, j] = j * P + 1 + row.astype(np.int64)
    need = table[:, :-2].sum(1)
    gap = need.max() - need
    rank = np.argsort(np.lexsort((V, gap)))
    table[:, -2] = (d - 2) * P + P - rank
    table[:, -1] = (d - 1) * P + 1 + rank + gap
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


def initial():
    row = read(ROOT / "src/dice/order-1965.txt")
    r = np.argsort(row)
    c = profile(row)
    R = np.array([r[V * h % P] for h in H], dtype=np.int16)
    wins = np.full((P, P), -10000, np.int16)
    for i in range(P):
        j = (i + H) % P
        wins[i, j] = c[(i * np.array(inv)[H]) % P]
    return R, wins


def subtract(wins, R):
    for r in R:
        wins -= r[:, None] > r[None, :]


def fix(R, wins, limit):
    target = len(R) // 2 + 1
    i, j = np.where((wins > 0) & (wins < target))
    print(
        time.ctime(), "faces", len(R) + 2, "defects", len(i), "limit", limit, flush=True
    )
    if not len(i):
        return True
    if len(i) > 45000:
        return False
    m = cp_model.CpModel()
    pos = R.argsort(axis=1).astype(np.int16)
    intervals = collections.defaultdict(list)
    loss = collections.defaultdict(list)
    moves = []
    for a, b in zip(i.tolist(), j.tolist()):
        delta = R[:, b] - R[:, a]
        cand = np.flatnonzero((delta > 0) & (delta <= limit))
        opts = []
        for layer in cand[np.argsort(delta[cand])].tolist():
            l = int(R[layer, a])
            h = int(R[layer, b])
            # Move a right or b left; count harmful crossings, ignore beneficial extras.
            for moving in range(2 if h - l > 1 else 1):
                cost = []
                for x in pos[layer, l + 1 : h].tolist():
                    edge = (x, a) if not moving else (b, x)
                    if wins[edge] > 0:
                        if wins[edge] <= target:
                            break
                        cost.append(edge)
                else:
                    z = m.NewBoolVar("")
                    opts.append(z)
                    for x in cost:
                        loss[x].append(z)
                    for k in range(l, h + 1):
                        intervals[layer, k].append(z)
                    moves.append((z, layer, l, h, moving))
            if len(opts) >= 4:
                break
        if len(opts) < target - wins[a, b]:
            print("blocked", a, b, flush=True)
            return False
        m.Add(sum(opts) == int(target - wins[a, b]))
    for z in intervals.values():
        if len(z) > 1:
            m.AddAtMostOne(z)
    for edge, z in loss.items():
        cap = int(wins[edge]) - target
        if len(z) > cap:
            m.Add(sum(z) <= cap)
    solver = cp_model.CpSolver()
    solver.parameters.num_search_workers = 4
    solver.parameters.max_time_in_seconds = 120
    status = solver.Solve(m)
    print("SAT", solver.StatusName(status), len(moves), flush=True)
    if status not in (cp_model.FEASIBLE, cp_model.OPTIMAL):
        return False
    for z, k, l, h, moving in moves:
        if not solver.Value(z):
            continue
        arr = pos[k, l : h + 1]
        u, v = (arr[:-1], arr[-1]) if moving else (arr[0], arr[1:])
        wins[u, v] += 1
        wins[v, u] -= 1
        R[k, arr] = np.roll(np.arange(l, h + 1), -1 if moving else 1)
    return True


if __name__ == "__main__":
    if Path("state.npz").exists():
        data = np.load("state.npz")
        R, wins = data["R"], data["wins"]
    else:
        R, wins = initial()
        subtract(wins, R[:10])
        R = R[10:]
    start = time.time()
    rng = np.random.default_rng(3947)
    while time.time() - start < 28800:
        idx = rng.choice(len(R), 2, replace=False)
        W = wins.copy()
        subtract(W, R[idx])
        A = np.delete(R, idx, axis=0)
        if fix(A, W, 96):
            R, wins = A, W
            publish(R)
            np.savez("state.tmp.npz", R=R, wins=wins)
            os.replace("state.tmp.npz", "state.npz")
