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
