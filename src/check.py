"""Python 3.9+. Run normally, without -O. No third-party dependencies."""

import csv, json, itertools, math, subprocess, sys, os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT / "data")
if not __debug__:
    raise RuntimeError("Disable -O to enable all checks")
q = 3947
prime = lambda n: n > 1 and all(n % i for i in range(2, math.isqrt(n) + 1))
assert prime(q) and q % 4 == 3


def witness(n, s, adjacent):
    assert len(set(s)) == len(s) == 7 and min(s) >= 0 and max(s) < n
    assert not any(all(adjacent(i, j) for j in s) for i in range(n)), (n, s)


def power(p, k, f, s):
    # Trial division by every monic polynomial of degree <= k//2.
    def rem(a, b):
        r = a[:]
        for i in range(len(a) - 1, len(b) - 2, -1):
            for j in range(len(b) - 1):
                h = i - len(b) + 1 + j
                r[h] = (r[h] - r[i] * b[j]) % p
        return r[: len(b) - 1]

    assert len(f) == k + 1 and f[-1] == 1
    for d in range(1, k // 2 + 1):
        for a in itertools.product(range(p), repeat=d):
            assert any(rem(f, list(a) + [1]))
    digits = [[x // p**i % p for i in range(k)] for x in range(p**k)]
    squares = set()
    for a in digits[1:]:
        v = [0] * (2 * k - 1)
        for i, x in enumerate(a):
            for j, y in enumerate(a):
                v[i + j] += x * y
        squares.add(tuple(rem(v, f)))
    assert len(squares) == (p**k - 1) // 2
    witness(
        p**k,
        s,
        lambda i, j: tuple((x - y) % p for x, y in zip(digits[j], digits[i]))
        in squares,
    )


def verify_primes():
    seen = set()
    with open("prime-counterexamples.csv") as f:
        next(f)
        for line in csv.reader(f):
            p, *s = map(int, line)
            assert prime(p) and p not in seen
            witness(p, s, lambda i, j: pow((j - i) % p, (p - 1) // 2, p) == 1)
            seen.add(p)
    return seen


def verify_powers():
    seen = set()
    for a in json.load(open("prime-power-counterexamples.json")):
        p, k = a["p"], a["k"]
        assert prime(p) and k > 1 and p**k not in seen
        power(p, k, a["modulus_low_first"], a["vertices"])
        seen.add(p**k)
    return seen


if __name__ == "__main__":
    small, extension = verify_primes(), verify_powers()
    assert len(small) == 277 and len(extension) == 5
    seen = small | extension
    expected = set()
    for p in range(2, q):
        if prime(p):
            n = p
            while n < q:
                if n >= 7 and n % 4 == 3:
                    expected.add(n)
                n *= p
    assert seen == expected and len(seen) == 282
    print("PASS: 282 smaller field orders, each with a verified 7-set")

    def jobs():
        for t in range(2, q):
            yield 0, t, t + 1
            for a in range(t + 1, q, 48):
                yield 1, t, a

    blocks = {}
    for line in open("verification-blocks.txt"):
        if not line.strip():
            continue
        m, t, a, c, ok = line.split()
        key = int(m), int(t), int(a)
        assert ok == "ok" and key not in blocks and int(c) >= 0
        blocks[key] = int(c)
    assert set(blocks) == set(jobs())
    print(
        "PASS: complete block index (not a replay)", len(blocks), sum(blocks.values())
    )
    result = json.load(open("result.json"))
    assert result["order"] == q and result["five_subset_visits"] == sum(blocks.values())
    assert result["blocks"] == [sum(j[0] == m for j in blocks) for m in (0, 1)]
    if "--replay" in sys.argv:
        shard = (
            int(sys.argv[sys.argv.index("--shard") + 1])
            if "--shard" in sys.argv
            else None
        )
        if shard is not None:
            assert 0 <= shard < 16
        proc = subprocess.Popen(
            [str(ROOT / "engine"), str(q)],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            text=True,
        )
        for i, (m, t, a) in enumerate(jobs()):
            if shard is not None and t % 16 != shard:
                continue
            print(t, a, q if m == 0 else a + 48, m, file=proc.stdin, flush=True)
            r = proc.stdout.readline().split()
            assert len(r) == 3 and r[0] == "DONE" and int(r[2]) == blocks[m, t, a], (
                m,
                t,
                a,
                r,
            )
            if not i % 1000:
                print(i, flush=True)
        proc.stdin.close()
        assert proc.wait() == 0
        assert proc.stdout.read().strip() == ""
        print("PASS: replay at 3947", "all" if shard is None else f"shard {shard}/16")
