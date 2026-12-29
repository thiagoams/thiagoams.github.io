// The fly from Sleeve, alive on a web page. Tap to poke it, drag to spin it, hold and drag to pull a piece.
//   import { criarMosca } from './mosca.js'
//   const mosca = await criarMosca(document.querySelector('#mosca'), { cena: 'dancing' })
//   mosca.cena = 'flying'
// It draws on a transparent canvas that fills the element. The rules are the app's: noApp.swift and torce.swift.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
import * as G from './tinta.js';
import { carregar } from './dados.js';
import { add, sub, mul, times, dot, cross, len, nz, lerp, mix, clamp, ease, mm, T, S, Rx, Ry, Rz, dr, pt, inv, Q, qmul, qto, qpart, P, copyShape, build, openPose, poseOf, copyPose, between, clips } from './esqueleto.js';

const SOBRA = 1.5, HOLD = 200, SLOP = 7, POKE = 1.5, DIZZY = 2.6, CHANGE = .45, PATIENCE = 3.5, GRUDGE = 20, TRICK = 6, SOMBRA = 1024;
const LABEL = 'Uma mosca de boné desenhada à caneta, que dá para girar, cutucar e puxar';
const names = Object.fromEntries(Object.entries(P).map(([k, v]) => [v, k])), rand = (a, b) => a + Math.random() * (b - a);
const spotOf = q => q === 'cabeca' || q === 'bochecha' ? 'head' : q.startsWith('olho') ? 'eye' : q === 'bone' || q === 'aba' ? 'cap' : q.startsWith('bico') || q === 'dentes' ? 'mouth' : q.startsWith('gomo') ? 'body' : q.startsWith('asa') ? 'wing' : q === 'cigarro' ? 'cigarette' : q.startsWith('pe') ? 'foot' : 'hand';
const isLeft = q => /E$/.test(q);
const bump = (t, a, top, b) => t < top ? ease((t - a) / (top - a)) : 1 - ease((t - top) / (b - top)), shake = (t, v, k) => Math.sin(t * v) * Math.exp(-t * k);

// ---------------------------------------------------------------- out of shape (torce.swift)
// Of each piece: how many times bigger (logarithms), how far away, and how fat a beak is at both ends.
const LIMIT = { cabeca: .42, olhoD: .8, olhoE: .8, bone: .5, aba: .5, bicoCima: .52, bicoBaixo: .52, dentes: .52, bochecha: .62, gomoCima: .62, gomoBaixo: .62, asaD: .5, asaE: .5, maoE: .66, maoD: .66, peE: .66, peD: .66, cigarro: .7 }, limit = q => LIMIT[q] ?? .6;
const LIMB = [.55, .10], HAND = [.62, .62, .55], LUMP = [.60, .16, .60], EYE = [.72, .72, .62, 0, .06, .06];
const BLOWN = { cabeca: [.36, .36, .36], olhoD: EYE, olhoE: EYE, bone: [.46, .40, .46, 0, .05], aba: [.46, .40, .46, 0, .05], bicoCima: [.32, .32, .34, 0, .18, 0, 0, .45], bicoBaixo: [.32, .32, .30, 0, -.10, 0, 0, .45], dentes: [.6, .6], bochecha: LUMP, gomoCima: LUMP, gomoBaixo: LUMP, asaD: [.48, .40], asaE: [.48, .40], maoE: HAND, maoD: HAND, peE: HAND, peD: HAND, cigarro: [0, 0, .65] };
const FAMILY = { bochecha: ['cabeca'], bone: ['bone', 'aba'], aba: ['bone', 'aba'], bicoCima: ['bicoCima', 'bicoBaixo', 'dentes'], gomoCima: ['gomoCima', 'gomoBaixo'], bracoE: ['maoE', 'bracoE'], bracoD: ['maoD', 'bracoD'], pernaE: ['peE', 'pernaE'], pernaD: ['peD', 'pernaD'] };
Object.assign(FAMILY, { bicoBaixo: FAMILY.bicoCima, dentes: FAMILY.bicoCima, gomoBaixo: FAMILY.gomoCima, maoE: FAMILY.bracoE, maoD: FAMILY.bracoD, peE: FAMILY.pernaE, peD: FAMILY.pernaD });
const eight = a => Array.from({ length: 8 }, (_, i) => a[i] ?? 0), any = m => rand(-m, m);
function dice(q) {
  if (q === 'cabeca') { const s = any(.2); return eight([s, s, s]); }
  if (/^(bochecha|olho|bone|aba|gomo)/.test(q)) { const s = any(.32); return eight([s + any(.18), s + any(.18), s + any(.15), any(.08), any(.08), any(.06)]); }
  if (q.startsWith('bico')) { const s = any(.35); return [s, s, any(.35), any(.12), any(.30), 0, any(.25), any(.35)]; }
  if (q === 'dentes') return eight([any(.45), any(.45)]); if (q.startsWith('asa')) return eight([any(.35), any(.30)]); if (q === 'cigarro') return eight([0, 0, any(.30)]);
  return /^(mao|pe[ED])/.test(q) ? eight([any(.45), any(.35), any(.30)]) : eight([any(.40), any(.20)]);
}
class Twist {
  constructor() { this.t = {}; this.v = {}; this.s = {}; for (const q in P) { this.t[q] = eight([]); this.v[q] = eight([]); this.s[q] = eight([]); } this.isTwisted = this.isMoving = false; }
  poke(poked) {
    const hold = (a, l) => a.map(x => clamp(x, -l, l)), size = a => Math.hypot(a[0], a[1], a[2]);
    for (const q in P) { const d = dice(q); this.t[q] = hold(this.t[q].map((x, i) => x * .85 + d[i] * .6), limit(q) * .6); }
    for (const [a, b] of [['olhoD', 'olhoE'], ['pernaD', 'pernaE'], ['asaD', 'asaE']]) { const d = dice(a); this.t[a] = hold(this.t[b].map((x, i) => x + d[i] * .25), limit(a) * .6); }
    for (const q of FAMILY[poked] ?? [poked]) {
      const most = eight(BLOWN[q] ?? LIMB), v = this.v[q], full = size(v) / Math.max(.01, size(most)) > .85 && v[0] + v[1] + v[2] > 0, share = q === poked ? 1 : .6, k = rand(.85, 1.1), kick = rand(3.5, 5) * share;
      this.t[q] = full ? most.map(x => x * -.55 * share) : hold(most.map(x => x * share * k), limit(q)); this.s[q][0] += kick; this.s[q][1] -= kick; this.s[q][2] += kick;
    }
    this.isTwisted = this.isMoving = true;
  }
  relax() { if (!this.isTwisted) return; for (const q in P) this.t[q] = eight([]); this.isTwisted = false; this.isMoving = true; }
  move(step, calm) {
    if (!this.isMoving) return; const n = Math.max(1, Math.ceil(step * 240)), h = step / n, brake = calm ? 26 : 7.5; let still = true;
    for (const q in P) { const stiff = 150 + P[q] * 37 % 11 * 9, t = this.t[q], v = this.v[q], s = this.s[q]; for (let j = 0; j < 8; j++) { for (let i = 0; i < n; i++) { s[j] += ((t[j] - v[j]) * stiff - s[j] * brake) * h; v[j] += s[j] * h; } if (Math.abs(t[j] - v[j]) > .004 || Math.abs(s[j]) > .06) still = false; } }
    if (still) { for (const q in P) { this.v[q] = [...this.t[q]]; this.s[q].fill(0); } this.isMoving = false; }
  }
  apply(f) {
    if (!this.isTwisted && !this.isMoving) return;
    for (const q in P) { const l = limit(q), c = this.v[q], p = f.pecas[P[q]]; for (let i = 0; i < 3; i++) { p.size[i] *= Math.exp(clamp(c[i], -l, l) + Math.sign(c[i]) * Math.max(Math.abs(c[i]) - l, 0) * .3); p.move[i] += c[i + 3]; } p.raiz *= Math.exp(clamp(c[6], -.5, .5)); p.ponta *= Math.exp(clamp(c[7], -.6, .6)); }
  }
}

// ---------------------------------------------------------------- the data
const loaded = new Map();
const load = url => { if (!loaded.has(url)) { const p = carregar(url); p.catch(() => loaded.delete(url)); loaded.set(url, p); } return loaded.get(url); };

export async function criarMosca(el, options = {}) {
  const url = String(options.dados ?? new URL('./mosca.bin', import.meta.url));
  return new Mosca(el, await load(url), options);
}

export class Mosca {
  #cena; #twist = new Twist(); #poke = null; #pull = null; #trick = null; #before = null; #shown = null; #raf = 0; #off = [];
  #clock = 0; #last = null; #picture = -1; #stale = true; #turn = 0; #spin = 0; #tilt = 0; #turning = false; #letGoAt = -100; #whirl = 0; #dizzyAt = -100; #wasDizzy = false; #wasTwisted = false; #twistedAt = -100; #awake = -100; #toTrick = 3 + Math.floor(Math.random() * 4); #lastTrick = '';
  #view = [0, 0]; #beforeView = [0, 0]; #zoom = 1; #aside = [0, 0]; #movedAt = 0; #cam = null; #touch = null;

  /// `cena` is what it does left alone; `truques` lets it try something else after some pokes; `onEvent(kind, detail)` hears poked, grabbed, released, dizzy and restored.
  constructor(el, data, { cena = 'dancing', truques = true, onEvent = () => {}, calma } = {}) {
    this.el = el; this.truques = truques; this.onEvent = onEvent; this.shape = data.forma; if (!clips[cena]) throw new Error(`No motion called ${cena}`); this.#cena = cena;
    const calm = matchMedia('(prefers-reduced-motion: reduce)'); this.calma = calma ?? calm.matches; if (calma === undefined) this.#on(calm, 'change', () => { this.calma = calm.matches; this.#stale = true; });
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'low-power' }); this.renderer.autoClear = false; this.renderer.setClearColor(0, 0);
    this.canvas = this.renderer.domElement; const gl = this.gl = this.renderer.getContext(); if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) { this.renderer.dispose(); throw new Error('This browser cannot draw the fly'); }
    Object.assign(this.canvas.style, { display: 'block', width: '100%', height: '100%', userSelect: 'none', webkitUserSelect: 'none', webkitTouchCallout: 'none', webkitTapHighlightColor: 'transparent' }); this.canvas.setAttribute('role', 'img'); this.canvas.setAttribute('aria-label', LABEL); el.append(this.canvas);
    this.#make(data); this.#fingers();
    const size = new ResizeObserver(() => this.#layout()); size.observe(el); this.#off.push(() => size.disconnect()); this.#layout();
    this.#seen = true; const eye = new IntersectionObserver(([e]) => { this.#seen = e.isIntersecting; this.#last = null; }); eye.observe(el); this.#off.push(() => eye.disconnect());
    const tick = now => { this.#raf = requestAnimationFrame(tick); if (this.#seen) this.#tick(now / 1000); }; this.#raf = requestAnimationFrame(tick);
  }
  #seen = true; #face = 0; #faceTo = 0; #glance = 0; #glanceAt = 2; #facing = false;
  /// Which way it flies: 1 to the right, -1 to the left.
  set rumo(way) { this.#faceTo = way < 0 ? 1 : 0; }
  /// Faces the visitor for as long as it is true.
  set encara(on) { if (on === this.#facing) return; this.#facing = on; this.#glance = 0; this.#glanceAt = this.#clock + rand(2, 6); }
  /// Eyes on the road: no looking at the visitor for a while.
  segue() { this.#glance = 0; this.#glanceAt = this.#clock + rand(1.2, 3); }
  #on(target, kind, f, o) { target.addEventListener(kind, f, o); this.#off.push(() => target.removeEventListener(kind, f, o)); }
  get cena() { return this.#cena; }
  set cena(id) { if (!clips[id]) throw new Error(`No motion called ${id}`); if (id === this.#cena) return; this.#cena = id; this.#trick = null; this.#toTrick = Math.max(this.#toTrick, 1); this.#cut(); }
  /// Pokes a piece without a finger: 'olhoE', 'gomoCima', 'asaD'…
  cutuca(piece) { if (!(piece in P)) throw new Error(`No piece called ${piece}`); this.#react(piece); }
  /// Back to its own proportions.
  desentorta() { this.#twist.relax(); }
  remove() { cancelAnimationFrame(this.#raf); this.#off.forEach(f => f()); this.trash.forEach(x => x.dispose()); this.renderer.dispose(); this.canvas.remove(); }

  // ---------------------------------------------------------------- what it is drawn with
  #make(d) {
    const raw = d.pos, pos = new Float32Array(raw.length), ind = d.ind.slice(), pes = Float32Array.from(d.pes, x => x / 255), info = d.info; raw.forEach((x, i) => pos[i] = d.lo[i % 3] + x / 65535 * d.tam);
    const m = build(openPose(), this.shape), nb = m.bones.length, back = this.back = m.frames.map(inv), low = nb + 2, high = nb + 3, inLow = back[low], inHigh = back[high];
    const ball = (q, c, r) => (Math.hypot((q[0] - c[0]) / r[0], (q[1] - c[1]) / r[1], (q[2] - c[2]) / r[2]) - 1) * Math.min(...r);
    for (let i = 0; i < d.n; i++) {
      const k = i * 4; if (pes[k] + pes[k + 1] + pes[k + 2] + pes[k + 3] === 0) { ind[k] = nb + 3 + ind[k]; pes[k] = 1; continue; }
      // The app has one bone for the body; here each lump is its own, so that both can be blown up.
      const slot = [0, 1, 2, 3].find(j => ind[k + j] === 0 && pes[k + j] > 0); if (slot === undefined) continue;
      const q = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], up = 1 / (1 + Math.exp((ball(pt(inHigh, q), [-.04, 2.44, .05], [.63, .52, .58]) - ball(pt(inLow, q), [.05, 1.62, -.16], [.60, .56, .62])) / .06)), all = pes[k + slot];
      let least = slot === 0 ? 1 : 0; for (let j = 0; j < 4; j++) if (j !== slot && pes[k + j] < pes[k + least]) least = j;
      const rest = 1 - pes[k + least]; ind[k + slot] = low; pes[k + slot] = all * (1 - up); ind[k + least] = high; pes[k + least] = all * up; for (let j = 0; j < 4; j++) pes[k + j] /= rest;
    }
    // Warts on the body keep still here, so their rim would get a full ring from the pen: softer slopes leave only its little arc.
    const nor = d.nor.slice(); for (const w of m.warts.filter(w => !w.head)) { const c = pt(m.B, w.c), n = nz(dr(m.B, w.n)); for (let i = 0; i < d.n; i++) if (info[i * 4 + 2] === 1 && Math.hypot(pos[i * 3] - c[0], pos[i * 3 + 1] - c[1], pos[i * 3 + 2] - c[2]) < w.r * 2.6) for (let j = 0; j < 3; j++) nor[i * 4 + j] = nor[i * 4 + j] * .45 + n[j] * 127 * .55; }
    const g = new THREE.BufferGeometry(), at = (n, a, s, norm) => g.setAttribute(n, new THREE.BufferAttribute(a, s, norm)); at('position', pos, 3); at('normal', nor, 4, true); at('aInfo', info, 4); at('aBoca', d.boca, 1, true); at('aInd', ind, 4); at('aPes', pes, 4); g.setIndex(new THREE.BufferAttribute(d.idx, 1));

    const n = m.frames.length; this.mats = new THREE.DataTexture(new Float32Array(n * 16), 4, n, THREE.RGBAFormat, THREE.FloatType);
    const v3 = () => ({ value: new THREE.Vector3() }), m4 = a => new THREE.Matrix4().fromArray(a), rgb = a => ({ value: new THREE.Vector3(...a) }), f = this.shape, H0 = inv(m.H), B0 = inv(m.B), eyes = [inv(m.eyeE), inv(m.eyeD)], v4 = (a, w) => new THREE.Vector4(...a, w);
    const u = this.u = { uMats: { value: this.mats }, uRo: v3(), uDir: v3(), uCima: v3(), uOlho: v3(), uLuz: v3(), uLx: v3(), uLy: v3(), uTam: v3(), uLado: { value: new THREE.Vector2() }, uSombra: { value: null }, uChao: v3(), uA: { value: null }, uB: { value: null }, uF: { value: null }, uO: { value: null }, uTela: { value: new THREE.Vector2() }, uPena: { value: new THREE.Vector4() }, uJeito: { value: new THREE.Vector4() },
      uCabeca0: { value: m4(H0) }, uCorpo0: { value: m4(B0) }, uCabeca: { value: m4(H0) }, uCorpo: { value: m4(B0) }, uOlho0: { value: eyes.map(m4) }, uOlhoI: { value: eyes.map(m4) }, uBone0: { value: m4(mm(inv(m.boneOwn), m.capInv)) }, uCorPele: rgb(f.corPele), uCorBone: rgb(f.corBone), uCorOlho: rgb(f.corOlho), uCorAsa: rgb(f.corAsa), uPintas: { value: f.pintas }, uPx: { value: 1 / 66 }, uSemente: { value: 0 }, uBrasa: { value: 0 }, uBone: { value: 0 }, uPalpebra: { value: new THREE.Vector2() }, uIris: { value: new THREE.Vector2(f.pecas[P.olhoE].iris, f.pecas[P.olhoD].iris) },
      uVerruga: { value: m.warts.map(w => v4(w.c, w.r)) }, uVerrugaN: { value: m.warts.map(w => new THREE.Vector3(...w.n)) }, uNaCabeca: { value: m.warts.filter(w => w.head).length }, uCig: { value: [v4(m.cig.a, m.cig.r), v4(m.cig.b, 0)] }, uAsaO: { value: m.wings.map(w => v4(w.o, w.r)) }, uAsaU: { value: m.wings.map(w => v4(w.u, w.l)) }, uAsaN: { value: m.wings.map(w => v4(w.n, w.e)) } };
    const mat = (vertexShader, fragmentShader, o = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms: u, blending: THREE.NoBlending, side: THREE.DoubleSide, depthTest: false, depthWrite: false, ...o }), deep = { depthTest: true, depthWrite: true };
    const scene = (...parts) => { const s = new THREE.Scene(); s.matrixWorldAutoUpdate = false; parts.forEach(([geo, material, order]) => { const x = new THREE.Mesh(geo, material); x.frustumCulled = false; x.renderOrder = order ?? 0; s.add(x); this.trash.push(geo, material); }); return s; };
    const full = () => new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const many = (geo, most, ...attrs) => { const o = new THREE.InstancedBufferGeometry(); o.index = geo.index; o.setAttribute('position', geo.attributes.position); for (const a of attrs) { const b = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4); b.setUsage(THREE.DynamicDrawUsage); o.setAttribute(a, b); } o.instanceCount = 0; return o; };
    const quad = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); quad.setIndex([0, 1, 2, 0, 2, 3]);
    this.trash = [this.mats]; this.hair = many(quad, m.hairs.length * 3, 'aA', 'aB'); this.smoke = many(new THREE.IcosahedronGeometry(1, 3), 400, 'aBola');
    const flyMat = mat(G.flyV, G.flyF({ warts: m.warts.length }), deep);
    this.scenes = { sombra: scene([g, mat(G.shadowV, G.shadowF, deep)]), fly: scene([full(), mat(G.fullV, G.floorF), -1], [g, flyMat], [this.smoke, mat(G.smokeV, G.smokeF, deep)]), hair: scene([this.hair, mat(G.hairV, G.hairF)]), ink: scene([full(), mat(G.fullV, G.inkF)]), small: scene([full(), mat(G.fullV, G.smallF)]) };
    this.eye = new THREE.Camera(); const near = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false };
    this.rt = { sombra: new THREE.WebGLRenderTarget(SOMBRA, SOMBRA, { ...near, depthTexture: new THREE.DepthTexture(SOMBRA, SOMBRA, THREE.UnsignedIntType) }), g: new THREE.WebGLRenderTarget(4, 4, { ...near, count: 2, type: THREE.HalfFloatType }), f: new THREE.WebGLRenderTarget(4, 4, { ...near, depthBuffer: false }), o: new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, generateMipmaps: false }) };
    this.trash.push(...Object.values(this.rt)); u.uSombra.value = this.rt.sombra.depthTexture; [u.uA.value, u.uB.value] = this.rt.g.textures; u.uF.value = this.rt.f.texture; u.uO.value = this.rt.o.texture;
  }
  #layout() {
    const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return; this.dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (w * h)));
    this.w = w; this.h = h; this.ppu = Math.min(w / 6.6, h / 7.2); this.ground = [w * .5, Math.min(h - this.ppu * .95, h / 2 + this.ppu * 2.75)]; this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false);
    const W = Math.round(w * this.dpr * SOBRA), H = Math.round(h * this.dpr * SOBRA); for (const k of ['g', 'f', 'o']) this.rt[k].setSize(W, H); this.#stale = true;
    // A new size empties the canvas, so it is filled again before anybody sees it.
    if (this.#shown) this.#draw();
  }

  // ---------------------------------------------------------------- fingers
  #where(e) { const r = this.canvas.getBoundingClientRect(); return [(e.clientX - r.left) * this.w / r.width, (e.clientY - r.top) * this.h / r.height]; }
  /// The piece at a place on the canvas. Next to it counts too.
  pecaEm(x, y, near = 14) {
    if (!this.#shown || !this.w) return null; const k = this.dpr * SOBRA, t = this.rt.g, r = Math.ceil(near * k), cx = Math.round(x * k), cy = Math.round(t.height - 1 - y * k), x0 = Math.max(0, cx - r), y0 = Math.max(0, cy - r), w = Math.min(t.width, cx + r + 1) - x0, h = Math.min(t.height, cy + r + 1) - y0; if (w <= 0 || h <= 0) return null;
    const px = new Float32Array(w * h * 4), gl = this.gl; this.renderer.setRenderTarget(t); gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.readPixels(x0, y0, w, h, gl.RGBA, gl.FLOAT, px); this.renderer.setRenderTarget(null);
    let best = r * r + 1, id = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = px[(j * w + i) * 4 + 3]; if (a < 1.5) continue; const d = (x0 + i - cx) ** 2 + (y0 + j - cy) ** 2; if (d < best) { best = d; id = Math.round(a / 2); } } return names[id] ?? null;
  }
  #fingers() {
    const c = this.canvas; let hold = 0, looked = 0;
    // Around the fly the page scrolls as usual.
    this.#on(c, 'touchstart', e => { const t = e.changedTouches[0]; if (this.#touch || this.pecaEm(...this.#where(t))) e.preventDefault(); }, { passive: false }); this.#on(c, 'contextmenu', e => { if (this.#touch) e.preventDefault(); });
    this.#on(c, 'pointerdown', e => {
      if (this.#touch || e.button !== 0) return; const at = this.#where(e), piece = this.pecaEm(...at); if (!piece) return; if (e.pointerType === 'mouse') e.preventDefault();
      try { c.setPointerCapture(e.pointerId); } catch { /* the finger is already gone */ } c.style.cursor = 'grabbing'; const t = this.#touch = { id: e.pointerId, kind: 'wait', start: at, last: at, time: e.timeStamp, speed: 0, piece };
      hold = setTimeout(() => { if (this.#touch !== t || t.kind !== 'wait') return; t.kind = 'pull'; this.#pull = { piece, target: [0, 0, 0], offset: [0, 0, 0], speed: [0, 0, 0], held: true }; this.#spin = 0; this.onEvent('grabbed', piece); }, HOLD);
    });
    this.#on(c, 'pointermove', e => {
      const at = this.#where(e), t = this.#touch; if (!t) { if (e.pointerType === 'mouse' && e.timeStamp - looked > 90) { looked = e.timeStamp; c.style.cursor = this.pecaEm(...at, 6) ? 'grab' : ''; } return; } if (t.id !== e.pointerId) return;
      const by = [at[0] - t.start[0], at[1] - t.start[1]];
      if (t.kind === 'wait') { if (Math.hypot(...by) > SLOP) { clearTimeout(hold); t.kind = 'turn'; } }
      else if (t.kind === 'turn') { const dx = at[0] - t.last[0], dy = at[1] - t.last[1], k = this.ppu / 25; this.#turning = true; this.#spin = 0; this.#turn += dx / 52 / k; this.#whirl += Math.abs(dx / 52 / k); this.#tilt = clamp(this.#tilt + dy / 130 / k, -.7, .85); t.speed += (dx / k / Math.max((e.timeStamp - t.time) / 1000, .004) - t.speed) * .4; }
      else if (this.#pull?.held) { const way = mul(add(mul(this.#cam.right, by[0]), mul(this.#cam.up, -by[1])), 1 / this.ppu), l = len(way), most = 2.3; this.#pull.target = l > .001 ? mul(way, most * (1 - Math.exp(-l / most)) / l) : way; }
      t.last = at; t.time = e.timeStamp;
    });
    const end = (e, cancelled) => {
      const t = this.#touch; if (!t || t.id !== e.pointerId) return; clearTimeout(hold); this.#touch = null; c.style.cursor = '';
      if (t.kind === 'wait') { if (!cancelled) this.#react(t.piece); }
      // A finger that stopped before leaving doesn't throw it.
      else if (t.kind === 'turn') { this.#turning = false; this.#spin = !cancelled && e.timeStamp - t.time < 80 ? clamp(t.speed / 52, -26, 26) : 0; this.#letGoAt = this.#clock; }
      else if (this.#pull) { this.#pull.held = false; this.#pull.target = [0, 0, 0]; this.#letGoAt = this.#clock; this.onEvent('released', Math.min(len(this.#pull.offset) / 1.5, 1)); }
    };
    this.#on(c, 'pointerup', e => end(e, false)); this.#on(c, 'pointercancel', e => end(e, true)); this.#on(c, 'lostpointercapture', e => end(e, true));
  }
  #react(piece) { this.#poke = { spot: spotOf(piece), left: isLeft(piece), since: this.#clock }; this.#awake = this.#clock + 2.6; this.#letGoAt = this.#twistedAt = this.#clock; this.#twist.poke(piece); this.#toTrick--; this.onEvent('poked', piece); }

  // ---------------------------------------------------------------- time
  #cut() { if (this.#shown) this.#before = { pose: this.#shown, since: this.#clock }; this.#beforeView = this.#view; this.#stale = true; }
  get #back() { return !this.#turning && !this.#pull && this.#clock - this.#letGoAt > PATIENCE && (Math.abs(this.#turn) > .004 || Math.abs(this.#tilt) > .004); }
  get #lively() { const c = this.#clock; return this.#turning || !!this.#pull || !!this.#touch || Math.abs(this.#spin) > .02 || this.#back || this.#twist.isMoving || c - (this.#poke?.since ?? -100) < POKE || c - this.#dizzyAt < DIZZY || c - (this.#before?.since ?? -100) < CHANGE; }
  #tick(now) {
    const step = clamp(now - (this.#last ?? now), 0, .1); this.#last = now; this.#clock += step; const c = this.#clock; if (!this.w) return;
    // Now and then it turns to face the visitor, stays a moment and goes back to looking ahead.
    if (!this.calma && !this.#facing && c > this.#glanceAt) { this.#glance = this.#glance ? 0 : rand(.24, .32); this.#glanceAt = c + (this.#glance ? rand(1.1, 2.2) : rand(2, 6)); }
    const face = this.#facing ? .5 : this.#faceTo || this.#glance;
    if (Math.abs(face - this.#face) > .002) { this.#face += (face - this.#face) * (this.calma ? 1 : 1 - Math.exp(-step * (this.#facing || this.#faceTo ? 9 : 6))); this.#stale = true; }
    if (!this.#turning) {
      this.#turn += this.#spin * step; this.#whirl += Math.abs(this.#spin) * step; this.#spin *= Math.exp(-step * 1.5);
      if (Math.abs(this.#spin) < .5) { this.#spin *= Math.exp(-step * 8); if (this.#whirl > 4 * Math.PI && c - this.#letGoAt < 8) this.#dizzyAt = c; this.#whirl = 0; }
      if (this.#back) { this.#turn -= Math.round(this.#turn / (2 * Math.PI)) * 2 * Math.PI; this.#turn *= Math.exp(-step * 3.2); } if (c - this.#letGoAt > .6 && !this.#pull) this.#tilt *= Math.exp(-step * 2.5);
    }
    const p = this.#pull; if (p) {
      const n = Math.max(1, Math.ceil(step * 240)), h = step / n, stiff = p.held ? 900 : 420, brake = p.held ? 48 : 6.5; for (let i = 0; i < n; i++) { p.speed = add(p.speed, mul(sub(mul(sub(p.target, p.offset), stiff), mul(p.speed, brake)), h)); p.offset = add(p.offset, mul(p.speed, h)); }
      if (!p.held && len(p.offset) < .012 && len(p.speed) < .15) { this.#pull = null; this.#letGoAt = c; }
    }
    if (this.#twist.isTwisted && !this.#turning && !this.#pull && c - Math.max(this.#twistedAt, this.#letGoAt) > GRUDGE) this.#twist.relax(); this.#twist.move(step, this.calma);
    if (this.#trick && c - this.#trick.since > TRICK) { this.#trick = null; this.#cut(); }
    else if (this.truques && !this.#trick && this.#toTrick <= 0 && this.#poke && c - this.#poke.since > POKE && !this.#pull && !this.#turning) { this.#toTrick = 4 + Math.floor(Math.random() * 3); const o = Object.keys(clips).filter(k => k !== 'sleeping' && k !== this.#cena && k !== this.#lastTrick); if (!this.calma) { this.#cut(); this.#lastTrick = o[Math.floor(Math.random() * o.length)]; this.#trick = { id: this.#lastTrick, since: c }; } }
    const dizzy = c - this.#dizzyAt < DIZZY; if (dizzy !== this.#wasDizzy) { this.#wasDizzy = dizzy; if (dizzy) this.onEvent('dizzy'); } if (this.#twist.isTwisted !== this.#wasTwisted) { this.#wasTwisted = this.#twist.isTwisted; if (!this.#wasTwisted) this.onEvent('restored'); }
    // Left alone it moves like a cartoon, twelve drawings a second.
    const lively = this.#lively, picture = this.calma && !lively ? 0 : Math.floor(c * 12); if (!this.#stale && !lively && picture === this.#picture) return; this.#picture = picture; this.#stale = false; this.#draw();
  }

  // ---------------------------------------------------------------- how it takes it (noApp.swift)
  #figure() {
    const c = this.#clock, id = this.#trick?.id ?? this.#cena, clip = clips[id]; let frame = this.calma ? clip.foto * 36 : (c - (this.#trick?.since ?? 0)) * 12; if (!this.#lively) frame = Math.floor(frame);
    let p = poseOf(id, frame / 36 % 1, Math.floor(frame)); if (this.#cena === 'sleeping' && (c < this.#awake || this.#pull)) p.lid = 0;
    if (this.#before) { const k = (c - this.#before.since) / CHANGE; if (k < 1) p = between(this.#before.pose, p, ease(k)); else this.#before = null; }
    this.#shown = p; p = copyPose(p); p.shadow = .001; const f = copyShape(this.shape); this.#twist.apply(f); this.#whirlAround(p); if (this.#poke) this.#act(p); if (this.#pull) this.#stretch(p, f); return [p, f, clip];
  }
  #whirlAround(p) {
    const fast = Math.min(1, Math.abs(this.#spin) / 13); if (fast > .02) { p.left.at = add(p.left.at, mul([.55, .75, 0], fast)); p.right.at = add(p.right.at, mul([-.55, .75, 0], fast)); p.small = add(p.small, mul([-.35, .3, 0], fast)); p.wingUp += (1 - p.wingUp) * fast; p.jaw += .35 * fast; }
    const t = this.#clock - this.#dizzyAt; if (t < DIZZY) { const k = 1 - ease(t / DIZZY), { sin, cos } = Math; p.roll += .30 * sin(t * 5.2) * k; p.pitch += .16 * cos(t * 5.2) * k; p.headRoll += .45 * sin(t * 5.2 - .8) * k; p.headYaw += .40 * cos(t * 5.2 - .8) * k; p.pos = add(p.pos, [.22 * sin(t * 5.2 + .5) * k, 0, 0]); p.lid = Math.max(p.lid, .45 * k); p.jaw += .2 * k; }
  }
  #act(p) {
    const { spot, left, since } = this.#poke, t = this.#clock - since; if (t >= POKE) return; const side = left ? 1 : -1, flinch = shake(t, 24, 6), jaw = x => p.jaw = Math.max(p.jaw, x), { sin, abs, exp, PI, min, max } = Math; p.squash *= 1 - .16 * flinch; p.headSquash *= 1 - .12 * flinch;
    if (spot === 'eye') { const hurt = bump(t, 0, .10, 1.3), h = bump(t, .10, .35, 1.45); p.headPitch -= .50 * bump(t, 0, .08, .7); p.headYaw -= side * .35 * hurt; jaw(.62 * hurt); p.lid = max(p.lid, bump(t, 0, .05, .9)); p.headRoll += .20 * shake(t, 30, 3); if (left) p.left.at = mix(p.left.at, [.95, 3.55, 1.35], h); else p.right.at = mix(p.right.at, [-.95, 3.50, 1.35], h); }
    if (spot === 'cap') { const k = min(1, t / .75), up = max(0, sin(k * PI)); p.capUp += .85 * up; p.capTilt += .9 * sin(k * 2 * PI); p.headUp -= .10 * bump(t, 0, .08, .5); p.headPitch -= .25 * up; }
    if (spot === 'mouth') { jaw(.70 * abs(sin(t * 13)) * exp(-t * 1.8)); p.snoutSide += .9 * shake(t, 22, 3); p.headYaw += .45 * shake(t, 22, 3); }
    if (spot === 'head') { p.headYaw += .75 * shake(t, 19, 2.8); p.headRoll += .35 * shake(t, 15, 2.8); p.headUp += .22 * bump(t, 0, .1, .6); jaw(.35 * bump(t, 0, .1, 1)); }
    if (spot === 'cigarette') { const cough = abs(sin(t * 9)) * exp(-t * 1.6); p.puff = min(1, t / 1.3); p.glow = bump(t, 0, .1, .6); p.headPitch += .42 * cough; p.pitch += .12 * cough; jaw(.55 * cough); }
    if (spot === 'body') { this.#jump(p, t, .8); const up = bump(t, .08, .32, .85); p.left.at = add(p.left.at, mul([.45, 1.2, .1], up)); p.right.at = add(p.right.at, mul([-.45, 1, .1], up)); jaw(.55 * bump(t, 0, .15, .9)); }
    if (spot === 'wing') { this.#jump(p, t, .6); this.#round(p, side * 2 * PI * ease(t / .8)); p.wingUp += (1 - p.wingUp) * bump(t, 0, .1, 1.2); p.wingFlap += .7 * sin(t * 70) * exp(-t * 1.5); }
    if (spot === 'hand') { const up = bump(t, 0, .18, 1.2), fist = .35 * sin(t * 26) * up, h = left ? p.left : p.right; h.at = mix(h.at, left ? [1.45, 3.75 + fist, .95] : [-1.45, 3.70 + fist, .95], up); h.index *= 1 - up; h.rest *= 1 - up; jaw(.45 * bump(t, 0, .15, 1.1)); p.headRoll += .18 * shake(t, 24, 2); }
    if (spot === 'foot') { const hop = bump(t, 0, .12, 1.4); if (p.stand > 0) { const q = left ? p.leftFoot : p.rightFoot, up = .30 * abs(sin(t * 10)) * hop; q.at = add(q.at, mul([side * .12, .75 + .1 * sin(t * 18), .35], hop)); p.pos = add(p.pos, [0, up, 0]); this.#carry(p, [0, up, 0]); } p.roll -= side * .14 * hop; jaw(.5 * hop); }
  }
  /// Goes round on the spot with everything it has.
  #round(p, angle) { const M = Ry(angle), go = (o, ...ks) => { for (const k of ks) if (o[k]) o[k] = dr(M, o[k]); }; go(p, 'pos', 'small', 'small2', 'cigAt', 'cigDir', 'wind', 'shadowAt'); for (const h of [p.left, p.right]) go(h, 'at', 'fingers', 'thumbSide', 'pole'); for (const h of [p.leftFoot, p.rightFoot]) go(h, 'at', 'toe', 'knee'); p.yaw += angle; }
  /// Hands and feet along with the body.
  #carry(p, way) { for (const h of [p.left, p.right, p.leftFoot, p.rightFoot]) h.at = add(h.at, way); for (const k of ['small', 'small2', 'cigAt']) if (p[k]) p[k] = add(p[k], way); }
  #jump(p, t, height) { const crouch = bump(t, 0, .08, .18), land = bump(t, .62, .72, 1.1), k = clamp((t - .14) / .50, 0, 1), up = 4 * k * (1 - k) * height; p.squash *= 1 - .20 * crouch - .24 * land + .14 * up; p.pos = add(p.pos, [0, up, 0]); this.#carry(p, [0, up, 0]); p.shadow *= 1 - .35 * up; }
  /// Gives way where it is pulled, and the rest follows a little.
  #stretch(p, f) {
    const { offset: way, piece } = this.#pull, much = len(way), root = mm(Ry(p.yaw), Rx(p.pitch), Rz(p.roll)), body = dr(inv(root), way), head = dr(inv(mm(root, Ry(p.headYaw), Rx(p.headPitch), Rz(p.headRoll))), way), at = q => f.pecas[P[q]], move = (q, v) => at(q).move = add(at(q).move, v); let follow = .16; p.jaw = Math.max(p.jaw, Math.min(.55, much * .45));
    switch (piece) {
      case 'maoE': case 'bracoE': p.left.at = add(p.left.at, way); break;
      case 'maoD': case 'bracoD': p.right.at = add(p.right.at, way); break;
      case 'bracinhoD': p.small = add(p.small, way); break;
      case 'bracinhoE': { const w = 1 / Math.sqrt(p.squash), hip = [0, 1.62, 0], M = mm(T(add(p.pos, hip)), root, S([w, p.squash, w]), T(mul(hip, -1))); p.small2 = add(p.small2 ?? pt(M, [1.02, 1.36, .62]), way); break; }
      case 'peE': case 'pernaE': p.leftFoot.at = add(p.leftFoot.at, way); break;
      case 'peD': case 'pernaD': p.rightFoot.at = add(p.rightFoot.at, way); break;
      case 'cabeca': case 'bochecha': move('cabeca', body); p.headSquash *= clamp(1 + .10 * way[1], .75, 1.3); break;
      case 'bicoCima': case 'bicoBaixo': move(piece, head); move('dentes', mul(head, .06)); follow = .10; break;
      case 'dentes': move('dentes', mul(head, .35)); break;
      // Like chewing gum: it stays stuck to the head and gets long and thin on the way to the finger.
      case 'olhoE': case 'olhoD': { const l = len(head), e = at(piece); if (l > .001) { e.turn = qmul(qpart(qto([0, 0, 1], mul(head, 1 / l)), 1 - Math.exp(-l * 2.4)), e.turn); move(piece, mul(head, .42)); const thin = Math.max(.72, 1 - .13 * l); e.size = times(e.size, [thin, thin, 1 + .55 * l]); } follow = .10; break; }
      case 'bone': case 'aba': move('bone', mul(head, .75)); follow = .06; break;
      case 'asaE': case 'asaD': { const out = nz([piece === 'asaE' ? .75 : -.75, .05, -.80]), along = dot(body, out), w = at(piece); w.size[1] *= Math.max(.6, 1 + .45 * along); w.size[0] *= Math.max(.75, 1 - .10 * along); w.turn = qmul(qto(out, nz(add(mul(out, 2.2), body))), w.turn); p.wingUp += (1 - p.wingUp) * Math.min(1, much * 1.5); follow = .12; break; }
      case 'cigarro': move('cigarro', way); follow = .05; break;
      default: p.squash *= clamp(1 + .26 * way[1], .6, 1.55); follow = .62;
    }
    p.pos = add(p.pos, mul(way, follow)); if (p.stand === 0) this.#carry(p, mul(way, follow)); p.roll -= body[0] * .10; p.pitch += body[2] * .08;
  }

  // ---------------------------------------------------------------- drawing
  #look(view, side = [0, 0]) { const [az, el] = view, c = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], right = [Math.cos(az), 0, -Math.sin(az)], up = cross(c, right), ro = add([0, 2.5, 0], mul(c, 13)); return { c, right, up, ro, side, on: q => { const d = sub(q, ro), z = -dot(d, c); return [dot(d, right) * 13 / z, dot(d, up) * 13 / z, 13 / z]; } }; }
  /// Gets out of the way at once when a piece gets out of hand, and slowly comes back.
  #room(m, eye, feet) {
    let lo = [0, -.55], hi = [0, 0]; const put = (q, r) => { const [x, y, k] = eye.on(q), s = r * k + .25; lo = [Math.min(lo[0], x - feet[0] - s), Math.min(lo[1], y - feet[1] - s)]; hi = [Math.max(hi[0], x - feet[0] + s), Math.max(hi[1], y - feet[1] + s)]; };
    const fr = m.frames, n = m.bones.length, big = len(dr(m.H, [1, 0, 0])); m.bones.forEach((b, i) => { const h = i < m.inHead; put(h ? pt(m.H, b.a) : b.a, b.ra * (h ? big : 1)); put(h ? pt(m.H, b.b) : b.b, b.rb * (h ? big : 1)); });
    const egg = (M, c, r) => { for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) put(pt(M, add(c, times(nz([x, y, z]), r))), .05); };
    egg(fr[1], [0, 3.46, -.06], [.86, .90, .76]); egg(fr[n + 2], [.03, 1.56, -.20], [.66, .66, .70]); egg(fr[n + 3], [0, 2.46, 0], [.70, .58, .66]); egg(fr[n + 4], [.50, 4.02, .48], [.62, .62, .62]); egg(fr[n + 5], [-.45, 3.94, .50], [.58, .58, .58]); egg(fr[n + 6], [.01, .23, -.20], [.73, .59, .82]); egg(fr[n + 7], [0, .10, .62], [.55, .22, 1.08]);
    for (const w of m.wings) { const s = mul(cross(w.n, w.u), 1 / w.e); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = w.r * 1.12; put(add(add(w.o, mul(w.u, w.l + r * Math.sin(a))), mul(s, r * Math.cos(a))), .05); } } put(m.cig.b, .1);
    const back = 1 - Math.exp(-clamp(this.#clock - this.#movedAt, 0, .1) * .9); this.#movedAt = this.#clock; const room = [this.w / this.ppu, this.h / this.ppu], stand = [this.ground[0] / this.ppu, (this.h - this.ground[1]) / this.ppu];
    this.#zoom = Math.max(.45, Math.min(room[0] / (hi[0] - lo[0]), room[1] / (hi[1] - lo[1]), this.#zoom + (1 - this.#zoom) * back)); this.#aside = [0, 1].map(i => clamp(this.#aside[i] * (1 - back), -lo[i] * this.#zoom - stand[i], Math.max(-lo[i] * this.#zoom - stand[i], room[i] - hi[i] * this.#zoom - stand[i])));
  }
  #draw() {
    const [p, f, clip] = this.#figure(), c = this.#clock, k = (c - (this.#before?.since ?? -100)) / CHANGE, to = [-Math.abs(clip.cam[0]), clip.cam[1]]; // always looking to the right, as in the app
    if (k < 1) { let dx = to[0] - this.#beforeView[0]; dx -= Math.round(dx / (2 * Math.PI)) * 2 * Math.PI; this.#view = [this.#beforeView[0] + dx * ease(k), lerp(this.#beforeView[1], to[1], ease(k))]; } else this.#view = to;
    const view = [this.#view[0] - this.#turn + this.#face * 2 * Math.abs(clip.cam[0]), clamp(this.#view[1] + this.#tilt, -.35, 1.2)], eye = this.#cam = this.#look(view), feet = eye.on([0, 0, 0]), m = build(p, f); this.#room(m, eye, feet);
    const pts = this.ppu * this.#zoom, unit = pts * this.dpr * SOBRA, u = this.u, set = (n, v) => u[n].value.set(...v), t = this.rt.g; set('uRo', eye.ro); set('uDir', eye.right); set('uCima', eye.up); set('uOlho', eye.c); set('uTam', [t.width, t.height, unit]);
    set('uLado', [feet[0] + (this.w / 2 - this.ground[0]) / pts - this.#aside[0] / this.#zoom, feet[1] - (this.h / 2 - this.ground[1]) / pts - this.#aside[1] / this.#zoom]);
    const L = nz(add(add(mul(eye.right, .18), mul(eye.up, .80)), mul(eye.c, .57))), lx = nz(cross([0, 1, .01], L)); set('uLuz', L); set('uLx', lx); set('uLy', cross(L, lx)); set('uChao', m.shadow); set('uPalpebra', [m.lid, m.lidTilt]); u.uBrasa.value = m.glow; u.uBone.value = m.cap[3]; u.uPx.value = 1 / clip.ppu; u.uSemente.value = this.calma ? 0 : Math.floor(c * 12) % 4;
    u.uCabeca.value.fromArray(inv(m.H)); u.uCorpo.value.fromArray(inv(m.B)); [m.eyeE, m.eyeD].forEach((e, i) => u.uOlhoI.value[i].fromArray(inv(e))); set('uPena', [unit / clip.ppu, 2.7 * unit / clip.ppu * f.traco, 0, 0]); set('uJeito', [u.uSemente.value, 5 * f.tremor, f.solto, 0]); u.uTela.value.set(this.canvas.width, this.canvas.height);
    const a = this.mats.image.data; m.frames.forEach((x, i) => a.set(mm(x, this.back[i]), i * 16)); this.mats.needsUpdate = true;
    const A = this.hair.attributes.aA, B = this.hair.attributes.aB; let n = 0; for (const h of m.hairs) { const q = [h.a, mix(mix(h.a, h.b, .33), mix(h.b, h.c, .33), .33), mix(mix(h.a, h.b, .67), mix(h.b, h.c, .67), .67), h.c], w = [1, .8, .5, .08]; for (let i = 0; i < 3; i++, n++) { A.setXYZW(n, ...q[i], h.r * w[i]); B.setXYZW(n, ...q[i + 1], h.r * w[i + 1]); } } this.hair.instanceCount = n; A.needsUpdate = B.needsUpdate = true;
    const s = this.smoke.attributes.aBola; n = 0; for (const b of m.smoke) { const many = clamp(Math.ceil(len(sub(b.b, b.a)) / Math.max(.01, Math.min(b.ra, b.rb) * .35)), 1, 12); for (let i = 0; i <= many && n < 400; i++, n++) s.setXYZW(n, ...mix(b.a, b.b, i / many), lerp(b.ra, b.rb, i / many)); } this.smoke.instanceCount = n; s.needsUpdate = true;
    const r = this.renderer, go = (scene, target, clear) => { r.setRenderTarget(target); if (clear) r.clear(); r.render(scene, this.eye); }; go(this.scenes.sombra, this.rt.sombra, true); go(this.scenes.fly, t, true); go(this.scenes.hair, this.rt.f, true); go(this.scenes.ink, this.rt.o); go(this.scenes.small, null);
  }
}
