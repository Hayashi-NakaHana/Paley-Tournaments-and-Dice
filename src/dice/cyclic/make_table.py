"""Reconstruct equal-mean dice from offsets and two permutations."""

from pathlib import Path
import sys

P = 3947
H = P // 2


def read(path):
    lines = Path(path).read_text(encoding="ascii").splitlines()
    m, loss = map(int, lines[0].split())
    if m < 1 or loss != 0:
        raise ValueError("expected a completed construction")
    rows = [tuple(map(int, line.split())) for line in lines[1:]]
    if len(rows) != m or any(len(row) != 3 for row in rows):
        raise ValueError("expected one triple per offset")
    if any(not 0 <= u < P for u, _, _ in rows):
        raise ValueError("invalid offset")
    if any(sorted(row[k] for row in rows) != list(range(m)) for k in (1, 2)):
        raise ValueError("each rank column must be a permutation")
    return rows


def check(rows):
    """Check every nonzero difference using the cyclic comparison formula."""
    squares = {i * i % P for i in range(1, P)}
    advantage = [int(d <= H) for d in range(P)]
    for u, r, s in rows:
        for v, t, w in rows:
            d = (u - v) % P
            if d:
                advantage[d] += (r < t) + (s < w) - 1
    for d in range(1, P):
        if (advantage[d] >= 1) != (d in squares):
            raise ValueError(f"wrong winning direction at difference {d}")


def build(rows):
    m = len(rows)
    base = m * P
    for i in range(P):
        z = -i % P
        faces = [
            base + 1 + z,
            base + 1 + P + (z + H) % P,
            base + 3 * P - (2 * z % P),
        ]
        for u, r, s in rows:
            v = (i + u) % P
            faces.append(m * v + m - r)
            faces.append(base + 3 * P + m * (P - 1 - v) + m - s)
        faces.sort()
        yield faces


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: python3 make_table.py offsets.txt")
    rows = read(sys.argv[1])
    check(rows)
    for i, faces in enumerate(build(rows)):
        print(f">{i}")
        for start in range(0, len(faces), 10):
            print(*faces[start : start + 10])
