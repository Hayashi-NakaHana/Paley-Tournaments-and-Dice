let sets = new Map();
async function dataset(q, m) {
  const key = q === 3947 ? q + "x" + m : q;
  if (sets.has(key)) return sets.get(key);
  let r = await fetch(q === 3947 ? q + "x" + m + ".bin" : q + ".json");
  let data;
  if (q !== 3947) data = await r.json();
  else if (r.ok && !r.headers.get("Content-Type")?.includes("html")) {
    const raw = new Uint32Array(await r.arrayBuffer());
    if (raw.length !== q * m) throw Error("binary");
    data = Array.from({ length: q }, (_, i) =>
      raw.subarray(i * m, (i + 1) * m),
    );
  } else {
    const base = self.location.pathname.includes("/website/") ? "../" : "./";
    r = await fetch(base + `Dice/${key}/dice-${key}.txt`);
    if (!r.ok) throw Error("data");
    data = (await r.text())
      .trim()
      .split(/^>\d+\s+/m)
      .slice(1)
      .map((s) => Uint32Array.from(s.trim().split(/\s+/), Number));
  }
  if (
    data.length !== q ||
    data.some((a) => a.length !== (q === 3947 ? m : data[0].length))
  )
    throw Error("length");
  sets.set(key, data);
  return data;
}
function wins(a, b) {
  let pos = 0,
    n = 0;
  for (const v of a) {
    while (pos < b.length && b[pos] < v) pos++;
    n += pos;
  }
  return n;
}
function prepare(data, ids, mode, strategy) {
  let count = 0;
  const q = data.length,
    m = data[0].length;
  if (mode) {
    const Q = new Set(
      Array.from({ length: q - 1 }, (_, i) => (i + 1) ** 2 % q),
    );
    const c = data
      .map((_, i) => i)
      .filter((i) => ids.every((j) => Q.has((j - i + q) % q)));
    count = c.length;
    if (!count) throw Error("No common predecessor");
    const score = (i) => {
      const v = ids.map((j) => wins(data[i], data[j]));
      if (strategy === 1) return Math.min(...v);
      return v.reduce((a, b) => a + b, 0);
    };
    let chosen = c[Math.floor(Math.random() * count)];
    if (strategy) {
      let max = -1;
      for (const i of c) {
        const s = score(i);
        if (s > max) {
          max = s;
          chosen = i;
        }
      }
    }
    ids.push(chosen);
  }
  const a = ids.map((i) => data[i]);
  const theory = a.map((row, i) => {
    const pair = a.map((b, j) => (i === j ? 0 : wins(row, b) / (m * m)));
    return { pair };
  });
  return { ids, count, theory, m };
}
self.onmessage = async ({ data: d }) => {
  try {
    const data = await dataset(d.q, d.m);
    const setup = prepare(data, d.ids, d.mode, d.strategy);
    const rows = setup.ids.map((i) => data[i].slice());
    postMessage({ setup, rows, version: d.version });
  } catch (e) {
    postMessage({ error: String(e), version: d.version });
  }
};
