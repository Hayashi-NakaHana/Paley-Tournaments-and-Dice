// Keep a shared link tied to the chosen construction as new tables appear.
const paleyTables = [351, 445];
const requestedFaces = Number(
  new URLSearchParams(location.search).get("faces"),
);
const paleyFaces = paleyTables.includes(requestedFaces)
  ? requestedFaces
  : paleyTables[0];
const tableQuery = (q) => (q === 3947 ? "&faces=" + paleyFaces : "");
const math = (tex) =>
  katex.renderToString(tex, { output: "htmlAndMathml", strict: "error" });
const eq = (parts, ...values) => math(String.raw(parts, ...values));
const formulas = {
  cycle: String.raw`P(A>B)=P(B>C)=P(C>A)=\frac59>\frac12`,
  mean: String.raw`\mathbb E[A]=\mathbb E[B]=\mathbb E[C]=\frac{15}{3}=5`,
  seven: String.raw`\mathbb E[D_i]=11\qquad \binom72=\frac{7\times6}{2}=21`,
  arrows: String.raw`i\to j\iff P(D_i>D_j)>\frac12`,
  schutte: String.raw`C(S)=\bigcap_{s\in S}N^-(s)\qquad |S|=n\implies |C(S)|\ge1`,
  minimum: String.raw`f(n)\le a(n)`,
  squares: String.raw`Q=\{x^2:x\in\mathbb F_q,\ x\ne0\}\qquad\deg^+(i)=\frac{q-1}2`,
  witness: "277+5=282",
  symmetry: String.raw`x\mapsto\frac{x-a}{b-a}`,
  field: String.raw`a(7)=3947\qquad f(7)\le3947`,
  layers: String.raw`P(A>B)=\frac{\binom m2+w}{m^2}\qquad =\frac12+\frac{2w-m}{2m^2}\qquad >\frac12\iff w>\frac m2`,
  construction: String.raw`\mathbb E[D_i]=692{,}699\qquad P_{\min}=\frac{61{,}601}{123{,}201}\approx50.00040584\%`,
};
function typeset(el) {
  const inline = {
    "1/9": "\\tfrac19",
    "5/9": "\\tfrac59",
    Sₙ: "S_n",
    "S₇": "S_7",
    "P₇": "P_7",
    "a(7) = 3947": "a(7)=3947",
    "n+1": "n+1",
    "n + 1": "n+1",
    "a → b": "a\\to b",
    "i → j": "i\\to j",
    "j − i": "j-i",
    "b − a": "b-a",
    "q ≡ 3 (mod 4)": "q\\equiv3\\pmod4",
    "−1": "-1",
    "m²": "m^2",
    "m(m−1)/2": "m(m-1)/2",
  };
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
    nodes = [];
  while (walk.nextNode()) nodes.push(walk.currentNode);
  for (const node of nodes) {
    const parts = node.data.split(
      /(1\/9|5\/9|Sₙ|S₇|P₇|a\(7\) = 3947|n ?\+ ?1|[ai] → [bj]|j − i|b − a|q ≡ 3 \(mod 4\)|m\(m−1\)\/2|m²|−1|[af]\(n\)|\b[ijnqw]\b)/g,
    );
    if (parts.length < 2) continue;
    node.replaceWith(
      ...parts.map((v, i) => {
        if (!(i % 2)) return v;
        const span = document.createElement("span");
        span.innerHTML = math(inline[v] || v);
        return span;
      }),
    );
  }
}
function transport(root, max, paint, delay = 500) {
  const node = document.getElementById(root);
  let value = 0,
    timer,
    speed = 1;
  const labels = zh
    ? ["回到起点", "上一步", "播放", "下一步", "暂停", "进度"]
    : ["Rewind", "Back", "Play", "Next", "Pause", "Progress"];
  node.innerHTML = `<div class="controlsLine"><div class="keys">${["↺", "◀", "▶", "▶|"].map((x, i) => `<button aria-label="${labels[i]}" title="${labels[i]}">${x}</button>`).join("")}<button title="${L("Finish", "直接结束")}" aria-label="${L("Finish", "直接结束")}">▶▶|</button></div><div class="rates">${[1, 4, 16].map((x) => `<button aria-pressed="${x === 1}">${x}×</button>`).join("")}</div><input type="range" min="0" max="${max}" value="0" aria-label="${labels[5]}"><output></output></div>`;
  const [home, prev, go, next, finish, ...rates] =
      node.querySelectorAll("button"),
    seek = node.querySelector("input");
  function stop() {
    clearTimeout(timer);
    timer = null;
    go.innerHTML = icon(2);
    go.title = labels[2];
    go.setAttribute("aria-label", go.title);
  }
  function draw(v, animate = false) {
    value = Math.max(0, Math.min(max, v));
    seek.value = value;
    prev.disabled = !value;
    finish.disabled = next.disabled = value === max;
    node.querySelector("output").textContent = value + "%";
    paint(value, animate);
    if (value === max) stop();
  }
  function jump(v) {
    stop();
    draw(v);
  }
  function run() {
    if (timer) return stop();
    if (value === max) draw(0);
    go.innerHTML = icon(5);
    go.title = labels[4];
    go.setAttribute("aria-label", go.title);
    function tick() {
      let stride = Math.max(1, Math.ceil((30 * speed) / delay));
      draw(value + stride, true);
      if (value < max) timer = setTimeout(tick, (delay * stride) / speed);
    }
    tick();
  }
  home.onclick = () => jump(0);
  prev.onclick = () => jump(value - 1);
  next.onclick = () => jump(value + 1);
  finish.onclick = () => jump(max);
  go.onclick = run;
  seek.oninput = () => jump(+seek.value);
  rates.forEach(
    (b, i) =>
      (b.onclick = () => {
        speed = [1, 4, 16][i];
        rates.forEach((r) => r.setAttribute("aria-pressed", r === b));
      }),
  );
  node.tabIndex = 0;
  node.onkeydown = (e) => {
    if (e.target !== node) return;
    if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
      if (e.key === " ") run();
      else jump(value + (e.key === "ArrowRight" ? 1 : -1));
    }
  };
  return {
    jump,
    stop,
    run,
    setMax(n) {
      seek.max = max = n;
      jump(0);
    },
    get value() {
      return value;
    },
  };
}
// Keep the two halves of a long identity together when space allows.
function displayFormula(id) {
  const tex = formulas[id];
  if (!tex) return "";
  let parts = tex.split("\\qquad ");
  if (id === "cycle")
    parts = [
      tex.slice(0, tex.lastIndexOf("=")),
      tex.slice(tex.lastIndexOf("=")),
    ];
  if (id === "mean")
    parts = [
      tex.slice(0, tex.indexOf("=\\frac")),
      tex.slice(tex.indexOf("=\\frac")),
    ];
  return parts
    .map((t) => katex.renderToString(t, { displayMode: true }))
    .join("");
}

function icon(i) {
  const d = [
    "M10 3L5 8L10 13M5 8H13A6 6 0 1 1 7 17",
    "M5 5H7V19H5ZM19 5L8 12L19 19Z",
    "M6 4L20 12L6 20Z",
    "M19 5H17V19H19ZM5 5L16 12L5 19Z",
    "M2 5L10 12L2 19ZM10 5L18 12L10 19ZM19 5H21V19H19Z",
    "M6 5H10V19H6ZM14 5H18V19H14Z",
  ][i];
  return (
    '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24"><path d="' +
    d +
    '" ' +
    (i
      ? 'fill="currentColor"'
      : 'stroke="currentColor" stroke-width="2" fill="none"') +
    "/></svg>"
  );
}
