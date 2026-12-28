const range = (n) => Array.from({ length: n }, (_, i) => i),
  rand = (n) => Math.floor(Math.random() * n),
  lang = L("", "&lang=zh"),
  atlas = (q, i, j = (i + 1) % q) =>
    "atlas.html?q=" + q + "&die=" + i + "&vs=" + j + lang;
const squares = (q) => new Set(range(q - 1).map((i) => (i + 1) ** 2 % q));
function chapter(id, no, title, copy, body, after = false) {
  let el = document.createElement("section");
  el.id = id;
  el.innerHTML = `<small>${no}　/　${L(["Dice", "Tournaments", "The search", "Construction"][no <= 4 ? 0 : no <= 8 ? 1 : no <= 14 ? 2 : 3], ["骰子", "竞赛图", "搜索", "构造"][no <= 4 ? 0 : no <= 8 ? 1 : no <= 14 ? 2 : 3])}</small><h2>${title}</h2><p>${copy}</p><div class="math">${displayFormula(id)}</div><div class="bench">${body}</div>`;
  $(after ? "play" : "result").before(el);
}
function btn(id, text) {
  return '<button id="' + id + '">' + text + "</button>";
}
const three = [
    [2, 6, 7],
    [1, 5, 9],
    [3, 4, 8],
  ],
  abc = "ABC";
chapter(
  "pick",
  "01",
  L("You choose first", "请你先选一枚"),
  L(
    "We each roll once. Higher wins. Nine labels, three dice, and every face is equally likely. Pick a die and I’ll take one of the two left. Can you find a safe choice?",
    "我们各掷一次，点数大的人赢。九个数字分在三枚骰子上，每个面等可能出现。你先选，我从余下两枚里挑一枚。哪一枚最稳妥？",
  ),

  `<div class="trio">${three.map((a, i) => `<button id="pick${i}">${abc[i]} · #${i}<b>${a.map((x) => `<span>${x}</span>`).join("")}</b></button>`).join("")}</div>
 <div id="duel" aria-live="polite"></div>

 <div id="playback" class="controlsLine">
 <div class="keys">${["↺", "◀", "▶", "▶|", "▶▶|"]
   .map((icon, i) => {
     let label = L(
       ["Reset", "Step back", "Play", "Step forward", "Finish"][i],
       ["重置", "后退一局", "播放", "前进一局", "直接结束"][i],
     );
     return `<button title="${label}" aria-label="${label}">${icon}</button>`;
   })
   .join("")}</div>
 <div class="rates">${[1, 4, 16, 64].map((x) => `<button aria-pressed="${x === 1}">${x}×</button>`).join("")}</div>
 <input id="limit" type="range" min="1" max="5000" value="1000" aria-label="${L("Number of rolls", "掷骰次数")}" title="${L("Rolls · reset to change", "掷骰次数 · 重置后可调整")}"><output id="tally"></output></div>
 <div class="arena"><div class="record"><div id="history" tabindex="0"></div><input type="range" id="scrollLog" min="0" value="0" aria-label="${L("Scroll history", "滚动胜负记录")}"></div><div id="last"></div></div>
 <div id="score"></div><div class="balance"><i id="balance"></i></div>
 <div class="footnote">${L("W = you win · L = I win. Hover over a result to inspect it. Reset to change the number of rolls.", "W 你赢 · L 我赢。悬停查看已掷局，重置后可调整次数。")}</div>`,
);
let mine = 0,
  total = 1000,
  rolls = [],
  wins = [],
  cursor = 0,
  frame = 0,
  speed = 1,
  peek = 0;
const [resetLog, backLog, playLog, nextLog, endLog, ...speeds] =
    $("playback").querySelectorAll("button"),
  logGrid = $("history"),
  scrollLog = $("scrollLog");
function syncScroll() {
  scrollLog.max = logGrid.scrollHeight - logGrid.clientHeight;
  scrollLog.disabled = +scrollLog.max === 0;
  scrollLog.value = logGrid.scrollTop;
}
logGrid.onscroll = syncScroll;
new ResizeObserver(syncScroll).observe(logGrid);
scrollLog.oninput = () => (logGrid.scrollTop = +scrollLog.value);
function preview(k, animate = false) {
  const [x, y] = k ? rolls[k - 1] : ["–", "–"],
    j = (mine + 2) % 3;
  $("last").innerHTML =
    `<div>${L("Round " + k, "第 " + k + " 局")}</div><div class="faces ${animate ? "toss" : ""}"><strong>${x}</strong>${k ? (x > y ? "&gt;" : "&lt;") : "·"}<strong>${y}</strong></div><b class="${x > y ? "green" : "orange"}">${k ? (x > y ? L("You win", "你赢了") : L("I win", "我赢了")) : L("Press play", "点击播放")}</b>`;
  three.forEach((_, t) =>
    $("pick" + t)
      .querySelectorAll("span")
      .forEach((c) =>
        c.classList.toggle(
          "hit",
          k > 0 && +c.textContent === (t === mine ? x : t === j ? y : -1),
        ),
      ),
  );
}
function stopLog() {
  cancelAnimationFrame(frame);
  frame = 0;
  playLog.innerHTML = icon(2);
  playLog.title = L("Play", "播放");
  playLog.setAttribute("aria-label", playLog.title);
}
function paintLog(k) {
  const cells = logGrid.children,
    w = wins[k];
  for (let t = Math.min(k, cursor); t < Math.max(k, cursor); t++) {
    const win = wins[t + 1] > wins[t],
      c = cells[t];
    c.className = t < k ? (win ? "won" : "lost") : "";
    c.textContent = t < k ? (win ? "W" : "L") : "";
  }
  if (cursor) cells[cursor - 1].removeAttribute("aria-current");
  cursor = k;
  if (peek > k) peek = 0;
  if (k) {
    const c = cells[k - 1];
    c.setAttribute("aria-current", "true");
    if (
      !peek &&
      (c.offsetTop < logGrid.scrollTop ||
        c.offsetTop + c.offsetHeight > logGrid.scrollTop + logGrid.clientHeight)
    )
      logGrid.scrollTop = c.offsetTop - logGrid.clientHeight / 2;
  } else logGrid.scrollTop = 0;
  if (!peek) preview(k, k > 0 && (!frame || speed === 1));
  $("tally").textContent = k + " / " + total;
  backLog.disabled = !k;
  playLog.disabled = nextLog.disabled = endLog.disabled = k === total;
  if (k === total) stopLog();
  $("score").innerHTML =
    `<b class="green">${L("You", "你")}　${w}　${k ? ((100 * w) / k).toFixed(1) + "%" : ""}</b><b class="orange">${k ? ((100 * (k - w)) / k).toFixed(1) + "%" : ""}　${k - w}　${L("Me", "我")}</b>`;
  $("balance").style.width = (k ? (100 * w) / k : 50) + "%";
}
function advance(k) {
  $("limit").disabled = true;
  stopLog();
  paintLog(k);
}
backLog.onclick = () => advance(cursor - 1);
nextLog.onclick = () => advance(cursor + 1);
endLog.onclick = () => advance(total);
resetLog.onclick = () => duel(mine);
playLog.onclick = () => {
  if (frame) return stopLog();
  $("limit").disabled = true;
  playLog.innerHTML = icon(5);
  playLog.title = L("Pause", "暂停");
  playLog.setAttribute("aria-label", playLog.title);
  let last = performance.now(),
    credit = 0;
  function tick(now) {
    credit += (Math.max(0, now - last) * speed) / 80;
    last = now;
    let delta = Math.floor(credit);
    credit -= delta;
    if (delta) paintLog(Math.min(total, cursor + delta));
    if (cursor < total) frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
};
speeds.forEach(
  (b, i) =>
    (b.onclick = () => {
      speed = 4 ** i;
      speeds.forEach((c) => c.setAttribute("aria-pressed", b === c));
    }),
);
$("limit").oninput = (e) => {
  if (!e.target.disabled) duel(mine, +e.target.value);
};
logGrid.onpointermove = (e) => {
  const k = +e.target.dataset.t;
  peek = k && k <= cursor ? k : 0;
  preview(peek || cursor);
};
logGrid.onpointerleave = () => {
  peek = 0;
  preview(cursor);
};
function duel(i, n = total) {
  stopLog();
  peek = 0;
  $("limit").disabled = false;
  mine = i;
  total = n;
  cursor = 0;
  let j = (i + 2) % 3;
  three.forEach((_, t) => {
    let b = $("pick" + t);
    b.setAttribute("aria-pressed", t === i);
    b.classList.toggle("counter", t === j);
  });
  $("duel").innerHTML =
    `<b class="green">${L("You chose ", "你选 ")}${abc[i]}</b><span>vs</span><b class="orange">${L("I chose ", "我选 ")}${abc[j]}</b>`;
  wins = [0];
  rolls = range(n).map(() => {
    let x = three[i][rand(3)],
      y = three[j][rand(3)];
    wins.push(wins.at(-1) + (x > y));
    return [x, y];
  });

  logGrid.innerHTML = range(n)
    .map((t) => `<span data-t="${t + 1}"></span>`)
    .join("");
  paintLog(0);
  syncScroll();
  if ($("edge" + j)) nine(j);
  if ($("pickNote"))
    $("pickNote").innerHTML = L(
      "Why do I choose " +
        abc[j] +
        " against " +
        abc[i] +
        "? Compare their faces in the nine squares below.",
      "为什么你选 " +
        abc[i] +
        "，我就选 " +
        abc[j] +
        "？把两枚骰子的面值两两配对，数一数下面九个格子就知道了。",
    );
}
three.forEach(
  (_, i) =>
    ($("pick" + i).onclick = () => {
      if (i !== mine) duel(i);
    }),
);
duel(0);
chapter(
  "cycle",
  "02",
  L("Five ways to win", "九种结果，五次胜出"),
  L(
    "Count the green squares. Each cell pairs one face from each die and has probability 1/9. Switch the pair. Following the winner takes you around a cycle, so there is no strongest die.",
    "每个格子对应两枚骰子的一个面值组合，概率都是 1/9。数一数绿色格子，再换一对试试。顺着克制关系绕一圈，又会回到起点。",
  ),
  '<div class="row">' +
    range(3)
      .map((i) => btn("edge" + i, eq`${abc[i]}\to ${abc[(i + 1) % 3]}`))
      .join("") +
    '</div><div id="nine"></div><div class="math" id="cell"></div>',
);
function nine(i) {
  let j = (i + 1) % 3;
  range(3).forEach((t) => $("edge" + t).setAttribute("aria-pressed", i === t));
  $("nine").innerHTML =
    "<b>" +
    abc[i] +
    "\\" +
    abc[j] +
    "</b>" +
    three[j].map((x) => "<b>" + x + "</b>").join("") +
    three[i]
      .map(
        (x) =>
          "<b>" +
          x +
          "</b>" +
          three[j]
            .map(
              (y) =>
                `<button class="${x > y ? "yes" : "no"}">${x} ${x > y ? ">" : "<"} ${y}</button>`,
            )
            .join(""),
      )
      .join("");

  const cells = [...$("nine").querySelectorAll("button")];
  const inspect = (k) => {
    const b = cells[k],
      x = three[i][Math.floor(k / 3)],
      y = three[j][k % 3];
    cells.forEach((c) => c.classList.toggle("current", c === b));
    $("cell").innerHTML =
      eq`${abc[i]}=${x} \quad ${abc[j]}=${y}` +
      "　" +
      (x > y ? abc[i] : abc[j]) +
      L(" wins", " 胜") +
      "<br>" +
      eq`P(${abc[i]}>${abc[j]})=\frac59\approx55.56\%`;
  };
  cells.forEach((b, k) => {
    b.innerHTML = math(b.textContent);
    b.onfocus = b.onclick = b.onmouseenter = () => inspect(k);
  });
  inspect(0);
}
range(3).forEach((i) => ($("edge" + i).onclick = () => nine(i)));
nine(0);
chapter(
  "mean",
  "03",
  L("Same mean, different odds", "平均点数相同，胜率却不同"),
  L(
    "The mean counts the size of a win. The probability counts how often it happens. Choose one of four versions of A and compare it with B. A tie counts as no win.",
    "期望会受赢多少点影响，胜率只统计赢了多少次。选择 A 的四种面值组合，分别与 B 比较。出现平局时双方都不计胜。",
  ),

  `<div id="variantsA">${math("A=")}${[1, 2, 3, 4].map((x) => btn("face" + x, math("(" + [x, 6, 9 - x] + ")"))).join("")}</div><div class="math" id="means"></div>`,
);
function meanCase(x) {
  [1, 2, 3, 4].forEach((i) =>
    $("face" + i).setAttribute("aria-pressed", i === x),
  );
  const a = [x, 6, 9 - x],
    w = a.flatMap((v) => three[1].filter((y) => v > y)).length;

  const counts = [w, a.filter((v) => three[1].includes(v)).length];
  counts.push(9 - w - counts[1]);
  $("means").innerHTML =
    '<div class="outcomes">' +
    a
      .flatMap((x) =>
        three[1].map(
          (y) =>
            `<span class="${x > y ? "yes" : x < y ? "no" : ""}">${math(x + (x > y ? ">" : x < y ? "<" : "=") + y)}</span>`,
        ),
      )
      .join("") +
    "</div>" +
    counts
      .map(
        (x, i) =>
          L(["Won", "Tied", "Lost"][i], ["胜", "平", "负"][i]) + " " + x,
      )
      .join("　") +
    '<div class="prob">' +
    eq`P(A>B)=\dfrac{${w}}9` +
    "</div>";
}
[1, 2, 3, 4].forEach((x) => ($("face" + x).onclick = () => meanCase(x)));
meanCase(2);
chapter(
  "seven",
  "04",
  L("Two picks, one reply", "先选两枚，再找第三枚"),
  L(
    "Oskar van Deventer’s seven dice each sum to 33. Each beats three others with probability 5/9. Choose any two. Exactly one of the remaining five beats both, one at a time. Can you find it before revealing the answer?",
    "van Deventer 的七枚骰子面值和都是 33，每枚都能以 5/9 的概率分别克制另外三枚。任选两枚，剩下五枚中恰好有一枚能分别克制它们。揭晓之前先猜一猜。",
  ),
  '<div id="sevenList" class="row"></div><div class="row">' +
    btn("reveal", L("Reveal", "揭晓")) +
    '<output id="answer"></output></div>',
);
let diceSeven;
let pair = [0, 1],
  seen = new Set();
fetch("7.json")
  .then((r) => r.json())
  .then((rows) => {
    $("sevenList").insertAdjacentHTML(
      "afterend",
      `<div class="row">${btn("guess", L("Guess the counter", "猜克星"))}${btn("newPair", L("New pair", "换一对"))}</div>`,
    );
    $("guess").parentElement.id = "sevenActions";
    $("sevenActions").append($("reveal"));
    diceSeven = rows;
    net(focusDie);
    let guessing = false,
      found = -1;
    const beats = (i, j) =>
      rows[i].flatMap((x) => rows[j].filter((y) => x > y)).length;
    function draw() {
      $("sevenList").innerHTML = rows
        .map(
          (a, i) =>
            `<button aria-pressed="${pair.includes(i)}" class="${found === i ? "counter" : ""}" ${guessing && pair.includes(i) ? "disabled" : ""}>#${i}<b>${a.join(" · ")}</b></button>`,
        )
        .join("");
      [...$("sevenList").children].forEach(
        (b, i) =>
          (b.onclick = () => {
            if (guessing) {
              reveal(i);
              return;
            }
            pair = pair.includes(i)
              ? pair.filter((x) => x !== i)
              : [...pair.slice(-1), i];
            found = -1;
            draw();
          }),
      );
      $("guess").disabled = $("reveal").disabled = pair.length !== 2;
      $("guess").textContent = guessing
        ? L("Change targets", "重选目标")
        : L("Guess the counter", "猜克星");
      $("answer").textContent = guessing
        ? L("Choose one of the other five.", "请点选剩下五枚中的一枚。")
        : pair.map((x) => "#" + x).join(" + ");
    }
    function reveal(i) {
      const ok = pair.every((j) => beats(i, j) === 5);
      if (ok) seen.add([...pair].sort().join());
      found = i;
      guessing = !ok;
      draw();
      $("answer").innerHTML =
        (ok ? L("Correct counter", "找到克星") : L("Try again", "再试一次")) +
        " · " +
        seen.size +
        "/21<br>" +
        pair
          .map(
            (j) =>
              `<a target="_blank" href="${atlas(7, i, j)}">${eq`P(D_{${i}}>D_{${j}})=\dfrac{${beats(i, j)}}9`}</a>`,
          )
          .join("　");
    }
    $("guess").onclick = () => {
      guessing = !guessing;
      found = -1;
      draw();
    };
    $("newPair").onclick = () => {
      const pairs = range(7)
        .flatMap((i) => range(i).map((j) => [j, i]))
        .filter(
          (a) => !seen.has(a.join()) && a.join() !== [...pair].sort().join(),
        );
      pair = pairs[rand(pairs.length)] || [
        (pair[0] + 1) % 7,
        (pair[1] + 1) % 7,
      ];
      guessing = false;
      found = -1;
      draw();
    };
    $("reveal").onclick = () =>
      reveal(rows.findIndex((_, i) => pair.every((j) => beats(i, j) === 5)));
    draw();
  })
  .catch(
    () =>
      ($("answer").textContent = L("Could not load dice", "骰子数据加载失败")),
  );
chapter(
  "arrows",
  "05",
  L("Turn a win into an arrow", "把一次优势画成一支箭"),
  L(
    "Replace each die with a vertex. Between any two vertices draw exactly one arrow, from the favorite to its opponent. This is a tournament. Tap a vertex to trace its three outgoing edges.",
    "将骰子换成顶点。每两个顶点之间只画一支箭，从胜率较高的一方指向另一方，这就得到竞赛图。点选顶点，追踪它的三条出边。",
  ),
  '<div class="duo"><div><div id="net"></div></div><aside id="relations"></aside></div>',
);
function network(id, q, edge, selected, click, all = false) {
  let p = range(q).map((i) => [
      190 + 151 * Math.sin((2 * Math.PI * i) / q),
      190 - 151 * Math.cos((2 * Math.PI * i) / q),
    ]),
    r = q > 10 ? 13 : 21,
    lines = "",
    dots = "";
  p.forEach(([x, y], i) => {
    let hot = selected === i;
    p.forEach(([a, b], j) => {
      let highlight = id === "net" && incoming ? j === selected : hot;
      if (i === j || !edge(i, j) || (!all && !highlight)) return;
      let d = Math.hypot(a - x, b - y) - r - 3;
      lines += `<g transform="translate(${x} ${y}) rotate(${(Math.atan2(b - y, a - x) * 180) / Math.PI})" color="${highlight ? "#bd5020" : "#649a91"}" opacity="${highlight ? 1 : 0.48}"><path d="M${r} 0H${d}" stroke="currentColor" stroke-width="${highlight ? 2.5 : 1.3}"/><path d="M${d} 0l-9 -4v8Z" fill="currentColor"/></g>`;
    });
    dots += `<g tabindex="0" role="button" data-i="${i}" transform="translate(${x} ${y})"><circle r="${r}" fill="${hot ? "#b44c21" : "#14645b"}"/><text text-anchor="middle" y="5" fill="white">${i}</text></g>`;
  });
  $(id).innerHTML = `<svg viewBox="0 0 380 380">${lines + dots}</svg>`;
  $(id)
    .querySelectorAll("g[data-i]")
    .forEach((g) => {
      g.onclick = () => click(+g.dataset.i);
      g.onkeydown = (e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          g.onclick();
          $(id)
            .querySelector('[data-i="' + g.dataset.i + '"]')
            .focus();
        }
      };
    });
}
$("net").insertAdjacentHTML(
  "beforebegin",
  `<div class="row">${btn("direction", L("Show incoming edges", "查看入边"))}${btn("isolate", L("Hide other edges", "隐藏其余边"))}</div>`,
);
let incoming = false,
  full = true,
  focusDie = 0;
$("direction").onclick = () => {
  incoming = !incoming;
  $("direction").textContent = incoming
    ? L("Show outgoing edges", "查看出边")
    : L("Show incoming edges", "查看入边");
  net(focusDie);
};
$("isolate").onclick = () => {
  full = !full;
  $("isolate").textContent = full
    ? L("Hide other edges", "隐藏其余边")
    : L("Show all edges", "显示全部边");
  net(focusDie);
};
function net(i) {
  focusDie = i;
  let Q = squares(7),
    edge = (a, b) => Q.has((b - a + 7) % 7);
  network("net", 7, edge, i, net, full);

  if (!diceSeven) return;
  let others = range(7).filter((j) => (incoming ? edge(j, i) : edge(i, j)));
  $("relations").innerHTML =
    '<div class="linksProb">' +
    others
      .map((j) => {
        const [a, b] = incoming ? [j, i] : [i, j],
          w = diceSeven[a].flatMap((x) =>
            diceSeven[b].filter((y) => x > y),
          ).length;
        return `<a href="${atlas(7, a, b)}" target="_blank">${eq`P(D_{${a}}>D_{${b}})=\dfrac{${w}}9`}</a>`;
      })
      .join("") +
    "</div>" +
    [i, ...others]
      .map(
        (j) =>
          `<div class="dieLine ${i === j ? "orange" : ""}"><b>#${j}</b>${math("(" + diceSeven[j] + ")")}</div>`,
      )
      .join("");
}
net(1);

// Short arguments use the same bilingual layout as the experiments.
function prose(en, cn) {
  return L(en, cn)
    .split(/\|(?=[^@]*(?:@[^@]*@[^@]*)*$)/)
    .map((line) => {
      const block = line.startsWith("!");
      const content = line
        .replace(/^!/, "")
        .replace(/@([^@]+)@/g, (_, tex) => math(tex));
      return block
        ? '<div class="derive">' + content + "</div>"
        : "<p>" + content + "</p>";
    })
    .join("");
}
function lesson(id, no, en, cn, body) {
  const section = document.createElement("section");
  section.id = id;
  section.innerHTML =
    "<small>" +
    no +
    "　/　" +
    (+no < 9 ? L("Tournaments", "竞赛图") : L("The search", "搜索")) +
    "</small><h2>" +
    L(en, cn) +
    "</h2>" +
    body;
  $("result").before(section);
}
const raw = String.raw;
lesson(
  "schutte",
  "06",
  "Who beats both picks?",
  "谁能同时克制两枚骰子？",
  prose(
    raw`In the seven-die game, suppose you pick #0 and #1. Write @N^-(s)@ for all dice with an arrow pointing to @s@. Read the arrows into each pick separately.|!@N^-(0)=\{3,5,6\}@ @N^-(1)=\{0,4,6\}@|Only #6 appears on both lists. It is a common predecessor. For any set @S@ of picks, keep the IDs on every list. Call the result @C(S)@.`,
    raw`回到七枚骰子的游戏。你们选了 #0 和 #1，我该选哪一枚？把所有能克制 @s@ 的骰子记作 @N^-(s)@。沿着指向这两枚骰子的箭头往回找，得到两份名单。|!@N^-(0)=\{3,5,6\}@ @N^-(1)=\{0,4,6\}@|只有 #6 同时出现在两份名单里。我们称它为这两个点的共同前驱。选出更多目标时，仍然只保留每份名单里都有的编号。把目标集合记作 @S@，把留下的共同前驱集合记作 @C(S)@。`,
  ) +
    '<div class="derive">' +
    math(raw`C(S)=\bigcap_{s\in S}N^-(s)`) +
    math(raw`|S|=n\implies |C(S)|\ge1`) +
    "</div>" +
    prose(
      raw`The left side defines the intersection. The condition on the right must hold for every choice of @n@ targets. This is Schütte’s property @S_n@. Here is one example with 19 dice.`,
      raw`左边的交集定义了共同前驱。右边的竖线表示集合大小。如果右边的条件对每一种选法都成立，也就是任选 @n@ 个目标都至少剩下一个共同前驱，就称这张图满足舒特性质 @S_n@，也叫 @n@ 悖论竞赛图。来看一个 19 枚骰子的例子。`,
    ) +
    '<div class="bench example19"><div class="row">' +
    btn("undo19", L("Undo", "撤回一点")) +
    btn("clear19", L("Clear", "清空")) +
    '</div><div class="static19" id="grid19"></div><div class="derive" id="set19"></div><div class="footnote">' +
    L(
      "Pick up to three orange targets. Green vertices beat them all.",
      "点选最多三个目标，再点可取消。橙色为目标，绿色为共同前驱。",
    ) +
    '</div><div class="derive" id="path19"></div><a id="go19"></a></div>' +
    prose(
      raw`For example, choosing #0, #1 and #2 leaves #14 and #15. This checks just one of @\binom{19}{3}=969@ triples. One failure would disprove @S_3@.`,
      raw`例如，依次选择 #0、#1、#2，就只剩 #14 和 #15。我们刚检查了 @\binom{19}{3}=969@ 种选法中的一种。要证明 @S_3@，必须保证其余 968 种也都成功。`,
    ),
);

let picks19 = [0, 1];
const qr19 = squares(19);
function update19() {
  let c = range(19),
    path = "<span>19</span>";
  for (const y of picks19) {
    c = c.filter((x) => qr19.has((y - x + 19) % 19));
    path += `<span class="pathArrow"><sup>${y}</sup>⟶</span><span>${c.length}</span>`;
  }
  $("grid19").replaceChildren(
    ...range(19).map((i) => {
      let b = document.createElement("button"),
        on = picks19.includes(i);
      b.textContent = i;
      b.className = on ? "no" : c.includes(i) ? "yes" : "";
      b.setAttribute("aria-pressed", on);
      b.disabled = !on && picks19.length === 3;
      b.onclick = () => {
        picks19 = on ? picks19.filter((x) => x !== i) : [...picks19, i];
        update19();
        $("grid19").children[i].focus({ preventScroll: true });
      };
      return b;
    }),
  );
  $("set19").innerHTML = math(
    raw`S=\{${picks19.join(",")}\}\quad |C(S)|=${c.length}`,
  );
  $("path19").innerHTML = path;
  $("undo19").disabled = $("clear19").disabled = !picks19.length;
  $("go19").href = `?q=19&picks=${picks19.join(",")}${lang}#play`;
  $("go19").textContent =
    picks19.length === 3
      ? L("Play these three", "带这三枚去挑战电脑") + " →"
      : "";
}
$("undo19").onclick = () => {
  picks19.pop();
  update19();
};
$("clear19").onclick = () => {
  picks19 = [];
  update19();
};
update19();
lesson(
  "minimum",
  "07",
  "Why six vertices cannot suffice",
  "为什么六个顶点一定不够？",
  prose(
    raw`Seven dice work against two picks. Remove #6 and nobody beats both #0 and #1. Could we repair the six-vertex graph by reversing some arrows?|Pick any vertex @v@. Suppose only @a@ and @b@ point to it, with @a\to b@. Now choose @a@ and @v@.|!@a\to v,\quad b\to v,\quad a\to b@|Only @a@ and @b@ beat @v@. Neither beats @a@. With one predecessor, pick that predecessor and @v@. With none, any pair containing @v@ fails. So at least three arrows must enter each vertex.|Each arrow enters just one vertex. Six vertices would need 18 arrows, yet six vertices have only 15 pairs.|!@\binom62=15<6\times3=18@|With @r@ vertices the same count gives @r(r-1)/2\ge3r@, hence @r\ge7@. The seven dice attain this bound. We have proved optimality even if every arrow may be freely chosen.`,
    raw`七枚骰子能应对任意两位对手。删去 #6，刚才的 #0 和 #1 就没有共同前驱了。可是，重新安排剩下六个点之间的箭头，有没有可能补救？|任选一个点 @v@。假设只有 @a,b@ 两个点指向它。它们之间必有一支箭，不妨把胜者叫作 @a@。现在选 @a@ 和 @v@ 作为目标。|!@a\to v,\quad b\to v,\quad a\to b@|能克制 @v@ 的只有 @a,b@。其中 @a@ 不能克制自己，@b@ 又输给 @a@，所以这对目标没有共同前驱。若只有一个前驱，把它和 @v@ 一起选走即可。若一个也没有，包含 @v@ 的任何一对都会失败。|因此每个顶点至少需要三支入箭。每支箭只有一个终点，六个顶点至少需要 18 支箭。可每对顶点之间只有一支箭，总共才 15 支。|!@\binom62=15<6\times3=18@|同样地，若有 @r@ 个顶点，就必须满足 @r(r-1)/2\ge3r@，即 @r\ge7@。第 04 节的七枚骰子恰好达到下界。即便允许自由安排每支箭的方向，七枚也已经最少。`,
  ),
);
chapter(
  "squares",
  "08",
  L("Draw arrows with squares", "用平方数画出 Paley 竞赛图"),
  L(
    "Square each nonzero residue modulo 7. The only answers are 1, 2 and 4. Draw i → j when j − i is a nonzero square. For a field of order q ≡ 3 (mod 4), −1 is a nonsquare, so exactly one direction works. Click a vertex to translate the pattern.",
    "模 7 的非零平方只有 1、2、4。若 j − i 是非零平方，就画 i → j。当有限域的阶 q ≡ 3 (mod 4) 时，−1 不是平方，因此两个方向恰好有一个成立。点选顶点，观察出边怎样平移。",
  ),

  `<div class="row" id="prime">${math("q=")}${[3, 7, 11, 19].map((q) => btn("prime" + q, q)).join("")}</div><div class="math" id="res"></div><div class="duo"><div id="star"></div><aside id="translate"></aside></div>`,
);
let prime = 7;
function star(i) {
  const q = prime,
    Q = squares(q);
  [3, 7, 11, 19].forEach((x) =>
    $("prime" + x).setAttribute("aria-pressed", q === x),
  );
  $("res").innerHTML = eq`Q=\{${[...Q].sort((a, b) => a - b).join(",")}\}`;
  network("star", q, (a, b) => Q.has((b - a + q) % q), i, star);
  $("translate").innerHTML = [...Q]
    .map(
      (d, k) =>
        `<button>${eq`${i}+${k + 1}^2\equiv${(i + d) % q}\pmod{${q}}`}</button>`,
    )
    .join("");
  [...$("translate").children].forEach(
    (b, k) => (b.onclick = () => star((i + (k + 1) ** 2) % q)),
  );
}
[3, 7, 11, 19].forEach(
  (q) =>
    ($("prime" + q).onclick = () => {
      prime = q;
      star(0);
    }),
);
star(0);

function beforeLab(id, en, cn) {
  $(id).querySelector(".math").insertAdjacentHTML("beforebegin", prose(en, cn));
}
beforeLab(
  "squares",
  raw`Modulo 7 the six squares come in pairs.|!@1^2=6^2=1@ @2^2=5^2=4@ @3^2=4^2=2@|From #1 add 1, 2 or 4. This recovers #2, #3 and #5 from the previous graph. The number of outgoing arrows is the out-degree @\deg^+(i)@.|In any field of odd order, @x^2=y^2@ gives @(x-y)(x+y)=0@. Each nonzero square has exactly two roots, @x@ and @-x@. Half the nonzero elements are squares. This counts opponents, not the probability of winning a roll.|Why one direction? If @-1@ were a square, its square root would have order 4. But the nonzero elements form a group of size @q-1@, not divisible by 4 here. Thus negation sends the squares onto the nonsquares.`,
  raw`先把模 7 的六个非零数分别平方。下面的等式都在模 7 意义下成立。|!@1^2=6^2=1@ @2^2=5^2=4@ @3^2=4^2=2@|从 #1 出发，加上 1、2、4，正好到达第 05 节的 #2、#3、#5。从顶点 @i@ 发出的箭头数叫作出度，记为 @\deg^+(i)@。这里出度为 3，意思是它克制另外六枚中的三枚。单挑时的胜率仍然是 @5/9@。|为什么总能克制其余骰子的一半？在奇数阶有限域里，@x^2=y^2@ 意味着 @(x-y)(x+y)=0@。每个非零平方恰好有 @x@ 和 @-x@ 两个平方根，所以 @q-1@ 个非零元素两两配对，只产生一半那么多的平方。|为什么两个方向恰好选一个？若 @-1@ 有平方根，连续乘这个根要四次才首次回到 1，非零元素就能分成每组四个的循环。但 @q\equiv3\pmod4@ 时，@q-1@ 不能被 4 整除。所以取负会把所有非零平方恰好变成非平方。`,
);
$("seq").remove();
lesson(
  "sequence",
  "09",
  "Two different minima",
  "我们要找的是哪一个最小值？",
  prose(
    raw`Let @f(n)@ be the least order of any tournament with @S_n@. Restrict the search to Paley tournaments and call the minimum @a(n)@. Every Paley example also works in the unrestricted problem.|!@f(n)\le a(n),\qquad f(2)=a(2)=7@|The known starting values for the Paley problem, beginning at one opponent, are|!@3,\ 7,\ 19,\ 67,\ 331,\ 1163,\ \ldots@|For seven opponents we need two results. Exclude every smaller eligible order by finding one bad set at each. Then rule out every bad set at 3947. The latter also gives an upper bound for the unrestricted problem.`,
    raw`如果可以自由安排箭头，把满足 @S_n@ 的最小顶点数记作 @f(n)@。如果限定用平方剩余画箭头，把最小的 Paley 阶记作 @a(n)@。每一张 Paley 图也都是一般竞赛图的一种，所以|!@f(n)\le a(n),\qquad f(2)=a(2)=7@|从一个对手开始，Paley 问题的前六项依次是|!@3,\ 7,\ 19,\ 67,\ 331,\ 1163,\ \ldots@|第七项为什么是 3947？先要在每个更小的候选阶上各找到一组失败的七个点，再证明 3947 阶没有任何一组失败。即使两步都完成，也只能推出 @f(7)\le3947@，因为别的画箭头方法还有可能用更少的点。`,
  ),
);
chapter(
  "witness",
  "10",
  L("One counterexample is enough", "一个反例就够了"),
  L(
    "Type an order or drag the slider. Start with every vertex. For each selected target, retain only vertices pointing to it. An empty intersection rules out that order. Each bar counts the remaining candidates. The five extension fields use polynomial arithmetic with the recorded modulus, not integer residues modulo q.",
    "输入候选阶或拖动滑块，从全部顶点出发，逐个添加目标，只保留能指向全部已选目标的顶点。交集一旦为空，就能排除该阶。下方每行表示加入该目标后剩余的候选数。五个扩域按记录中的多项式计算，不能直接对阶数取模。",
  ),

  `<div class="row" id="orders">${btn("prevQ", "←")}<label>${math("q=")} <input inputmode="numeric" type="search" id="order" autocomplete="off" maxlength="4"></label>${btn("nextQ", "→")}<output id="position"></output></div>
 <div class="row" id="matches"></div>
 <input type="range" aria-label="q" id="orderTrack" min="0">
 <div class="row" id="ext"></div>
 <div id="bars"></div><div id="explain"></div>`,
);
function field({ p, k = 1, modulus_low_first: f }) {
  let q = p ** k,
    Q = new Set();
  if (k === 1) {
    Q = squares(p);
    return (x, y) => Q.has((y - x + p) % p);
  }
  let digits = range(q).map((x) =>
    range(k).map((i) => Math.floor(x / p ** i) % p),
  );
  for (let a of digits.slice(1)) {
    let c = Array(2 * k - 1).fill(0);
    for (let i = 0; i < k; i++)
      for (let j = 0; j < k; j++) c[i + j] += a[i] * a[j];
    for (let i = 2 * k - 2; i >= k; i--)
      for (let j = 0; j < k; j++) c[i - k + j] -= c[i] * f[j];
    Q.add(c.slice(0, k).reduceRight((s, x) => s * p + (((x % p) + p) % p), 0));
  }
  return (x, y) =>
    Q.has(
      digits[y].reduceRight(
        (s, v, i) => s * p + ((v - digits[x][i] + p) % p),
        0,
      ),
    );
}
function trace(r) {
  let a = range(r.p ** (r.k || 1)),
    edge = field(r);
  return r.vertices.map((y) => {
    a = a.filter((x) => edge(x, y));
    return a.length;
  });
}
Promise.all([
  fetch("data/prime-counterexamples.csv").then((r) => r.text()),
  fetch("data/prime-power-counterexamples.json").then((r) => r.json()),
])
  .then(([csv, ext]) => {
    let rows = csv
        .trim()
        .split("\n")
        .slice(1)
        .map((line) => {
          let [p, ...vertices] = line.split(",").map(Number);
          return { p, vertices };
        })
        .concat(ext),
      num = (r) => r.p ** (r.k || 1);
    rows.sort((a, b) => num(a) - num(b));

    let index = 0,
      v = [];
    const input = $("order"),
      track = $("orderTrack");
    track.max = rows.length - 1;

    function results(r) {
      $("bars").innerHTML = r.vertices
        .map(
          (x, i) =>
            `<div><b>#${x}</b><span><i style="width:${(100 * v[i]) / v[0]}%"></i></span><strong>${v[i]}</strong></div>`,
        )
        .join("");
      const terms = r.vertices.map((x) => raw`\#${x}`);
      $("explain").innerHTML =
        '<div class="derive">' +
        terms
          .map((x, i) =>
            math((i ? "" : raw`S=\{`) + x + (i === 6 ? raw`\}` : ",")),
          )
          .join("") +
        '</div><div class="derive">' +
        terms
          .map((x, i) => math((i ? raw`\cap ` : "C(S)=") + raw`N^-(${x})`))
          .join("") +
        math(raw`=\varnothing`) +
        "</div>" +
        math("q=" + num(r)) +
        L(" fails ", " 阶 Paley 竞赛图不满足 ") +
        math("S_7");
    }
    function choose(i) {
      index = Math.min(rows.length - 1, Math.max(0, i));
      const r = rows[index];
      track.value = index;
      input.value = num(r);
      v = trace(r);
      $("prevQ").disabled = !index;
      $("nextQ").disabled = index === rows.length - 1;
      $("position").textContent = index + 1 + " / " + rows.length;
      $("matches").innerHTML = "";
      $("ext").innerHTML =
        L("Extension fields", "扩域") +
        ext
          .map(
            (x) =>
              `<button aria-pressed="${num(x) === num(r)}">${eq`${x.p}^{${x.k}}=${num(x)}`}</button>`,
          )
          .join("");
      $("ext")
        .querySelectorAll("button")
        .forEach((b, i) => (b.onclick = () => choose(rows.indexOf(ext[i]))));
      results(r);
    }
    input.onfocus = () => input.select();
    input.oninput = () => {
      const t = input.value.trim(),
        list = rows.filter((r) => String(num(r)).startsWith(t)).slice(0, 8);
      $("matches").innerHTML = list.length
        ? list.map((r) => `<button>${num(r)}</button>`).join("")
        : L("No eligible order. Try ", "没有这个候选阶，试试 ") +
          `<button>${num(rows.find((r) => num(r) >= +t) || rows.at(-1))}</button>`;
      [...$("matches").children].forEach(
        (b) =>
          (b.onclick = () =>
            choose(rows.findIndex((r) => num(r) === +b.textContent))),
      );
    };
    input.onkeydown = (e) => {
      if (e.key === "Enter") $("matches").querySelector("button")?.click();
      if (e.key === "Escape") choose(index);
    };
    track.oninput = () => choose(+track.value);
    $("prevQ").onclick = () => choose(index - 1);
    $("nextQ").onclick = () => choose(index + 1);
    choose(rows.findIndex((r) => num(r) === 3847));
    $("bars").insertAdjacentHTML(
      "beforebegin",
      '<div class="barLegend"><span>' +
        L("Target", "加入目标") +
        "</span><span>" +
        L("Remaining candidates", "剩余候选数") +
        "</span></div>",
    );
  })
  .catch(() => ($("bars").textContent = L("Data unavailable", "数据加载失败")));
chapter(
  "symmetry",
  "11",
  L("Move a pair to 0 and 1", "把一条边移到 0 和 1"),
  L(
    "For an arrow a → b the difference b − a is a square. Subtract a and divide by this square. All arrows survive. Choose a starting vertex and a step of 1, 2 or 4 in P₇. Compare the two lists. The search uses this symmetry, then filters five-vertex subsets before considering the last two vertices.",
    "若 a → b，则 b − a 是非零平方。把每一点减去 a，再除以这个平方，所有边的方向都会保留。选起点，再选增量 1、2 或 4，比较变换前后的编号。实际搜索利用这种对称性，再借助五元组筛选最后两个顶点。",
  ),
  '<div class="row">' +
    btn("move", L("Change edge", "换一条边")) +
    '<b id="edgeLabel"></b></div><div id="mapped"></div>',
);
$("mapped").insertAdjacentHTML(
  "beforebegin",
  '<div id="edgePicker" class="row"></div>',
);
let turn = 8;
$("move").onclick = () => {
  let a = turn % 7,
    d = [1, 2, 4][turn % 3],
    b = (a + d) % 7;

  $("edgePicker").innerHTML =
    "<div>" +
    range(7)
      .map((x) => `<button aria-pressed="${a === x}">${x}</button>`)
      .join("") +
    "</div><div>" +
    [1, 2, 4]
      .map((x) => `<button aria-pressed="${d === x}">${math("+" + x)}</button>`)
      .join("") +
    "</div>";
  [...$("edgePicker").querySelectorAll("button")].forEach(
    (el, i) =>
      (el.onclick = () => {
        turn = range(21).find(
          (t) =>
            t % 7 === (i < 7 ? i : a) &&
            t % 3 === (i < 7 ? [1, 2, 4].indexOf(d) : i - 7),
        );
        $("move").click();
      }),
  );
  turn++;

  $("edgeLabel").innerHTML = eq`(${a}\to${b})\mapsto(0\to1)`;
  $("mapped").innerHTML = range(7)
    .map(
      (i) =>
        `<span class="${i === a || i === b ? "yes" : ""}">${i}<br>↓<br>${((i - a + 7) * d * d) % 7}</span>`,
    )
    .join("");
};
$("move").click();

lesson(
  "five",
  "12",
  "Five targets, then two more",
  "先选五个点，最后两个点要做什么？",
  prose(
    raw`Fix @A=\{0,1,c,d,e\}@. Test @x@ and @y@ independently against the same list @C@. Call their common predecessors C. For a sixth target x, keep only candidates that beat x.|!@C_x=C\cap N^-(x)@|A pair x,y completes a counterexample only if the two lists are disjoint.|!@C_x\cap C_y=\varnothing\implies |C_x|+|C_y|\le |C|@|If six of eight survive x, at most two survive y. Try y first. Exchanging the two targets means we only need to try first picks leaving at most half the candidates.`,
    raw`把七个目标拆成五个加两个。固定 0 和 1 后再枚举三个点，得到 @A=\{0,1,c,d,e\}@，把共同前驱记作 @C=C(A)@。选第六个目标 @x@ 后，留下的候选者是|!@C_x=C\cap N^-(x)@|再从原名单 @C@ 独立计算 @C_y=C\cap N^-(y)@。如果最后两个目标 @x,y@ 能消灭全部候选者，两份幸存名单就不能有重叠。所以|!@C_x\cap C_y=\varnothing\implies |C_x|+|C_y|\le |C|@|例如名单 1 至 6 和名单 7、8 没有交集，但把后者换成 6、8，编号 6 就能克制全部七个目标。若先选的点从 8 个中留下 6 个，能与它组成反例的另一个点最多留下 2 个。把这两个点对调即可。因此只尝试先选能把名单缩到一半或更少的点，不会漏掉反例。`,
  ),
);
lesson(
  "lastTarget",
  "13",
  "The last target",
  "怎样一次筛掉一批第七点？",
  prose(
    "Suppose fictional IDs 21, 35 and 89 survive. For each, mark 1 for targets it cannot beat. We need a column of ones.",
    "假设第六步后只剩三个候选者，示意编号为 21、35、89。第七点必须让这三者都无法克制它。下面用四个尚未选过的目标作示意。1 表示该行的幸存者无法克制该列的目标，0 表示能克制。",
  ) +
    '<table class="mask">' +
    [
      " · 100 200 300 400",
      "21 1 1 0 1",
      "35 0 1 1 1",
      "89 1 0 0 1",
      L("Intersection", "交集") + " 0 0 0 1",
    ]
      .map(
        (row) =>
          "<tr>" +
          row
            .trim()
            .split(" ")
            .map((v) => "<td>" + v + "</td>")
            .join("") +
          "</tr>",
      )
      .join("") +
    "</table>" +
    prose(
      "Only #400 works. Exclude the six picks. An empty list of seventh targets ends this branch. An empty list of survivors proves failure. If the intersection becomes empty we stop this branch. Bitwise AND checks 64 columns at once. The full run also uses canonical representatives and extra filters. This example explains one filter, not the full coverage proof.",
      "按位与得到 @1101\\land0111\\land1001=0001@。只有 #400 这一列全是 1。选它就能让最后三个候选者全部出局。分清两份名单。共同前驱为空，说明找到了反例。可用的第七点要排除已选六点，若这份名单提前变空，这条分支立即停止。程序把 64 列装进一个机器字，通过一次按位与同时处理 64 列。3947 列只需 62 个这样的字。|实际穷举还比较了同一组点的不同编号方式，并用更多必要条件筛选五元组。这里解释的是其中一条筛选原理。要证明整个搜索没有遗漏，还需逐条论证其余筛选条件和分块覆盖。",
    ),
);
chapter(
  "field",
  "14",
  L("Seven targets among 3947", "在 3947 个顶点中选七个"),
  L(
    "Each dot is a vertex, in numerical order. Add a target to narrow the green set of common predecessors. Tap a dot to toggle it. An eighth pick replaces the oldest. This experiment checks your selection only. The full run recorded 167,953 blocks and 1,025,445,938 five-subset visits.",
    "按编号排列，每个点代表一个顶点。点选目标后，绿色共同前驱逐渐减少，重复点击可取消。选满后再加一点会替换最早的选择。这里仅检查当前选择。完整计算记录了 167,953 个分块和 1,025,445,938 次五元组访问。",
  ),
  '<div class="row">' +
    btn("randomSet", L("Random seven", "随机选七点")) +
    btn("clearSet", L("Clear", "清空")) +
    '<input id="vertex" type="number" min="0" max="3946" value="0">' +
    btn("toggle", L("Toggle ID", "切换编号")) +
    '</div><div class="duo"><canvas id="dots" width="1260" height="1260"></canvas><aside><div id="selected" class="row"></div><div id="remaining"></div></aside></div><div id="ids14"></div>',
  true,
);
$("selected").insertAdjacentHTML(
  "beforebegin",
  `<div class="row">${btn("undoSet", L("Undo", "撤销"))}<output id="dotInfo"></output></div>`,
);
let historySets = [];
$("undoSet").onclick = () => {
  S = historySets.pop();
  plot();
};
$("dots").onpointermove = (e) => {
  let i =
    Math.floor((e.offsetX * 63) / $("dots").clientWidth) +
    63 * Math.floor((e.offsetY * 63) / $("dots").clientHeight);
  $("dotInfo").textContent =
    i >= 3947
      ? ""
      : "#" +
        i +
        " · " +
        (S.includes(i)
          ? L("Target", "目标")
          : S.every((j) => Q.has((j - i + 3947) % 3947))
            ? L("Counter", "共同前驱")
            : L("Eliminated", "已排除"));
};
$("vertex").setAttribute("aria-label", L("Vertex", "顶点编号"));
$("vertex").required = true;
$("vertex").onkeydown = (e) => {
  if (e.key === "Enter") $("toggle").click();
};
let S = [],
  Q = squares(3947);
function toggle(i) {
  if (i >= 0 && i < 3947 && Number.isInteger(i)) {
    historySets.push(S);
    S = S.includes(i) ? S.filter((x) => x !== i) : [...S.slice(-6), i];
    plot();
  }
}
function plot() {
  $("undoSet").disabled = !historySets.length;
  $("dotInfo").textContent = L("Selected ", "已选 ") + S.length + "/7";
  let ctx = $("dots").getContext("2d"),
    C = [];
  ctx.clearRect(0, 0, 1260, 1260);
  for (let i = 0; i < 3947; i++) {
    let ok = S.every((j) => Q.has((j - i + 3947) % 3947));
    if (ok) C.push(i);
    ctx.fillStyle = S.includes(i) ? "#c45820" : ok ? "#076352" : "#d1d9d3";
    ctx.beginPath();
    ctx.arc(
      (i % 63) * 20 + 10,
      Math.floor(i / 63) * 20 + 10,
      ok || S.includes(i) ? 9 : 5,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  $("selected").innerHTML = S.map(
    (i) => `<button class="no" onclick="toggle(${i})">#${i} ×</button>`,
  ).join("");
  $("remaining").innerHTML =
    `<b>${S.length}/7　·　${L("Counters", "共同前驱")} × ${C.length}</b>`;
  $("ids14").innerHTML =
    `<details><summary>${L("Inspect IDs", "查看编号")}</summary>${C.join(", ")}</details>` +
    (S.length === 7
      ? `<a href="?q=3947&picks=${S.join(",")}${lang}#play">${L("Play this selection", "用这七枚开始游戏")} →</a>`
      : "");
}
$("dots").onclick = (e) =>
  toggle(
    Math.floor((e.offsetX * 63) / $("dots").clientWidth) +
      63 * Math.floor((e.offsetY * 63) / $("dots").clientHeight),
  );
$("toggle").onclick = () =>
  $("vertex").reportValidity() && toggle($("vertex").valueAsNumber);
$("clearSet").onclick = () => {
  historySets.push(S);
  S = [];
  plot();
};
$("randomSet").onclick = () => {
  let a = new Set();
  while (a.size < 7) a.add(rand(3947));
  historySets.push(S);
  S = [...a];
  plot();
};
$("randomSet").click();
chapter(
  "layers",
  "15",
  L("Turn arrows back into dice", "怎样把箭头变回骰子？"),
  L(
    "Split the labels into ordered layers, one face per die in each. A higher layer always wins. Of m² comparisons, m(m−1)/2 are automatic wins. Let w count same-layer wins. Swap the two labels in any column and watch both sums and the arrow.",
    "每层给每枚骰子一个面，后一层的点数都大于前一层。m² 次比较中，跨层必胜的有 m(m−1)/2 次，同层再赢 w 次。点击一列交换上下数字，观察面值和及箭头。",
  ),
  '<div id="layersTable" class="row"></div><div id="formula" class="math"></div>',
  true,
);
let layers = [
  [2, 14, 17],
  [7, 10, 16],
];
function layer() {
  let [a, b] = layers,
    w = a.filter((x, i) => x > b[i]).length;
  $("layersTable").innerHTML = a
    .map(
      (x, i) =>
        `<button onclick="swap(${i})">A　${x}<br>⇅<br>B　${b[i]}</button>`,
    )
    .join("");

  $("formula").innerHTML =
    eq`\sum a_i=${a.reduce((x, y) => x + y)}\quad\sum b_i=${b.reduce((x, y) => x + y)}` +
    "<br>" +
    eq`P(A>B)=\frac{3+${w}}9=\frac{${3 + w}}9\quad ${w >= 2 ? "A\\to B" : "B\\to A"}` +
    '<div class="outcomes">' +
    a
      .flatMap((x, i) =>
        b.map(
          (y, j) =>
            `<span class="${x > y ? "yes" : "no"} ${i === j ? "current" : ""}">${math(x + (x > y ? ">" : "<") + y)}</span>`,
        ),
      )
      .join("") +
    '</div><div class="footnote">' +
    L("Outlined cells compare the same layer.", "描边的三个格子是同层比较。") +
    "</div>";
}
function swap(i) {
  [layers[0][i], layers[1][i]] = [layers[1][i], layers[0][i]];
  layer();
}
layer();
$("layersTable").insertAdjacentHTML(
  "afterend",
  '<div class="row">' +
    btn("resetLayers", L("Restore labels", "恢复面值")) +
    "</div>",
);
$("resetLayers").onclick = () => {
  layers = diceSeven
    ? diceSeven.slice(0, 2).map((a) => a.slice())
    : [
        [2, 14, 17],
        [7, 10, 16],
      ];
  layer();
};
chapter(
  "construction",
  "18",
  L("A very small advantage", "微小但严格的优势"),
  L(
    "Each die has 174 pairs of faces and three middle faces. A cyclic shift raises one label in a pair as it lowers the other by the same amount. All 3947 dice have the same mean. With 351 faces per die, the favorite wins 61,601 to 61,606 of the 123,201 possible outcomes.",
    "每枚骰子有 174 对高低面，另有中间三面，共 351 面。循环平移时，一对中一面增加多少，另一面就减少多少，中间三面的和也保持不变。3947 枚骰子的期望因此完全相等。任取两枚，优势方在 123,201 种等可能结果中赢 61,601 至 61,606 次。",
  ),
  '<div class="row">' +
    `<h3 id="sample">${L("Simulate 100,000 games", "模拟十万局")}</h3>` +
    '<output id="empirical"></output></div><p class="note">' +
    L(
      "Die 273 wins only 173 of the 351 aligned comparisons against die 2. Counting all pairs of faces reverses the verdict. Open the atlas to see why.",
      "将面值分别排序，只比较同一列，273 号在 351 列中仅赢 173 列。把所有面值组合都算进去，胜负就反过来了。可以打开图鉴查看具体面值。",
    ) +
    '</p><a href="' +
    atlas(3947, 273, 2) + "&faces=351" +
    '">' +
    L("Inspect dice 273 and 2", "查看 273 号和 2 号") +
    " ↗</a>",
  true,
);

$("sample").parentNode.insertAdjacentHTML(
  "afterend",
  '<div id="trial"></div><div id="trend"></div>',
);
let sampleWins = [];
const trial = transport(
  "trial",
  100,
  (k) => {
    const w = sampleWins[k];
    $("empirical").textContent = k
      ? w.toLocaleString() +
        " / " +
        (k * 1000).toLocaleString() +
        " · " +
        (w / (10 * k)).toFixed(3) +
        "%"
      : "";
    const pts = sampleWins
      .slice(0, k + 1)
      .map((x, i) => [i * 6, 90 - (x - i * 500) / 7]);
    const height =
      Math.max(45, ...sampleWins.map((x, i) => Math.abs(x - i * 500) / 7)) + 10;
    $("trend").innerHTML =
      `<div class="chartRun"><svg preserveAspectRatio="none" style="height:175px" viewBox="0 ${90 - height} 600 ${2 * height}"><path d="M0 90H600" stroke="#b44721" stroke-dasharray="5 4"/><polyline fill="none" stroke="#076352" stroke-width="1.5" vector-effect="non-scaling-stroke" points="${pts.join(" ")}"/></svg><div><b>${L("Win", "领先")}</b><b>${L("Lose", "落后")}</b></div></div><div class="footnote">${L("Wins above half · 1,000 trials per step", "累计胜局减去总局数的一半 · 每步 1,000 局")}　${w - k * 500}</div>`;
  },
  75,
);
function sampleRun() {
  sampleWins = [0];
  let n = 0;
  for (let i = 1; i <= 100000; i++) {
    n += Math.random() < 61601 / 123201;
    if (i % 1000 === 0) sampleWins.push(n);
  }
  trial.jump(0);
}
$("trend").after($("empirical"));
sampleRun();
$("trial").querySelector("button").onclick = sampleRun;
document.querySelectorAll("section>p").forEach((e) => {
  if (!e.querySelector(".katex")) typeset(e);
});
$("pick")
  .querySelector(".bench")
  .insertAdjacentHTML(
    "afterend",
    '<p id="pickNote" class="note">' +
      L(
        "Why do I always pick the die just before yours in the cycle? Count the nine possible outcomes below.",
        "为什么你选 A，我就选 C？把 C 和 A 的面值两两配对，数一数下面九个格子就知道了。",
      ) +
      "</p>",
  );
$("cycle").querySelector("#edge2").click();
$("construction")
  .querySelector(".bench")
  .insertAdjacentHTML(
    "beforeend",
    '<div class="footnote">' +
      L(
        "The simulation uses the exact win probability. The dashed line represents a tie.",
        "模拟使用这条边的精确胜率，虚线代表双方累计胜局相等。",
      ) +
      "</div>",
  );

function rewrite(id, en, cn) {
  $(id).querySelector("p").outerHTML = prose(en, cn);
}
rewrite(
  "witness",
  raw`Seven opponents pick first in an eight-player game. To show @a(7)\ge3947@ we must rule out every smaller eligible Paley order. List all prime powers @7\le q<3947@ with @q\equiv3\pmod4@. There are 277 primes and five higher powers. Each of the 282 orders needs just one failing set of seven.|For @q=3847@, start with all vertices. Keep only those pointing to each successive target. The last target removes all 37 survivors. Change the order below to see its witness.|For extension fields we compute with polynomials. Ordinary arithmetic modulo 27 would give @3\cdot9=0@ with two nonzero factors.`,
  raw`这是八人游戏，前七人选骰子，第八人要找到能分别克制他们的那一枚。我们要证明 @a(7)\ge3947@，先排除所有更小的候选 Paley 竞赛图。|至少要有七个目标。列出 @7\le q<3947@ 中满足 @q\equiv3\pmod4@ 的所有素数幂，得到 277 个素数和下方五个高次幂。282 数的是候选阶数。每一阶只需找出一组没有共同前驱的七个目标，就能否定这一阶的 @S_7@。|以 @q=3847@ 为例。从全部顶点出发，每加一个目标，只留下能指向它的顶点。最后一个目标让剩余 37 个全部出局。切换阶数，可以查看对应的反例。|五个扩域用多项式做运算。以 27 阶为例，直接对 27 取模会得到 @3\cdot9=0@，域中两个非零元素的乘积不可能为零。`,
);
rewrite(
  "symmetry",
  raw`At 3947 we must rule out every failure. Pick any arrow @a\to b@ among seven targets. Subtract @a@ everywhere. Differences stay unchanged. Divide by the nonzero square @b-a@. A square stays a square, and multiplying back proves the converse.|This reversible map @T@ preserves all arrows, including those from outside the seven. Thus @C(T(S))=T(C(S))@. Any failure maps to a failure containing 0 and 1. We need only choose five more.|!@\binom{3947}{7}\longrightarrow\binom{3945}{5}@|Try @1\to5@ modulo 7. Dividing by 4 means multiplying by 2, so @T(x)=2(x-1)@. Both parameters are now fixed.`,
  raw`到了 3947 阶，要排除所有反例。从七个目标中任选一条边 @a\to b@。先让所有编号减去 @a@，两点之差不变，起点变成 0。再除以非零平方 @b-a@，终点变成 1。平方除以平方还是平方，乘回去也成立。|这个变换 @T@ 可以逆转。图中所有箭头都保留，包括从七点以外指向七点的箭头。因此 @C(T(S))=T(C(S))@，原来没有共同前驱，换完编号仍然没有。只需检查含 0 和 1 的集合，再从剩下的点里选五个。|!@\binom{3947}{7}\longrightarrow\binom{3945}{5}@|在下方模 7 的例子中选 @1\to5@。因为 @4\cdot2\equiv1\pmod7@，除以 4 就是乘以 2。于是 @T(x)=2(x-1)@。平移量和倍数都已确定，第三个点不能再随意指定。`,
);
beforeLab(
  "field",
  "Picking 0 through 6 leaves 31 candidates. Halving seven times predicts about 31. The same estimate gives 30 at 3847, where a failure exists. What matters is the minimum over all choices. The recorded search found no failure.",
  "依次选择 0 到 6，剩余人数依次为 1973、986、493、243、127、63、31。如果每次大约减半，就会剩下 @3947/2^7\\approx31@ 个。可是同样估算 3847 阶也会剩约 30 个，第 10 节却找到了一个也不剩的例子。真正要控制的是所有选法中的最小值。项目记录的穷举没有发现失败的七元组。",
);
$("clearSet").insertAdjacentHTML(
  "beforebegin",
  btn("exampleSet", L("Try 0–6", "选取 0 至 6")),
);
$("exampleSet").onclick = () => {
  historySets.push(S);
  S = range(7);
  plot();
};
$("exampleSet").click();
beforeLab(
  "layers",
  "For A = (2,14,17) and B = (7,10,16), 14 beats 7 and 17 beats 7 and 10. Three automatic wins cancel three losses. A wins two of the three diagonal cells. In general the majority of layer orders determines the arrow. Equal sums are a separate constraint.",
  "看原来的两枚骰子 @A=(2,14,17)@ 和 @B=(7,10,16)@。面值和都是 33。跨层时，14 胜 7，17 胜 7 和 10，恰好三胜。反方向也恰好三负。只剩对角线上的三次同层比较，A 赢两次，所以共赢五次。|一般地，从最低层到最高层，自动获胜的次数依次为 @0,1,\\ldots,m-1@。把下面公式与 @1/2@ 比较，就得到 @w>m/2@ 这个条件。每层都是全体骰子的一个排列。只要每对骰子在多数层中的先后顺序符合箭头，就实现了整张竞赛图。面值和相等还要另行保证。",
);
beforeLab(
  "construction",
  "Die 273 beats die 2 by just one outcome, with 61,601 wins and 61,600 losses. In 100,000 trials its expected win count is about 50,000.406, with a standard deviation of about 158. Either die can easily lead in the simulation.",
  "273 号对 2 号有 61,601 种胜局、61,600 种负局，只差一种结果。掷十万局，273 号的期望胜局数约为 50,000.406，标准差却约为 @\\sqrt{100000/4}\\approx158@ 局。模拟时，双方都有可能领先。",
);
// Two rankings per edge. A gap at the top of the final ranking makes the sums unequal.
{
  const ids = range(7),
    edges = ids.flatMap((a) => [1, 2, 4].map((d) => [a, (a + d) % 7]));
  const rankings = edges.flatMap(([a, b]) => {
    const rest = ids.filter((i) => i !== a && i !== b);
    return [
      [a, b, ...rest],
      [...rest.reverse(), a, b],
    ];
  });
  const faces = ids.map((i) =>
    rankings.map(
      (r, j) => 7 * j + 7 - r.indexOf(i) + (j === 41 && r[0] === i ? 1 : 0),
    ),
  );
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const balanced = faces.map((f, i) => [
    ...f,
    296 + 2 * i,
    6812 - sum(f) - 296 - 2 * i,
  ]);
  function check(rows) {
    return edges
      .map(([a, b]) => {
        const wins = sum(
          rows[a].map((x) => rows[b].filter((y) => x > y).length),
        );
        return `<span>${math(a + "\\to " + b)}　${wins}/${rows[a].length ** 2}</span>`;
      })
      .join("");
  }
  function add(id, n, title, body) {
    const el = document.createElement("section");
    el.id = id;
    el.innerHTML =
      `<small>${n}　/　${L("Construction", "构造")}</small><h2>${title}</h2>` +
      body;
    $("construction").before(el);
  }
  function table(rows) {
    return (
      '<div class="facesList">' +
      rows
        .map(
          (f, i) =>
            `<div><b>#${i}</b><span>${f.join(" · ")}</span><strong>Σ ${sum(f)}</strong></div>`,
        )
        .join("") +
      "</div>"
    );
  }
  add(
    "rankings",
    16,
    L("From 21 arrows to seven dice", "从 21 条箭头造出七枚骰子"),
    prose(
      raw`Return to the graph in section 5. Each vertex beats the vertices 1, 2 and 4 steps ahead modulo 7. Here is a longer construction that works for any tournament.|Start with @0\to1@. Read each row from strongest to weakest. Put 0 ahead of 1 twice. Move the other five from the end to the front and reverse their order. Every other pair splits the vote, even a pair like 0 and 3.`,
      raw`回到第 05 节的七顶点图。每个编号向前数 1、2、4 步就是它能克制的三个点，超过 6 就绕回 0。我们重新造一套面数较多的骰子，看看怎样逐条实现任意竞赛图的箭头。|先做 @0\to1@。每行从强到弱排列。两行里都让 0 排在 1 前面。其余五点从队尾移到队首，同时反转顺序。看看 0 和 3，再看看 2 和 3，都会各赢一次。只有 0 对 1 连赢两次。`,
    ) +
      `<div class="bench"><div id="rankButtons" class="rankButtons"></div><div id="rankRows"></div></div>` +
      prose(
        raw`Each layer gives its seven labels to the dice in descending order. Die 0 starts with 7 and 9. Follow each ID across the rankings to collect the faces. Across 21 pairs of rows every arrow wins @2+20=22@ of 42 layers, hence @P=(861+22)/1764=883/1764@.|Each vertex wins three edges, loses three and occupies complementary ranks in the other 15 pairs. Consecutive labels would give every die a total of 6195. We deliberately replace 294 with 295 in the last layer. No comparison changes. Which sum increases?`,
        raw`第一层把 7 到 1 从左往右发，第二层发 14 到 8。追踪 #0，它先拿到 7，再拿到 9。对每条边都这样做两层，按编号收集数字就得到下面七枚骰子。每条边在自己的两层赢两次，在另外 20 对排列里各赢一次，所以同层赢 @2+20=22@ 次，超过 42 层的一半。|!@P=\frac{861+22}{1764}=\frac{883}{1764}@|如果按连续整数发，每枚骰子的面值和都是 6195。每个点都赢三条边、输三条边，在其余 15 对排列中位置互补。为了看清排名和面值和的区别，我们特意把最后一层的最大值 294 改成 295。所有比较结果都不变。哪一枚多了 1？`,
      ) +
      `<details open><summary>${L("Seven dice · 42 faces", "七枚骰子 · 每枚 42 面")}</summary>${table(faces)}</details>`,
  );
  function showRank(k) {
    $("rankButtons").innerHTML = edges
      .map(
        ([a, b], j) => `<button aria-pressed="${j === k}">${a} → ${b}</button>`,
      )
      .join("");
    [...$("rankButtons").children].forEach(
      (b, i) => (b.onclick = () => showRank(i)),
    );
    $("rankRows").innerHTML = [2 * k, 2 * k + 1]
      .map(
        (j) =>
          `<p>${L("Layer ", "第 ")}${j + 1}${L("", " 层")}</p><div class="rankLine">${rankings[j].map((i) => `<span class="${i === edges[k][0] ? "yes" : i === edges[k][1] ? "no" : ""}">#${i}<b>${faces[i][j]}</b></span>`).join("")}</div>`,
      )
      .join("");
  }
  showRank(0);
  add(
    "equalSums",
    17,
    L("Equal sums, unchanged arrows", "怎样调平面值和，保留所有箭头？"),
    prose(
      raw`Die #5 totals 6196. The others total 6195. Add two layers above 295. Give die @i@ the label @296+2i@, then give it exactly enough to reach 6812. For #5 that means @6812-6196-306=310@.|The first labels rise by two. The old sums differ by at most one, so the second labels strictly decrease. Even the smallest exceeds 308. Each pair wins once in these two layers.`,
      raw`#5 的面值和是 6196，其余六枚都是 6195。在 295 上方再加两层。第一层给第 @i@ 枚分配 @296+2i@。第二层补足到 6812。例如 #5 先拿 306，再拿 @6812-6196-306=310@。|为什么可行？第一层每次增加 2，原来的和最多相差 1，补足的数字就一定严格递减。选择 6812 是为了让最后一层最小值 309 也高于前一层。两层排名恰好相反，任意两枚各赢一次。`,
    ) +
      `<div class="bench balanceTable">${[L("Die", "编号"), L("Old sum", "原和"), "+ 43", "+ 44", L("Sum", "新和")].map((t) => `<b>${t}</b>`).join("")}${balanced.map((f, i) => [`#${i}`, sum(faces[i]), ...f.slice(-2), sum(f)].map((t) => `<span>${t}</span>`).join("")).join("")}</div>` +
      prose(
        raw`Now each die has expectation @6812/44@. The majority survives because|!@w+1>\frac{m+2}{2}\iff w>\frac m2@|The probability changes to @969/1936@. Below we count all face pairs directly.`,
        raw`现在每枚骰子的期望都等于 @6812/44@。同层胜数增加 1，总层数增加 2，多数关系保持不变。|!@w+1>\frac{m+2}{2}\iff w>\frac m2@|箭头方向保留了，胜率却变成 @969/1936@。下面用实际面值逐对计数，左右两列分别列出调整前后的胜场数与总场数。`,
      ) +
      `<details><summary>${L("Check all 21 arrows · before and after", "核对全部 21 条箭头 · 调整前后")}</summary><div class="verifyEdges"><div>${check(faces)}</div><div>${check(balanced)}</div></div></details>`,
  );
}
$("result").before($("field"));
$("toc").innerHTML = Array.from(document.querySelectorAll("main section"))
  .map((el) => {
    const no =
      el
        .querySelector("small")
        ?.textContent.trim()
        .match(/^[0-9]{2}/)?.[0] || "";
    return (
      '<a href="#' +
      el.id +
      '">' +
      no +
      "　" +
      el.querySelector("h2").textContent +
      "</a>"
    );
  })
  .join("");
$("toc").onclick = () => ($("toc").parentElement.open = false);
document
  .querySelectorAll(".keys")
  .forEach((group) =>
    [...group.children].forEach((b, i) => (b.innerHTML = icon(i))),
  );
