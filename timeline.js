// The top of the page: the portrait's pile of cards, and the career timeline that one of them opens into.
// Loaded before app.js, which calls mountTimeline(site) once the header is on the page.
const still = matchMedia("(prefers-reduced-motion: reduce)");
const clampN = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const narrow = () => innerWidth <= 800;

const contactHtml = (email) => `<button class="contact" type="button" data-email="${email}"><span class="contact-icon">${ICONS.mail}${ICONS.copy}${ICONS.check}</span><span class="contact-label"><span class="is-idle">Get in touch</span><span class="is-address" aria-hidden="true">${email}</span><span class="is-done" aria-hidden="true">Copied</span></span></button>`;

function wireContact(root) {
  const b = root.querySelector(".contact");
  let timer;
  b.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") b.classList.add("is-open"); });
  b.addEventListener("pointerleave", () => { b.classList.remove("is-open"); });
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.email); } catch {
      // No clipboard here: leave the address showing so it can be read.
      b.classList.add("is-open"); return;
    }
    b.classList.add("is-copied");
    clearTimeout(timer);
    timer = setTimeout(() => b.classList.remove("is-copied"), 1600);
  });
}

function mountTimeline(site) {
  const el = document.createElement("div");
  el.className = "top trip2 tl";
  const T = escapeHtml, NS = "http://www.w3.org/2000/svg";
  const INK = [23, 25, 27], PALE = [240, 243, 243], CYAN = [117, 251, 253], WHITE = [255, 255, 255], PINK = "#ec537a";
  const starOf = (tip, dip) => Array.from({ length: 11 }, (_, k) => {
    const a = (126 + k * 36) * Math.PI / 180, r = k % 2 ? dip : tip;
    return [80 + Math.cos(a) * r, 53.5 + Math.sin(a) * r].map((n) => n.toFixed(1)).join(" ");
  });
  // The cord rounds the corners off, so the pink inside is a little blunter than the star it follows.
  const star = starOf(50, 24), starFill = starOf(48.2, 25.2);

  const bar = (a, b, y) => `L ${a} 94 L ${a} ${y} L ${b} ${y} L ${b} 94 `;
  // A fat, soft 10. Each digit is one loop that leaves the axis and comes back to the same spot.
  const one10 = "30.3 94 C 38.5 94 42.5 89 42.5 80 L 42.5 25.8 C 42.5 16.5 37 11 28.2 11 C 22.5 11 17 13.5 12.7 16.5 L 2.7 22.9 C -0.5 25 -2 27.5 -2 30.5 C -2 35.5 1.5 38.7 6.5 38.7 C 9 38.7 11 37.8 13 36.7 L 18.1 33.7 L 18.1 80 C 18.1 89 22 94 30.3 94";
  const zero10 = "85.4 94 C 106 94 119.4 77 119.4 54 L 119.4 51 C 119.4 27 106 10.7 85.4 10.7 C 65 10.7 51.5 27 51.5 51 L 51.5 54 C 51.5 77 65 94 85.4 94";
  const hole10 = "M85.4 30C91.6 30 94.400 39 94.400 52.600S91.600 75.300 85.400 75.300 76.400 66 76.400 52.600 79.200 30 85.400 30z";
  // Drawings use a 200 by 100 box standing on the axis (y = 94). The arrow rests at x = 178.
  // Years and words come from content/site.json, in the same order.
  const drawings = [
    { bg: PALE, fg: INK, cord: CYAN, start: 40, ink: "L 178 94" },
    { bg: INK, fg: PALE, cord: CYAN, start: -16,
      ink: "C 8 94 -14 8 10 12 C 50 26 110 26 146 12 C 172 6 146 94 178 94", art: [["loko2", 8, 48], ["haha", 53, 38], ["mush", 86, 31], ["loko1", 109, 44]] },
    { bg: CYAN, fg: INK, cord: WHITE, start: -8, ink: `L ${one10} L ${zero10} L 178 94`,
      fill: `<path fill="#17191b" d="M${one10.replace("L 18.1 33.7 L", "L 16.9 34.4 L 18.1 35.3 L")}z"/><path fill="#17191b" fill-rule="evenodd" d="M${zero10}z${hole10}"/><path class="hole" d="${hole10}"/><path class="hole in" d="${hole10}"/>
        <path class="hot spin" d="M140 25h4q3.400 0 3.400 3.400v8.200q0 1 1 1h8.200q3.400 0 3.400 3.400v4q0 3.400-3.400 3.400h-8.200q-1 0-1 1v8.200q0 3.400-3.400 3.400h-4q-3.400 0-3.400-3.400v-8.200q0-1-1-1h-8.200q-3.400 0-3.400-3.400v-4q0-3.400 3.400-3.400h8.200q1 0 1-1v-8.200q0-3.400 3.400-3.400z" fill="${PINK}" stroke="#17191b" stroke-width="1.200" stroke-linejoin="round"/>` },
    { bg: PALE, fg: INK, cord: CYAN, start: -8,
      ink: `L 80 94 L 80 42 L 2 42 L 2 94 L 80 94 ${bar(92, 107, 72)}${bar(114, 129, 52)}${bar(136, 151, 24)}L 178 94`,
      fill: `<rect x="2" y="42" width="78" height="52" rx="5" fill="#17191b"/><g class="hot pop"><rect x="10" y="53" width="13" height="10" rx="2" fill="${PINK}"/><path d="M10 58h13M16.500 53v10" stroke="#17191b" stroke-width=".7"/></g><g class="hot pop" fill="none" stroke="#fff" stroke-width="1.300" stroke-linecap="round"><path d="M62 53q3 4 0 8M66 51q5 6 0 12M70 49q7 8 0 16"/></g><g fill="#fff">${[10, 25, 40, 55].map((x) => [0, 3, 6, 9].map((d) => `<circle cx="${x + d + 1}" cy="74" r="1"/>`).join("")).join("")}</g><rect x="10" y="82" width="24" height="2.600" rx="1.300" fill="#75fbfd"/><path fill="#17191b" d="M92 72h15v22H92zM114 52h15v42h-15z"/><path fill="${PINK}" d="M136 24h15v70h-15z"/>` },
    { bg: INK, fg: PALE, cord: CYAN, start: -8,
      ink: "L 50 94 L 50 2 L 6 2 L 6 94 L 156 94 L 156 22 L 62 22 L 62 94 L 178 94",
      fill: `<rect x="6" y="2" width="44" height="92" rx="5" fill="#fff"/><rect x="21" y="7" width="14" height="3" rx="1.500" fill="#17191b"/><rect x="11" y="15" width="34" height="27" rx="3.500" fill="#75fbfd"/><image class="hot wag" href="assets/timeline/fly.webp" x="13" y="17" width="30" height="22"/><rect x="11" y="47" width="22" height="3.400" rx="1.700" fill="#17191b"/><rect x="11" y="53" width="32" height="2.200" rx="1.100" fill="#c9cfd0"/><rect x="11" y="57.500" width="26" height="2.200" rx="1.100" fill="#c9cfd0"/><g class="hot pop"><rect x="11" y="76" width="34" height="9.500" rx="4.750" fill="${PINK}"/><path d="M23 80.700h10" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/></g>
        <g transform="translate(.62 2.54) scale(.959 .973)"><rect x="64" y="20" width="98" height="74" rx="5" fill="#fff"/><path d="M64 33h98" stroke="#dfe4e4"/><g fill="#c9cfd0"><circle cx="71" cy="27.500" r="1.500"/><circle cx="76" cy="27.500" r="1.500"/><circle cx="81" cy="27.500" r="1.500"/></g><rect x="70" y="39" width="20" height="6" rx="2" fill="#75fbfd"/><g fill="#dfe4e4"><rect x="70" y="50" width="17" height="2.400" rx="1.200"/><rect x="70" y="57" width="14" height="2.400" rx="1.200"/><rect x="70" y="64" width="18" height="2.400" rx="1.200"/><rect x="70" y="71" width="12" height="2.400" rx="1.200"/></g><rect x="97" y="39" width="26" height="4" rx="2" fill="#17191b"/><path d="M97 80C106 80 106 66 114 67S124 74 131 62 143 56 153 47V86H97z" fill="#ffdbe4"/><path d="M97 80C106 80 106 66 114 67S124 74 131 62 143 56 153 47" fill="none" stroke="${PINK}" stroke-width="2.200" stroke-linecap="round"/></g>` },
    { bg: CYAN, fg: INK, cord: WHITE, start: -8,
      ink: `${star.map((s) => `L ${s}`).join(" ")} L 178 94`,
      fill: `<path fill="${PINK}" d="M${starFill.join("L")}z"/><text class="hot pop" x="80" y="63" text-anchor="middle" font-size="24" font-weight="700" letter-spacing="-1.300" fill="#17191b">5.0</text>` },
  ];
  const stops = site.timeline.map((words, i) => ({ ...drawings[i], ...words }));
  const N = stops.length, digits = "0123456789".split("").concat("0").map((d) => `<i>${d}</i>`).join("");
  el.innerHTML = `
    <div class="view">
      ${stops.map((s) => `<svg class="lay under" aria-hidden="true"><g class="fill">${s.fill || ""}</g></svg>`).join("")}
      <canvas aria-hidden="true"></canvas>
      ${stops.map((s, i) => `<section class="lay words">
        ${(s.art || []).map(([n]) => `<span class="hung"><img src="assets/timeline/${n}.webp" alt=""></span>`).join("")}
        ${i ? `<div class="copy2"><h2>${i === 2 ? '<span class="sr">10+ </span>' : ""}${T(s.title)}</h2><p>${T(s.text)}</p></div>` : `<div class="lead"><p>${T(site.tagline)}</p>${site.intro ? `<p>${T(site.intro)}</p>` : ""}</div><h1>${T(site.name).replace(/^(\S+) (.+)$/, "<span>$1</span> <span>$2</span>")}</h1>`}</section>`).join("")}
      <div class="fly air" aria-hidden="true"><span class="flip"><img src="assets/timeline/fly-body.webp" alt=""><img src="assets/timeline/fly-wings.webp" class="wings" alt=""><img src="assets/timeline/fly-hat.webp" class="hat" alt=""></span></div>
      <div class="year" aria-hidden="true">${`<span><b>${digits}</b></span>`.repeat(4)}</div><span class="hint" aria-hidden="true">Drag the arrow</span>
      <div class="ghost" aria-hidden="true"><svg viewBox="-16 -16 36 32" width="36" height="32"><path d="M14 0-8-10-4.500 0-8 10z" stroke-width="3.500" stroke-linejoin="round"/></svg><span></span></div>
    </div>
    <div class="reel" tabindex="-1"><div style="width:${N * 100}%;height:100%;display:flex">${stops.map(() => '<i class="snap"></i>').join("")}</div></div>
    <div class="grip-a" role="slider" tabindex="0" aria-label="Timeline" aria-valuemin="${stops[0].year}" aria-valuemax="${stops[N - 1].year}"></div>
    <strong class="mini" aria-hidden="true">${T(site.name)}</strong>${contactHtml(T(site.email))}
    <nav class="line-nav" aria-label="Timeline stops"><svg class="goo" aria-hidden="true"><rect y="5" height="34" rx="10"/><rect y="5" height="34" rx="10"/></svg>${stops.map((s) => `<button type="button">${s.tab}</button>`).join("")}</nav>
    <button type="button" class="fold" aria-expanded="true"><span>Close timeline</span><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.500 6 8 10.500 12.500 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  wireContact(el);
  const $$ = (q) => [...el.querySelectorAll(q)], one = (q) => el.querySelector(q);
  const reel = one(".reel"), canvas = one("canvas"), ctx = canvas.getContext("2d"), handle = one(".grip-a"), pill = one(".year"), hint = one(".hint");
  const bug = one(".fly"), flip = one(".flip"), mini = one(".mini"), wheels = $$(".year b");
  const unders = $$(".under"), words = $$(".words"), fills = $$(".fill"), tabs = $$(".line-nav button"), hung = $$(".hung");
  const ghost = one(".ghost"), ghostText = one(".ghost span"), hots = $$(".under .hot");
  // The 3D fly takes over from the drawing once it has loaded; without WebGL the drawing stays. It is made only when the timeline is about to open.
  let fly3 = null, asked = false, way = 1, eyeing = false, look = () => {};
  const box3 = document.createElement("div"); box3.className = "fly3"; bug.append(box3);
  const wakeFly = () => {
    if (asked) return; asked = true;
    import(new URL("assets/mosca/mosca.js", document.baseURI)).then(({ criarMosca }) => criarMosca(box3, { cena: "flying", truques: false }))
      .then((m) => { fly3 = m; bug.classList.add("is-3d"); run(); }).catch((e) => { asked = false; console.error("3D fly:", e); });
  };
  // Its files come in once the page is idle, so that it is ready to fly in with the arrow.
  if (!navigator.connection?.saveData) addEventListener("load", () => (self.requestIdleCallback || setTimeout)(() => {
    for (const f of ["mosca.js", "mosca.bin"]) { const url = new URL(`assets/mosca/${f}`, document.baseURI); (f.endsWith(".js") ? import(url) : fetch(url).then((r) => r.arrayBuffer())).catch(() => {}); }
  }));
  {
    // With the mouse on it, it turns to look at whoever is there. Leaving takes a little more distance than arriving, so it never flickers.
    let at = null, from = 0, poked = null;
    look = () => {
      if (!fly3) return;
      const b = box3.getBoundingClientRect(), g = eyeing ? 0.5 : 0.4;
      eyeing = Boolean(at) && !pull && Boolean(fold.to) && Math.hypot((at.x - b.left - b.width / 2) / (b.width * g), (at.y - b.top - b.height / 2) / (b.height * g)) < 1;
      fly3.encara = eyeing; if (eyeing) reel.style.cursor = "pointer";
    };
    el.addEventListener("pointermove", (e) => { at = e.pointerType === "mouse" && !e.buttons && !e.target.closest(".grip-a, button") ? { x: e.clientX, y: e.clientY } : null; look(); });
    el.addEventListener("pointerleave", () => { at = null; look(); });
    // The scroller lies on top, so a click on the fly is found by asking the fly.
    reel.addEventListener("pointerdown", (e) => { from = e.clientX; }, true);
    reel.addEventListener("click", (e) => {
      if (!fly3 || Math.abs(e.clientX - from) > 5) return;
      // The second click of a pair puts it back in shape instead of poking it again. The first one may have moved the piece away, so only the place counts.
      if (poked && e.timeStamp - poked.t < 420 && Math.hypot(e.clientX - poked.x, e.clientY - poked.y) < 26) { poked = null; fly3.desentorta(); e.stopImmediatePropagation(); return; }
      const b = fly3.canvas.getBoundingClientRect(), piece = fly3.pecaEm(e.clientX - b.left, e.clientY - b.top, 6);
      poked = piece ? { t: e.timeStamp, x: e.clientX, y: e.clientY } : null;
      if (piece) { fly3.cutuca(piece); e.stopImmediatePropagation(); }
    }, true);
  }
  const STEP = 5;
  // The mouse over the scene, and the spot on the cord it is pulling.
  let mouse = null, lean = 0, leanTo = 0, bandDir = 0, onArrow = false;
  const pluck = { x: 0, y: 0, dx: 0, dy: 0, vx: 0, vy: 0, tx: 0, ty: 0, held: false };
  let W = 0, H = 0, ground = 0, restX = 0, X = [], Y = [], ends = [0], joints = [0], len = 0, ang = 0, fx = 0, fy = 0, swing = 0, swingV = 0, lastP = 0, ping = 1, near = 0, grow = 0, growV = 0;
  let raf = 0, last = 0, active = false, on = -1, dpr = 1, touched = false, pull = null, home = () => {};

  const build = () => {
    W = reel.clientWidth; H = reel.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    const small = narrow(), probe = document.createElementNS(NS, "path"), rawX = [], rawY = [];
    ground = small ? 306 : Math.round(H - 142);
    const k = small ? Math.min((W - 40) / 186, 2.1) : Math.min(W * 0.62 / 200, (ground - 84) / 94);
    const ox = small ? W - 34 - 178 * k : W - 76 - 178 * k, oy = ground - 94 * k;
    restX = ox + 178 * k; ends = [0]; joints = [];
    const measure = (d, first) => {
      probe.setAttribute("d", d); const total = probe.getTotalLength();
      for (let q = first ? 0 : STEP; q <= total; q += STEP) { const pt = probe.getPointAtLength(q); rawX.push(pt.x); rawY.push(pt.y); }
    };
    stops.forEach((s, i) => {
      const px = (u) => i * W + ox + u * k, py = (u) => oy + u * k, x0 = i ? (i - 1) * W + restX : -30, x1 = px(s.start);
      measure(`M ${x0} ${ground} L ${x1} ${ground}`, !i); joints.push(rawX.length - 1);
      measure(`M ${x1} ${ground} ` + s.ink.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, c) => `${px(+a)} ${py(+c)}`)); ends.push(rawX.length - 1);
      fills[i].setAttribute("transform", `translate(${ox} ${oy}) scale(${k})`);
      Object.assign(s, { k, ox, oy });
    });
    const R = small ? 1 : 2; X = []; Y = [];
    for (let q = 0; q < rawX.length; q++) {
      let a = 0, c = 0, n = 0;
      for (let j = Math.max(0, q - R); j <= Math.min(rawX.length - 1, q + R); j++) { a += rawX[j]; c += rawY[j]; n++; }
      X.push(a / n); Y.push(c / n);
    }
    hung.forEach((h, q) => {
      const [, u, w] = stops[1].art[q], cx = W + ox + (u + w / 2) * k; let best = joints[1];
      for (let j = joints[1]; j <= ends[2]; j++) if (Math.abs(X[j] - cx) < Math.abs(X[best] - cx) && Y[j] < ground - 40) best = j;
      h.style.left = `${cx - W - w * k / 2}px`; h.style.top = `${Y[best] - 5}px`; h.style.width = `${w * k}px`;
    });
  };
  const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
  const css = (c, o = 1) => `rgb(${c.join(" ")} / ${o})`;
  // Along the axis for the first part of a move, then into the drawing.
  const TURN = 0.6;
  const lenAt = (p) => { const i = Math.min(N - 2, Math.floor(p)), f = p - i, a = ends[i + 1], j = joints[i + 1], b = ends[i + 2]; return f < TURN ? lerp(a, j, f / TURN) : lerp(j, b, (f - TURN) / (1 - TURN)); };
  const progress = () => { // where the arrow is, in stops; the drawing itself takes no time
    if (len <= ends[1]) return 0;
    let i = 1; while (i < N - 1 && len > ends[i + 1]) i++;
    return i - 1 + (len < joints[i] ? clampN((len - ends[i]) / (joints[i] - ends[i]), 0, 1) * 0.72 : 0.72 + 0.28 * clampN((len - joints[i]) / (ends[i + 1] - joints[i]), 0, 1));
  };
  const yearAt = (p) => { const i = clampN(Math.floor(p), 0, N - 2); return lerp(stops[i].year, stops[i + 1].year, clampN(p - i, 0, 1)); };

  const paint = (left, cord, fg, ax, ay, poly, shown = 1, slim = 1) => {
    // Bold on the card, slim on the open timeline.
    const small = narrow(), out = small ? lerp(8.5, 5, slim) : lerp(12, 6, slim), inn = small ? lerp(5, 3.2, slim) : lerp(7.5, 4, slim), PX = poly ? poly.x : X, PY = poly ? poly.y : Y, tip = poly ? poly.x.length - 1 : clampN(Math.floor(len), 0, X.length - 1);
    if (poly) left = 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.globalAlpha = shown;
    // The axis ahead, waiting.
    ctx.strokeStyle = css(fg, 0.3); ctx.lineWidth = 2; ctx.setLineDash([2, 7]); ctx.beginPath(); ctx.moveTo(-left % 9, ground); ctx.lineTo(W, ground); ctx.stroke(); ctx.setLineDash([]);
    // Ruler: a tick a quarter, a label a year. Ticks stand up as the arrow passes.
    ctx.font = `600 ${small ? 12 : 13}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "top";
    const y0 = ground + (small ? 12 : 15);
    for (let i = Math.max(0, Math.floor((left - restX) / W)); i < N - 1 && i * W + restX < left + W + 40; i++) {
      const span = stops[i + 1].year - stops[i].year, per = span === 1 ? 12 : span === 2 ? 8 : 4, count = span * per;
      for (let q = i ? 1 : 0; q <= count; q++) {
        const sx = i * W + restX + (q / count) * W - left; if (sx < -30 || sx > W + 30) continue;
        const major = q % per === 0, d = (sx - ax) / 60, m = mouse && bandDir ? (sx - mouse.x) / 46 : 9, lift = Math.max(Math.exp(-d * d), 1.5 * Math.exp(-m * m));
        ctx.strokeStyle = css(fg, major ? 0.95 : Math.min(1, 0.38 + lift * 0.5)); ctx.lineWidth = major ? 2.5 : 1.5;
        ctx.beginPath(); ctx.moveTo(sx, y0); ctx.lineTo(sx, y0 + (major ? 13 : 7) + lift * 9); ctx.stroke();
        if (major && Math.abs(sx - ax) > 50) { ctx.fillStyle = css(fg, 0.75); ctx.fillText(stops[i].year + q / per, sx, y0 + 20 + (m < 3 && m > -3 ? 9 * Math.exp(-m * m) : 0)); }
      }
    }
    // Before the first date the ruler simply starts.
    for (let sx = restX - left - W / 12; sx > -10; sx -= W / 12) { ctx.strokeStyle = css(fg, 0.3); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx, y0); ctx.lineTo(sx, y0 + 7); ctx.stroke(); }
    // While it draws, the arrow stays tied to its date.
    if (!poly && ground - ay > 14) { ctx.strokeStyle = css(fg, 0.6); ctx.lineWidth = 1.5; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(ax, ay + 18); ctx.lineTo(ax, y0 + 16); ctx.stroke(); ctx.setLineDash([]); }

    ctx.globalAlpha = 1;
    const bent = Math.hypot(pluck.dx, pluck.dy) > 0.15, reach = small ? 50 : 78;
    const trace = (a, b, lap = 0) => {
      ctx.beginPath();
      for (let j = a; j <= b; j++) {
        let x = PX[j], y = PY[j];
        if (bent) {
          const d = ((x - pluck.x) ** 2 + (y - pluck.y) ** 2) / reach ** 2;
          if (d < 6) { const w = Math.exp(-d * 1.6) * Math.min(1, (tip - j) / 14); x += pluck.dx * w; y += pluck.dy * w; }
        }
        // The pieces overlap by a hair: enough to hide the joint, too little to darken it.
        if (j === a && lap && a) { const hx = PX[j] - PX[j - 1], hy = PY[j] - PY[j - 1], h = lap / (Math.hypot(hx, hy) || 1); ctx.moveTo(x - hx * h - left, y - hy * h); ctx.lineTo(x - left, y); }
        else if (j === a) ctx.moveTo(x - left, y); else ctx.lineTo(x - left, y);
      }
      ctx.stroke();
    };
    for (let a = 0; a < tip; a += 50) {
      const b = Math.min(tip, a + 50);
      if (Math.max(PX[a], PX[b]) < left - 300 || Math.min(PX[a], PX[b]) > left + W + 300) continue;
      ctx.lineCap = "butt"; ctx.strokeStyle = css(INK); ctx.lineWidth = out; trace(a, b, 0.5);
      ctx.strokeStyle = cord; ctx.lineWidth = inn; trace(a, b, 1.6);
    }
    if (ping < 1) { ctx.strokeStyle = css(fg, (1 - ping) * 0.7); ctx.lineWidth = 2 * (1 - ping) + 0.5; ctx.beginPath(); ctx.arc(ax, ay, 17 + ping * 26, 0, 7); ctx.stroke(); }
    // The arrowhead.
    const z = (small ? lerp(0.82, 0.66, slim) : lerp(1, 0.73, slim)) * (1 + grow * 0.14);
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(ang); ctx.scale(z, z); ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -10); ctx.lineTo(-4.5, 0); ctx.lineTo(-8, 10); ctx.closePath();
    ctx.strokeStyle = fg === PALE ? css(PALE) : css(INK); ctx.lineWidth = lerp(9.5, 8.25, slim); ctx.stroke(); ctx.strokeStyle = ctx.fillStyle = PINK; ctx.lineWidth = 5; ctx.stroke(); ctx.fill();
    ctx.restore();
  };
  const feel = (dt) => {
    if (!dt) { grow = near; lean = 0; pluck.dx = pluck.dy = 0; return false; }
    growV += ((near - grow) * 380 - growV * 17) * dt; grow += growV * dt;
    lean += (leanTo - lean) * (1 - Math.exp(-dt * 11));
    // Tight while the mouse holds the cord, loose once it slips off: that is the twang.
    const k = pluck.held ? 900 : 620, c = pluck.held ? 42 : 7;
    for (const a of ["x", "y"]) { const d = `d${a}`, v = `v${a}`; pluck[v] += ((pluck.held ? pluck[`t${a}`] : 0) - pluck[d]) * k * dt - pluck[v] * c * dt; pluck[d] = clampN(pluck[d] + pluck[v] * dt, -34, 34); }
    return Math.abs(near - grow) > 0.004 || Math.abs(growV) > 0.02 || Math.abs(leanTo - lean) > 0.1 || Math.hypot(pluck.vx, pluck.vy) > 2 || (!pluck.held && Math.hypot(pluck.dx, pluck.dy) > 0.15);
  };
  /* Closed, the cord is a loop on a card. Opening unrolls it into the axis. */
  const M = 260, toggle = one(".fold"), names = $$("h1 span"), lead = one(".lead");
  const smooth = (v) => { v = clampN(v, 0, 1); return v * v * v * (v * (v * 6 - 15) + 10); };
  const fold = { k: 0, to: 0, Hc: 0, x: [], y: [], ox: [], oy: [], bg: PALE, fg: INK, cord: CYAN, ang: 0, hello: true, names: [] };
  const resample = (xs, ys, from, to) => { const x = [], y = []; for (let q = 0; q < M; q++) { const v = lerp(from, to, q / (M - 1)), a = Math.floor(v), b = Math.min(to, a + 1); x.push(lerp(xs[a], xs[b], v - a)); y.push(lerp(ys[a], ys[b], v - a)); } return [x, y]; };
  const rope = (k) => {
    const P = { x: [], y: [] };
    // The far end lets go first and the rest follows, like rope.
    for (let q = 0; q < M; q++) { const u = q / (M - 1), w = smooth(k * 1.5 - 0.12 - 0.38 * (1 - u)); P.x.push(lerp(fold.x[q], fold.ox[q], w)); P.y.push(lerp(fold.y[q], fold.oy[q], w)); }
    // Half way the two shapes disagree, so relax the corners the way slack rope would.
    const slack = Math.round(11 * Math.sin(Math.PI * k));
    if (slack) for (const axis of ["x", "y"]) {
      const v = P[axis], sum = [0]; for (const n of v) sum.push(sum[sum.length - 1] + n);
      P[axis] = v.map((_, q) => { const g = Math.min(slack, q, M - 1 - q); return (sum[q + g + 1] - sum[q - g]) / (2 * g + 1); });
    }
    return P;
  };
  // `late` is how far behind the arrow it still is: 1 as they come in from the left, 0 once they are there.
  const flyAt = (ax, ay, late = 0) => {
    const small = narrow(), bw = bug.offsetWidth, bh = bug.offsetHeight, x = ax - (small ? 6 : 26) - (small ? 40 : 90) * late ** 2;
    fx = Math.min(late ? x : Math.max(x, bw / 2), W - bw / 2 - 4); fy = ay - (small ? 40 : 60);
    if (late) fly3?.segue();
    bug.style.transform = `translate(${fx - bw / 2}px, ${fy - bh / 2}px) rotate(${18 * late}deg)`; flip.style.transform = "scaleX(-1)";
  };

  /* The closed state is the site's header. Its portrait is a pile of cards, and the timeline is one more card in it:
     the button deals it to the front, and opening stretches that card into the whole top. */
  const host = document.createElement("header"), slot = document.createElement("div"), career = document.createElement("button"), card = document.createElement("span"), title = document.createElement("div");
  const identity = document.querySelector(".identity"), avatar = identity.querySelector(".avatar"), bio = identity.querySelector(".bio");
  let deal = null, wanted = false, onCareer = false;
  {
    host.className = "deck"; slot.className = "slot"; host.append(slot, el, title);
    title.className = "title"; title.setAttribute("aria-hidden", "true"); title.innerHTML = names.map((n) => `<span>${n.textContent}</span>`).join("");
    career.type = "button"; career.className = "career"; career.setAttribute("aria-expanded", "false");
    career.innerHTML = `<span>Career timeline</span>${toggle.querySelector("svg").outerHTML}`;
    card.className = "deck-card"; card.append(document.createElement("canvas"));
    }
  const DEAL = 520;
  const dealTo = (front, rate = 1) => {
    const at = Number(deal.currentTime) || 0;
    if (still.matches) { deal.pause(); deal.currentTime = front ? DEAL : 0; return; }
    if (front ? at >= DEAL : at <= 0) return;
    deal.playbackRate = front ? rate : -1.15; deal.play();
  };
  const deckBuild = () => {
    (narrow() ? slot : bio).append(career);
    const s = fold.s = avatar.offsetWidth, h1 = one("h1"), small = narrow();
    fold.Hc = slot.offsetHeight; fold.x = []; fold.y = [];
    const probe = document.createElementNS(NS, "path"), u = (v) => v * s;
    probe.setAttribute("d", `M -14 ${u(0.68)} L ${u(0.2)} ${u(0.68)} C ${u(0.64)} ${u(0.68)} ${u(0.68)} ${u(0.24)} ${u(0.43)} ${u(0.24)} C ${u(0.18)} ${u(0.24)} ${u(0.24)} ${u(0.68)} ${u(0.6)} ${u(0.68)} L ${u(0.78)} ${u(0.68)}`);
    const total = probe.getTotalLength();
    for (let q = 0; q < M; q++) { const pt = probe.getPointAtLength(total * q / (M - 1)); fold.x.push(pt.x); fold.y.push(pt.y); }
    // The card shows exactly what the panel shows before it starts to grow, so the hand-over is invisible.
    const face = card.firstChild; face.width = face.height = Math.max(1, Math.round(s * dpr));
    const was = ang; ang = 0; ping = 1; paint(0, css(WHITE), INK, fold.x[M - 1], fold.y[M - 1], { x: fold.x, y: fold.y }, 0, 0); ang = was;
    face.getContext("2d").drawImage(canvas, 0, 0, face.width, face.height, 0, 0, face.width, face.height);
    // Both names sit on a baseline; match the small one to the big one.
    const own = bio.querySelector("h1"), text = own.firstChild, cut = text.length - names[1].textContent.length, box = host.getBoundingClientRect(), range = document.createRange();
    const st = getComputedStyle(own), big = getComputedStyle(h1), fs = parseFloat(st.fontSize), FS = parseFloat(big.fontSize), base = (lh) => (lh - 1.21) / 2 + 0.96875;
    const top = own.getBoundingClientRect().top - box.top + (base(parseFloat(st.lineHeight) / fs) - base(parseFloat(big.lineHeight) / FS)) * fs;
    title.style.fontSize = `${FS}px`; title.style.lineHeight = big.lineHeight;
    fold.names = names.map((n, q) => {
      range.setStart(text, q ? cut : 0); range.setEnd(text, q ? text.length : cut);
      return { s: fs / FS, x: range.getBoundingClientRect().left - box.left, y: top, X: h1.offsetLeft + n.offsetLeft, Y: h1.offsetTop + n.offsetTop };
    });
    fold.split = small;
  };
  /* Opening, the loop is yanked out to the left, and the arrow bolts back in from there with the fly behind it.
     The panel takes the first PANEL of that time; the arrow waits until there is room to see it.
     It all follows k, so closing half way simply plays it backwards. */
  const PANEL = 0.69, IN = 0.48, OUT = 0.24;
  const dash = (k) => {
    if (k < IN) { const d = (fold.s + 80) * Math.min(1, k / OUT) ** 2; return { x: fold.x.map((v) => v - d), y: fold.y, late: 1 }; }
    // It runs a little past its place and settles back.
    const late = 1 - (k - IN) / (1 - IN), tip = lerp(-70, restX, 1 - 1.8 * late ** 3 + 0.8 * late ** 2);
    return { x: Array.from({ length: M }, (_, q) => lerp(-140, tip, q / (M - 1))), y: Array(M).fill(ground), late };
  };
  const deckDraw = (dt) => {
    const dir = Math.sign(fold.to - fold.k);
    fold.k = dt ? clampN(fold.k + dir * dt / (fold.dash ? 0.9 / PANEL : 0.9), 0, 1) : fold.to;
    const k = fold.dash ? Math.min(1, fold.k / PANEL) : fold.k, e = smooth(k), P = fold.dash ? dash(fold.k) : rope(k), t = smooth((k - 0.12) / 0.5), fg = t < 0.5 ? INK : fold.fg, shown = clampN((k - 0.7) / 0.3, 0, 1);
    el.style.setProperty("--bg", css(mix(CYAN, fold.bg, t))); el.style.setProperty("--fg", css(fg)); el.style.setProperty("--shown", shown);
    const ax = P.x[M - 1], ay = P.y[M - 1]; ang = lerp(0, fold.ang, e);
    paint(0, css(mix(WHITE, fold.cord, t)), fg, ax, ay, P, shown, e); flyAt(ax, ay, fold.dash ? P.late : 0);
    const flying = fold.dash && fold.k >= IN && fold.k < 1; bug.style.opacity = flying ? 1 : ""; hint.style.opacity = flying ? 0 : "";
    if (flying) pill.style.transform = `translate(${ax}px, ${ground + (narrow() ? 26 : 30)}px)`;
    // The card stretches sideways first and the rest of it catches up.
    const right = lerp(fold.s, W, smooth(k / 0.78)), low = lerp(fold.s, H, smooth((k - 0.06) / 0.86)), round = lerp(26, 18, e) + 26 * Math.sin(Math.PI * k);
    const mid = k > 0 && k < 1;
    host.classList.toggle("mid", mid); avatar.style.visibility = k ? "hidden" : "";
    host.style.height = k ? `${lerp(fold.Hc, H, smooth(k / 0.88))}px` : "";
    el.style.clipPath = k === 1 ? "" : `inset(0 ${W - right}px ${H - low}px 0 round ${round}px)`; el.style.opacity = k ? 1 : 0;
    bio.style.opacity = career.style.opacity = k ? clampN(1 - k * 4.5, 0, 1) : "";
    const own = bio.querySelector("h1"), lent = mid && fold.hello;
    own.style.visibility = lent ? "hidden" : ""; title.style.display = lent ? "block" : "none"; one("h1").style.visibility = k === 1 ? "" : "hidden"; lead.style.opacity = k === 1 ? "" : fold.hello ? shown : 0;
    if (lent) {
      title.style.letterSpacing = `${lerp(-0.03, -0.065, e)}em`;
      fold.names.forEach((a, q) => { const two = fold.split, grow = two ? smooth((k - 0.3) / 0.7) : e, wx = two ? smooth((k - (q ? 0.1 : 0)) / 0.6) : e, wy = q && two ? smooth(k / 0.55) : e; title.children[q].style.transform = `translate(${lerp(a.x, a.X, wx)}px, ${lerp(a.y, a.Y, wy)}px) scale(${lerp(a.s, 1, grow)})`; });
    }
    if (fold.k !== fold.to) return true;
    if (fold.dash) { if (k === 1) ping = 0; fold.dash = false; }
    if (k === 1) { el.style.setProperty("--shown", 1); pageScroll?.refresh(); last = performance.now(); return drawOpen(dt, last); }
    if (!fold.hello) { fold.hello = true; atHello(); drawOpen(0, 0); return deckDraw(0); }
    pageScroll?.refresh();
    setTimeout(() => { if (!fold.to && !onCareer && !wanted) dealTo(false); }, dt ? 260 : 0);
    return false;
  };
  const atHello = () => { reel.scrollTo({ left: 0, behavior: "instant" }); len = ends[1]; lastP = 0; ping = 1; };
  const setOpen = (open) => {
    if (open === Boolean(fold.to)) return;
    if (open && fold.k === 0) {
      atHello(); drawOpen(0, 0); hint.classList.remove("off"); touched = false;
      Object.assign(fold, { dash: true, hello: true, bg: PALE, fg: INK, cord: CYAN, ang: 0 });
    } else if (!open && fold.k === 1) {
      // Fold from wherever it is: whatever the cord is drawing unravels back into the card.
      clearTimeout(idleT); const left = reel.scrollLeft, p = clampN(left / W, 0, N - 1), n = Math.round(p), tip = clampN(Math.floor(len), 1, X.length - 1); let a = tip - 1; while (a > 0 && X[a] > left - 24) a--;
      const [x, y] = resample(X, Y, a, tip); pull = null; ping = 1; leave();
      Object.assign(fold, { hello: p < 0.02, bg: stops[n].bg, fg: stops[n].fg, cord: stops[n].cord, ang: Math.atan2(Math.sin(ang), Math.cos(ang)), ox: x.map((v) => v - left), oy: y });
      mini.classList.remove("in"); if (!fold.hello) { words[0].style.transform = ""; words[0].style.visibility = "visible"; }
    }
    fold.to = open ? 1 : 0;
    career.setAttribute("aria-expanded", open);
    shutState(); run();
  };
  const shutState = () => { if (fold.to) wakeFly(); else look(); const open = Boolean(fold.to); el.classList.toggle("open", open); slot.inert = open; el.inert = !open; for (const n of [reel, handle, one(".line-nav")]) n.inert = !open; };
  toggle.addEventListener("click", () => setOpen(false));
  el.addEventListener("keydown", (e) => { if (e.key === "Escape" && fold.to) { setOpen(false); career.focus({ preventScroll: true }); } });
  {
    const openCard = async () => {
      if (fold.to || wanted) return;
      wanted = true; wakeFly(); dealTo(true, 1.7);
      if (deal.playState === "running") await deal.finished.catch(() => {});
      if (!wanted) return;
      wanted = false; setOpen(true); toggle.focus({ preventScroll: true });
    };
    career.addEventListener("click", openCard);
    toggle.addEventListener("click", () => career.focus({ preventScroll: true }));
    career.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse") return;
      // The contact button may still be folding its address away and dragging this one along; stay under the mouse.
      career.classList.toggle("reach", bio.querySelector(".contact").classList.contains("is-open") || Boolean(bio.querySelector(".contact").style.width)); onCareer = true; wakeFly(); dealTo(true);
    });
    career.addEventListener("pointerleave", () => { onCareer = false; career.classList.remove("reach"); if (!fold.to && !fold.k && !wanted) dealTo(false); });
    career.addEventListener("focus", () => { if (career.matches(":focus-visible") && !fold.k) { onCareer = true; wakeFly(); dealTo(true); } });
    career.addEventListener("blur", () => { onCareer = false; if (!fold.to && !fold.k && !wanted) dealTo(false); });
  }
  const draw = (dt, now) => {
    const more = fold.k === 1 && fold.to === 1 ? drawOpen(dt, now) : deckDraw(dt);
    // Folded away, the fly sleeps and costs nothing.
    box3.hidden = !fold.k && !fold.to; return more;
  };
  const drawOpen = (dt, now) => {
    const alive = feel(dt);
    if (pull) {
      const over = Math.sign(pull.d) * Math.max(0, Math.abs(pull.d) - 24);
      pull.pos = clampN(pull.pos + clampN(over, -140, 140) * 9 * (W / 1200) * (dt || 0.016), 0, (N - 1) * W); reel.scrollLeft = pull.pos;
    }
    const left = reel.scrollLeft, p = clampN(left / W, 0, N - 1), i = Math.min(N - 2, Math.floor(p)), f = p - i, goal = lenAt(p);
    len += (goal - len) * (dt ? 1 - Math.exp(-dt * (pull ? 14 : 4.2)) : 1); if (Math.abs(goal - len) < 0.2 && len !== goal) { len = goal; if (dt && Number.isInteger(Math.round(p * 1000) / 1000)) ping = 0; }
    if (ping < 1) ping = dt ? Math.min(1, ping + dt * 1.7) : 1;
    const q = clampN((f - 0.42) / 0.16, 0, 1), t = q * q * (3 - 2 * q), A = stops[i], B = stops[i + 1], fg = t < 0.5 ? A.fg : B.fg;
    el.style.setProperty("--bg", css(mix(A.bg, B.bg, t))); el.style.setProperty("--fg", css(fg));

    const j = clampN(Math.floor(len), 0, X.length - 2), part = clampN(len - j, 0, 1), small = narrow();
    let want = Math.atan2(Y[j + 1] - Y[Math.max(0, j - 2)], X[j + 1] - X[Math.max(0, j - 2)]) || 0;
    if (len === goal && ends.includes(Math.round(len))) want = 0;
    const turn = Math.atan2(Math.sin(want - ang), Math.cos(want - ang)); ang += turn * (dt ? 1 - Math.exp(-dt * 24) : 1);
    // Until someone touches it, the arrow nudges forward now and then.
    const idle = !touched && !still.matches && len === goal, nudge = idle ? Math.max(0, Math.sin(now / 260)) * 9 * (now % 3268 < 1634 ? 1 : 0) : 0;
    const pad = small ? 26 : 40, ax = clampN(lerp(X[j], X[j + 1], part) - left, pad, W - pad) + nudge + (pull ? clampN(pull.d * 0.35, -30, 30) : 0) + lean, ay = lerp(Y[j], Y[j + 1], part);
    paint(left, css(mix(A.cord, B.cord, t)), fg, ax, ay);
    handle.style.transform = `translate(${ax - 28}px, ${ay - 28}px)`;

    const pw = small ? 25 : 29;
    pill.style.transform = `translate(${clampN(ax, pw + 6, W - pw - 6)}px, ${ground + (small ? 26 : 30)}px)`;
    const yr = yearAt(progress());
    wheels.forEach((b, d) => {
      // Only the last digit rolls freely; the others turn with it at the end of a decade.
      const unit = 10 ** (3 - d), v = yr / unit, base = Math.floor(v + 1e-6), over = clampN((yr - base * unit) - (unit - 1), 0, 1);
      const roll = d === 3 ? ((yr % 10) + 10) % 10 : (base % 10) + over;
      const soft = Math.floor(roll + 1e-6) + (d === 3 ? clampN((roll % 1 - 0.55) / 0.45, 0, 1) : over); b.style.transform = `translateY(${-soft / 11 * 100}%)`;
    });

    const speed = dt ? (p - lastP) / dt : 0; lastP = p;
    if (dt) { swingV += (-swing * 90 - swingV * 5 + clampN(speed, -4, 4) * 260) * dt; swing = clampN(swing + swingV * dt, -24, 24); } else swing = swingV = 0;
    hung.forEach((h, n) => { h.classList.toggle("in", len > lerp(joints[1], ends[2], 0.36 + n * 0.12)); h.style.rotate = `${[-2.5, 2, -1.5, 3][n] + swing * (0.7 + n * 0.16)}deg`; });
    unders.forEach((u, n) => { u.style.transform = `translateX(${(n - p) * W}px)`; fills[n].classList.toggle("in", len > lerp(joints[n], ends[n + 1], 0.75)); });
    words.forEach((w, n) => {
      const off = n - p; w.style.transform = `translateX(${off * W}px)`; w.style.visibility = Math.abs(off) < 1 ? "visible" : "hidden";
      const c = w.querySelector(".copy2"); if (c) { c.style.opacity = clampN(1.25 - Math.abs(off) * 2.5, 0, 1); c.style.translate = `${off * -W * 0.3}px 0`; }
    });

    // The fly rides on the shaft and lags when the arrow bolts.
    const bw = bug.offsetWidth, bh = bug.offsetHeight, tx = clampN(ax - (small ? 6 : 26), bw / 2, W - bw / 2 - 4), ty = clampN(ay - (small ? 40 : 60), bh / 2, H), dx = tx - fx, dy = ty - fy, e = dt ? 1 - Math.exp(-dt * 9) : 1;
    fx += dx * e; fy += dy * e;
    if (fly3) { if (Math.abs(speed) > 0.12) fly3.segue(); if (speed > 0.12) way = 1; else if (speed < -0.12) way = -1; else if (Math.abs(speed) < 0.01 && !pull) way = 1; fly3.rumo = way; look(); }
    const settled = len === goal, moving = !settled || pull || alive || ping < 1 || Math.hypot(dx, dy) > 0.4 || Math.abs(turn) > 0.004 || Math.abs(swing) > 0.05 || Math.abs(swingV) > 0.3 || idle;
    bug.classList.toggle("air", !settled || onArrow); bug.style.transform = `translate(${fx - bw / 2}px, ${fy - bh / 2}px) rotate(${fly3 ? clampN(speed * 9, -16, 16) : clampN(dy * 0.1, -14, 14)}deg)`; flip.style.transform = "scaleX(-1)";
    mini.classList.toggle("in", p > 0.55); hint.classList.toggle("off", touched || p > 0.02);
    const stop = Math.round(p);
    if (stop !== on) { on = stop; home(); tabs.forEach((b, n) => b.setAttribute("aria-current", n === stop ? "step" : "false")); handle.setAttribute("aria-valuenow", stops[stop].year); handle.setAttribute("aria-valuetext", `${stops[stop].year}, ${stops[stop].tab}`); }
    return moving;
  };
  const step = (now) => { const dt = Math.min(0.04, (now - last) / 1000); last = now; raf = (draw(still.matches ? 0 : Math.max(dt, 0.001), now) || pull) && active ? requestAnimationFrame(step) : 0; };
  const run = () => { if (!raf && active) { last = performance.now(); raf = requestAnimationFrame(step); } };

  /* Input: everything moves the same scroll position, then settles on a stop. */
  let loose = 0;
  const go = (i) => {
    touched = true; reel.scrollTo({ left: clampN(i, 0, N - 1) * W, behavior: still.matches ? "auto" : "smooth" });
    clearTimeout(loose); loose = setTimeout(() => reel.classList.remove("drag"), 700);
  };
  const hold = () => { touched = true; clearTimeout(loose); reel.classList.add("drag"); run(); };
  const settle = (dir) => { const p = reel.scrollLeft / W; go(dir > 0 ? Math.ceil(p - 0.08) : dir < 0 ? Math.floor(p + 0.08) : Math.round(p)); };
  reel.addEventListener("scroll", () => { if (reel.scrollLeft > 4) touched = true; run(); }, { passive: true });
  tabs.forEach((b, i) => b.addEventListener("click", () => { hold(); go(i); }));
  handle.addEventListener("keydown", (e) => {
    const d = { ArrowRight: on + 1, ArrowUp: on + 1, ArrowLeft: on - 1, ArrowDown: on - 1, Home: 0, End: N - 1 }[e.key];
    if (d !== undefined) { e.preventDefault(); hold(); go(d); }
  });
  let idleT = 0, wheelLast = 0, aim = 0, gone = false;
  const onWheel = (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const now = performance.now(), fresh = now - wheelLast > 180; wheelLast = now;
    const d = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY, max = (N - 1) * W;
    // At either end a new gesture belongs to the page.
    if (fresh) { gone = (d > 0 && reel.scrollLeft >= max - 2) || (d < 0 && reel.scrollLeft <= 2); aim = reel.scrollLeft; }
    if (gone) return;
    e.preventDefault(); hold();
    aim = clampN(aim + clampN(d, -160, 160) * Math.max(1, W / 900) * 1.5, 0, max); reel.scrollLeft = aim;
    clearTimeout(idleT); idleT = setTimeout(() => settle(Math.sign(d)), 150);
  };
  reel.addEventListener("wheel", onWheel, { passive: false }); handle.addEventListener("wheel", onWheel, { passive: false });
  const dragger = (node, scale, mouseOnly) => {
    let x0 = null, s0 = 0;
    node.addEventListener("pointerdown", (e) => {
      if (e.button || (mouseOnly && e.pointerType !== "mouse")) return;
      x0 = e.clientX; s0 = reel.scrollLeft; clearTimeout(idleT); reel.scrollTo({ left: s0, behavior: "instant" }); node.setPointerCapture(e.pointerId); hold(); near = mouseOnly ? 0 : 1;
    });
    node.addEventListener("pointermove", (e) => { if (x0 !== null) reel.scrollLeft = s0 + (e.clientX - x0) * scale(); });
    const drop = (e) => { if (x0 === null) return; const d = (e.clientX - x0) * scale(); x0 = null; near = 0; settle(Math.abs(d) < 24 ? 0 : Math.sign(d)); run(); };
    node.addEventListener("pointerup", drop); node.addEventListener("pointercancel", drop);
  };
  dragger(reel, () => -1, true);
  // Pulling the arrow: it gives a little, then the years keep running for as long as it is held off centre.
  handle.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    clearTimeout(idleT); reel.scrollTo({ left: reel.scrollLeft, behavior: "instant" }); handle.setPointerCapture(e.pointerId); hold();
    pull = { x: e.clientX, d: 0, pos: reel.scrollLeft }; near = 1;
  });
  handle.addEventListener("pointermove", (e) => {
    if (!pull) return;
    const d = e.clientX - pull.x; pull.pos += (d - pull.d) * 2; pull.d = d; run();
  });
  const release = () => { if (!pull) return; const d = pull.d; pull = null; near = 0; settle(Math.abs(d) < 8 ? 0 : Math.sign(d)); run(); };
  handle.addEventListener("pointerup", release); handle.addEventListener("pointercancel", release);
  handle.addEventListener("pointerenter", () => { near = 1; onArrow = true; run(); }); handle.addEventListener("pointerleave", () => { onArrow = false; if (!pull) near = 0; run(); });

  /* Hover. The scene sits under the scroller, so hits are measured rather than caught. */
  const inside = (node, x, y, g = 0) => { const b = node.getBoundingClientRect(); return b.width && x > b.left - g && x < b.right + g && y > b.top - g && y < b.bottom + g; };
  const lift = (dir, x) => {
    bandDir = dir; ghost.classList.toggle("on", Boolean(dir)); reel.style.cursor = dir ? "pointer" : ""; leanTo = dir * 9;
    if (!dir) return;
    const s = stops[on + dir]; ghostText.textContent = `${s.year} ${s.tab}`;
    ghost.classList.toggle("next", dir > 0);
    // The next stop is named beside the year tag, clear of the arrow and the fly.
    ghost.style.transform = `translate(${dir > 0 ? restX : x}px, ${ground}px)`; ghost.firstElementChild.style.scale = `${dir} 1`;
    ghostText.style.translate = dir > 0 ? "" : `${clampN(x, 58, W - 58) - x}px 0`;
  };
  const leave = () => { mouse = null; pluck.held = false; lift(0); hung.concat(hots).forEach((n) => n.classList.remove("hover")); run(); };
  reel.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || e.buttons) { if (mouse) leave(); return; }
    const b = reel.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, was = mouse, left = reel.scrollLeft;
    mouse = { x, y };
    // Which drawing is under the mouse?
    let hit = null;
    if (on === 1) hit = [...hung].reverse().find((n) => n.classList.contains("in") && inside(n, e.clientX, e.clientY)) || null;
    else hit = hots.find((n) => n.closest(".fill") === fills[on] && inside(n, e.clientX, e.clientY, 6)) || null;
    hung.concat(hots).forEach((n) => { if (n === hit && !n.classList.contains("hover") && on === 1 && was) swingV += clampN((x - was.x) * 14, -160, 160); n.classList.toggle("hover", n === hit); });
    // Near the axis, a click travels one stop towards the mouse.
    const rest = restX + on * W - left, dir = !hit && y > ground - 24 && y < ground + 62 && len === lenAt(clampN(left / W, 0, N - 1)) ? Math.sign(x - rest) : 0;
    lift(dir && stops[on + dir] ? dir : 0, x);
    if (!still.matches && !hit) {
      let best = -1, near2 = (pluck.held ? 32 : 17) ** 2;
      for (let j = 0, tip = Math.floor(len) - 14; j < tip; j++) { const q = (X[j] - left - x) ** 2 + (Y[j] - y) ** 2; if (q < near2) { near2 = q; best = j; } }
      if (best >= 0) {
        if (Math.hypot(X[best] - pluck.x, Y[best] - pluck.y) > 70 && Math.hypot(pluck.dx, pluck.dy) > 3) pluck.held = false;
        else Object.assign(pluck, { held: true, x: X[best], y: Y[best], tx: x + left - X[best], ty: y - Y[best] });
      } else pluck.held = false;
    } else pluck.held = false;
    run();
  });
  reel.addEventListener("pointerleave", leave);
  let press = null;
  reel.addEventListener("pointerdown", (e) => { press = e.button ? null : { x: e.clientX, dir: bandDir, at: on }; });
  reel.addEventListener("click", (e) => { if (press?.dir && Math.abs(e.clientX - press.x) < 5) { lift(0); hold(); go(press.at + press.dir); } press = null; });

  // The names: the marker of the current stop stretches to the name under the mouse, a little lighter than itself, and lets go of the old one on click.
  const nav = one(".line-nav"), [reachBox, stopBox] = el.querySelectorAll(".goo rect");
  const tail = { x: 0, v: 0, to: 0, w: 60, tw: 60 }, front = { x: 0, v: 0, to: 0, w: 60, tw: 60 };
  let over = -1, chosen = -1, gooRaf = 0, gooLast = 0, aimT = 0, fitted = false;
  const drawBoxes = () => {
    const x0 = Math.min(tail.x - tail.w / 2, front.x - front.w / 2), x1 = Math.max(tail.x + tail.w / 2, front.x + front.w / 2);
    reachBox.setAttribute("x", x0); reachBox.setAttribute("width", x1 - x0);
    stopBox.setAttribute("x", tail.x - tail.w / 2); stopBox.setAttribute("width", tail.w);
  };
  const gooStep = (now) => {
    const dt = Math.min(0.032, (now - gooLast) / 1000 || 0.016); gooLast = now;
    for (const [q, k, c] of [[front, 320, 32], [tail, 230, 28]]) for (let i = 0; i < 2; i++) { q.v += ((q.to - q.x) * k - q.v * c) * dt / 2; q.x += q.v * dt / 2; q.w += (q.tw - q.w) * (1 - Math.exp(-dt * 7)); }
    const busy = [tail, front].some((q) => Math.abs(q.to - q.x) > 0.1 || Math.abs(q.v) > 2);
    if (!busy) for (const q of [tail, front]) { q.x = q.to; q.v = 0; q.w = q.tw; }
    drawBoxes(); gooRaf = busy ? requestAnimationFrame(gooStep) : 0;
  };
  const place = (jump) => {
    const base = chosen >= 0 ? chosen : Math.max(0, on), mid = (n) => tabs[n].offsetLeft + tabs[n].offsetWidth / 2;
    if (!tabs[0].offsetWidth) return;
    jump ||= !fitted || still.matches; fitted = true;
    const room = (n) => Math.min(tabs[n].offsetWidth, 112);
    tail.tw = room(base); front.tw = room(over >= 0 ? over : base);
    tail.to = mid(base); front.to = over >= 0 ? mid(over) : tail.to;
    if (jump) { for (const q of [tail, front]) { q.x = q.to; q.v = 0; q.w = q.tw; } drawBoxes(); }
    else if (!gooRaf) { gooLast = performance.now(); gooRaf = requestAnimationFrame(gooStep); }
  };
  home = (jump) => { if (chosen === on) chosen = -1; place(jump); };
  tabs.forEach((b, n) => {
    b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { over = n; place(); } });
    b.addEventListener("focus", () => { if (b.matches(":focus-visible")) { over = n; place(); } });
    b.addEventListener("blur", () => { over = -1; place(); });
    // The scroll passes other stops on its way, so the marker waits for the one that was chosen.
    b.addEventListener("click", () => { chosen = n === on ? -1 : n; clearTimeout(aimT); aimT = setTimeout(() => { chosen = -1; place(); }, 2500); place(); });
  });
  nav.addEventListener("pointerleave", () => { over = -1; place(); });

  const refit = () => { const i = Math.max(0, on); build(); deckBuild(); reel.scrollLeft = i * W; len = ends[i + 1]; home(true); if (fold.k !== fold.to) fold.k = fold.to; if (fold.to) host.style.height = `${H}px`; run(); };
  const size = new ResizeObserver(() => { if (active && reel.clientWidth && (reel.clientWidth !== W || reel.clientHeight !== H)) refit(); });
  size.observe(reel);
  const pile = new ResizeObserver(() => { if (active && !fold.k && !fold.to && avatar.offsetWidth !== fold.s) { deckBuild(); deckDraw(0); } });
  // Take over the header, keeping the real portrait, name and button so they behave as they always did.
  document.querySelector("#app > header").replaceWith(host); slot.prepend(identity); avatar.append(card);
  deal = card.animate([
    { transform: "translate(0, 0) scale(0.86)", zIndex: 0, offset: 0, easing: "cubic-bezier(0.4, 0.05, 0.2, 1)" },
    { transform: "translate(-90%, -3%) rotate(-13deg) scale(0.88)", zIndex: 0, offset: 0.44 },
    { transform: "translate(-90%, -3%) rotate(-13deg) scale(0.88)", zIndex: 9, offset: 0.45, easing: "cubic-bezier(0.25, 1.25, 0.4, 1)" },
    { transform: "none", zIndex: 9, offset: 1 }], { duration: DEAL, fill: "both" });
  deal.pause(); deal.currentTime = 0; pile.observe(avatar);
  active = true; build(); deckBuild(); atHello(); drawOpen(0, 0);
  Object.assign(fold, { ox: fold.x, oy: fold.y }); career.setAttribute("aria-expanded", "false"); shutState(); draw(0);
  // The web font changes the width of the name.
  document.fonts?.ready.then(() => { if (!fold.k && !fold.to) { deckBuild(); deckDraw(0); } });
}
