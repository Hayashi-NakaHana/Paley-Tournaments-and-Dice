"""Restore a native warm-start checkpoint from the portable order."""
from array import array
from pathlib import Path
import sys

N, CAP = 3947, 240


def native_checkpoint(path):
    word = array("i", map(int, Path(path).read_text().split()))
    k, remainder = divmod(len(word), N)
    if word.itemsize != 4 or remainder or k % 2 != 1 or not 3 <= k <= 481:
        raise ValueError("invalid length or unsupported integer representation")
    half = N * (k // 2)
    center = word[half : half + N][::-1]
    if sorted(center) != list(range(N)):
        raise ValueError("center must contain each index once")
    out = array("i", [0x44554F31, k])
    out.extend(center)
    # Match the outermost occurrence on one side to the outermost on
    # the other. Changing this matching preserves the dice themselves.
    for side in (word[half+N:][::-1], word[:half]):
        order = array("i")
        counts = [0] * N
        for x in side:
            if not 0 <= x < N:
                raise ValueError("invalid die index")
            counts[x] += 1
            order.append(CAP * x + counts[x])
        if counts != [k // 2] * N:
            raise ValueError("incorrect multiplicity")
        if len(out) > N + 2:
            order.reverse()
        out.extend(order)
    return out


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: python3 from_word.py order.txt > warm.duo")
    native_checkpoint(sys.argv[1]).tofile(sys.stdout.buffer)
