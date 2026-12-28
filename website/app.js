const $ = (s) => document.getElementById(s),
  zh = new URLSearchParams(location.search).get("lang") === "zh",
  L = (a, b) => (zh ? b : a);
if (zh) {
  document.documentElement.lang = "zh-Hans";
  document.title = "Paley 竞赛图与非传递骰子";
  document
    .querySelectorAll("[data-zh]")
    .forEach((e) => (e.innerHTML = e.dataset.zh));
  $("lang").textContent = "English";
  $("priorDice").href += "&lang=zh";
}
$("lang").onclick = () =>
  (location.href =
    location.pathname +
    "?" +
    new URLSearchParams({
      ...Object.fromEntries(new URLSearchParams(location.search)),
      lang: zh ? "en" : "zh",
    }) +
    location.hash);
const sets = [1, 3, 7, 19, 67, 331, 1163, 3947],
  faces = [0, 3, 3, 5, 13, 53, 185, paleyFaces];
document
  .querySelectorAll(".atlaslink")
  .forEach((a) => (a.href += "?lang=" + L("en", "zh")));
const params = new URLSearchParams(location.search);
let initial = params.get("picks")?.split(",").map(Number);
let chosen = 0;
function graph() {
  const p = Array.from({ length: 7 }, (_, i) => [
    250 + 198 * Math.sin((2 * Math.PI * i) / 7),
    250 - 198 * Math.cos((2 * Math.PI * i) / 7),
  ]);
  const over = [1, 2, 4].map((d) => (chosen + d) % 7);
  const lines = [],
    cubes = [];
  p.forEach(([x, y], i) => {
    for (const d of [1, 2, 4]) {
      let [a, b] = p[(i + d) % 7],
        u = a - x,
        v = b - y,
        len = Math.hypot(u, v),
        angle = (Math.atan2(v, u) * 180) / Math.PI;
      let col = i === chosen ? "#be592d" : "#8aa59d";
      lines.push(
        `<g transform="translate(${x} ${y}) rotate(${angle})" stroke="${col}" opacity="${i === chosen ? 1 : 0.49}"><path d="M34 0 H${len - 41}" stroke-width="${i === chosen ? 2.6 : 1.3}"/><path d="M${len - 38} 0l-10 -4 2 4 -2 4Z" fill="${col}"/></g>`,
      );
    }
    let on = i === chosen,
      win = over.includes(i);
    cubes.push(`<g tabindex="0" role="button" aria-label="${L("Die", "骰子")} ${i}" aria-pressed="${on}" data-die="${i}" transform="translate(${x} ${y})">
 <circle r="39" fill="#faf8f0" stroke="${on ? "#b45729" : win ? "#cd977a" : "#d5dbcf"}" stroke-width="${on ? 2 : 1}"/>
 <g transform="translate(-3,3)" stroke="${on ? "#8f411c" : "#1d534d"}" stroke-linejoin="round">
 <path d="M-22 -20L-12 -28H28L20 -20Z" fill="${on ? "#ffc190" : "#bcdbcd"}"/>
 <path d="M20 -20L28 -28V12L20 22Z" fill="${on ? "#8d3718" : "#49786e"}"/>
 <rect x="-22" y="-20" width="42" height="42" rx="5" fill="${on ? "#bb5125" : win ? "#fffbf0" : "#17675d"}"/>
 <text x="-1" y="9" text-anchor="middle" font-family="Georgia" font-size="26" stroke="none" fill="${win ? "#974118" : "#fffaf0"}">${i}</text></g></g>`);
  });
  $("graph").innerHTML =
    `<defs><pattern id="heroDots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r=".85" fill="#abc1b6"/></pattern></defs><circle cx="250" cy="250" r="236" fill="url(#heroDots)" opacity=".58"/>` +
    [100, 154, 198, 238]
      .map(
        (r) =>
          `<circle cx="250" cy="250" r="${r}" stroke="#d3dcd1" stroke-dasharray="${r === 198 ? "0" : "3 5"}" fill="none"/>`,
      )
      .join("") +
    lines.sort((a, b) => a.includes("#be59") - b.includes("#be59")).join("") +
    cubes.join("");
  $("graphText").innerHTML = L(
    `Select a die · <b>${chosen}</b> beats ${over.join(", ")} with probability 5/9 each.`,
    `点选骰子 · <b>${chosen}</b> 分别以 5/9 的概率战胜 ${over.join("、")}。`,
  );
  typeset($("graphText"));
}
$("graph").onclick = (e) => {
  const g = e.target.closest("[data-die]");
  if (g) {
    chosen = +g.dataset.die;
    graph();
  }
};
$("graph").onkeydown = (e) => {
  if (["Enter", " "].includes(e.key)) {
    e.preventDefault();
    $("graph").onclick(e);
    $("graph").querySelector("[aria-pressed=true]").focus();
  }
};
graph();
$("seq").innerHTML = sets
  .map((x, i) =>
    i
      ? `<button data-p="${i + 1}"><span>a(${i})</span>${x}</button>`
      : "<div><span>a(0)</span>1</div>",
  )
  .join("");
for (let n = 2; n <= 8; n++) $("players").add(new Option(n, n));
$("players").value = Math.max(3, sets.indexOf(+params.get("q")) + 1);
if (params.get("q") === "3") $("players").value = 2;
$("variants").innerHTML = sets
  .slice(1)
  .map((q, i) => `<button>${i + 2}${L("P", "人")}<span>${q}</span></button>`)
  .join("");
// Keep multiplayer state private so it cannot shadow chapter bindings.
(function initMultiplayer() {
  const worker = new Worker("game.js");
  let mode = params.get("mode") !== "free",
    setup,
    n = 1000,
    inputs = [];
  let strategy = 0,
    rate = 1,
    cursorGame = 0,
    frameGame = 0,
    rolls = [],
    totals = [],
    rows = [],
    version = 0;
  const gameKeys = $("gameControls").querySelector(".keys");
  const keyLabels = zh
    ? ["重置", "后退一局", "播放", "前进一局", "直接结束"]
    : ["Reset", "Back", "Play", "Next", "Finish"];
  gameKeys.innerHTML = keyLabels
    .map(
      (label, i) =>
        `<button title="${label}" aria-label="${label}">${icon(i)}</button>`,
    )
    .join("");
  const [rewind, previous, startGame, nextGame, finishGame] = gameKeys.children;
  function stopGame() {
    cancelAnimationFrame(frameGame);
    frameGame = 0;
    startGame.innerHTML = icon(2);
    startGame.title = keyLabels[2];
    startGame.setAttribute("aria-label", startGame.title);
    $("tray").classList.remove("rolling");
  }
  function syncControls() {
    const ready = !!setup;
    const locked = !!frameGame || rolls.length > 0;
    $("rounds").disabled = $("roundSlider").disabled = locked;
    rewind.disabled = !ready || !locked;
    previous.disabled = !ready || !cursorGame;
    startGame.disabled =
      nextGame.disabled =
      finishGame.disabled =
        !ready || cursorGame === n;
    $("gameMeter").value = cursorGame / n;
    $("progress").textContent = cursorGame + " / " + n;
  }
  function clearGame() {
    stopGame();
    cursorGame = 0;
    rolls = [];
    totals = rows.map(() => ({ pair: rows.map(() => 0) }));
    syncControls();
  }
  function moveGame(target) {
    while (cursorGame !== target) {
      const sign = target > cursorGame ? 1 : -1;
      const index = sign === 1 ? cursorGame : cursorGame - 1;
      const v = (rolls[index] ??= rows.map(
        (row) => row[Math.floor(Math.random() * row.length)],
      ));
      for (let i = 0; i < v.length; i++)
        for (let j = 0; j < v.length; j++)
          if (v[i] > v[j]) totals[i].pair[j] += sign;
      cursorGame += sign;
    }
    if (cursorGame === n) stopGame();
    const v = rolls[cursorGame - 1];
    [...$("tray").children].forEach((tile, i) => {
      tile.lastChild.textContent = v ? v[i] : "·";
    });
    render(setup, cursorGame, totals);
    syncControls();
  }
  rewind.onclick = () => {
    clearGame();
    moveGame(0);
  };
  previous.onclick = () => {
    stopGame();
    moveGame(cursorGame - 1);
  };
  nextGame.onclick = () => {
    stopGame();
    moveGame(cursorGame + 1);
  };
  finishGame.onclick = () => {
    stopGame();
    moveGame(n);
  };
  startGame.onclick = () => {
    if (frameGame) {
      stopGame();
      syncControls();
      return;
    }
    startGame.innerHTML = icon(5);
    startGame.title = L("Pause", "暂停");
    startGame.setAttribute("aria-label", startGame.title);
    $("tray").classList.add("rolling");
    let last = performance.now(),
      credit = 0;
    function tick(now) {
      credit += (Math.min(150, now - last) * rate) / 20;
      last = now;
      const steps = Math.floor(credit);
      credit -= steps;
      if (steps) moveGame(Math.min(n, cursorGame + steps));
      if (frameGame) frameGame = requestAnimationFrame(tick);
    }
    frameGame = requestAnimationFrame(tick);
    syncControls();
  };
  function choicesBar(el, labels, action) {
    el.innerHTML = labels
      .map((label, i) => `<button aria-pressed="${!i}">${label}</button>`)
      .join("");
    [...el.children].forEach(
      (b, i) =>
        (b.onclick = () => {
          for (const other of el.children)
            other.setAttribute("aria-pressed", other === b);
          action(i);
        }),
    );
  }
  choicesBar(
    $("strategy"),
    [
      L("Random", "随机选择"),
      L("Best minimum", "最低胜率最高"),
      L("Best average", "平均胜率最高"),
    ],
    (i) => {
      strategy = i;
      request();
    },
  );
  const speeds = [1, 16, 64, 256];
  const maxRounds = Number($("roundSlider").max);
  choicesBar(
    $("gameControls").querySelector(".rates"),
    speeds.map((x) => x + "×"),
    (i) => (rate = speeds[i]),
  );
  function changeRounds(value) {
    n = Math.min(maxRounds, Math.max(100, Math.round(value) || 100));
    $("roundSlider").value = $("rounds").value = n;
    syncControls();
  }
  $("roundSlider").oninput = (e) => changeRounds(+e.target.value);
  $("rounds").oninput = (e) => {
    if (e.target.valueAsNumber > maxRounds) e.target.value = maxRounds;
    if (e.target.validity.valid) changeRounds(e.target.valueAsNumber);
  };
  $("rounds").onblur = (e) => changeRounds(e.target.valueAsNumber);
  $("rounds").onkeydown = (e) => {
    if (e.key === "Enter") e.target.blur();
  };

  function reset(shuffle = false) {
    const k = +$("players").value,
      q = sets[k - 1];
    [...$("variants").children].forEach((b, i) =>
      b.setAttribute("aria-pressed", i + 2 === k),
    );
    $("info").textContent = L(
      `${q} dice · ${faces[k - 1]} faces each · IDs 0–${q - 1}`,
      `${q} 枚骰子 · 每枚 ${faces[k - 1]} 面 · 编号 0–${q - 1}`,
    );
    $("strat").hidden = !mode;
    $("free").setAttribute("aria-pressed", !mode);
    $("challenge").setAttribute("aria-pressed", mode);
    const ids =
      initial?.length <= k - Number(mode) &&
      new Set(initial).size === initial.length &&
      initial.every((x) => Number.isInteger(x) && x >= 0 && x < q)
        ? initial
        : [];
    initial = null;
    while (ids.length < k - Number(mode)) {
      let id = shuffle ? Math.floor(Math.random() * q) : 0;
      while (!shuffle && ids.includes(id)) id++;
      if (!ids.includes(id)) ids.push(id);
    }
    $("choices").innerHTML = ids
      .map(
        (v, i) =>
          `<label>${L("Player ", "玩家 ")}${i + 1}<input type="number" min="0" max="${q - 1}" value="${v}" required></label>`,
      )
      .join("");
    inputs = Array.from($("choices").querySelectorAll("input"));
    inputs.forEach((e) => (e.onchange = () => request()));
    request();
  }
  function request() {
    version++;
    setup = null;
    rows = [];
    clearGame();
    const ids = inputs.map((e) => e.valueAsNumber);
    $("results").innerHTML = "";
    $("tray").innerHTML = "";
    $("share").removeAttribute("href");
    $("inspect").removeAttribute("href");
    if (
      inputs.some((e) => !e.checkValidity()) ||
      new Set(ids).size !== ids.length
    ) {
      $("status").textContent = L(
        "Choose distinct die IDs in range.",
        "请在范围内选取互不重复的骰子编号。",
      );
      return;
    }

    const selectedOrder = sets[+$("players").value - 1];
    $("share").href =
      "?q=" +
      selectedOrder +
      tableQuery(selectedOrder) +
      "&picks=" +
      ids.join(",") +
      (mode ? "" : "&mode=free") +
      (zh ? "&lang=zh" : "") +
      "#play";
    $("inspect").textContent = L("Browse this set ↗", "查看这组面值 ↗");
    $("inspect").href =
      "atlas.html?q=" +
      selectedOrder +
      tableQuery(selectedOrder) +
      "&die=" +
      ids[0] +
      (zh ? "&lang=zh" : "");

    $("status").textContent = L("Preparing the table…", "正在准备面值和对局…");
    worker.postMessage({
      ids,
      q: selectedOrder,
      m: paleyFaces,
      mode,
      strategy,
      version,
    });
  }
  function render(s, k = 0, t = []) {
    const root = $("results"),
      n = s.ids.length;
    if (!k || !root.firstChild) {
      root.innerHTML = `<h3>${L("Head to head", "两两胜率")}</h3><div class="row"><button aria-pressed="false">${L("Theory", "理论")}</button><button aria-pressed="true">${L("Observed", "模拟")}</button></div>
 <div class="heatGrid" style="--n:${n}"></div>
 <div class="heatKey">${L("Behind", "劣势")} <i></i> ${L("Ahead", "优势")}</div>
 <div class="heatInfo"></div>`;
      const grid = root.querySelector(".heatGrid"),
        info = root.querySelector(".heatInfo"),
        switches = root.querySelectorAll("button");
      const label = (i) => "#" + s.ids[i],
        cpu = (i) => mode && i === n - 1;
      function axis(i) {
        const a = document.createElement("b");
        a.textContent = label(i);
        if (cpu(i)) a.className = "cpu";
        if (grid.children.length <= n) a.classList.add("column");
        grid.append(a);
        return a;
      }
      grid.append(document.createElement("span"));
      const cols = s.ids.map((_, i) => axis(i)),
        rows = [],
        cells = [];
      let observed = true,
        active = null;
      function hint() {
        info.textContent = L(
          "Hover or tap a square to see the row die’s chance of beating the column die.",
          "悬停或轻点色块，查看行骰子战胜列骰子的概率。",
        );
      }
      function detail(cell) {
        if (active) {
          rows[active.i].classList.remove("lit");
          cols[active.j].classList.remove("lit");
        }
        active = cell;
        if (!cell) return hint();
        const { i, j } = cell;
        rows[i].classList.add("lit");
        cols[j].classList.add("lit");
        if (info.dataset.pair !== i + "," + j || !info.querySelector("math")) {
          info.dataset.pair = i + "," + j;
          info.innerHTML =
            '<span class="pairFormula">' +
            eq`P(D_{\#${s.ids[i]}}>D_{\#${s.ids[j]}})` +
            "</span><span></span><span></span>";
        }
        info.children[1].textContent = L("Theory ", "理论 ") + cell.theory;
        info.children[2].textContent = L("Observed ", "实际 ") + cell.actual;
      }
      s.ids.forEach((_, i) => {
        rows.push(axis(i));
        s.ids.forEach((_, j) => {
          if (i === j) {
            grid.append(document.createElement("span"));
            return;
          }
          const b = document.createElement("button"),
            cell = { i, j, b };
          cells.push(cell);
          b.onpointerenter = b.onfocus = b.onclick = () => detail(cell);
          b.onpointerleave = (e) => {
            if (e.pointerType === "mouse") detail(null);
          };
          b.onblur = () => detail(null);
          grid.append(b);
        });
      });
      root.refresh = (rounds, totals) => {
        const empty = observed && !rounds;
        grid.classList.toggle("emptyHeat", empty);
        const rates = cells.map(({ i, j }) =>
          empty
            ? 0.5
            : observed
              ? totals[i].pair[j] / rounds
              : s.theory[i].pair[j],
        );
        const peak = observed
          ? 0.5
          : Math.max(...rates.map((x) => Math.abs(x - 0.5)), 1e-12);
        cells.forEach(({ b, i, j }, idx) => {
          b.disabled = empty;
          if (empty) {
            b.style.background = "transparent";
            b.removeAttribute("aria-label");
            return;
          }
          const x = rates[idx],
            strength = Math.abs(x - 0.5) / peak;
          b.style.background =
            x === 0.5
              ? "#e3e3db"
              : `color-mix(in srgb,${x > 0.5 ? "#09675e" : "#c8461e"} ${32 + 68 * Math.sqrt(strength)}%,#fffdf6)`;
          const fmt = (v) => (v * 100).toFixed(8) + "%";
          const cell = cells[idx];
          cell.theory = fmt(s.theory[i].pair[j]);
          cell.actual = rounds ? fmt(totals[i].pair[j] / rounds) : "—";
          b.setAttribute(
            "aria-label",
            label(i) +
              L(" beats ", " 胜 ") +
              label(j) +
              "　" +
              L("Theory ", "理论 ") +
              cell.theory +
              "　" +
              L("Observed ", "实际 ") +
              cell.actual,
          );
        });
        switches.forEach((b, i) => {
          b.setAttribute("aria-pressed", i === +observed);
          b.onclick = () => {
            observed = !!i;
            root.refresh(rounds, totals);
          };
        });
        detail(empty ? null : active);
        if (empty)
          info.textContent = L(
            "Play or step forward to see the first results.",
            "点击播放或前进一步，从第一局开始显示胜率。",
          );
      };
    }
    root.refresh(k, t);
  }
  function failure() {
    $("status").textContent = L(
      "Could not load the dice. Serve the site over HTTP and retry.",
      "无法加载面值。请通过 HTTP 打开网页并重试。",
    );
  }
  worker.onerror = failure;
  worker.onmessage = ({ data: d }) => {
    if (d.version !== version) return;
    if (d.error) return failure();
    if (d.setup) {
      setup = d.setup;
      rows = d.rows;
      clearGame();
      $("status").textContent = mode
        ? L(
            `Computer chose #${setup.ids.at(-1)} from ${setup.count} possible counters.`,
            `共有 ${setup.count} 枚共同克星，电脑选了 #${setup.ids.at(-1)}。`,
          )
        : L("All dice chosen by you.", "全部骰子由你选择。");
      $("tray").innerHTML = setup.ids
        .map(
          (v, i) =>
            `<div class="tile ${mode && i === setup.ids.length - 1 ? "bot" : ""}"><a href="atlas.html?q=${sets[+$("players").value - 1]}${tableQuery(sets[+$("players").value - 1])}&die=${v}&vs=${setup.ids[(i + 1) % setup.ids.length]}${zh ? "&lang=zh" : ""}" target="_blank">#${v} ↗</a><b>·</b></div>`,
        )
        .join("");
      render(setup);
    }
  };
  $("challenge").onclick = () => {
    mode = true;
    reset();
  };
  $("free").onclick = () => {
    mode = false;
    reset();
  };
  [...$("variants").children].forEach(
    (b, i) =>
      (b.onclick = () => {
        $("players").value = i + 2;
        reset();
      }),
  );
  $("players").onchange = () => reset();
  $("shuffle").onclick = () => reset(true);
  for (const [id, path] of Object.entries({
    download: "Dice/3947x351/dice-3947x351.txt",
    diceAudit: "data/verification-3947x351.json",
    source: "data/result.json",
    primes: "data/prime-counterexamples.csv",
    powers: "data/prime-power-counterexamples.json",
  }))
    $(id).href =
      (location.pathname.includes("/website/") ? "../" : "./") + path;
  reset();
})();
