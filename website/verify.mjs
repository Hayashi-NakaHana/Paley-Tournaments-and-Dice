import { Script } from "node:vm";
import fs from "node:fs";
// The article and game load as classic scripts in a shared global scope.
const scripts = ["tools.js", "app.js", "story.js"];
new Script(
  scripts
    .map((name) => fs.readFileSync(new URL(name, import.meta.url), "utf8"))
    .join("\n;\n"),
);
console.log("Shared script declarations PASS");
// Validate each embedded table with direct pair comparisons, including non-layered rows.

import assert from "node:assert/strict";
for (const p of [3, 7, 19, 67, 331, 1163]) {
  const a = JSON.parse(
    fs.readFileSync(new URL("./" + p + ".json", import.meta.url)),
  );
  const Q = new Set(Array.from({ length: p - 1 }, (_, i) => (i + 1) ** 2 % p));
  assert.equal(a.length, p);
  const m = a[0].length;
  assert.equal(new Set(a.flat()).size, p * m);
  assert.equal(new Set(a.map((r) => r.reduce((x, y) => x + y, 0))).size, 1);
  for (const [i, r] of a.entries()) {
    assert.equal(r.length, m);
    assert(
      r.every(
        (x, j) => Number.isSafeInteger(x) && x > 0 && (!j || r[j - 1] < x),
      ),
    );
    for (let j = 0; j < i; j++) {
      let k = 0,
        n = 0;
      for (const v of r) {
        while (k < m && a[j][k] < v) k++;
        n += k;
      }
      assert.equal(n * 2 > m * m, Q.has((j - i + p) % p));
    }
  }
  console.log(p, m, "PASS");
}

// Exercise the published binary, all atlas chunks, and the text fallback.
if (process.argv.includes("--built")) {
  const root = new URL("../_site/", import.meta.url);
  const read = (name) => fs.readFileSync(new URL(name, root));
  const reports = fs
    .readdirSync(new URL("data/", root))
    .filter((name) => /^verification-3947x[0-9]+\.json$/.test(name));
  assert(reports.includes("verification-3947x351.json"));
  assert(reports.includes("verification-3947x445.json"));
  for (const filename of reports) {
    const report = JSON.parse(read("data/" + filename));
    const { dice: n, faces: m, example } = report;
    const binary = read(`${n}x${m}.bin`);
    assert.equal(binary.length, n * m * 4);
    for (let i = 0; i < n; i += 16) {
      const chunk = read(`rows/${n}x${m}/${i / 16}.bin`);
      assert.deepEqual(chunk, binary.subarray(i * m * 4, (i + 16) * m * 4));
    }
    const worker = new Script(
      read("game.js").toString() + "\n;({dataset,wins,prepare})",
    );
    for (const useText of [false, true]) {
      const context = {
        self: { location: { pathname: "/Paley-Tournaments-and-Dice/game.js" } },
        fetch: async (name) => {
          if (useText && name.endsWith(".bin")) return { ok: false };
          const content = read(name);
          return {
            ok: true,
            headers: { get: () => null },
            text: async () => content.toString(),
            arrayBuffer: async () => Uint8Array.from(content).buffer,
          };
        },
      };
      const { dataset, wins, prepare } = worker.runInNewContext(context);
      const rows = await dataset(n, m);
      assert.equal(rows.length, n);
      for (const [i, row] of rows.entries()) {
        assert.equal(row.length, m);
        assert.equal(
          row.reduce((a, b) => a + b),
          report.sum,
        );
        if (useText) {
          for (let j = 0; j < m; j++)
            assert.equal(row[j], binary.readUInt32LE((i * m + j) * 4));
        }
      }
      assert.equal(
        wins(rows[example.winner], rows[example.loser]),
        example.allWins,
      );
      const choice = prepare(rows, [0, 1, 2, 3, 4, 5, 6], true, 1);
      assert.equal(choice.ids.length, 8);
      assert(choice.theory[7].pair.slice(0, 7).every((x) => x > 0.5));
    }
    console.log(
      n,
      m,
      "PASS · atlas chunks, worker, TXT fallback and eight-player selection",
    );
  }
}
