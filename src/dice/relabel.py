"""Relabel a layered rank table while preserving every column order.
Usage: python relabel.py input.txt output.json
Raises if the spacing iteration fails. Does not assert optimality.
"""

import numpy as np
from pathlib import Path
import sys, json

A = np.loadtxt(sys.argv[1], dtype=np.int64)
p, m = A.shape
idx = np.argsort(A, axis=0)
j = np.arange(m)
X = A.astype(float)
for k in range(5000):
    d = X.sum(1)
    X += (d.mean() - d)[:, None] / m
    y = X[idx, j]
    if np.min(np.diff(y, axis=0)) > 0.20:
        break
    for s in (0, 1):
        z = y[s:]
        inc = np.maximum(0.4 - (z[1::2] - z[:-1:2]), 0) / 2
        z[1::2] += inc
        z[:-1:2] -= inc
    X[idx, j] = y
else:
    raise ValueError("No feasible spacing found")
B = np.floor(X * 10).astype(int)
Z = B[idx, j]
B += np.cumsum(np.r_[1, (Z.max(0) - Z.min(0) + 2)[:-1]]) - Z.min(0)
diff = B.sum(1).max() - B.sum(1)
B += np.arange(m) < diff[:, None]
assert (
    np.array_equal(B.argsort(axis=0), idx)
    and np.unique(B).size == p * m
    and len(set(B.sum(1))) == 1
    and (B.max(0)[:-1] < B.min(0)[1:]).all()
)
Path(sys.argv[2]).write_text(json.dumps(B.tolist(), separators=(",", ":")))
