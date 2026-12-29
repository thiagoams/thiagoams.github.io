// Prototype only. Lets the real page boot, then swaps its header for one of four versions.
{
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clampN = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const narrow = () => innerWidth <= 800;
  const store = { get: () => { try { return localStorage.topo2; } catch { return null; } }, set: (v) => { try { localStorage.topo2 = v; } catch {} } };

  const contactHtml = (email) => `<button class="contact" type="button" data-email="${email}"><span class="contact-icon">${ICONS.mail}${ICONS.copy}${ICONS.check}</span><span class="contact-label"><span class="is-idle">Get in touch</span><span class="is-address" aria-hidden="true">${email}</span><span class="is-done" aria-hidden="true">Copied</span></span></button>`;

  function wireContact(root, onState = () => {}) {
    const b = root.querySelector(".contact");
    let timer;
    b.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") b.classList.add("is-open"); onState("open"); });
    b.addEventListener("pointerleave", () => { b.classList.remove("is-open"); onState("shut"); });
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(b.dataset.email); } catch {
        // No clipboard here: leave the address showing so it can be read.
        b.classList.add("is-open"); onState("open"); return;
      }
      b.classList.add("is-copied"); onState("copied");
      clearTimeout(timer);
      timer = setTimeout(() => b.classList.remove("is-copied"), 1600);
    });
  }

  /* ---------- A. Stickers: drag, throw, tidy ---------- */
  function stickers(site) {
    const el = document.createElement("header");
    el.className = "top desk";
    const [years, focus, no1, ppl, rev] = site.points;
    const T = escapeHtml;
    const items = [
      // html, width, height, home x/y (share of the free area), angle
      ['<img src="art/loko1.webp" alt="Painted fly shouting Loko">', 216, 153, 0.12, 0.08, -7],
      ['<img src="art/haha.webp" alt="Painted fly laughing">', 137, 193, 1, 0.12, 6],
      ['<img src="art/loko2.webp" alt="Painted fly singing Loko">', 206, 146, 0.52, 1, 4],
      ['<img class="round" src="art/mush.webp" alt="Mushroom character">', 150, 150, 0.55, 0.06, -5],
      [`<div class="fact f-years"><b>${T(years.value)}</b>years of UX design</div>`, 132, 132, 0.31, 0.6, -9],
      [`<div class="fact f-focus"><b>${T(focus.value)}</b>${T(focus.caption)}</div>`, 176, 80, 0.06, 0.98, 5],
      [`<div class="fact f-no1"><b>${T(no1.value)}</b>${T(no1.caption)}</div>`, 164, 102, 0.76, 0.62, -6],
      [`<div class="fact f-rev"><b>${T(rev.value)}</b>${starRow(rev.stars)}${T(rev.label)}</div>`, 122, 100, 0.78, 0.04, 8],
      [`<div class="fact f-ppl">${ICONS.person}${T(ppl.caption)}</div>`, 112, 112, 0, 0.5, 10],
    ];
    el.innerHTML = `
      <div class="who"><h1>${T(site.name)}</h1><p>${T(site.tagline)}</p>${contactHtml(T(site.email))}</div>
      ${items.map(([html]) => `<div class="stk" tabindex="0" role="group" aria-roledescription="draggable sticker">${html}</div>`).join("")}
      <button class="tidy" type="button">Tidy up</button>`;
    wireContact(el);
    const tidyBtn = el.querySelector(".tidy");
    const S = [...el.querySelectorAll(".stk")].map((node, i) => ({ node, i, x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, z: i + 1, goal: null }));
    let W = 0, H = 0, tidy = false, raf = 0, last = 0, held = null, top = 20, active = false;

    const area = () => (narrow() ? { x: 0, y: 228, w: W, h: H - 228 - 20 } : { x: W * 0.4, y: 0, w: W * 0.6, h: H });
    const phone = [[0, 0.04], [1, 0], [0.35, 0.96], [0.55, 0.36], [0.02, 0.5], [0, 1], [1, 0.72], [0.62, 0.02], [0.98, 0.42]];
    const messy = (s) => {
      const r = area(), it = [...items[s.i]];
      if (narrow()) [it[3], it[4]] = phone[s.i];
      return { x: r.x + s.w / 2 + 14 + it[3] * (r.w - s.w - 28), y: r.y + s.h / 2 + 12 + it[4] * (r.h - s.h - 24), a: it[5] };
    };
    const neat = () => {
      const r = area(), rows = narrow() ? [[4, 7, 8], [5, 6], [0, 1, 2, 3]] : [[4, 5, 6, 7, 8], [0, 1, 2, 3]];
      // On a phone the facts come first and the drawings tuck into one last row.
      const hs = rows.map((q) => Math.max(...q.map((i) => S[i].h)));
      const room = r.h - (narrow() ? 60 : 72), gapY = (room - (narrow() ? 24 : 0) - hs.reduce((a, b) => a + b, 0)) / rows.length;
      let y = r.y + 14;
      return rows.reduce((out, q, k) => {
        const total = q.reduce((n, i) => n + S[i].w, 0), gap = Math.min(16, (r.w - 32 - total) / (q.length - 1));
        let x = r.x + (r.w - total - gap * (q.length - 1)) / 2;
        for (const i of q) { out[i] = { x: x + S[i].w / 2, y: y + hs[k] / 2, a: 0 }; x += S[i].w + gap; }
        y += hs[k] + Math.max(gapY, -40);
        return out;
      }, []);
    };
    const paint = (s) => {
      s.node.style.transform = `translate(${s.x - s.w / 2}px, ${s.y - s.h / 2}px) rotate(${s.a}deg)`;
      s.node.style.zIndex = s.z;
    };
    const size = () => {
      W = el.clientWidth; H = el.clientHeight;
      const r = area(), k = narrow() ? clampN(W / 520, 0.68, 1) : clampN(r.w / 720, 0.72, 1.08);
      for (const s of S) {
        // Facts shrink less than drawings, so their text stays readable.
        const q = s.i > 3 ? Math.max(k, 0.86) : k;
        s.w = items[s.i][1] * q; s.h = items[s.i][2] * q;
        s.node.style.width = `${s.w}px`; s.node.style.height = `${s.h}px`;
        s.r = Math.min(s.w, s.h) * 0.46;
      }
    };
    const run = () => { if (!raf && active) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const step = (now) => {
      const dt = Math.min(0.03, (now - last) / 1000); last = now;
      let busy = Boolean(held);
      for (const s of S) {
        if (s === held) continue;
        if (s.goal) {
          const kf = 170, c = 17;
          s.vx += ((s.goal.x - s.x) * kf - s.vx * c) * dt; s.vy += ((s.goal.y - s.y) * kf - s.vy * c) * dt;
          s.va += ((s.goal.a - s.a) * kf - s.va * c) * dt;
        } else {
          const f = Math.exp(-2.6 * dt); s.vx *= f; s.vy *= f; s.va *= f;
          // Lean back towards upright, so a thrown fact can still be read.
          const tilt = ((s.a % 360) + 540) % 360 - 180;
          if (s !== held && Math.abs(tilt) > 14) s.va -= (tilt - Math.sign(tilt) * 14) * 26 * dt;
        }
        s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.va * dt;
        if (!s.goal) {
          const hx = s.w / 2, hy = s.h / 2;
          if (s.x < hx) { s.x = hx; s.vx = Math.abs(s.vx) * 0.65; s.va += s.vy * 0.15; }
          if (s.x > W - hx) { s.x = W - hx; s.vx = -Math.abs(s.vx) * 0.65; s.va -= s.vy * 0.15; }
          if (s.y < hy) { s.y = hy; s.vy = Math.abs(s.vy) * 0.65; s.va -= s.vx * 0.15; }
          if (s.y > H - hy) { s.y = H - hy; s.vy = -Math.abs(s.vy) * 0.65; s.va += s.vx * 0.15; }
        } else if (Math.hypot(s.goal.x - s.x, s.goal.y - s.y) < 0.4 && Math.hypot(s.vx, s.vy) < 4 && Math.abs(s.goal.a - s.a) < 0.3) {
          Object.assign(s, s.goal, { vx: 0, vy: 0, va: 0, goal: null });
        }
        if (s.goal || Math.hypot(s.vx, s.vy) > 3 || Math.abs(s.va) > 2) busy = true;
      }
      // A thrown sticker knocks the ones it runs into.
      for (const s of S) {
        const v = Math.hypot(s.vx, s.vy);
        if (s.goal || v < 160) continue;
        for (const o of S) {
          if (o === s || o === held || o.goal) continue;
          const dx = o.x - s.x, dy = o.y - s.y, d = Math.hypot(dx, dy) || 1;
          if (d > s.r + o.r) continue;
          const nx = dx / d, ny = dy / d, rel = (s.vx - o.vx) * nx + (s.vy - o.vy) * ny;
          if (rel <= 0) continue;
          const j = rel * 0.8;
          if (s !== held) { s.vx -= j * nx; s.vy -= j * ny; }
          o.vx += j * nx; o.vy += j * ny; o.va += (nx * s.vy - ny * s.vx) * 0.12;
        }
      }
      S.forEach(paint);
      raf = busy ? requestAnimationFrame(step) : 0;
    };
    const send = (goals) => {
      S.forEach((s, i) => { s.goal = goals[i]; if (still.matches) Object.assign(s, goals[i], { goal: null, vx: 0, vy: 0, va: 0 }); paint(s); });
      run();
    };
    const label = () => { tidyBtn.textContent = tidy ? "Mess it up" : "Tidy up"; };
    tidyBtn.addEventListener("click", () => {
      tidy = !tidy; label();
      if (tidy) for (const s of S) s.a = ((s.a % 360) + 540) % 360 - 180;
      send(tidy ? neat() : S.map(messy));
    });

    for (const s of S) {
      let px, py, pt, ox, oy;
      s.node.addEventListener("pointerdown", (e) => {
        e.preventDefault(); s.node.focus({ preventScroll: true, focusVisible: false });
        s.node.setPointerCapture(e.pointerId);
        held = s; s.goal = null; s.z = ++top; s.vx = s.vy = s.va = 0;
        px = e.clientX; py = e.clientY; pt = e.timeStamp; ox = s.x - px; oy = s.y - py;
        s.node.classList.add("held"); paint(s); run();
      });
      s.node.addEventListener("pointermove", (e) => {
        if (held !== s) return;
        const dt = Math.max(0.004, (e.timeStamp - pt) / 1000);
        s.vx = lerp(s.vx, (e.clientX - px) / dt, 0.5); s.vy = lerp(s.vy, (e.clientY - py) / dt, 0.5);
        s.a += clampN((e.clientX - px) * 0.12, -3, 3);
        px = e.clientX; py = e.clientY; pt = e.timeStamp;
        s.x = clampN(px + ox, 0, W); s.y = clampN(py + oy, 0, H);
      });
      const drop = (e) => {
        if (held !== s) return;
        held = null; s.node.classList.remove("held");
        const stale = e.timeStamp - pt > 90;
        s.vx = stale ? 0 : clampN(s.vx, -2600, 2600); s.vy = stale ? 0 : clampN(s.vy, -2600, 2600);
        s.va = s.vx * 0.1;
        if (still.matches) s.vx = s.vy = s.va = 0;
        if (tidy) { tidy = false; label(); }
        run();
      };
      s.node.addEventListener("pointerup", drop);
      s.node.addEventListener("pointercancel", drop);
      s.node.addEventListener("keydown", (e) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!d) return;
        e.preventDefault(); s.goal = null; s.z = ++top;
        s.x = clampN(s.x + d[0] * 24, s.w / 2, W - s.w / 2); s.y = clampN(s.y + d[1] * 24, s.h / 2, H - s.h / 2); paint(s);
      });
    }
    const settle = () => { size(); send(tidy ? neat() : S.map(messy)); };
    let seen = 0;
    const deskSize = new ResizeObserver(() => { if (active && el.clientWidth !== seen) { seen = el.clientWidth; settle(); } });
    deskSize.observe(el);
    return {
      el,
      show() {
        active = true; seen = el.clientWidth; size();
        S.forEach((s, i) => { const g = messy(s); s.x = g.x + (i % 2 ? 160 : -90); s.y = -160 - i * 70; s.a = g.a + (i % 2 ? 50 : -50); s.vx = s.vy = s.va = 0; });
        tidy = false; label(); send(S.map(messy));
      },
      hide() { active = false; cancelAnimationFrame(raf); raf = 0; },
    };
  }

  /* ---------- B. Sentence: a slider writes a longer bio ---------- */
  function sentence(site) {
    const el = document.createElement("header");
    el.className = "top say";
    const LAST = 4;
    // [text, first level, last level, class]; a leading "~" joins the previous word without a space.
    const words = [
      ["IMG", 0, 4, ""], ["Thiago", 0, 4, "name"], ["A.M.S.", 0, 4, "name"], ["is", 0, 4, "soft"], ["a", 0, 4, "soft"],
      ["rockstar", 1, 4, ""], ["prototyper", 0, 4, ""], ["~.", 0, 0, ""],
      ...["building", "consumer", "products"].map((w, i) => [w, 1, 4, i ? "" : "soft"]), ["~.", 1, 1, ""],
      ["across", 2, 4, "soft"], ["native", 2, 4, ""], ["apps", 2, 4, ""], ["and", 2, 4, "soft"], ["enterprise", 2, 4, ""], ["software", 2, 4, ""], ["~.", 2, 4, ""],
      ["10+ years", 3, 4, "hi"], ["of", 3, 4, "soft"], ["UX", 3, 4, ""], ["design", 3, 4, ""], ["~,", 3, 4, "soft"], ["mainly", 3, 4, "soft"], ["fintech", 3, 4, "hi"], ["~.", 3, 4, ""],
      ["People-centred", 4, 4, "hi"], ["~.", 4, 4, ""], ["No. 1", 4, 4, "hi"], ["in", 4, 4, "soft"], ["prototyping", 4, 4, ""], ["and", 4, 4, "soft"], ["problem", 4, 4, ""], ["solving", 4, 4, ""], ["~.", 4, 4, ""],
      ["5.0 ★", 4, 4, "hi"], ["from", 4, 4, "soft"], ["3", 4, 4, ""], ["reviews", 4, 4, ""], ["~.", 4, 4, ""],
    ];
    const names = ["Name and role", "One line", "Full line", "With experience", "Everything"];
    el.innerHTML = `
      <h1 class="sr">${escapeHtml(site.name)}</h1>
      <p class="sr">${words.filter((w) => w[0] !== "IMG" && w[2] === LAST).map((w) => (w[0][0] === "~" ? w[0].slice(1) : ` ${w[0]}`)).join("")}</p>
      <div class="box" aria-hidden="true">${words.map(([t, , , c]) => `<span class="w ${c}">${t === "IMG" ? '<img src="art/fly.webp" alt="" width="720" height="525">' : t.replace("~", "")}</span>`).join("")}</div>
      <div class="bar-row">
        <div class="slide"><span>Less</span><div class="rail">${names.map((_, i) => `<i data-i="${i}"></i>`).join("")}<div class="knob" role="slider" tabindex="0" aria-label="How much to say" aria-valuemin="0" aria-valuemax="${LAST}"><s></s><s></s><s></s></div></div><span>More</span></div>
        ${contactHtml(escapeHtml(site.email))}
      </div>`;
    wireContact(el);
    const box = el.querySelector(".box"), rail = el.querySelector(".rail"), knob = el.querySelector(".knob");
    const nodes = [...box.children];
    let layouts = [], t = 0, goal = 2, v = 0, raf = 0, drag = false, active = false;

    const measure = () => {
      const W = box.clientWidth, H = box.clientHeight, gap = 24, lh = 120; // at 100px type
      const wide = nodes.map((n, i) => (words[i][0] === "IMG" ? 165 : n.offsetWidth));
      layouts = names.map((_, lv) => {
        const on = words.map((w) => lv >= w[1] && lv <= w[2]);
        const flow = (fs) => {
          const max = (W / fs) * 100, pos = []; let x = 0, line = 0;
          for (let i = 0; i < words.length; i++) {
            if (!on[i]) { pos[i] = null; continue; }
            const glue = words[i][0][0] === "~";
            // Keep a word and the punctuation after it on one line.
            const tail = on.slice(i + 1).findIndex(Boolean), nx = i + 1 + tail;
            const need = wide[i] + (tail >= 0 && words[nx][0][0] === "~" ? wide[nx] : 0);
            if (!glue && x > 0) { if (x + gap + need > max) { x = 0; line++; } else x += gap; }
            if (wide[i] > max) return null;
            pos[i] = [x, line]; x += wide[i];
          }
          return (line + 1) * lh * fs / 100 <= H ? { fs, pos, lines: line + 1 } : null;
        };
        let lo = 12, hi = 132, best = flow(12);
        for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2, f = flow(m); if (f) { best = f; lo = m; } else hi = m; }
        if (!best) return null;
        const k = best.fs / 100, dy = (H - best.lines * lh * k) / 2;
        // Words not in this level wait where the next visible word stands.
        const at = best.pos.map((p) => p && [p[0] * k, p[1] * lh * k + dy]);
        let prev = [0, dy];
        return { k, on, at: at.map((p) => { if (p) prev = p; return p || prev; }) };
      });
    };
    const draw = () => {
      if (layouts.some((l) => !l)) return;
      const c = clampN(t, 0, LAST), i = Math.min(LAST - 1, Math.floor(c)), f = c - i, A = layouts[i], B = layouts[i + 1];
      const e = f * f * (3 - 2 * f), k = lerp(A.k, B.k, e);
      nodes.forEach((n, j) => {
        const a = A.on[j], b = B.on[j];
        const from = a ? A.at[j] : B.at[j], to = b ? B.at[j] : A.at[j];
        const o = a && b ? 1 : a ? clampN(1 - f * 3, 0, 1) : b ? clampN(f * 2.5 - 1.2, 0, 1) : 0;
        const rise = !a && b ? (1 - o) * 26 : 0;
        n.style.opacity = o; n.style.visibility = o ? "visible" : "hidden";
        n.style.transform = `translate(${lerp(from[0], to[0], e)}px, ${lerp(from[1], to[1], e) + rise}px) scale(${k})`;
      });
      const span = rail.clientWidth - 64;
      knob.style.transform = `translateX(${(clampN(t, 0, LAST) / LAST) * span}px)`;
      rail.querySelectorAll("i").forEach((d, q) => { d.style.left = `${32 + (q / LAST) * span}px`; });
    };
    const aria = () => { knob.setAttribute("aria-valuenow", goal); knob.setAttribute("aria-valuetext", names[Math.round(goal)]); };
    let last = 0;
    const step = (now) => {
      const dt = Math.min(0.03, (now - last) / 1000); last = now;
      v += ((goal - t) * 130 - v * 21) * dt; t += v * dt;
      const done = Math.abs(goal - t) < 0.002 && Math.abs(v) < 0.02;
      if (done) { t = goal; v = 0; }
      draw();
      raf = done || !active ? 0 : requestAnimationFrame(step);
    };
    const go = (n) => {
      goal = n; aria();
      if (still.matches) { t = Math.round(goal); v = 0; draw(); return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    };
    const fromX = (x) => { const r = rail.getBoundingClientRect(); return clampN((x - r.left - 32) / (r.width - 64), 0, 1) * LAST; };
    rail.addEventListener("pointerdown", (e) => { e.preventDefault(); knob.focus({ preventScroll: true, focusVisible: false }); rail.setPointerCapture(e.pointerId); drag = true; go(fromX(e.clientX)); });
    rail.addEventListener("pointermove", (e) => { if (drag) go(fromX(e.clientX)); });
    const up = () => { if (drag) { drag = false; go(Math.round(goal)); } };
    rail.addEventListener("pointerup", up); rail.addEventListener("pointercancel", up);
    knob.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, Home: -9, End: 9 }[e.key];
      if (d) { e.preventDefault(); go(clampN(Math.round(goal) + d, 0, LAST)); }
    });
    const refit = () => { if (active) { measure(); draw(); } };
    const boxSize = new ResizeObserver(refit); boxSize.observe(box);
    document.fonts?.ready.then(refit);
    return {
      el,
      show() { active = true; measure(); t = 0; v = 0; draw(); aria(); go(2); },
      hide() { active = false; cancelAnimationFrame(raf); raf = 0; },
    };
  }

  /* ---------- C. Fly: it follows you, lands on facts and talks ---------- */
  function fly(site) {
    const el = document.createElement("header");
    el.className = "top fly-top";
    const T = escapeHtml, facts = site.points.slice(0, 5);
    el.innerHTML = `
      <div class="who"><div><h1>${T(site.name)}</h1><p>${T(site.tagline)}</p></div>${contactHtml(T(site.email))}</div>
      <button class="fly air" type="button" aria-label="Poke the fly"><span class="flip"><img src="art/fly-note.webp" class="note" alt=""><img src="art/fly-body.webp" alt=""><img src="art/fly-wings.webp" class="wings" alt=""><img src="art/fly-hat.webp" class="hat" alt=""></span></button>
      <div class="bubble off" role="status"><span></span><svg width="26" height="20" viewBox="0 0 26 20"><path d="M2 0 0 18 20 0" fill="#f29db8" stroke="#000" stroke-width="3" stroke-linejoin="round"/><path d="M3.6-3h14v4.2h-14z" fill="#f29db8"/></svg></div>
      <div class="perches">${facts.map((p) => `<button class="perch" type="button"><b>${p.icon ? ICONS.person : T(p.value)}</b><span>${T(p.stars ? p.label : p.caption)}</span></button>`).join("")}</div>`;
    const bug = el.querySelector(".fly"), flip = el.querySelector(".flip"), bubble = el.querySelector(".bubble"), says = bubble.firstElementChild;
    const perches = [...el.querySelectorAll(".perch")], contact = el.querySelector(".contact");
    let x = -200, y = 60, vx = 0, vy = 0, dir = 1, turn = 1, raf = 0, last = 0, active = false;
    let mode = "land", spot = 0, line = "", landed = false, mouse = null, sulk = 0;

    const talk = (text) => { line = text; if (landed || mode !== "land") speak(); };
    const speak = () => {
      if (!line) { hush(); return; }
      says.textContent = line; bubble.classList.remove("off"); place();
    };
    const hush = () => bubble.classList.add("off");
    const place = () => {
      const w = bubble.offsetWidth, h = bubble.offsetHeight, bw = bug.offsetWidth, W = el.clientWidth;
      // Sit beside the head: to the right when there is room, otherwise to the left.
      const beside = !narrow(), off = bw * (beside ? 0.5 : 0.42), right = x + off + w < W - 10;
      bubble.classList.toggle("flipd", !right);
      const bx = right ? x + off : x - off - w;
      bubble.style.left = `${clampN(bx, 8, W - w - 8)}px`;
      bubble.style.top = `${Math.max(6, y - bug.offsetHeight * (beside ? 0.2 : 0.5) - h - 12)}px`;
    };
    const target = () => {
      const W = el.clientWidth, H = el.clientHeight, bw = bug.offsetWidth, bh = bug.offsetHeight;
      if (mode === "land") {
        const p = perches[spot], r = p.getBoundingClientRect(), b = el.getBoundingClientRect();
        const cx = r.left - b.left + (narrow() ? r.width / 2 : bw / 2 - 6);
        return [clampN(cx, bw / 2 + 4, W - bw / 2 - 4), r.top - b.top - bh * 0.42];
      }
      if (mode === "mail") {
        const r = contact.getBoundingClientRect(), b = el.getBoundingClientRect();
        return [clampN(r.left - b.left + r.width / 2 + 20, bw / 2, W - bw / 2 - 6), r.bottom - b.top + bh * 0.95];
      }
      if (mode === "boo") return [W / 2 + Math.cos(sulk * 9) * W * 0.36, H * 0.42 + Math.sin(sulk * 13) * H * 0.26];
      return mouse ? [clampN(mouse[0] + 70, bw / 2, W - bw / 2), clampN(mouse[1] - 20, bh / 2, H - bh * 0.6)] : [x, y];
    };
    const step = (now) => {
      const dt = Math.min(0.03, (now - last) / 1000); last = now;
      if (mode === "boo") { sulk -= dt; if (sulk <= 0) { if (mouse) lift("follow"); else goTo(spot); } }
      const [tx, ty] = target(), dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy);
      if (landed) { [x, y] = [tx, ty]; } else {
        const k = mode === "boo" ? 60 : mode === "follow" ? 16 : 42, c = mode === "boo" ? 9 : mode === "follow" ? 6 : 9.5;
        // Buzzing wobble that fades as it closes in.
        const wob = Math.min(1, d / 90 + (mode === "follow" ? 0.25 : 0)) * 1500;
        vx += (dx * k - vx * c + Math.sin(now / 71) * wob) * dt; vy += (dy * k - vy * c + Math.cos(now / 53) * wob) * dt;
        x += vx * dt; y += vy * dt;
        if (Math.abs(vx) > 60) dir = vx > 0 ? -1 : 1;
        if (mode === "land" && d < 7 && Math.hypot(vx, vy) < 130) {
          landed = true; vx = vy = 0; bug.classList.remove("air"); dir = spot > 2 ? 1 : -1;
          bug.classList.add("sing"); speak();
          if (!still.matches) flip.animate([{ translate: "0 0", scale: "1 1" }, { translate: "0 7%", scale: "1.08 0.84" }, { scale: "0.97 1.05" }, { translate: "0 0", scale: "1 1" }], { duration: 360, easing: "ease-out" });
        }
      }
      turn += (dir - turn) * Math.min(1, dt * 16);
      bug.style.transform = `translate(${x - bug.offsetWidth / 2}px, ${y - bug.offsetHeight / 2}px) rotate(${landed ? 0 : clampN(vx * 0.03, -16, 16)}deg)`;
      flip.style.transform = `scaleX(${turn})`;
      if (!bubble.classList.contains("off")) place();
      raf = !active || (landed && Math.abs(dir - turn) < 0.01) ? 0 : requestAnimationFrame(step);
    };
    const run = () => { if (!raf && active) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const lift = (m) => { mode = m; landed = false; hush(); bug.classList.add("air"); bug.classList.remove("sing", "boo"); perches.forEach((p) => p.classList.remove("on")); run(); };
    const goTo = (i) => {
      if (mode === "land" && spot === i && landed) return;
      spot = i; lift("land"); line = facts[i].tooltip; perches[i].classList.add("on");
      if (still.matches) { [x, y] = target(); dir = turn = i > 2 ? 1 : -1; }
    };
    perches.forEach((p, i) => {
      p.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") goTo(i); });
      p.addEventListener("focus", () => goTo(i));
      p.addEventListener("click", () => goTo(i));
    });
    wireContact(el, (s) => {
      if (s === "shut") { if (mode === "mail") goTo(spot); return; }
      if (mode !== "mail") lift("mail");
      if (still.matches) [x, y] = target();
      talk(s === "copied" ? "Copied! Now write me." : "Write me!");
    });
    contact.addEventListener("focus", () => { if (contact.matches(":focus-visible")) { lift("mail"); talk("Write me!"); } });
    bug.addEventListener("click", (e) => {
      e.stopPropagation();
      if (still.matches) { line = "Loko!"; speak(); return; }
      lift("boo"); sulk = 1.5; bug.classList.add("boo"); talk("LOKO!");
    });
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || mode === "boo" || mode === "mail" || still.matches) return;
      const b = el.getBoundingClientRect(); mouse = [e.clientX - b.left, e.clientY - b.top];
      if (e.target.closest(".perch, .fly, .contact")) return;
      if (mode !== "follow") lift("follow");
    });
    el.addEventListener("pointerleave", () => { mouse = null; if (mode === "follow") goTo(spot); });
    const flySize = new ResizeObserver(() => { if (active) { if (landed) { [x, y] = target(); } run(); } });
    flySize.observe(el);
    return {
      el,
      show() { active = true; x = -200; y = 60; vx = vy = 0; spot = 0; mode = "land"; landed = false; goTo(0); },
      hide() { active = false; cancelAnimationFrame(raf); raf = 0; hush(); },
    };
  }

  /* ---------- D. Journey: the fly draws one line through every stop ---------- */
  function journey(site) {
    const el = document.createElement("header");
    el.className = "top trip";
    const T = escapeHtml, NS = "http://www.w3.org/2000/svg";
    const star = Array.from({ length: 11 }, (_, k) => {
      const a = (126 + k * 36) * Math.PI / 180, r = k % 2 ? 21 : 50;
      return [100 + Math.cos(a) * r, 47 + Math.sin(a) * r].map((n) => n.toFixed(1)).join(" ");
    });
    // Each drawing is one stroke in a 200 by 100 box whose ground is y = 88. `fill` sits under the ink.
    const stops = [
      { tab: "Hello", bg: "#ffe5bd", title: "", text: "", ink: "C 60 110 95 5 50 8 C 5 12 15 95 80 80 C 145 65 125 -5 88 12 C 50 30 85 115 135 82 C 180 50 150 0 122 22 C 95 45 130 95 200 88" },
      { tab: "Draw", bg: "#0f7a2e", light: true, title: "I guess you need to start somehow", text: "Flies in caps, comics, mushrooms with attitude.", todo: "how drawing began, year, city",
        ink: "C 40 88 62 60 60 82 C 58 104 36 100 42 82 C 50 60 114 60 110 82 C 106 104 86 100 92 82 C 100 60 164 60 160 82 C 156 104 136 100 142 82 C 150 66 176 88 200 88",
        art: [["loko2", -4, -2, 88, -7], ["haha", 78, -14, 58, 4], ["loko1", 122, 4, 82, 8]] },
      { tab: "UX", bg: "#75fbfd", title: "years of UX design", text: "People-centred from the first sketch to the shipped screen.", todo: "first design job, year, company",
        ink: "C 8 88 6 40 12 32 L 36 6 L 36 80 C 38 100 58 92 64 68 C 58 30 72 6 94 6 C 116 6 124 28 124 48 C 124 72 114 90 94 90 C 74 90 62 68 66 42 C 70 12 92 0 108 10 C 124 18 160 -22 160 16 L 160 68 L 160 42 L 134 42 L 186 42 C 202 42 188 88 200 88" },
      { tab: "Fintech", bg: "#ec537a", title: "Mostly fintech, plus two more", text: "Cards, accounts, charts that have to make sense.", todo: "products, companies, years",
        ink: "L 6 88 L 6 30 L 96 30 L 96 88 L 6 88 L 6 48 L 96 48 L 96 88 L 114 88 L 114 62 L 132 62 L 132 88 L 140 88 L 140 40 L 158 40 L 158 88 L 166 88 L 166 10 L 184 10 L 184 88 L 200 88",
        fill: '<path fill="#fff" d="M6 30H96V88H6z"/><path d="M6 36H96V48H6z"/><path fill="#ff9d00" d="M14 58h16v12H14z"/><path fill="#75fbfd" d="M114 62h18v26h-18z"/><path fill="#ffe5bd" d="M140 40h18v48h-18z"/><path fill="#71fb00" d="M166 10h18v78h-18z"/>' },
      { tab: "Proto", bg: "#ff9d00", title: "Native apps and enterprise software", text: "No. 1 at prototyping and problem solving.", todo: "a prototype you are proud of",
        ink: "L 24 88 C 18 88 15 86 15 80 L 15 8 C 15 2 18 0 24 0 L 52 0 C 58 0 61 2 61 8 L 61 80 C 61 86 58 88 52 88 L 24 88 L 78 88 L 78 14 L 190 14 L 190 88 L 78 88 L 78 27 L 190 27 L 190 88 L 200 88",
        fill: '<rect x="15" width="46" height="88" rx="8" fill="#fff"/><path fill="#ec537a" d="M21 12h34v26H21z"/><path fill="#75fbfd" d="M21 43h15v15H21zM40 43h15v15H40z"/><rect x="21" y="68" width="34" height="11" rx="5.5"/><path fill="#fff" d="M78 14h112v74H78z"/><path fill="#75fbfd" d="M78 14h112v13H78z"/><path fill="#e9eaeb" d="M78 27h28v61H78z"/><path fill="#0f7a2e" d="M114 62h11v18h-11zM131 50h11v30h-11zM148 56h11v24h-11zM165 38h11v42h-11z"/>' },
      { tab: "Now", bg: "#71fb00", title: "5.0 from 3 reviews, and still drawing", text: "Selection 2026 is right below.",
        ink: `C 30 88 55 92 ${star[0]} ${star.slice(1).map((p) => `L ${p}`).join(" ")} C 90 100 150 88 200 88`,
        fill: `<path fill="#fff" d="M${star.join("L")}z"/>` },
    ];
    const N = stops.length;
    el.innerHTML = `
      <div class="reel" tabindex="0" role="region" aria-label="Journey, scrolls sideways"><div class="track-w">
        ${stops.map((s, i) => `<section class="stop${s.light ? " light" : ""}" style="background:${s.bg}">
          ${(s.art || []).map(([n]) => `<img class="pic" src="art/${n}.webp" alt="">`).join("")}
          <div class="copy">${i ? `<h2>${i === 2 ? '<span class="sr">10+ </span>' : ""}${T(s.title)}</h2><p>${T(s.text)}</p>` : `<h1>${T(site.name)}</h1><p>${T(site.tagline)}</p>`}
          ${s.todo ? `<p class="todo">To fill in: ${T(s.todo)}</p>` : ""}</div></section>`).join("")}
        <svg class="ink" aria-hidden="true">${stops.map((s) => `<g class="fill">${s.fill || ""}</g>`).join("")}<path class="line" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <div class="fly air" aria-hidden="true"><span class="flip"><img src="art/fly-body.webp" alt=""><img src="art/fly-wings.webp" class="wings" alt=""><img src="art/fly-hat.webp" class="hat" alt=""></span></div>
      </div></div>
      <strong class="mini" aria-hidden="true">${T(site.name)}</strong>${contactHtml(T(site.email))}
      <nav class="stops" aria-label="Journey stops"><span class="grab"><s></s><s></s><s></s></span>${stops.map((s, i) => `<button type="button" data-i="${i}">${s.tab}</button>`).join("")}</nav>`;
    wireContact(el);
    const reel = el.querySelector(".reel"), svg = el.querySelector(".ink"), path = el.querySelector(".line"), bug = el.querySelector(".fly"), flip = el.querySelector(".flip");
    const grab = el.querySelector(".grab"), mini = el.querySelector(".mini"), tabs = [...el.querySelectorAll(".stops button")];
    const fills = [...svg.querySelectorAll(".fill")], sections = [...el.querySelectorAll(".stop")];
    let W = 0, H = 0, ends = [0], len = 0, fx = 0, fy = 0, dir = -1, turn = -1, raf = 0, last = 0, active = false, on = -1;

    const build = () => {
      W = reel.clientWidth; H = reel.clientHeight;
      const small = narrow(), ground = H * (small ? 0.83 : 0.78);
      const k = small ? Math.min(W * 0.76 / 200, H * 0.34 / 100) : Math.min(W * 0.45 / 200, H * 0.6 / 100);
      const tail = small ? 34 : 76, left = small ? 18 : W * 0.97 - 200 * k - tail;
      let d = `M ${-20} ${ground}`;
      const partial = document.createElementNS(NS, "path");
      ends = [0];
      stops.forEach((s, i) => {
        const X = (u) => (i * W + left + u * k).toFixed(1), Y = (u) => (ground + (u - 88) * k).toFixed(1);
        const from = i ? (i - 1) * W + left + 200 * k + tail : -20, to = i * W + left, gap = to - from;
        d += ` C ${from + gap * 0.35} ${ground + 16}, ${from + gap * 0.65} ${ground - 16}, ${to} ${ground} `;
        d += s.ink.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${X(+a)} ${Y(+b)}`);
        d += ` L ${i * W + left + 200 * k + tail} ${ground}`;
        partial.setAttribute("d", d); ends.push(partial.getTotalLength());
        fills[i].setAttribute("transform", `translate(${i * W + left} ${ground - 88 * k}) scale(${k})`);
        sections[i].querySelectorAll(".pic").forEach((p, q) => {
          const [, x, y, w, a] = s.art[q];
          p.style.cssText = `left:${left + x * k}px;top:${ground + (y - 88) * k}px;width:${w * k}px;rotate:${a}deg`;
        });
      });
      svg.setAttribute("width", N * W); svg.setAttribute("height", H);
      path.setAttribute("d", d); path.style.strokeWidth = small ? 5 : 7;
      path.style.strokeDasharray = `${ends[N]} ${ends[N]}`;
    };
    const want = () => {
      const p = clampN(reel.scrollLeft / W, 0, N - 1), i = Math.floor(p), f = p - i;
      return lerp(ends[i + 1], ends[Math.min(N, i + 2)], f);
    };
    const draw = (dt) => {
      const goal = want(), p = reel.scrollLeft / W;
      len += (goal - len) * (dt ? 1 - Math.exp(-dt * 5) : 1);
      if (Math.abs(goal - len) < 0.5) len = goal;
      path.style.strokeDashoffset = ends[N] - len;
      const tip = path.getPointAtLength(len), bw = bug.offsetWidth, bh = bug.offsetHeight;
      // Hover just past the pen tip, held inside the view.
      const tx = clampN(tip.x, reel.scrollLeft + bw / 2 + 4, reel.scrollLeft + W - bw / 2 - 4), ty = clampN(tip.y - bh * 0.45, bh / 2, H);
      const dx = tx - fx, ease = dt ? 1 - Math.exp(-dt * 14) : 1;
      fx += dx * ease; fy += (ty - fy) * ease;
      if (Math.abs(dx) > 6) dir = dx > 0 ? -1 : 1;
      turn += (dir - turn) * (dt ? Math.min(1, dt * 14) : 1);
      const moving = len !== goal || Math.abs(dx) > 0.5 || Math.abs(ty - fy) > 0.5 || Math.abs(dir - turn) > 0.01;
      bug.classList.toggle("air", moving);
      bug.style.transform = `translate(${fx - bw / 2}px, ${fy - bh / 2}px)`; flip.style.transform = `scaleX(${turn})`;
      fills.forEach((g, i) => g.classList.toggle("in", len > lerp(ends[i], ends[i + 1], 0.8)));
      sections.forEach((s, i) => {
        const off = p - i;
        s.querySelectorAll(".pic").forEach((n, q) => { n.style.translate = `${off * (q - 1.6) * 130}px ${Math.abs(off) * (q % 2 ? 60 : -40)}px`; });
        s.querySelector(".copy").style.translate = `${off * W * 0.22}px 0`;
      });
      grab.style.transform = `translateX(${clampN(p, 0, N - 1) * 100}%)`;
      mini.classList.toggle("in", p > 0.55); mini.classList.toggle("light", Math.round(p) === 1);
      const now = clampN(Math.round(p), 0, N - 1);
      if (now !== on) { on = now; tabs.forEach((t, i) => t.setAttribute("aria-current", i === now ? "step" : "false")); }
      return moving;
    };
    const step = (now) => { const dt = Math.min(0.04, (now - last) / 1000); last = now; raf = draw(still.matches ? 0 : Math.max(dt, 0.001)) && active ? requestAnimationFrame(step) : 0; };
    const run = () => { if (!raf && active) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const go = (i) => reel.scrollTo({ left: clampN(i, 0, N - 1) * W, behavior: still.matches ? "auto" : "smooth" });
    reel.addEventListener("scroll", run, { passive: true });
    tabs.forEach((t, i) => t.addEventListener("click", () => go(i)));
    reel.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(on + d); } });

    // A mouse wheel moves one stop per gesture; at either end the page scrolls as usual.
    let wait = 0, lastWheel = 0, aim = 0;
    reel.addEventListener("wheel", (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const t = performance.now(), fresh = t - lastWheel > 160; lastWheel = t;
      if (t > wait) aim = on;
      const next = aim + Math.sign(e.deltaY);
      if (next < 0 || next >= N) { if (t < wait || !fresh) e.preventDefault(); return; }
      e.preventDefault();
      if (t < wait) return;
      wait = t + 620; aim = next; go(next);
    }, { passive: false });

    let grabX = null, startLeft = 0, startStop = 0;
    reel.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button) return; grabX = e.clientX; startLeft = reel.scrollLeft; startStop = on; reel.setPointerCapture(e.pointerId); reel.classList.add("drag"); });
    reel.addEventListener("pointermove", (e) => { if (grabX !== null) reel.scrollLeft = startLeft - (e.clientX - grabX); });
    const drop = (e) => {
      if (grabX === null) return;
      const moved = grabX - e.clientX; grabX = null;
      const to = Math.abs(moved) > 60 ? startStop + Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved) / W)) : startStop;
      go(to); setTimeout(() => { if (grabX === null) reel.classList.remove("drag"); }, still.matches ? 0 : 600);
    };
    reel.addEventListener("pointerup", drop); reel.addEventListener("pointercancel", drop);
    const reelSize = new ResizeObserver(() => { if (active && reel.clientWidth && (reel.clientWidth !== W || reel.clientHeight !== H)) { const i = Math.max(0, on); build(); reel.scrollLeft = i * W; len = want(); run(); } });
    reelSize.observe(reel);
    return {
      el,
      show() { active = true; build(); reel.scrollLeft = 0; len = 0; fx = -80; fy = H * 0.7; on = -1; run(); },
      hide() { active = false; cancelAnimationFrame(raf); raf = 0; },
    };
  }

  /* ---------- Switcher ---------- */
  const mount = () => {
    const now = document.querySelector("#app > header");
    if (!now || !data) { requestAnimationFrame(mount); return; }
    const views = { journey: journey(data.site), stickers: stickers(data.site), sentence: sentence(data.site), fly: fly(data.site) };
    for (const v of Object.values(views)) { v.el.hidden = true; now.before(v.el); }
    const bar = document.createElement("nav");
    bar.className = "switch"; bar.setAttribute("aria-label", "Versões do topo");
    bar.innerHTML = [["now", "Atual"], ["journey", "Jornada"], ["stickers", "Adesivos"], ["sentence", "Frase"], ["fly", "Mosca"]].map(([id, n]) => `<button type="button" data-v="${id}">${n}</button>`).join("");
    document.body.append(bar);
    let current = null;
    const pick = (id) => {
      if (current === id) return;
      views[current]?.hide(); current = id;
      now.hidden = id !== "now";
      for (const [k, v] of Object.entries(views)) v.el.hidden = k !== id;
      bar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === id));
      store.set(id); scrollTo(0, 0); views[id]?.show(); pageScroll?.refresh();
    };
    bar.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pick(b.dataset.v); });
    const saved = store.get();
    pick(saved === "now" || views[saved] ? saved : "journey");
  };
  mount();
}
