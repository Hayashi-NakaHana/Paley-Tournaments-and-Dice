const $ = (id) => document.getElementById(id),
  params = new URLSearchParams(location.search),
  zh = params.get("lang") === "zh",
  L = (a, b) => (zh ? b : a),
  qs = [3, 7, 19, 67, 331, 1163, 3947],
  ms = [3, 3, 5, 13, 53, 185, paleyFaces],
  cache = new Map();
let q = qs.includes(+params.get("q")) ? +params.get("q") : 7,
  idx = 0,
  page = 0,
  token = 0,
  file;
document.documentElement.lang = L("en", "zh-Hans");
$("heading").textContent = L("Dice atlas", "骰子图鉴");
$("back").textContent = L("Play ↗", "游戏 ↗");
$("lang").textContent = L("中文", "English");
$("lang").onclick = () => {
  let u = new URL(location.href);
  u.searchParams.set("lang", L("zh", "en"));
  location.href = u;
};

document.title = $("heading").textContent + " · Paley & Dice";
let side = 0;
$("nameA").textContent = L("Row", "行骰");
$("nameB").textContent = L("Column", "列骰");
$("faceTitle").textContent = L("Face labels", "面值表");
$("reverse").title = L("Swap dice", "交换行列");
$("hint").textContent = L(
  "Hover or use arrow keys to inspect a pair. Large grids are sampled.",
  "悬停或按方向键查看面值组合。大矩阵仅绘图时抽样。",
);
for (const [id, label] of Object.entries({
  prev: "Previous row die|上一枚行骰",
  next: "Next row die|下一枚行骰",
  less: "Previous column die|上一枚列骰",
  more: "Next column die|下一枚列骰",
  die: "Row ID|行骰编号",
  other: "Column ID|列骰编号",
  left: "Previous page|上一页",
  right: "Next page|下一页",
  reverse: "Swap dice|交换行列",
})) {
  $(id).title = L(...label.split("|"));
  $(id).setAttribute("aria-label", $(id).title);
}
$("search").placeholder = L("Find a label", "查找面值");
$("copy").textContent = L("Copy all", "复制全部");
function select(id) {
  q = id;
  $("back").href = "./?q=" + q + tableQuery(q) + L("", "&lang=zh") + "#play";
  side = 0;
  idx = qs.indexOf(id);
  $("setSize").textContent =
    q + L(" dice · ", " 枚骰子 · ") + ms[idx] + L(" faces each", " 面 / 枚");
  $("range").textContent = L("IDs ", "编号 ") + "0 – " + (q - 1);
  for (let e of [$("die"), $("other")]) e.max = q - 1;
  $("shelf").innerHTML = qs
    .map(
      (x, i) =>
        `<button aria-pressed="${x === q}" onclick="select(${x})"><b>${x}</b><span>${ms[i]} ${L("faces", "面")}</span></button>`,
    )
    .join("");
  $("credit").textContent = [
    L("Three-die cycle", "三骰循环"),
    "Oskar van Deventer",
    "Michael Purcell · Table 7",
    ...Array(3).fill(
      "SteefCoder · " + L("relabeled for equal means", "等期望重标号"),
    ),
    L("Jianhua Lin", "林建华"),
  ][idx];
  $("die").value = 0;
  $("other").value = 1;
  load();
}
async function row(id) {
  let big = q === 3947,
    url = big
      ? "rows/3947x" + paleyFaces + "/" + (id >> 4) + ".bin"
      : q + ".json";
  if (!cache.has(url))
    cache.set(
      url,
      fetch(url).then((r) => {
        if (!r.ok) throw Error();
        return big ? r.arrayBuffer() : r.json();
      }),
    );
  let data = await cache.get(url);
  return big ? readRow(data, id) : data[id];
}
function readRow(data, id) {
  const m = ms[qs.indexOf(3947)];
  const d = new DataView(data, (id % 16) * m * 4, m * 4);
  return Array.from({ length: m }, (_, i) => d.getUint32(i * 4, true));
}
async function load() {
  const t = ++token,
    i = $("die").valueAsNumber,
    j = $("other").valueAsNumber;
  if (![i, j].every((x) => Number.isInteger(x) && x >= 0 && x < q)) {
    $("atlas").classList.add("invalid");
    $("pair").removeAttribute("href");
    $("heatWrap").hidden = true;
    $("stats").textContent =
      $("labels").textContent =
      $("detail").textContent =
        "";
    $("odds").textContent = L("Check the IDs", "请检查编号");
    return;
  }
  history.replaceState(
    null,
    "",
    "?q=" + q + tableQuery(q) + "&die=" + i + "&vs=" + j + L("", "&lang=zh"),
  );
  $("atlas").classList.remove("invalid");
  $("less").disabled = j === 0;
  $("more").disabled = j === q - 1;
  $("prev").disabled = i === 0;
  $("next").disabled = i === q - 1;
  try {
    const [a, b] = await Promise.all([row(i), row(j)]);
    if (t !== token) return;
    $("heatWrap").hidden = false;
    let m = a.length,
      sum = a.reduce((s, x) => s + x),
      count = 0,
      k = 0;
    for (let x of a) {
      while (k < m && b[k] < x) k++;
      count += k;
    }

    $("compare").textContent =
      L("Row win rate", "行骰胜率") + "  ·  #" + i + " vs #" + j;
    $("odds").innerHTML =
      eq`\dfrac{${count}}{${m * m}}\approx${((100 * count) / (m * m)).toFixed(m > 100 ? 8 : 2)}\%`;
    let ties = i === j ? m : 0;
    $("fraction").style.width = (100 * count) / (m * m) + "%";
    $("fraction").parentNode.style.background =
      `linear-gradient(90deg,#bcc7c2 ${(100 * (count + ties)) / (m * m)}%,#c8461e 0)`;
    $("splitCounts").innerHTML =
      `<b class="green">${L("Wins ", "胜 ")}${count.toLocaleString()}</b><span>${L("Ties ", "平 ")}${ties}</span><b class="orange">${L("Losses ", "负 ")}${(m * m - count - ties).toLocaleString()}</b>`;
    $("sideA").textContent = L("Row ", "行骰 ") + "#" + i;
    $("sideB").textContent = L("Column ", "列骰 ") + "#" + j;
    $("pair").hidden = i === j;
    $("pair").href =
      "./?mode=free&picks=" +
      i +
      (i === j ? "" : "," + j) +
      "&q=" +
      q +
      tableQuery(q) +
      L("", "&lang=zh") +
      "#play";
    $("pair").textContent = L("Play with these dice →", "带入自由游戏 →");
    function browse(sideIndex) {
      side = sideIndex;
      const id = side ? j : i,
        faces = side ? b : a;
      $("sideA").setAttribute("aria-pressed", !side);
      $("sideB").setAttribute("aria-pressed", !!side);
      $("stats").innerHTML =
        eq`\sum x_k=${sum}` +
        (sum % m === 0
          ? eq`\mathbb E[D_{${id}}]=${sum / m}`
          : eq`\mathbb E[D_{${id}}]=\frac{${sum}}{${m}}`) +
        eq`\min=${faces[0]}` +
        eq`\max=${faces.at(-1)}`;
      $("search").value = "";
      page = 0;
      function draw() {
        let v = faces
            .map((x, n) => [x, n])
            .filter(([x]) => String(x).includes($("search").value)),
          pages = Math.max(1, Math.ceil(v.length / 24));
        $("labels").innerHTML = v
          .slice(page * 24, page * 24 + 24)
          .map(([x, n]) => `<span data-n="${n}"><small>${n}</small>${x}</span>`)
          .join("");
        if (!v.length)
          $("labels").textContent = L("No matches", "没有匹配的面值");
        $("page").textContent =
          page + 1 + " / " + pages + " · " + v.length + L(" labels", " 个面值");
        $("pager").hidden = pages === 1;
        $("left").disabled = !page;
        $("right").disabled = page + 1 >= pages;
      }
      $("left").onclick = () => {
        page--;
        draw();
      };
      $("right").onclick = () => {
        page++;
        draw();
      };
      $("search").oninput = () => {
        page = 0;
        draw();
      };
      draw();
      let txt = ">" + id + "\n" + faces.join(" ") + "\n";
      URL.revokeObjectURL(file);
      $("save").href = file = URL.createObjectURL(
        new Blob([txt], { type: "text/plain" }),
      );
      $("save").download = "die-" + q + "-" + id + ".txt";
      $("copy").onclick = async () => {
        try {
          await navigator.clipboard.writeText(faces.join(" "));
          $("copy").textContent = "✓";
          setTimeout(
            () => ($("copy").textContent = L("Copy all", "复制全部")),
            1100,
          );
        } catch {
          window.prompt("TXT", faces.join(" "));
        }
      };
    }
    $("sideA").onclick = () => browse(0);
    $("sideB").onclick = () => browse(1);
    browse(side);
    let c = $("heat"),
      ctx = c.getContext("2d"),
      s = m <= 5 ? m * 100 : Math.min(m, 500);
    c.width = c.height = s;
    for (let y = 0; y < s; y++)
      for (let x = 0; x < s; x++) {
        let d = a[Math.floor((y * m) / s)] - b[Math.floor((x * m) / s)];
        ctx.fillStyle = d > 0 ? "#13665b" : d < 0 ? "#eab58f" : "#aaa";
        ctx.fillRect(x, y, 1, 1);
      }

    if (m <= 5) {
      ctx.font = "bold 26px Georgia";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let y = 0; y < m; y++)
        for (let x = 0; x < m; x++) {
          ctx.strokeStyle = "#fffdf7";
          ctx.lineWidth = 4;
          ctx.strokeRect(x * 100, y * 100, 100, 100);
          ctx.fillStyle = a[y] > b[x] ? "white" : "#502412";
          ctx.fillText(
            a[y] + (a[y] > b[x] ? ">" : a[y] < b[x] ? "<" : "=") + b[x],
            x * 100 + 50,
            y * 100 + 50,
          );
        }
    }
    function show(y, x) {
      $("heatWrap").classList.toggle("smallGrid", m <= 5);
      $("heatWrap").style.setProperty("--cell", 100 / m + "%");

      $("detail").innerHTML =
        "<span>#" +
        i +
        " [" +
        y +
        "]　·　#" +
        j +
        " [" +
        x +
        "]</span>" +
        math(a[y] + (a[y] > b[x] ? ">" : a[y] < b[x] ? "<" : "=") + b[x]);
      $("heatWrap").style.setProperty("--y", (100 * (y + 0.5)) / m + "%");
      $("axisY").style.top = ((y + 0.5) * 100) / m + "%";
      $("axisX").style.left = ((x + 0.5) * 100) / m + "%";
      pos = [y, x];
    }
    c.setAttribute(
      "aria-label",
      L("Compare faces with arrow keys", "使用方向键逐个比较面值"),
    );
    let pos;
    c.tabIndex = 0;
    c.onkeydown = (e) => {
      if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      const bound = (x) => Math.min(m - 1, Math.max(0, x));
      show(
        bound(pos[0] + (e.key === "ArrowDown") - (e.key === "ArrowUp")),
        bound(pos[1] + (e.key === "ArrowRight") - (e.key === "ArrowLeft")),
      );
    };
    show(0, 0);
    $("labels").onpointerover = (e) => {
      let el = e.target.closest("[data-n]");
      if (el)
        show(...(side ? [pos[0], +el.dataset.n] : [+el.dataset.n, pos[1]]));
    };

    c.onpointermove = c.onclick = (e) =>
      show(
        Math.min(m - 1, Math.floor((e.offsetY * m) / c.clientHeight)),
        Math.min(m - 1, Math.floor((e.offsetX * m) / c.clientWidth)),
      );
  } catch {
    if (t !== token) return;
    $("stats").textContent = L("Reload to retry.", "加载失败，请刷新。");
  }
}
$("prev").onclick = () => {
  $("die").stepDown();
  load();
};
$("next").onclick = () => {
  $("die").stepUp();
  load();
};
$("die").onchange = $("other").onchange = load;
select(q);
for (let [id, key] of [
  ["die", "die"],
  ["other", "vs"],
])
  if (
    params.has(key) &&
    Number.isInteger(+params.get(key)) &&
    +params.get(key) >= 0 &&
    +params.get(key) < q
  )
    $(id).value = +params.get(key);
load();

$("less").onclick = () => {
  $("other").stepDown();
  load();
};
$("more").onclick = () => {
  $("other").stepUp();
  load();
};
$("reverse").onclick = () => {
  [$("die").value, $("other").value] = [$("other").value, $("die").value];
  load();
};
