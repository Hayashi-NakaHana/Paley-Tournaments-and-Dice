"""Stage only public assets for GitHub Pages or local HTTP preview."""

from pathlib import Path
import shutil, sys, array, json, hashlib

root = Path(__file__).resolve().parents[1]
site = root / "_site"
(site / "paper").mkdir(parents=True, exist_ok=True)
shutil.copyfile(root / "proof/paper/main.pdf", site / "paper/main.pdf")
shutil.copytree(root / "website", site, dirs_exist_ok=True)
shutil.copytree(root / "data", site / "data", dirs_exist_ok=True)
# Refresh browser caches when the worker, page scripts or styles change.
def version_assets(page, assets):
    target = site / page
    content = target.read_text()
    for name in assets:
        version = hashlib.sha256((site / name).read_bytes()).hexdigest()[:12]
        content = content.replace(f'"{name}"', f'"{name}?v={version}"')
    target.write_text(content)


version_assets("app.js", ["game.js"])
version_assets("index.html", ["app.js", "tools.js", "story.js", "lab.css", "style.css"])
version_assets("atlas.html", ["atlas.js", "tools.js", "lab.css", "style.css"])

file = Path("dice/3947x1873/dice-3947x1873.txt")
(site / file).parent.mkdir(exist_ok=True, parents=True)
shutil.copyfile(root / file, site / file)
with open(root / file) as src, open(site / "3947.bin", "wb") as out:
    n = 0
    for line in src:
        if line.startswith(">"):
            assert out.tell() == n * 1873 * 4 and int(line[1:]) == n
            n += 1
        else:
            a = array.array("I", map(int, line.split()))
            if sys.byteorder != "little":
                a.byteswap()
            a.tofile(out)
    assert n == 3947 and out.tell() == n * 1873 * 4
for q in (3, 7, 19, 67, 331, 1163):
    rows = json.loads((site / f"{q}.json").read_text())
    assert len(rows) == q and len(set(map(sum, rows))) == 1
    assert len(set(map(len, rows))) == 1 and all(row == sorted(row) for row in rows)
    assert len(set(x for row in rows for x in row)) == q * len(rows[0])
print("Site ready in _site/")

# Small independent chunks for deep links into the atlas.
chunks = site / "rows"
chunks.mkdir(exist_ok=True)
with (site / "3947.bin").open("rb") as stream:
    for i in range(0, 3947, 16):
        (chunks / f"{i // 16}.bin").write_bytes(stream.read(16 * 1873 * 4))
