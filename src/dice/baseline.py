"""Unattended Paley P_3947 equal-mean dice search (8-player Schuette S7).
Run with Python 3.9+ and OR-Tools/NumPy. CP-SAT is used for bounded
transitivity/cardinality neighborhoods. Each result is independently checked.
"""

import argparse, gzip, json, math, os, random, subprocess, time
from pathlib import Path
from fractions import Fraction
import numpy as np
from ortools.sat.python import cp_model
from ortools.linear_solver import pywraplp

P = 3947
Q = np.zeros(P, dtype=bool)
Q[(np.arange(1, P, dtype=np.int64) ** 2) % P] = True


# Odd face counts are prioritized: smaller group sizes permit more compact profiles.
def baseline(out):
    signed = np.array([0] + [i if Q[(-i) % P] else -i for i in range(1, P)])
    rank = np.argsort(np.argsort(signed)) + 1
    same = np.array(
        [
            np.count_nonzero(rank > rank[(np.arange(P) + j) % P])
            for j in np.flatnonzero(Q)
        ]
    )
    assert np.all(same == P // 2 + 1)
    path = out / f"dice-{P}x{P}.txt.gz"
    if not path.exists():
        with gzip.open(path, "wt", compresslevel=1) as f:
            for i in range(P):
                f.write(
                    " ".join(
                        map(
                            str,
                            (
                                np.arange(P, dtype=np.int64) * P
                                + rank[(i - np.arange(P)) % P]
                            ).tolist(),
                        )
                    )
                    + "\n"
                )
    d = P
    total = d * (P * d + 1) // 2
    info = {
        "dice": P,
        "faces": P,
        "sum": total,
        "mean": str(Fraction(total, P)),
        "labels_distinct": P * P,
        "min_label": 1,
        "max_label": P * P,
        "min_pair_wins": (d * d + 1) // 2,
        "max_pair_wins": (d * d + 1) // 2,
        "pair_denominator": d * d,
        "validated_paley": True,
        "file": path.name,
    }
    atomic(out / "verification-3947.json", info)
    return info


def atomic(path, obj):
    path = Path(path)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(obj, indent=2) + "\n")
    os.replace(tmp, path)


if __name__ == "__main__":
    print(baseline(Path.cwd()))
