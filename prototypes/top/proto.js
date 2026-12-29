// Prototype only. Lets the real page boot, then swaps its header for one of several versions.
{
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clampN = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const narrow = () => innerWidth <= 800;
  const store = { get: () => { try { return localStorage.topo6; } catch { return null; } }, set: (v) => { try { localStorage.topo6 = v; } catch {} } };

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

  // Shared by both journeys: tabs, arrow keys, wheel and mouse drag.
  function sideways(reel, tabs, N, width, at) {
    const go = (i) => reel.scrollTo({ left: clampN(i, 0, N - 1) * width(), behavior: still.matches ? "auto" : "smooth" });
    tabs.forEach((t, i) => t.addEventListener("click", () => go(i)));
    reel.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(at() + d); } });

    // A mouse wheel moves one stop per gesture; at either end the page scrolls as usual.
    let wait = 0, lastWheel = 0, aim = 0;
    reel.addEventListener("wheel", (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const t = performance.now(), fresh = t - lastWheel > 160; lastWheel = t;
      if (t > wait) aim = at();
      const next = aim + Math.sign(e.deltaY);
      if (next < 0 || next >= N) { if (t < wait || !fresh) e.preventDefault(); return; }
      e.preventDefault();
      if (t < wait) return;
      wait = t + 620; aim = next; go(next);
    }, { passive: false });

    let grabX = null, startLeft = 0, startStop = 0;
    reel.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button) return; grabX = e.clientX; startLeft = reel.scrollLeft; startStop = at(); reel.setPointerCapture(e.pointerId); reel.classList.add("drag"); });
    reel.addEventListener("pointermove", (e) => { if (grabX !== null) reel.scrollLeft = startLeft - (e.clientX - grabX); });
    const drop = (e) => {
      if (grabX === null) return;
      const moved = grabX - e.clientX; grabX = null;
      const to = Math.abs(moved) > 60 ? startStop + Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved) / width())) : startStop;
      go(to); setTimeout(() => { if (grabX === null) reel.classList.remove("drag"); }, still.matches ? 0 : 600);
    };
    reel.addEventListener("pointerup", drop); reel.addEventListener("pointercancel", drop);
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
    reel.addEventListener("scroll", run, { passive: true });
    sideways(reel, tabs, N, () => W, () => on);
    const reelSize = new ResizeObserver(() => { if (active && reel.clientWidth && (reel.clientWidth !== W || reel.clientHeight !== H)) { const i = Math.max(0, on); build(); reel.scrollLeft = i * W; len = want(); run(); } });
    reelSize.observe(reel);
    return {
      el,
      show() { active = true; build(); reel.scrollLeft = 0; len = 0; fx = -80; fy = H * 0.7; on = -1; run(); },
      hide() { active = false; cancelAnimationFrame(raf); raf = 0; },
    };
  }

  /* ---------- E. Journey v2: one palette, one outlined cord, light and ink taking turns ---------- */
  function journey2(site) {
    const el = document.createElement("header");
    el.className = "top trip2";
    const T = escapeHtml, NS = "http://www.w3.org/2000/svg";
    const INK = [23, 25, 27], PALE = [240, 243, 243], CYAN = [117, 251, 253], WHITE = [255, 255, 255];
    const star = Array.from({ length: 11 }, (_, k) => {
      const a = (126 + k * 36) * Math.PI / 180, r = k % 2 ? 25 : 52;
      return [84 + Math.cos(a) * r, 53 + Math.sin(a) * r].map((n) => n.toFixed(1)).join(" ");
    });
    // Drawings live in a 200 by 100 box; the fly rests at the right, from about x = 172.
    const stops = [
      { tab: "Hello", bg: PALE, fg: INK, cord: CYAN, from: [-8, 58],
        ink: "C 42 62 62 8 40 8 C 18 8 24 78 66 72 C 112 64 106 4 82 6 C 58 10 74 88 116 74 C 152 60 146 14 125 17 C 103 21 122 72 172 46" },
      { tab: "Draw", bg: INK, fg: PALE, cord: CYAN, title: "I guess you need to start somehow", text: "Flies in caps, comics, mushrooms with attitude.", todo: "Year, city, how it began", from: [-14, 14],
        ink: "C 40 34 120 38 172 24", art: [["loko2", -6, 60], ["haha", 49, 45], ["mush", 90, 37], ["loko1", 119, 52]] },
      { tab: "UX", bg: CYAN, fg: INK, cord: WHITE, title: "years of UX design", text: "People-centred, from first sketch to shipped screen.", todo: "Year, first design job", from: [-10, 32],
        ink: "C 8 32 18 24 34 8 L 34 74 C 34 102 62 96 62 50 C 62 26 74 7 88 7 C 102 7 114 26 114 50 C 114 74 102 93 88 93 C 74 93 62 74 62 50 C 62 26 74 7 88 7 C 102 7 114 26 114 50 L 142 50 L 142 25 L 142 75 L 142 50 L 172 50" },
      { tab: "Fintech", bg: PALE, fg: INK, cord: CYAN, title: "Mostly fintech, plus two more", text: "Cards, accounts, charts that have to make sense.", todo: "Years, companies, products", from: [-8, 82],
        ink: "L 10 82 L 82 82 L 82 30 L 2 30 L 2 82 L 82 82 C 104 82 98 66 112 64 C 128 62 122 50 136 48 C 152 46 148 30 172 27",
        fill: `<rect x="2" y="30" width="80" height="52" rx="5" fill="#17191b"/><rect x="10" y="41" width="13" height="10" rx="2" fill="#ec537a"/><path d="M10 46h13M16.5 41v10" stroke="#17191b" stroke-width=".7"/><g fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"><path d="M64 41q3 4 0 8M68 39q5 6 0 12M72 37q7 8 0 16"/></g><g fill="#fff">${[10, 25, 40, 55].map((x) => [0, 3, 6, 9].map((d) => `<circle cx="${x + d + 1}" cy="62" r="1"/>`).join("")).join("")}</g><rect x="10" y="70" width="24" height="2.6" rx="1.3" fill="#75fbfd"/><rect x="100" y="72" width="11" height="22" rx="2" fill="#17191b"/><rect x="117" y="62" width="11" height="32" rx="2" fill="#17191b"/><rect x="134" y="56" width="11" height="38" rx="2" fill="#17191b"/><rect x="151" y="43" width="11" height="51" rx="2" fill="#ec537a"/>` },
      { tab: "Proto", bg: INK, fg: PALE, cord: CYAN, title: "Native apps and enterprise software", text: "No. 1 at prototyping and problem solving.", todo: "Year, a prototype you are proud of", from: [-8, 94],
        ink: "L 20 94 L 50 94 L 50 2 L 6 2 L 6 94 L 64 94 L 162 94 L 162 20 L 64 20 L 64 94 L 162 94 L 172 92",
        fill: `<rect x="6" y="2" width="44" height="92" rx="5" fill="#fff"/><rect x="21" y="7" width="14" height="3" rx="1.5" fill="#17191b"/><rect x="11" y="15" width="34" height="27" rx="3.5" fill="#75fbfd"/><image href="art/fly.webp" x="13" y="17" width="30" height="22"/><rect x="11" y="47" width="22" height="3.4" rx="1.7" fill="#17191b"/><rect x="11" y="53" width="32" height="2.2" rx="1.1" fill="#c9cfd0"/><rect x="11" y="57.500" width="26" height="2.2" rx="1.1" fill="#c9cfd0"/><rect x="11" y="77" width="34" height="9.500" rx="4.750" fill="#ec537a"/><path d="M23 81.700h10" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/><rect x="64" y="20" width="98" height="74" rx="5" fill="#fff"/><path d="M64 33h98" stroke="#dfe4e4"/><g fill="#c9cfd0"><circle cx="71" cy="27.500" r="1.500"/><circle cx="76" cy="27.500" r="1.500"/><circle cx="81" cy="27.500" r="1.500"/></g><rect x="70" y="39" width="20" height="6" rx="2" fill="#75fbfd"/><g fill="#dfe4e4"><rect x="70" y="50" width="17" height="2.400" rx="1.200"/><rect x="70" y="57" width="14" height="2.400" rx="1.200"/><rect x="70" y="64" width="18" height="2.400" rx="1.200"/><rect x="70" y="71" width="12" height="2.400" rx="1.200"/></g><rect x="97" y="39" width="26" height="4" rx="2" fill="#17191b"/><path d="M97 80C106 80 106 66 114 67S124 74 131 62 143 56 153 47V86H97z" fill="#ffdbe4"/><path d="M97 80C106 80 106 66 114 67S124 74 131 62 143 56 153 47" fill="none" stroke="#ec537a" stroke-width="2.200" stroke-linecap="round"/><circle cx="131" cy="62" r="2.800" fill="#fff" stroke="#ec537a" stroke-width="1.800"/>` },
      { tab: "Now", bg: CYAN, fg: INK, cord: WHITE, title: "Three reviews, and still drawing", text: "Selection 2026 is right below.", from: [-8, 94],
        ink: `C 20 94 36 98 ${star[0]} ${star.slice(1).map((s) => `L ${s}`).join(" ")} C 72 104 130 96 172 80`,
        fill: `<path fill="#ec537a" d="M${star.join("L")}z"/><text x="84" y="63" text-anchor="middle" font-size="25" font-weight="700" letter-spacing="-1.300" fill="#17191b">5.0</text>` },
    ];
    const N = stops.length;
    el.innerHTML = `
      <div class="view">
        ${stops.map((s) => `<svg class="lay under" aria-hidden="true"><g class="fill">${s.fill || ""}</g></svg>`).join("")}
        <canvas aria-hidden="true"></canvas>
        ${stops.map((s, i) => `<section class="lay words">
          ${(s.art || []).map(([n]) => `<span class="hung"><img src="art/${n}.webp" alt=""></span>`).join("")}
          ${i ? `<div class="copy2"><h2>${i === 2 ? '<span class="sr">10+ </span>' : ""}${T(s.title)}</h2><p>${T(s.text)}</p>${s.todo ? `<p class="todo2">${T(s.todo)}</p>` : ""}</div>` : `<p class="lead">${T(site.tagline)}</p><h1>${T(site.name)}</h1>`}</section>`).join("")}
        <div class="fly air" aria-hidden="true"><span class="flip"><img src="art/fly-body.webp" alt=""><img src="art/fly-wings.webp" class="wings" alt=""><img src="art/fly-hat.webp" class="hat" alt=""></span></div>
      </div>
      <div class="reel" tabindex="0" role="region" aria-label="Journey, scrolls sideways"><div style="width:${N * 100}%;height:100%;display:flex">${stops.map(() => '<i class="snap"></i>').join("")}</div></div>
      <strong class="mini" aria-hidden="true">${T(site.name)}</strong>${contactHtml(T(site.email))}
      <nav class="line-nav" aria-label="Journey stops"><span class="rule"><b></b></span>${stops.map((s, i) => `<button type="button" data-i="${i}">${s.tab}</button>`).join("")}</nav>`;
    wireContact(el);
    const $$ = (q) => [...el.querySelectorAll(q)];
    const reel = el.querySelector(".reel"), canvas = el.querySelector("canvas"), ctx = canvas.getContext("2d");
    const bug = el.querySelector(".fly"), flip = el.querySelector(".flip"), mini = el.querySelector(".mini"), rule = el.querySelector(".rule b");
    const unders = $$(".under"), words = $$(".words"), fills = $$(".fill"), tabs = $$(".line-nav button"), hung = $$(".hung");
    const STEP = 5;
    let W = 0, H = 0, X = [], Y = [], ends = [0], len = 0, fx = 0, fy = 0, dir = -1, turn = -1, swing = 0, swingV = 0, lastP = 0;
    let raf = 0, last = 0, active = false, on = -1, dpr = 1;

    const build = () => {
      W = reel.clientWidth; H = reel.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = W * dpr; canvas.height = H * dpr;
      const small = narrow(), probe = document.createElementNS(NS, "path");
      const rawX = [], rawY = []; ends = [0];
      let exit = null;
      stops.forEach((s, i) => {
        // Hello keeps the lower half for the name; the others give the drawing the full height.
        const b = small ? { x: 22, y: i ? 84 : 150, w: W - 30, h: i ? H * 0.4 : H * 0.36 }
          : i ? { x: W * 0.37, y: 74, w: W * 0.62, h: H - 74 - 92 } : { x: W * 0.36, y: 60, w: W * 0.63, h: H * 0.5 };
        const k = Math.min(b.w / 200, b.h / 100), ox = b.x + b.w - 200 * k, oy = b.y + (b.h - 100 * k) / 2;
        const px = (u) => i * W + ox + u * k, py = (u) => oy + u * k;
        const at = [px(s.from[0]), py(s.from[1])], p0 = exit || [-30, py(40)];
        const bend = (a, c) => `C ${lerp(a[0], c[0], 0.5)} ${a[1]} ${lerp(a[0], c[0], 0.5)} ${c[1]} ${c[0]} ${c[1]} `;
        // On wide screens the cord crosses above the text, then drops into the drawing.
        const over = [[i * W + 60, H * 0.25], [i * W + W * 0.29, H * 0.25]];
        const d = `M ${p0[0]} ${p0[1]} ` + (i && !small ? bend(p0, over[0]) + `L ${over[1].join(" ")} ` + bend(over[1], at) : bend(p0, at)) +
          s.ink.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, c) => `${px(+a)} ${py(+c)}`);
        probe.setAttribute("d", d);
        const total = probe.getTotalLength();
        for (let q = i ? STEP : 0; q <= total; q += STEP) { const pt = probe.getPointAtLength(q); rawX.push(pt.x); rawY.push(pt.y); }
        ends.push(rawX.length - 1);
        exit = [px(172), py(+s.ink.trim().split(" ").pop())];
        fills[i].setAttribute("transform", `translate(${ox} ${oy}) scale(${k})`);
        s.k = k; s.ox = ox; s.oy = oy;
      });
      // A moving average rounds every corner by the same amount.
      const R = small ? 2 : 3; X = []; Y = [];
      for (let q = 0; q < rawX.length; q++) {
        let a = 0, c = 0, n = 0;
        for (let j = Math.max(0, q - R); j <= Math.min(rawX.length - 1, q + R); j++) { a += rawX[j]; c += rawY[j]; n++; }
        X.push(a / n); Y.push(c / n);
      }
      // Peg each painting where the cord really passes.
      const s = stops[1];
      hung.forEach((h, q) => {
        const [, u, w] = s.art[q], cx = W + s.ox + (u + w / 2) * s.k;
        let best = ends[1]; for (let j = ends[1]; j <= ends[2]; j++) if (Math.abs(X[j] - cx) < Math.abs(X[best] - cx)) best = j;
        h.style.left = `${cx - W - w * s.k / 2}px`; h.style.top = `${Y[best] - 5}px`; h.style.width = `${w * s.k}px`;
      });
    };
    const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
    const css = (c) => `rgb(${c.join(" ")})`;
    const cordAt = (left, tip, cord) => {
      const out = narrow() ? 10 : 15, inn = narrow() ? 5.5 : 9, C = 10, last = Math.floor(tip);
      ctx.setTransform(dpr, 0, 0, dpr, -left * dpr, 0); ctx.clearRect(left, 0, W, H); ctx.lineJoin = "round";
      const trace = (a, b, o = 0) => { ctx.beginPath(); ctx.moveTo(X[a] - o, Y[a] - o); for (let j = a + 1; j <= b; j++) ctx.lineTo(X[j] - o, Y[j] - o); ctx.stroke(); };
      // Short pieces in order, so the cord passes over itself like a real one.
      for (let a = 0; a < last; a += C) {
        const b = Math.min(last, a + C);
        if ((X[a] < left - 40 && X[b] < left - 40) || (X[a] > left + W + 40 && X[b] > left + W + 40)) continue;
        ctx.lineCap = "butt"; ctx.strokeStyle = css(INK); ctx.lineWidth = out; trace(Math.max(0, a - 1), Math.min(last, b + 1));
        ctx.lineCap = "round"; ctx.strokeStyle = cord; ctx.lineWidth = inn; trace(Math.max(0, a - 3), Math.min(last, b + 1));
      }
    };
    const draw = (dt) => {
      const left = reel.scrollLeft, p = clampN(left / W, 0, N - 1), i = Math.min(N - 2, Math.floor(p)), f = p - i;
      const goal = lerp(ends[i + 1], ends[i + 2], f);
      len += (goal - len) * (dt ? 1 - Math.exp(-dt * 4.6) : 1); if (Math.abs(goal - len) < 0.15) len = goal;
      const q = clampN((f - 0.25) / 0.5, 0, 1), t = q * q * (3 - 2 * q), A = stops[i], B = stops[i + 1];
      const fg = t < 0.5 ? A.fg : B.fg;
      el.style.setProperty("--bg", css(mix(A.bg, B.bg, t))); el.style.setProperty("--fg", css(fg));
      cordAt(left, len, css(mix(A.cord, B.cord, t)));

      const speed = dt ? (p - lastP) / dt : 0; lastP = p;
      if (dt) { swingV += (-swing * 90 - swingV * 5 + clampN(speed, -4, 4) * 260) * dt; swing = clampN(swing + swingV * dt, -24, 24); } else swing = swingV = 0;
      hung.forEach((h, n) => {
        const seen = len > lerp(ends[1], ends[2], 0.42 + n * 0.12);
        h.classList.toggle("in", seen); h.style.rotate = `${[-2.5, 2, -1.5, 3][n] + swing * (0.7 + n * 0.16)}deg`;
      });
      unders.forEach((u, n) => { u.style.transform = `translateX(${(n - p) * W}px)`; fills[n].classList.toggle("in", len > lerp(ends[n], ends[n + 1], 0.72)); });
      words.forEach((w, n) => {
        const off = n - p; w.style.transform = `translateX(${off * W}px)`; w.style.visibility = Math.abs(off) < 1 ? "visible" : "hidden";
        const c = w.querySelector(".copy2"); if (c) { c.style.opacity = clampN(1.25 - Math.abs(off) * 2.5, 0, 1); c.style.translate = `${off * -W * 0.3}px 0`; }
      });

      const tip = clampN(Math.floor(len), 0, X.length - 1), bw = bug.offsetWidth, bh = bug.offsetHeight;
      const tx = clampN(X[tip] - left - turn * bw * 0.36, bw * 0.5 + 2, W - bw * 0.5 - 2), ty = clampN(Y[tip] - bh * 0.06, bh / 2, H - bh / 2);
      const dx = tx - fx, dy = ty - fy, e = dt ? 1 - Math.exp(-dt * 60) : 1;
      fx += dx * e; fy += dy * e;
      const ahead = goal - len; if (Math.abs(ahead) > 6) dir = ahead > 0 ? -1 : 1; else if (len === goal) dir = -1;
      turn += (dir - turn) * (dt ? Math.min(1, dt * 12) : 1);
      const moving = len !== goal || Math.hypot(dx, dy) > 0.4 || Math.abs(dir - turn) > 0.01 || Math.abs(swing) > 0.05 || Math.abs(swingV) > 0.3;
      bug.classList.toggle("air", len !== goal);
      bug.style.transform = `translate(${fx - bw / 2}px, ${fy - bh / 2}px) rotate(${clampN(dy * 0.12, -14, 14)}deg)`; flip.style.transform = `scaleX(${turn})`;
      mini.classList.toggle("in", p > 0.55);
      rule.style.transform = `scaleX(${(p + 0.5) / N})`;
      const now = Math.round(p);
      if (now !== on) { on = now; tabs.forEach((b, n) => b.setAttribute("aria-current", n === now ? "step" : "false")); }
      return moving;
    };
    const step = (now) => { const dt = Math.min(0.04, (now - last) / 1000); last = now; raf = draw(still.matches ? 0 : Math.max(dt, 0.001)) && active ? requestAnimationFrame(step) : 0; };
    const run = () => { if (!raf && active) { last = performance.now(); raf = requestAnimationFrame(step); } };
    reel.addEventListener("scroll", run, { passive: true });
    sideways(reel, tabs, N, () => W, () => on);
    const viewSize = new ResizeObserver(() => { if (active && reel.clientWidth && (reel.clientWidth !== W || reel.clientHeight !== H)) { const i = Math.max(0, on); build(); reel.scrollLeft = i * W; len = ends[i + 1]; run(); } });
    viewSize.observe(reel);
    return {
      el,
      show() { active = true; build(); reel.scrollLeft = 0; len = 0; lastP = 0; fx = -80; fy = H * 0.4; on = -1; run(); },
      hide() { active = false; cancelAnimationFrame(raf); raf = 0; },
    };
  }

  /* ---------- F. Timeline: a ruled axis whose arrow you push through the years ---------- */
  function timeline(site, deck = false) {
    const el = document.createElement(deck ? "div" : "header");
    el.className = "top trip2 tl";
    const T = escapeHtml, NS = "http://www.w3.org/2000/svg";
    const INK = [23, 25, 27], PALE = [240, 243, 243], CYAN = [117, 251, 253], WHITE = [255, 255, 255], PINK = "#ec537a";
    const star = Array.from({ length: 11 }, (_, k) => {
      const a = (126 + k * 36) * Math.PI / 180, r = k % 2 ? 24 : 50;
      return [80 + Math.cos(a) * r, 53.5 + Math.sin(a) * r].map((n) => n.toFixed(1)).join(" ");
    });
    const bar = (a, b, y) => `L ${a} 94 L ${a} ${y} L ${b} ${y} L ${b} 94 `;
    // Drawings use a 200 by 100 box standing on the axis (y = 94). The arrow rests at x = 178.
    // Every year except 2026 is a sample until the real dates arrive.
    const stops = [
      { tab: "Hello", year: 2012, bg: PALE, fg: INK, cord: CYAN, start: 40, ink: "L 178 94" },
      { tab: "Draw", year: 2013, bg: INK, fg: PALE, cord: CYAN, title: "I guess you need to start somehow", text: "Flies in caps, comics, mushrooms with attitude.", todo: "Sample year. Add when and where it began", start: -16,
        ink: "C 8 94 -14 8 10 12 C 50 26 110 26 146 12 C 172 6 146 94 178 94", art: [["loko2", 8, 48], ["haha", 53, 38], ["mush", 86, 31], ["loko1", 109, 44]] },
      { tab: "UX", year: 2016, bg: CYAN, fg: INK, cord: WHITE, title: "years of UX design", text: "People-centred, from first sketch to shipped screen.", todo: "Sample year. Add your first design job", start: -8,
        ink: "L 32 94 L 32 6 L 14 24 L 32 6 L 32 94 L 84 94 C 104 94 111 72 111 50 C 111 26 103 6 84 6 C 65 6 57 26 57 50 C 57 72 64 94 84 94 L 178 94",
        fill: `<path class="hot spin" d="M137 25h10v13h13v10h-13v13h-10v-13h-13v-10h13z" fill="${PINK}" stroke="#17191b" stroke-width="1.700" stroke-linejoin="round"/>` },
      { tab: "Fintech", year: 2019, bg: PALE, fg: INK, cord: CYAN, title: "Mostly fintech, plus two more", text: "Cards, accounts, charts that have to make sense.", todo: "Sample year. Add companies and products", start: -8,
        ink: `L 80 94 L 80 42 L 2 42 L 2 94 L 80 94 ${bar(92, 107, 72)}${bar(114, 129, 52)}${bar(136, 151, 24)}L 178 94`,
        fill: `<rect x="2" y="42" width="78" height="52" rx="5" fill="#17191b"/><g class="hot pop"><rect x="10" y="53" width="13" height="10" rx="2" fill="${PINK}"/><path d="M10 58h13M16.500 53v10" stroke="#17191b" stroke-width=".7"/></g><g class="hot pop" fill="none" stroke="#fff" stroke-width="1.300" stroke-linecap="round"><path d="M62 53q3 4 0 8M66 51q5 6 0 12M70 49q7 8 0 16"/></g><g fill="#fff">${[10, 25, 40, 55].map((x) => [0, 3, 6, 9].map((d) => `<circle cx="${x + d + 1}" cy="74" r="1"/>`).join("")).join("")}</g><rect x="10" y="82" width="24" height="2.600" rx="1.300" fill="#75fbfd"/><path fill="#17191b" d="M92 72h15v22H92zM114 52h15v42h-15z"/><path fill="${PINK}" d="M136 24h15v70h-15z"/>` },
      { tab: "Proto", year: 2023, bg: INK, fg: PALE, cord: CYAN, title: "Native apps and enterprise software", text: "No. 1 at prototyping and problem solving.", todo: "Sample year. Add a prototype you are proud of", start: -8,
        ink: "L 50 94 L 50 2 L 6 2 L 6 94 L 156 94 L 156 22 L 62 22 L 62 94 L 178 94",
        fill: `<rect x="6" y="2" width="44" height="92" rx="5" fill="#fff"/><rect x="21" y="7" width="14" height="3" rx="1.500" fill="#17191b"/><rect x="11" y="15" width="34" height="27" rx="3.500" fill="#75fbfd"/><image class="hot wag" href="art/fly.webp" x="13" y="17" width="30" height="22"/><rect x="11" y="47" width="22" height="3.400" rx="1.700" fill="#17191b"/><rect x="11" y="53" width="32" height="2.200" rx="1.100" fill="#c9cfd0"/><rect x="11" y="57.500" width="26" height="2.200" rx="1.100" fill="#c9cfd0"/><g class="hot pop"><rect x="11" y="76" width="34" height="9.500" rx="4.750" fill="${PINK}"/><path d="M23 80.700h10" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/></g>
          <g transform="translate(.62 2.54) scale(.959 .973)"><rect x="64" y="20" width="98" height="74" rx="5" fill="#fff"/><path d="M64 33h98" stroke="#dfe4e4"/><g fill="#c9cfd0"><circle cx="71" cy="27.500" r="1.500"/><circle cx="76" cy="27.500" r="1.500"/><circle cx="81" cy="27.500" r="1.500"/></g><rect x="70" y="39" width="20" height="6" rx="2" fill="#75fbfd"/><g fill="#dfe4e4"><rect x="70" y="50" width="17" height="2.400" rx="1.200"/><rect x="70" y="57" width="14" height="2.400" rx="1.200"/><rect x="70" y="64" width="18" height="2.400" rx="1.200"/><rect x="70" y="71" width="12" height="2.400" rx="1.200"/></g><rect x="97" y="39" width="26" height="4" rx="2" fill="#17191b"/><path d="M97 80C106 80 106 66 114 67S124 74 131 62 143 56 153 47V86H97z" fill="#ffdbe4"/><path d="M97 80C106 80 106 66 114 67S124 74 131 62 143 56 153 47" fill="none" stroke="${PINK}" stroke-width="2.200" stroke-linecap="round"/></g>` },
      { tab: "Now", year: 2026, bg: CYAN, fg: INK, cord: WHITE, title: "Three reviews, and still drawing", text: "Selection 2026 is right below.", start: -8,
        ink: `${star.map((s) => `L ${s}`).join(" ")} L 178 94`,
        fill: `<path fill="${PINK}" d="M${star.join("L")}z"/><text class="hot pop" x="80" y="63" text-anchor="middle" font-size="24" font-weight="700" letter-spacing="-1.300" fill="#17191b">5.0</text>` },
    ];
    // What hangs on the line while the top is closed. Each piece opens its page below.
    const PAINTING = "artwork/img20260408_12033769", FLY = "artwork/IMG_1285", TEXT = "writing/i-guess-you-need-to-start-somehow";
    const pic = (n) => `<img src="art/${n}.webp" alt="">`;
    const pegs = deck ? [] : [
      { page: PAINTING, name: "Artwork: painted fly", html: pic("loko2"), w: 146, h: 104, tilt: -2.5 },
      { page: FLY, name: "Comic: It's not easy being a fly", kind: "strip", html: pic("comic1"), w: 142, h: 130, tilt: 2 },
      { page: PAINTING, name: "Artwork: laughing fly", html: pic("haha"), w: 112, h: 157, tilt: -1.5 },
      { page: TEXT, name: `Writing: ${findNode(TEXT)?.title}`, kind: "sheet", html: `<b>${T(findNode(TEXT)?.title || "")}</b><i></i><i></i><i></i>`, w: 112, h: 142, tilt: 2 },
      { page: FLY, name: "Comic: It's not easy being a fly, second panel", kind: "strip", html: pic("comic2"), w: 134, h: 130, tilt: -2 },
      { page: PAINTING, name: "Artwork: painted fly, shouting", html: pic("loko1"), w: 140, h: 100, tilt: 2 },
    ];
    const N = stops.length, digits = "0123456789".split("").concat("0").map((d) => `<i>${d}</i>`).join("");
    el.innerHTML = `
      <div class="view">
        ${stops.map((s) => `<svg class="lay under" aria-hidden="true"><g class="fill">${s.fill || ""}</g></svg>`).join("")}
        <canvas aria-hidden="true"></canvas>
        ${stops.map((s, i) => `<section class="lay words">
          ${(s.art || []).map(([n]) => `<span class="hung"><img src="art/${n}.webp" alt=""></span>`).join("")}
          ${i ? `<div class="copy2"><h2>${i === 2 ? '<span class="sr">10+ </span>' : ""}${T(s.title)}</h2><p>${T(s.text)}</p>${s.todo ? `<p class="todo2">${T(s.todo)}</p>` : ""}</div>` : `<p class="lead">${T(site.tagline)}</p><h1>${T(site.name).replace(/^(\S+) (.+)$/, "<span>$1</span> <span>$2</span>")}</h1>`}</section>`).join("")}
        <div class="fly air" aria-hidden="true"><span class="flip"><img src="art/fly-body.webp" alt=""><img src="art/fly-wings.webp" class="wings" alt=""><img src="art/fly-hat.webp" class="hat" alt=""></span></div>
        <div class="year" aria-hidden="true">${`<span><b>${digits}</b></span>`.repeat(4)}</div><span class="hint" aria-hidden="true">Drag the arrow</span>
        <div class="ghost" aria-hidden="true"><svg viewBox="-16 -16 36 32" width="36" height="32"><path d="M14 0-8-10-4.500 0-8 10z" stroke-width="3.500" stroke-linejoin="round"/></svg><span></span></div>
      </div>
      ${deck ? "" : `<div class="line-hit" aria-hidden="true"></div>
      <div class="shut"><p>Designer who draws flies in caps.</p>
        ${pegs.map((g) => `<button type="button" class="peg ${g.kind || ""}" aria-label="${T(g.name)}"><span>${g.html}</span></button>`).join("")}</div>`}
      <div class="reel" tabindex="-1"><div style="width:${N * 100}%;height:100%;display:flex">${stops.map(() => '<i class="snap"></i>').join("")}</div></div>
      <div class="grip-a" role="slider" tabindex="0" aria-label="Timeline" aria-valuemin="${stops[0].year}" aria-valuemax="${stops[N - 1].year}"></div>
      <strong class="mini" aria-hidden="true">${T(site.name)}</strong>${contactHtml(T(site.email))}
      <nav class="line-nav" aria-label="Timeline stops"><svg class="goo" aria-hidden="true"><rect y="5" height="34" rx="10"/><rect y="5" height="34" rx="10"/></svg>${stops.map((s) => `<button type="button">${s.tab}</button>`).join("")}</nav>
      <button type="button" class="fold" aria-expanded="false"><span>Career timeline</span><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.500 6 8 10.500 12.500 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    wireContact(el);
    const $$ = (q) => [...el.querySelectorAll(q)], one = (q) => el.querySelector(q);
    const reel = one(".reel"), canvas = one("canvas"), ctx = canvas.getContext("2d"), handle = one(".grip-a"), pill = one(".year"), hint = one(".hint");
    const bug = one(".fly"), flip = one(".flip"), mini = one(".mini"), wheels = $$(".year b");
    const unders = $$(".under"), words = $$(".words"), fills = $$(".fill"), tabs = $$(".line-nav button"), hung = $$(".hung");
    const ghost = one(".ghost"), ghostText = one(".ghost span"), hots = $$(".under .hot");
    // The 3D fly takes over from the drawing once it has loaded; without WebGL the drawing stays. It loads only when the timeline is about to open.
    let fly3 = null, asked = false, way = 1, eyeing = false, look = () => {};
    const box3 = document.createElement("div"); box3.className = "fly3"; bug.append(box3);
    const wakeFly = () => {
      if (asked) return; asked = true;
      import(new URL("assets/mosca/mosca.js", document.baseURI)).then(({ criarMosca }) => criarMosca(box3, { cena: "flying", truques: false }))
        .then((m) => { fly3 = m; bug.classList.add("is-3d"); run(); }).catch((e) => { asked = false; console.error("3D fly:", e); });
    };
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

    const paint = (left, cord, fg, ax, ay, poly, shown = 1) => {
      const small = narrow(), out = small ? 8.5 : 12, inn = small ? 5 : 7.5, PX = poly ? poly.x : X, PY = poly ? poly.y : Y, tip = poly ? poly.x.length - 1 : clampN(Math.floor(len), 0, X.length - 1);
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
      const trace = (a, b) => {
        ctx.beginPath();
        for (let j = a; j <= b; j++) {
          let x = PX[j], y = PY[j];
          if (bent) {
            const d = ((x - pluck.x) ** 2 + (y - pluck.y) ** 2) / reach ** 2;
            if (d < 6) { const w = Math.exp(-d * 1.6) * Math.min(1, (tip - j) / 14); x += pluck.dx * w; y += pluck.dy * w; }
          }
          if (j === a) ctx.moveTo(x - left, y); else ctx.lineTo(x - left, y);
        }
        ctx.stroke();
      };
      for (let a = 0; a < tip; a += 50) {
        const b = Math.min(tip, a + 50);
        if (Math.max(PX[a], PX[b]) < left - 300 || Math.min(PX[a], PX[b]) > left + W + 300) continue;
        ctx.lineCap = "butt"; ctx.strokeStyle = css(INK); ctx.lineWidth = out; trace(Math.max(0, a - 1), Math.min(tip, b + 1));
        ctx.lineCap = "round"; ctx.strokeStyle = cord; ctx.lineWidth = inn; trace(Math.max(0, a - 3), Math.min(tip, b + 1));
      }
      if (ping < 1) { ctx.strokeStyle = css(fg, (1 - ping) * 0.7); ctx.lineWidth = 2 * (1 - ping) + 0.5; ctx.beginPath(); ctx.arc(ax, ay, 17 + ping * 26, 0, 7); ctx.stroke(); }
      // The arrowhead.
      const z = (small ? 0.82 : 1) * (1 + grow * 0.14);
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(ang); ctx.scale(z, z); ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -10); ctx.lineTo(-4.5, 0); ctx.lineTo(-8, 10); ctx.closePath();
      ctx.strokeStyle = fg === PALE ? css(PALE) : css(INK); ctx.lineWidth = 9.5; ctx.stroke(); ctx.strokeStyle = ctx.fillStyle = PINK; ctx.lineWidth = 5; ctx.stroke(); ctx.fill();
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
    /* Closed, the cord is a washing line whose end points at the button. Opening unrolls it into the axis. */
    const M = 260, shutBox = one(".shut") || document.createElement("i"), toggle = one(".fold"), pegEls = $$(".peg"), names = $$("h1 span"), hit = one(".line-hit") || document.createElement("i"), lead = one(".lead");
    const smooth = (v) => { v = clampN(v, 0, 1); return v * v * v * (v * (v * 6 - 15) + 10); };
    const fold = { k: 0, to: 0, Hc: 0, x: [], y: [], ox: [], oy: [], bg: PALE, fg: INK, cord: CYAN, ang: 0, hello: true, names: [], poke: 0, pokeV: 0, pokeTo: 0 };
    const resample = (xs, ys, from, to) => { const x = [], y = []; for (let q = 0; q < M; q++) { const v = lerp(from, to, q / (M - 1)), a = Math.floor(v), b = Math.min(to, a + 1); x.push(lerp(xs[a], xs[b], v - a)); y.push(lerp(ys[a], ys[b], v - a)); } return [x, y]; };
    const rope = (k) => {
      const P = { x: [], y: [] };
      // The far end lets go first and the rest follows, like rope.
      for (let q = 0; q < M; q++) { const u = q / (M - 1), w = smooth(k * 1.5 - 0.12 - 0.38 * (1 - u)); P.x.push(lerp(fold.x[q] + fold.poke * u ** 6 * (1 - k), fold.ox[q], w)); P.y.push(lerp(fold.y[q], fold.oy[q], w)); }
      // Half way the two shapes disagree, so relax the corners the way slack rope would.
      const slack = Math.round(11 * Math.sin(Math.PI * k));
      if (slack) for (const axis of ["x", "y"]) {
        const v = P[axis], sum = [0]; for (const n of v) sum.push(sum[sum.length - 1] + n);
        P[axis] = v.map((_, q) => { const g = Math.min(slack, q, M - 1 - q); return (sum[q + g + 1] - sum[q - g]) / (2 * g + 1); });
      }
      return P;
    };
    const flyAt = (ax, ay) => { const small = narrow(), bw = bug.offsetWidth, bh = bug.offsetHeight; fx = clampN(ax - (small ? 6 : 26), bw / 2, W - bw / 2 - 4); fy = ay - (small ? 40 : 60); bug.style.transform = `translate(${fx - bw / 2}px, ${fy - bh / 2}px)`; flip.style.transform = "scaleX(-1)"; };

    /* The other closed state: the site's own header. Its portrait is a pile of cards, and the timeline is one more card in it:
       the button deals it to the front, and opening stretches that card into the whole top. */
    const host = deck ? document.createElement("header") : el, slot = document.createElement("div"), career = document.createElement("button"), card = document.createElement("span"), title = document.createElement("div");
    let identity = null, avatar = null, bio = null, deal = null, wanted = false, onCareer = false;
    if (deck) {
      host.className = "deck"; slot.className = "slot"; host.append(slot, el, title);
      title.className = "title"; title.setAttribute("aria-hidden", "true"); title.innerHTML = names.map((n) => `<span>${n.textContent}</span>`).join("");
      career.type = "button"; career.className = "career"; career.setAttribute("aria-expanded", "false");
      career.innerHTML = `<span>Career timeline</span>${toggle.querySelector("svg").outerHTML}`;
      card.className = "deck-card"; card.append(document.createElement("canvas"));
      toggle.firstElementChild.textContent = "Close timeline";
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
      const was = ang; ang = 0; ping = 1; paint(0, css(WHITE), INK, fold.x[M - 1], fold.y[M - 1], { x: fold.x, y: fold.y }, 0); ang = was;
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
    const deckDraw = (dt) => {
      const dir = Math.sign(fold.to - fold.k);
      fold.k = dt ? clampN(fold.k + dir * dt / 0.9, 0, 1) : fold.to;
      const k = fold.k, e = smooth(k), P = rope(k), t = smooth((k - 0.12) / 0.5), fg = t < 0.5 ? INK : fold.fg, shown = clampN((k - 0.7) / 0.3, 0, 1);
      el.style.setProperty("--bg", css(mix(CYAN, fold.bg, t))); el.style.setProperty("--fg", css(fg)); el.style.setProperty("--shown", shown);
      const ax = P.x[M - 1], ay = P.y[M - 1]; ang = lerp(0, fold.ang, e);
      paint(0, css(mix(WHITE, fold.cord, t)), fg, ax, ay, P, shown); flyAt(ax, ay);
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
      if (k !== fold.to) return true;
      if (k === 1) { el.style.setProperty("--shown", 1); pageScroll?.refresh(); last = performance.now(); return drawOpen(dt, last); }
      if (!fold.hello) { fold.hello = true; atHello(); drawOpen(0, 0); return deckDraw(0); }
      pageScroll?.refresh();
      setTimeout(() => { if (!fold.to && !onCareer && !wanted) dealTo(false); }, dt ? 260 : 0);
      return false;
    };
    const lineBuild = () => {
      const small = narrow(), Hc = fold.Hc = parseFloat(getComputedStyle(el).getPropertyValue("--shut"));
      const xL = small ? 20 : 366, gy = Hc - 42, yR = small ? 164 : 92, y1 = small ? 158 : 62, xa = W - 20 - toggle.offsetWidth - (small ? 22 : 30), x1 = xL + (small ? 44 : 74), sag = small ? 22 : 44;
      const probe = document.createElementNS(NS, "path");
      probe.setAttribute("d", `M ${W + 24} ${yR} C ${W - (W - x1) * 0.3} ${yR + sag * 1.3} ${x1 + (small ? 60 : 150)} ${y1 + sag * 1.35} ${x1} ${y1} C ${x1 - (small ? 22 : 38)} ${y1 - (small ? 11 : 15)} ${xL} ${y1 - (small ? 8 : 10)} ${xL} ${y1 + (small ? 40 : 56)} C ${xL} ${gy - (small ? 60 : 66)} ${xL + (small ? 2 : 4)} ${gy} ${xL + (small ? 66 : 104)} ${gy} L ${xa} ${gy}`);
      const total = probe.getTotalLength(); fold.x = []; fold.y = [];
      for (let q = 0; q < M; q++) { const pt = probe.getPointAtLength(total * q / (M - 1)); fold.x.push(pt.x); fold.y.push(pt.y); }
      // Hang as many pieces as the line has room for.
      const from = x1 + (small ? -14 : -8), room = W - (small ? 8 : 18) - from, z = small ? 0.78 : clampN(room / 725, 0.86, 1.12), pitch = 126 * z;
      const count = clampN(Math.round(room / pitch), 2, pegs.length), list = small ? [1, 2, 3, 0, 4, 5] : [1, 2, 3, 0, 5, 4], use = list.slice(0, count).sort((a, b) => a - b);
      const wide = use.reduce((n, q) => n + pegs[q].w * z, 0), gap = (room - wide) / Math.max(1, count - 1); let x = from;
      pegEls.forEach((b, q) => {
        const g = pegs[q]; b.hidden = !use.includes(q); if (b.hidden) return;
        g.cx = x + g.w * z / 2; x += g.w * z + gap; g.at = 0;
        for (let j = 0; j < M && fold.x[j] > x1; j++) if (Math.abs(fold.x[j] - g.cx) < Math.abs(fold.x[g.at] - g.cx)) g.at = j;
        g.a ??= 0; g.v ??= 0; b.style.width = `${g.w * z}px`; b.style.height = `${g.h * z}px`; b.style.setProperty("--z", z);
      });
      // Where the two halves of the name sit when closed.
      const h1 = one("h1"), size = parseFloat(getComputedStyle(h1).fontSize), want = small ? 27 : 82;
      fold.names = names.map((n, q) => {
        const s = want / size, left = small ? 20 + (q ? names[0].offsetWidth * s + 6 : 0) : 27, top = small ? 30 : 34 + q * want * 0.87;
        return { s, dx: left - h1.offsetLeft - n.offsetLeft, dy: top - h1.offsetTop - n.offsetTop };
      });
      hit.style.cssText = `left:${xL + 40}px;width:${xa - xL - 20}px;top:${gy - 20}px`;
    };
    const lineDraw = (dt) => {
      const dir = Math.sign(fold.to - fold.k), small = narrow();
      fold.k = dt ? clampN(fold.k + dir * dt / 0.95, 0, 1) : fold.to;
      const k = fold.k, e = smooth(k);
      fold.pokeV += ((fold.pokeTo - fold.poke) * 420 - fold.pokeV * 20) * (dt || 0); fold.poke = dt ? fold.poke + fold.pokeV * dt : fold.pokeTo;
      const P = rope(k);
      const t = smooth((k - 0.3) / 0.4), fg = t < 0.5 ? INK : fold.fg, shown = clampN((k - 0.68) / 0.32, 0, 1);
      el.style.height = `${lerp(fold.Hc, H, smooth(k / 0.75))}px`;
      el.style.setProperty("--bg", css(mix(PALE, fold.bg, t))); el.style.setProperty("--fg", css(fg)); el.style.setProperty("--shown", shown);
      const ax = P.x[M - 1], ay = P.y[M - 1]; ang = lerp(0, fold.ang, e);
      paint(0, css(mix(CYAN, fold.cord, t)), fg, ax, ay, P, shown);
      names.forEach((n, q) => {
        // The second half steps aside before it lines up, so the two never cross.
        const a = fold.names[q], w = fold.hello ? e : 0, early = fold.hello ? smooth(k / 0.62) : 0, late = fold.hello ? smooth((k - 0.38) / 0.62) : 0, wx = q ? (small ? late : early) : w, wy = q ? (small ? early : late) : w;
        n.style.transform = `translate(${a.dx * (1 - wx)}px, ${a.dy * (1 - wy)}px) scale(${lerp(a.s, 1, w)})`; n.style.opacity = fold.hello ? 1 : clampN(1 - k * 2.4, 0, 1);
      });
      lead.style.opacity = fold.hello ? shown : 0;
      const gone = clampN(1 - k * 3.2, 0, 1); shutBox.style.opacity = gone; shutBox.style.visibility = gone ? "visible" : "hidden";
      let busy = k !== fold.to || Math.abs(fold.pokeTo - fold.poke) > 0.1 || Math.abs(fold.pokeV) > 1;
      pegs.forEach((g, q) => {
        if (pegEls[q].hidden) return;
        if (dt) { g.v += (-g.a * 70 - g.v * 3.6 + (k !== fold.to ? dir * 90 : 0)) * dt; g.a = clampN(g.a + g.v * dt, -22, 22); } else g.a = g.v = 0;
        if (Math.abs(g.a) > 0.05 || Math.abs(g.v) > 0.4) busy = true;
        pegEls[q].style.transform = `translate(${P.x[g.at]}px, ${P.y[g.at]}px) translateX(-50%) rotate(${g.tilt + g.a}deg)`;
      });
      flyAt(ax, ay);
      if (k !== fold.to) return true;
      if (k === 1) { names.forEach((n) => { n.style.transform = n.style.opacity = ""; }); lead.style.opacity = ""; el.style.setProperty("--shown", 1); pageScroll?.refresh(); last = performance.now(); return drawOpen(dt, last); }
      if (!fold.hello) { fold.hello = true; atHello(); drawOpen(0, 0); return drawShut(0); }
      pageScroll?.refresh();
      return busy;
    };
    const buildShut = deck ? deckBuild : lineBuild, drawShut = deck ? deckDraw : lineDraw;
    const atHello = () => { reel.scrollTo({ left: 0, behavior: "instant" }); len = ends[1]; lastP = 0; ping = 1; };
    const setOpen = (open) => {
      if (open === Boolean(fold.to)) return;
      if (open && fold.k === 0) {
        atHello(); drawOpen(0, 0); hint.classList.remove("off"); touched = false;
        Object.assign(fold, { hello: true, bg: PALE, fg: INK, cord: CYAN, ang: 0, ox: Array.from({ length: M }, (_, q) => lerp(-30, restX, q / (M - 1))), oy: Array(M).fill(ground) });
      } else if (!open && fold.k === 1) {
        // Fold from wherever it is: whatever the cord is drawing unravels back into the washing line.
        clearTimeout(idleT); const left = reel.scrollLeft, p = clampN(left / W, 0, N - 1), n = Math.round(p), tip = clampN(Math.floor(len), 1, X.length - 1); let a = tip - 1; while (a > 0 && X[a] > left - 24) a--;
        const [x, y] = resample(X, Y, a, tip); pull = null; ping = 1; leave();
        Object.assign(fold, { hello: p < 0.02, bg: stops[n].bg, fg: stops[n].fg, cord: stops[n].cord, ang: Math.atan2(Math.sin(ang), Math.cos(ang)), ox: x.map((v) => v - left), oy: y });
        mini.classList.remove("in"); if (!fold.hello) { words[0].style.transform = ""; words[0].style.visibility = "visible"; }
      }
      fold.to = open ? 1 : 0; fold.pokeTo = 0;
      if (deck) career.setAttribute("aria-expanded", open); else { toggle.setAttribute("aria-expanded", open); toggle.firstElementChild.textContent = open ? "Close timeline" : "Career timeline"; if (!open) buildShut(); }
      shutState(); run();
    };
    const shutState = () => { if (fold.to) wakeFly(); else look(); const open = Boolean(fold.to); el.classList.toggle("open", open); shutBox.inert = open; hit.hidden = open; if (deck) { slot.inert = open; el.inert = !open; } for (const n of [reel, handle, one(".line-nav")]) n.inert = !open; };
    toggle.addEventListener("click", () => setOpen(!fold.to)); hit.addEventListener("click", () => setOpen(true));
    for (const n of [toggle, hit]) { n.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !fold.to) { fold.pokeTo = 9; wakeFly(); run(); } }); n.addEventListener("pointerleave", () => { fold.pokeTo = 0; run(); }); }
    el.addEventListener("keydown", (e) => { if (e.key === "Escape" && fold.to) { setOpen(false); (deck ? career : toggle).focus({ preventScroll: true }); } });
    if (deck) {
      const openCard = async () => {
        if (fold.to || wanted) return;
        wanted = true; dealTo(true, 1.7);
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
    pegEls.forEach((b, q) => {
      b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { pegs[q].v += clampN(e.movementX * 9, -70, 70) || 40; run(); } });
      b.addEventListener("click", () => { select(pegs[q].page); const y = document.querySelector("#stage").getBoundingClientRect().top + scrollY - 24; scrollTo({ top: y, behavior: still.matches ? "auto" : "smooth" }); });
    });
    const draw = (dt, now) => {
      const more = fold.k === 1 && fold.to === 1 ? drawOpen(dt, now) : drawShut(dt);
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

    const refit = () => { const i = Math.max(0, on); build(); buildShut(); reel.scrollLeft = i * W; len = ends[i + 1]; home(true); if (fold.k !== fold.to) fold.k = fold.to; if (fold.to) host.style.height = `${H}px`; run(); };
    const size = new ResizeObserver(() => { if (active && reel.clientWidth && (reel.clientWidth !== W || reel.clientHeight !== H)) refit(); });
    size.observe(reel);
    const pile = new ResizeObserver(() => { if (active && !fold.k && !fold.to && avatar.offsetWidth !== fold.s) { deckBuild(); deckDraw(0); } });
    return {
      el: host,
      show() {
        active = true;
        if (deck) {
          // Borrow the real portrait, name and button, so they keep behaving the way they do on the site.
          identity = document.querySelector(".identity"); avatar = identity.querySelector(".avatar"); bio = identity.querySelector(".bio"); slot.prepend(identity); avatar.append(card);
          deal ??= card.animate([
            { transform: "translate(0, 0) scale(0.86)", zIndex: 0, offset: 0, easing: "cubic-bezier(0.4, 0.05, 0.2, 1)" },
            { transform: "translate(-90%, -3%) rotate(-13deg) scale(0.88)", zIndex: 0, offset: 0.44 },
            { transform: "translate(-90%, -3%) rotate(-13deg) scale(0.88)", zIndex: 9, offset: 0.45, easing: "cubic-bezier(0.25, 1.25, 0.4, 1)" },
            { transform: "none", zIndex: 9, offset: 1 }], { duration: DEAL, fill: "both" });
          deal.pause(); deal.currentTime = 0; pile.observe(avatar);
        }
        build(); buildShut(); on = -1; atHello(); drawOpen(0, 0);
        Object.assign(fold, { k: 0, to: 0, hello: true, ox: fold.x, oy: fold.y }); if (deck) career.setAttribute("aria-expanded", "false"); else { toggle.setAttribute("aria-expanded", "false"); toggle.firstElementChild.textContent = "Career timeline"; } shutState(); drawShut(0); run();
      },
      hide() {
        active = false; cancelAnimationFrame(raf); raf = 0; wanted = false;
        if (deck) { pile.disconnect(); card.remove(); career.remove(); bio.style.opacity = bio.querySelector("h1").style.visibility = avatar.style.visibility = ""; document.querySelector("#app > header:not(.top, .deck)").prepend(identity); }
      },
    };
  }

  /* ---------- Switcher ---------- */
  const mount = () => {
    const now = document.querySelector("#app > header");
    if (!now || !data) { requestAnimationFrame(mount); return; }
    const views = { deck: timeline(data.site, true), timeline: timeline(data.site), journey2: journey2(data.site), journey: journey(data.site), stickers: stickers(data.site), sentence: sentence(data.site), fly: fly(data.site) };
    for (const v of Object.values(views)) { v.el.hidden = true; now.before(v.el); }
    const bar = document.createElement("nav");
    bar.className = "switch"; bar.setAttribute("aria-label", "Versões do topo");
    bar.innerHTML = [["now", "Atual"], ["deck", "Cartas"], ["timeline", "Varal"], ["journey2", "Jornada v2"], ["journey", "Jornada v1"], ["stickers", "Adesivos"], ["sentence", "Frase"], ["fly", "Mosca"]].map(([id, n]) => `<button type="button" data-v="${id}">${n}</button>`).join("");
    document.body.append(bar);
    let current = null;
    const pick = (id) => {
      if (current === id) return;
      views[current]?.hide(); current = id;
      now.hidden = id !== "now";
      for (const [k, v] of Object.entries(views)) v.el.hidden = k !== id;
      bar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === id));
      const chip = bar.querySelector(`[data-v="${id}"]`); bar.scrollLeft = chip.offsetLeft - (bar.clientWidth - chip.offsetWidth) / 2;
      store.set(id); scrollTo(0, 0); views[id]?.show(); pageScroll?.refresh();
    };
    bar.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pick(b.dataset.v); });
    const saved = store.get();
    pick(saved === "now" || views[saved] ? saved : "deck");
  };
  mount();
}
