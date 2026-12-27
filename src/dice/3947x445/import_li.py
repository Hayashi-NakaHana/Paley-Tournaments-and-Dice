"""Convert the pinned 3947 by 481 table to native, strongest-first orders."""
from array import array
import hashlib
import pathlib
import sys

N, D = 3947, 481
HASH = "46eb3fcfeb411e851f1ccf4ef5dc1f61408174de0182637b17304b0f84d93757"
if len(sys.argv) != 2:
    sys.exit("usage: python3 import_li.py paley_3947_481.txt > start.bin")
raw = pathlib.Path(sys.argv[1]).read_bytes()
if hashlib.sha256(raw).hexdigest() != HASH:
    sys.exit("expected the unmodified pinned 481-face file (see README)")
rows = raw.splitlines()
if len(rows) != N:
    sys.exit("invalid die count")
orders = array("h", [-1]) * (D * N)
if orders.itemsize != 2:
    sys.exit("requires 16-bit short integers")
for die, row in enumerate(rows):
    labels = list(map(int, row.split()))
    if len(labels) != D:
        sys.exit("invalid row length")
    for j, value in enumerate(labels):
        i = N * (j+1) - value
        if not 0 <= i < N or orders[j*N+i] != -1:
            sys.exit("duplicate or out-of-band label")
        orders[j*N+i] = die
orders.tofile(sys.stdout.buffer)
