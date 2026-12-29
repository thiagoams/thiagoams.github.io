// The fly's skeleton: the same sums as `build` in Mosca 3D/editor/mosca.swift, and its motions.
// A pose and a shape go in; bones, hairs, wings, teeth and the place of every piece come out.

// ---------------------------------------------------------------- vectors, matrices (columns first), quaternions
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const times = (a, b) => [a[0] * b[0], a[1] * b[1], a[2] * b[2]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = a => Math.hypot(a[0], a[1], a[2]);
export const nz = a => mul(a, 1 / len(a));
export const lerp = (a, b, t) => a + (b - a) * t;
export const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const ease = x => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
const sum = (...v) => v.reduce(add);

export const mm = (...ms) => ms.reduce((a, b) => {
  const o = new Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
});
export const cols = (x, y, z, o) => [...x, 0, ...y, 0, ...z, 0, ...o, 1];
export const T = v => cols([1, 0, 0], [0, 1, 0], [0, 0, 1], v);
export const S = v => cols([v[0], 0, 0], [0, v[1], 0], [0, 0, v[2]], [0, 0, 0]);
export const Rx = a => cols([1, 0, 0], [0, Math.cos(a), Math.sin(a)], [0, -Math.sin(a), Math.cos(a)], [0, 0, 0]);
export const Ry = a => cols([Math.cos(a), 0, -Math.sin(a)], [0, 1, 0], [Math.sin(a), 0, Math.cos(a)], [0, 0, 0]);
export const Rz = a => cols([Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1], [0, 0, 0]);
export const dr = (m, p) => [0, 1, 2].map(r => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2]);
export const pt = (m, p) => add(dr(m, p), [m[12], m[13], m[14]]);
/// Undoes a move, turn and stretch.
export const inv = m => {
  const x = m.slice(0, 3), y = m.slice(4, 7), z = m.slice(8, 11), k = 1 / dot(x, cross(y, z));
  const a = mul(cross(y, z), k), b = mul(cross(z, x), k), c = mul(cross(x, y), k), o = m.slice(12, 15);
  return cols([a[0], b[0], c[0]], [a[1], b[1], c[1]], [a[2], b[2], c[2]], [-dot(a, o), -dot(b, o), -dot(c, o)]);
};
export const act = (q, v) => { const u = mul(cross(q, v), 2); return sum(v, mul(u, q[3]), cross(q, u)); };
export const Q = q => cols(act(q, [1, 0, 0]), act(q, [0, 1, 0]), act(q, [0, 0, 1]), [0, 0, 0]);
export const qmul = (a, b) => [...sum(mul(b, a[3]), mul(a, b[3]), cross(a, b)), a[3] * b[3] - dot(a, b)];
/// The turn that takes one direction to another.
export const qto = (a, b) => {
  const w = 1 + dot(a, b); if (w < 1e-5) return [...nz(cross(a, Math.abs(a[0]) < .9 ? [1, 0, 0] : [0, 1, 0])), 0];
  const c = cross(a, b), l = Math.hypot(...c, w); return [...mul(c, 1 / l), w / l];
};
/// Part of a turn, from none at 0 to all of it at 1.
export const qpart = (q, t) => { const a = Math.acos(clamp(q[3], -1, 1)), s = Math.sin(a); return s < 1e-5 ? [0, 0, 0, 1] : [...mul(q, Math.sin(a * t) / s), Math.cos(a * t)]; };

// ---------------------------------------------------------------- pieces
export const P = { cabeca: 1, bochecha: 2, olhoD: 3, olhoE: 4, bone: 5, aba: 6, bicoCima: 7, bicoBaixo: 8, dentes: 9, gomoCima: 10, gomoBaixo: 11, asaE: 12, asaD: 13, bracoE: 14, maoE: 15, bracoD: 16, maoD: 17, bracinhoE: 18, bracinhoD: 19, pernaE: 20, peE: 21, pernaD: 22, peD: 23, cigarro: 24 };
export const copyShape = f => ({ ...f, pecas: f.pecas.map(p => ({ ...p, move: [...p.move], size: [...p.size], turn: [...p.turn] })) });
/// Fatness of a beak at `t`, 0 next to the head and 1 at the tip.
const fat = (p, t) => p.raiz + (p.ponta - p.raiz) * ease((t - .1) / .8);

const hand = (at, o = {}) => ({ at, fingers: [0, -1, .12], thumbSide: [0, 0, 1], pole: [0, 0, -1], index: .15, rest: .15, thumb: .35, ...o });
const foot = (at, toe = [0, 0, 1], knee = [0, 0, 1]) => ({ at, toe, knee, cima: [0, 1, 0] });
export const newPose = () => ({
  pos: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, squash: 1, headPitch: 0, headYaw: 0, headRoll: 0, headUp: 0, headSquash: 1,
  jaw: 0, snoutCurl: 0, snoutSide: 0, lid: 0, lidTilt: 0, capUp: 0, capTilt: 0, wingUp: 0, wingFlap: 0,
  left: hand([1.22, 1.74, .30]), right: hand([-1.10, 2.16, .74], { fingers: [-.33, -.03, .94], thumbSide: [0, 1, 0], pole: [-.4, -1, -.3], index: 1, rest: 0, thumb: 1 }),
  small: [-1.16, 1.52, .52], small2: null, leftFoot: foot([.44, .21, -.06], [.66, 0, .75]), rightFoot: foot([-.55, .21, -.10], [-.60, 0, .80]),
  cigInHand: 0, cigAt: [0, 0, 0], cigDir: [0, 0, 1], glow: 0, smokeTime: .3, smokeOn: 1, wind: [0, 0, 0], puff: -1,
  shadow: 1, shadowAt: [0, 0, 0], stand: 1, toMouth: 0,
});
export const copyPose = p => { const o = { ...p }; for (const k of ['left', 'right', 'leftFoot', 'rightFoot']) o[k] = { ...p[k] }; return o; };

// ---------------------------------------------------------------- the crookedness: the same dice as the app, always thrown the same way
const throws = new Map();
function dice(seed) {
  let t = throws.get(seed); if (!t) throws.set(seed, t = { s: BigInt.asUintN(64, seed), v: [] });
  let i = 0; return () => {
    if (i === t.v.length) { t.s = BigInt.asUintN(64, t.s * 6364136223846793005n + 1442695040888963407n); t.v.push(Number((t.s >> 33n) & 0xffffffn) / 0xffffff); }
    return t.v[i++];
  };
}
/// A smooth line through points, and thickness along it.
function cr(p, t) {
  const n = p.length - 1, i = Math.min(Math.floor(t * n), n - 1), f = t * n - i, a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], d = p[Math.min(i + 2, n)];
  return [0, 1, 2].map(k => (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f) * .5);
}
function lr(r, t) { const n = r.length - 1, i = Math.min(Math.floor(t * n), n - 1), f = t * n - i, g = f * f * (3 - 2 * f); return r[i] * (1 - g) + r[i + 1] * g; }

const ONE = T([0, 0, 0]);
export function build(p0, f) {
  const p = copyPose(p0), F = q => f.pecas[P[q]], m = { bones: [], lados: [], hairs: [], warts: [], teeth: [], wings: [], smoke: [] };
  const own = (q, c) => { const a = F(q); return mm(T(add(c, a.move)), Q(a.turn), S(a.size), T(mul(c, -1))); };
  // the lower lump carries the upper one, which carries head, arms and wings
  const PB = own('gomoBaixo', [.05, 1.62, -.16]), still = mm(T(mul(F('gomoBaixo').move, -1)), PB), ride = sub(pt(still, [0, 2.05, -.05]), [0, 2.05, -.05]), PC = mm(T(ride), own('gomoCima', [-.04, 2.44, .05]));
  const legLen = (F('pernaE').size[1] + F('pernaD').size[1]) * .5, hipDrop = (pt(still, [.32, 1.36, -.06])[1] + pt(still, [-.30, 1.36, -.10])[1]) * .5 - 1.36, floorDrop = -.53 * (F('gomoBaixo').size[1] - 1);
  if (p.stand > 0) p.pos = add(p.pos, [0, Math.max(-.75, (legLen - 1) * .85) - hipDrop, 0]); else if (p.stand < 0) p.pos = add(p.pos, [0, -floorDrop, 0]);
  const piv = [0, 1.62, 0], wide = 1 / Math.sqrt(p.squash), rootR = mm(Ry(p.yaw), Rx(p.pitch), Rz(p.roll)), headR = mm(Ry(p.headYaw), Rx(p.headPitch), Rz(p.headRoll));
  const sq = S([wide, p.squash, wide]), B = mm(T(add(p.pos, piv)), rootR, sq, T(mul(piv, -1))), BPC = mm(B, PC), BPB = mm(B, PB);
  const neck = [0, 2.90, .05], hw = 1 / Math.sqrt(p.headSquash), hp = F('cabeca'), hs0 = [hw * 1.12, p.headSquash * 1.12, hw * 1.12];
  const H = mm(T(add(pt(BPC, neck), dr(rootR, add([0, p.headUp, 0], hp.move)))), rootR, headR, Q(hp.turn), S(times(hs0, hp.size)), T(mul(neck, -1)));

  let lado = [1, 0, 0], space = H;
  const bone = (a, b, ra, rb) => { m.lados.push(lado); m.bones.push({ a, b, ra, rb }); };
  const stick = (a, b, ra, rb) => bone(a, add(b, [0, 0, .0001]), ra, rb);
  const tube = (v, r, n) => { for (let i = 0; i < n; i++) bone(cr(v, i / n), cr(v, (i + 1) / n), lr(r, i / n), lr(r, (i + 1) / n)); };
  const hair = (o, dir, l0, r0 = .019, bend = [0, 1, 0]) => {
    if (f.pelo < .02) return; const l = l0 * f.peloLongo, d = nz(dir);
    m.hairs.push({ a: pt(space, sub(o, mul(d, .03))), b: pt(space, add(add(o, mul(d, l * .55)), mul(bend, -l * .03))), c: pt(space, add(add(o, mul(d, l)), mul(bend, l * .10))), r: r0 * f.peloGrosso });
  };
  const wart = (c, n, r, head) => m.warts.push({ c, n: nz(n), r, head });

  // ================= head, in its own space
  const bendS = v => { const q = Math.max(0, v[2] - .60); return add(v, [p.snoutSide * q * q * .35, p.snoutCurl * q * q * .30, 0]); };
  const hinge = [0, 3.10, .42], cj = Math.cos(p.jaw), sj = Math.sin(p.jaw), jw0 = v => { const q = Math.max(0, v[2] - .60), r = sub(v, hinge); return add(hinge, [r[0] + p.snoutSide * q * q * .30, r[1] * cj - r[2] * sj, r[1] * sj + r[2] * cj]); };
  const beak = (q, v) => { const a = F(q), o = v[0], end = v[v.length - 1][2] - o[2]; return v.map(x => { const w = (x[2] - o[2]) / end; return sum(o, act(a.turn, times(sub(x, o), [1, 1, a.size[2]])), mul(a.move, w * w)); }); };
  const bA = F('bicoCima'), bB = F('bicoBaixo'), thA = (bA.size[0] + bA.size[1]) * .5, thB = (bB.size[0] + bB.size[1]) * .5;
  const sn = beak('bicoCima', [[0, 3.60, .45], [.02, 3.54, .98], [-.03, 3.44, 1.50], [.03, 3.50, 2.04], [.05, 3.30, 2.62]]).map(bendS), sr = [.43, .300, .200, .150, .112].map((r, i) => r * (i ? thA : lerp(1, thA, .6)) * fat(bA, i / 4));
  tube(sn, sr, 10);
  if (f.morro > .02) { const a = [0, 3.62, .72]; bone(a, add(a, mul([.03, .50, .21], f.morro)), .24, lerp(.24, .075, Math.min(1, f.morro))); }
  const jwRest = beak('bicoBaixo', [[0, 2.96, .50], [.02, 2.93, .98], [-.03, 2.98, 1.44], [.02, 2.78, 1.98]]), jw = jwRest.map(jw0), jr = [.31, .180, .122, .108].map((r, i) => r * (i ? thB : lerp(1, thB, .6)) * fat(bB, i / 3));
  tube(jw, jr, 9); m.inHead = m.bones.length;
  for (const [q, g, r] of [[.36, .9, .045], [.62, .3, .04], [.80, 1.0, .035], [.50, -.9, .04]]) { const n = [Math.sin(g), Math.cos(g), 0]; wart(add(cr(sn, q), mul(n, lr(sr, q) - r * .05)), n, r, true); }
  for (const [q, x, l] of [[.60, .05, .30], [.71, -.03, .27], [.83, .06, .32], [.93, -.04, .20]]) hair(add(cr(sn, q), [x, lr(sr, q) * .9, 0]), [x * 2, 1, .12 - .5 * (q - .7)], l);
  for (const [q, x, l] of [[.30, .10, .26], [.55, -.04, .24], [.72, .05, .28], [.93, -.02, .20]]) hair(add(cr(jw, q), [x, -lr(jr, q) * .9, 0]), [x * 3, -1, .15], l);
  const den = F('dentes');
  for (const d of f.dentes) {
    const c = cr(d.cima ? sn : jw, d.q), r = lr(d.cima ? sr : jr, d.q), up = d.cima ? -1 : 1, x = d.x * (d.cima ? thA * fat(bA, d.q) : fat(bB, d.q)), w = d.w * den.size[0] * (1 + (den.lump - 1) * (d.par ? .35 : -.25)), h = d.h * den.size[1];
    m.teeth.push({ c: add([c[0] + x, c[1] + up * (r * .80 + h * .5), c[2]], den.move), u: nz([x * .8, up, d.lean]), s: [.055 * den.size[0], h, w] });
  }
  const cheek = own('bochecha', [.02, 3.30, 0]), hC = [.02, 3.34, -.04], hR = [.84, .60, .74], bC = [.05, 1.62, -.16], bR = [.60, .57, .66], cC = [-.02, 2.46, .03], cR = [.63, .53, .58];
  const over = (a, b) => [a[0] / b[0], a[1] / b[1], a[2] / b[2]];
  const fuzz = (c, r, n0, seed, keep) => {
    const g = dice(seed); g(); g(); g(); const n = Math.round(n0 * f.pelo);
    for (let k = 0, tries = 0; k < n && tries < 1200; tries++) {
      const d = [g() * 2 - 1, g() * 2 - 1, g() * 2 - 1], l = len(d); if (l > 1 || l < .1) continue; const v = mul(d, 1 / l); if (!keep(v)) continue; k++;
      const w = mul([g() - .5, g() - .5, g() - .5], .9), n1 = over(v, r), o = add(c, mul(v, 1 / len(n1)));
      hair(sub(o, mul(nz(n1), .05)), nz(add(nz(n1), w)), .20 + .30 * g(), .016 + .006 * g(), [(g() - .5) * 1.2, (g() - .5) * 1.2, 0]);
    }
  };
  space = mm(H, cheek); fuzz(hC, hR, 48, 11n, v => v[1] < .45 && !(v[2] > .45 && Math.abs(v[0]) < .5)); fuzz([-.02, 3.86, -.12], [.62, .48, .56], 7, 12n, v => v[2] < -.45);
  const wo = (c, r, d, s, M, head) => { const n = nz(d), k = 1 / len(over(n, r)); wart(pt(M, add(c, mul(n, k - s * .22))), dr(M, over(n, r)), s, head); };
  for (const [d, s] of [[[.92, -.30, .30], .055], [[.98, .15, -.25], .05], [[-.85, -.3, .4], .05], [[.5, -.4, -.8], .055], [[-.5, .1, -.85], .06]]) wo(hC, hR, d, s, cheek, true);

  // ================= body, in its own space
  space = BPB; fuzz(bC, bR, 30, 13n, v => v[1] < .55); space = BPC; fuzz(cC, cR, 24, 14n, v => v[1] < .55 && v[1] > -.65);
  for (const [d, s] of [[[.70, -.1, .75], .055], [[-.4, -.2, .9], .05], [[.5, .1, -.85], .055]]) wo(bC, bR, d, s, PB, false);
  for (const [d, s] of [[[.72, .05, .7], .055], [[-.35, -.1, 1], .05], [[.35, -.25, -.9], .05]]) wo(cC, cR, d, s, PC, false);

  // ================= limbs, in the world: a hand or foot goes somewhere and the joint in between follows
  space = ONE;
  const joint = (a, b, l1, l2, pole) => {
    let L1 = l1, L2 = l2; const v = sub(b, a), d = Math.max(.02, len(v)); if (d > (l1 + l2) * .985) { const k = d / ((l1 + l2) * .985); L1 *= k; L2 *= k; }
    const x = mul(v, 1 / d), c = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1); let y = sub(pole, mul(x, dot(pole, x))); y = len(y) < 1e-3 ? [1, 0, 0] : nz(y); return sum(a, mul(x, L1 * c), mul(y, L1 * Math.sqrt(Math.max(0, 1 - c * c))));
  };
  const biteC = [.13, 3.13, 1.26], endC = [.46, 2.98, 2.48], bite0 = add(cr(jwRest, .537), [.13 + .02 * thB, .05 + .12 * thB * fat(bB, .537), 0]), cig = F('cigarro');
  const Bd = mm(T(add(p0.pos, piv)), rootR, sq, T(mul(piv, -1))), Hd = mm(T(add(pt(Bd, neck), dr(rootR, [0, p.headUp, 0]))), rootR, headR, S(hs0), T(mul(neck, -1)));
  const mouthShift = sub(pt(H, jw0(bite0)), pt(Hd, jw0(biteC)));
  const follow = (at, sh, l, near) => { const a = pt(BPC, sh), a0 = pt(Bd, sh), v = sub(at, a0); return sum(a, mul(v, lerp(1, l, .55) * (1 - near) + near), mul(sub(mouthShift, sub(a, a0)), near)); };
  const shE = [.46, 2.66, .05], shD = [-.46, 2.64, .08], clE = [.50, 2.12, .08], clD = [-.50, 2.12, .10], bl = F('bracoE').size[1];
  const cigShift = sub(mix(follow(p.left.at, shE, bl, 0), follow(p.left.at, shE, bl, 1), p.toMouth), p.left.at);
  p.cigAt = add(p.cigAt, cigShift); p.left.at = add(p.left.at, add(cigShift, p.toMouth > 0 || p.cigInHand > 0 ? [0, 0, 0] : dr(rootR, F('maoE').move))); p.right.at = add(follow(p.right.at, shD, F('bracoD').size[1], 0), dr(rootR, F('maoD').move));
  const small2 = follow(p.small2 ?? pt(Bd, [1.02, 1.36, .62]), clE, F('bracinhoE').size[1], 0); p.small = follow(p.small, clD, F('bracinhoD').size[1], 0);
  for (const [hip, ft, q] of [[[.32, 1.36, -.06], p.leftFoot, 'peE'], [[-.30, 1.36, -.10], p.rightFoot, 'peD']]) { const mv = sub(pt(BPB, hip), pt(Bd, hip)); ft.at = sum(ft.at, p.stand === 0 ? mv : [mv[0], 0, mv[2]], F(q).move); }
  p.left.pole = act(F('bracoE').turn, p.left.pole); p.right.pole = act(F('bracoD').turn, p.right.pole); p.leftFoot.knee = act(F('pernaE').turn, p.leftFoot.knee); p.rightFoot.knee = act(F('pernaD').turn, p.rightFoot.knee);
  if (p.cigInHand === 0) { p.left.fingers = act(F('maoE').turn, p.left.fingers); p.left.thumbSide = act(F('maoE').turn, p.left.thumbSide); }
  p.right.fingers = act(F('maoD').turn, p.right.fingers); p.right.thumbSide = act(F('maoD').turn, p.right.thumbSide); p.leftFoot.toe = act(F('peE').turn, p.leftFoot.toe); p.rightFoot.toe = act(F('peD').turn, p.rightFoot.toe);

  /// A limb is one crooked noodle through its two bones; `s` picks how it is crooked.
  const noodle = (a, e, w, pole, r0, s, hairs0, me) => {
    const r = r0 * me.size[0], hairs = Math.round(hairs0 * f.pelo), d = nz(sub(w, a)); let y = sub(pole, mul(d, dot(pole, d))); y = len(y) < 1e-3 ? nz(cross(d, [.31, .2, .93])) : nz(y); const z = cross(d, y);
    const q = dice((BigInt(s) + BigInt(me.jeito) * 31n) * 7919n + 13n); q(); q(); q(); const o = k => { const v = add(mul(y, q() * 2 - 1), mul(z, q() * 2 - 1)); return mul(nz(v), k * (.65 + .35 * q())); };
    const v = [a, add(mix(a, e, .52), mul(o(.150), me.bend)), add(e, mul(o(.05), me.bend)), add(mix(e, w, .48), mul(o(.165), me.bend)), w], u = x => r * Math.max(.25, 1 + (x - 1) * me.lump);
    const rs = [u(1.30), u(.66 + .30 * q()), u(1.30 + .60 * q()), u(.60 + .30 * q()), u(1.10)]; lado = z; tube(v, rs, 10);
    for (let i = 0; i < hairs; i++) {
      const k = (i + .35 + .5 * q()) / hairs * .94 + .03, c = cr(v, k), t = nz(sub(cr(v, Math.min(1, k + .04)), cr(v, Math.max(0, k - .04)))); let x = o(1); x = nz(sub(x, mul(t, dot(x, t))));
      hair(add(c, mul(x, lr(rs, k) - .02)), add(x, mul(t, q() - .3)), .13 + .17 * q(), .015);
    }
  };
  /// One fat uneven finger or toe.
  const sausage = (a, k, t, r) => { stick(a, k, r * .86, r * 1.16); stick(k, t, r * 1.16, r * .74); };
  const arm = (sh, h, side, l1, l2, seed) => {
    const me = F(side > 0 ? 'bracoE' : 'bracoD'), hd = F(side > 0 ? 'maoE' : 'maoD'), a = pt(BPC, add(sh, me.move)), w = h.at, e = joint(a, w, l1 * me.size[1], l2 * me.size[1], h.pole); noodle(a, e, w, h.pole, .074, seed, 10, me);
    const hs = (side > 0 ? .98 : 1.22) * hd.size[0], f0 = nz(h.fingers), fg = mul(f0, hs), up = mul(nz(sub(h.thumbSide, mul(f0, dot(h.thumbSide, f0)))), hs), palm = mul(cross(up, fg), -side / hs), c = add(w, mul(fg, .22));
    const at = (o, u, g, q) => sum(o, mul(up, u), mul(fg, g), mul(palm, q));
    lado = mul(up, 1 / hs); stick(w, c, .078, .140 * hs); lado = mul(palm, 1 / hs); stick(at(c, -.07, 0, 0), at(c, .05, 0, 0), .122 * hs, .138 * hs);
    const th = h.thumb, t1 = at(c, lerp(.16, .26, th), lerp(.16, .08, th), lerp(.10, 0, th)), t2 = at(c, lerp(.10, .47, th), lerp(.34, .20, th), lerp(.20, 0, th));
    sausage(at(c, .05, 0, 0), mix(c, t1, lerp(1, hd.size[1], .6)), mix(c, t2, lerp(1, hd.size[1], .8)), .088 * hs * hd.size[2]);
    lado = mul(up, 1 / hs); const ls = (side > 0 ? [1.18, 1.36, .80] : [1.30, 1.02, .84]), fs = (side > 0 ? [.092, .076, .098] : [.086, .100, .074]), fan = [.20 * hd.bend, -.02, -.30 * hd.bend];
    for (let i = 0; i < 3; i++) {
      const o = i ? h.rest : h.index, l = ls[i] * hd.size[1], f2 = mul(nz(add(fg, mul(up, fan[i] * (.55 + .9 * o)))), hs), b0 = at(c, .045 - .125 * i, .07, 0), k = add(b0, mul(f2, lerp(.17, .24, o) * l));
      sausage(b0, k, sum(k, mul(nz(sub(f2, mul(up, .25 * fan[i]))), hs * .21 * l * o), mul(sub(mul(palm, .16), mul(fg, .04)), 1 - o)), fs[i] * hd.size[2] * hs);
    }
  };
  arm(shE, p.left, 1, .86, .78, 3); arm(shD, p.right, -1, .90, .82, 8);
  const claw = (sh, w, side, seed) => {
    const me = F(side > 0 ? 'bracinhoE' : 'bracinhoD'), a = pt(BPC, add(sh, me.move)), e = joint(a, w, .56 * me.size[1], .44 * me.size[1], dr(B, [side, -.2, -.3])), v = nz(add(sub(w, e), [0, -.05, .12])), s = mul(nz(cross(v, [side, 0, .2])), side); noodle(a, e, w, dr(B, [side, 0, 0]), .054, seed, 7, me);
    lado = nz(cross(v, s)); const z = lerp(1, me.size[0], .5), at = (i, j) => sum(w, mul(v, i * z), mul(s, j * z)); stick(at(-.03, 0), at(.09, 0), .066 * z, .092 * z); sausage(at(.06, 0), at(.20, .09), at(.34, .12), .056 * z); sausage(at(.05, 0), at(.18, -.07), at(.27, -.13), .062 * z); sausage(at(.02, 0), at(.02, -.15), at(.10, -.24), .046 * z);
  };
  claw(clD, p.small, -1, 5); claw(clE, small2, 1, 11);
  const leg = (hip, ft, side, seed) => {
    const me = F(side > 0 ? 'pernaE' : 'pernaD'), fo = F(side > 0 ? 'peE' : 'peD'), h = pt(BPB, add(hip, me.move)), a = ft.at, d = nz(ft.toe), k = joint(h, a, .74 * me.size[1], .72 * me.size[1], ft.knee); let r = cross(ft.cima, d); r = len(r) < 1e-3 ? [1, 0, 0] : nz(r); const dn = mul(nz(cross(d, r)), -1);
    noodle(h, k, a, ft.knee, .080, seed, 11, me); const z = fo.size[0], up = mul(dn, -(z - 1) * .115), b = sum(a, up, mul(d, .22 * z), mul(dn, .06 * z)); lado = dn; stick(sum(a, up, mul(dn, .03), mul(d, -.03)), b, .098 * z, .125 * z);
    const A = side > 0 ? [.62, -.06, -.80] : [.75, .10, -.60], L = side > 0 ? [.30, .42, .27] : [.38, .30, .32], G = side > 0 ? [.090, .100, .082] : [.098, .086, .092];
    for (let i = 0; i < 3; i++) { const v = nz(add(d, mul(r, A[i] * side * fo.bend))), l = L[i] * z * fo.size[1]; sausage(sub(b, mul(d, .03)), sum(b, mul(v, l * .55), mul(dn, .02)), sum(b, mul(v, l), mul(dn, .045)), G[i] * z * fo.size[2]); }
  };
  leg([.32, 1.36, -.06], p.leftFoot, 1, 21); leg([-.30, 1.36, -.10], p.rightFoot, -1, 27);
  { lado = nz(dr(H, [1, 0, 0])); const a = pt(BPC, [0, 2.62, .02]), b = pt(H, [0, 3.20, 0]); for (let i = 0; i < 4; i++) stick(mix(a, b, i / 4), mix(a, b, (i + 1) / 4), .24 - .03 * Math.min(i, 3 - i), .24 - .03 * Math.min(i + 1, 3 - i)); }

  // ================= wings
  for (const sg of [1, -1]) {
    const u0 = sg > 0 ? [.78, -.52, -.80] : [-.88, -.62, -.62], n0 = sg > 0 ? [.80, .25, .30] : [-.25, .25, -.92], u1 = [sg * (.42 - .30 * p.wingFlap), -.25 + .45 * p.wingFlap, -.88], n1 = sg > 0 ? [.85, .15, .40] : [.85, -.15, -.40];
    const w = F(sg > 0 ? 'asaE' : 'asaD'), u = act(w.turn, nz(add(mix(nz(u0), nz(u1), p.wingUp), [0, p.wingFlap * .12, 0]))); let n = act(w.turn, nz(mix(nz(n0), nz(n1), p.wingUp))); n = nz(sub(n, mul(u, dot(n, u))));
    const tot = (sg > 0 ? 2.60 : 2.65) * w.size[1], wd = (sg > 0 ? .80 : .70) * w.size[0], r = Math.min(wd, tot * .40);
    m.wings.push({ o: pt(BPC, add([sg * .22, 2.80, -.36], w.move)), r, u: dr(rootR, u), l: tot - r, n: dr(rootR, n), e: r / wd });
  }
  // ================= cigarette, in the mouth or wherever the hand has it
  const bite = jw0(bite0), end = add(bite, mul(act(cig.turn, sub(jw0(endC), jw0(biteC))), cig.size[2])), sit = [0, -Math.min(.09, p.jaw * .45), 0], mA = pt(H, sum(bite, sit, cig.move)), mB = pt(H, sum(end, mul(sit, .4), cig.move));
  const cA = mix(mA, p.cigAt, p.cigInHand), cB = add(cA, mul(nz(mix(nz(sub(mB, mA)), nz(p.cigDir), p.cigInHand)), len(sub(mB, mA)))); m.cig = { a: cA, b: cB, r: .068 * (cig.size[0] + cig.size[1]) * .5 };
  smoke(m, p, cB, H);

  m.cap = [-.03, 4.50 + p.capUp, -.06, 13 * Math.PI / 180 + p.capTilt]; const CL = mm(T(m.cap.slice(0, 3)), Rx(-m.cap[3]), Rz(-.13));
  Object.assign(m, { H, B, rootR, lid: p.lid, lidTilt: p.lidTilt, glow: p.glow, shadow: [p.shadow * Math.max(.6, lerp(1, F('gomoBaixo').size[0], .6)), p.shadowAt[0], p.shadowAt[2]] });
  m.capInv = inv(CL); m.eyeE = own('olhoE', [.50, 4.02, .48]); m.eyeD = own('olhoD', [-.45, 3.94, .50]); m.boneOwn = own('bone', [0, -.06, -.08]);
  // Where every piece is. The mesh's points are kept by number: body, head, bones, the two lumps, and then the loose pieces in the exporter's order.
  const capM = mm(H, CL, m.boneOwn), fr = m.frames = [B, mm(H, cheek)];
  m.bones.forEach((b, i) => { const d = sub(b.b, b.a), y = mul(d, 1 / Math.max(1e-3, len(d))), l = m.lados[i]; let x = sub(l, mul(y, dot(l, y))); x = len(x) < 1e-3 ? nz(cross(y, [.31, .2, .93])) : nz(x);
    // As thick as the bone, so a limb gets fatter with its size. The app settles the skin on the formulas instead.
    const z = cross(x, y), k = (b.ra + b.rb) * .5, M = cols(mul(x, k), d, mul(z, k), b.a); fr.push(i < m.inHead ? mm(H, M) : M); });
  fr.push(BPB, BPC, mm(H, m.eyeE), mm(H, m.eyeD), capM, mm(capM, own('aba', [0, .02, .05])));
  for (const t of m.teeth) { const z = nz(cross(t.u, [1, 0, 0])), x = cross(z, t.u); fr.push(mm(H, cols(mul(x, t.s[0]), mul(t.u, t.s[1]), mul(z, t.s[2]), t.c))); }
  for (const w of m.wings) fr.push(cols(mul(cross(w.n, w.u), w.r / w.e), mul(w.u, w.l + w.r), w.n, w.o));
  { const d = sub(cB, cA), u = nz(d), t = nz(cross(u, Math.abs(u[1]) < .9 ? [0, 1, 0] : [1, 0, 0])); fr.push(cols(mul(t, m.cig.r), mul(cross(u, t), m.cig.r), d, cA)); }
  return m;
}

/// Smoke from the tip of the cigarette, and the puff that leaves the mouth.
function smoke(m, p, cB, H) {
  const { sin, cos, PI, pow, min, max } = Math, puff = (a, b, ra, rb) => m.smoke.push({ a, b, ra, rb });
  if (p.smokeOn > 0) {
    const ph = p.smokeTime, E = add(cB, [0, .06, 0]), sp = h => { const sway = .20 * pow(h, .7), w = h * 9 - ph * 2 * PI; return sum(E, [sway * cos(w) * .8, h * 1.30, sway * sin(w)], mul(p.wind, h * h)); }, r = h => (.020 + .078 * pow(max(0, sin(min(1, h * 1.02) * PI)), .7) * (.55 + .6 * h)) * p.smokeOn;
    for (let i = 0; i < 14; i++) puff(sp(i / 14), sp((i + 1) / 14), r(i / 14), r((i + 1) / 14));
    for (let k = 0; k < 2; k++) { const q = (ph + k * .5) % 1, c = sum(E, [.10 * sin(q * 5 + k * 2), 1.38 + q * .45, -.10 * cos(q * 4 + k)], mul(p.wind, 1 + q)), s = max(.004, .090 * sin(q * PI) * p.smokeOn); puff(c, add(c, [.05, .03, -.05]), s, s * .8); }
  }
  if (p.puff >= 0) for (let k = 0; k < 6; k++) { const s = p.puff * 1.25 - k * .07; if (s <= 0 || s >= 1) continue; const c = add(pt(H, [.10 * sin(k * 2.4), 3.10 + .10 * cos(k * 1.9), 2.2]), dr(H, [.25 * sin(k * 2.1) * s, .15 * s + .45 * s * s + .10 * cos(k * 3) * s, 1.15 * s])), r = max(.004, (.10 + .20 * s) * pow(sin(s * PI), .6)); puff(c, add(c, [.08, .05, .05]), r, r * .8); }
}

/// Arms out, fingers open, head up: how the mesh was made.
export const openPose = () => { const p = newPose(); return Object.assign(p, { headUp: .62, jaw: .30, stand: 0, pos: [0, .3, 0],
  left: hand([1.95, 2.95, .10], { fingers: [1, .10, .05], thumbSide: [0, 1, .1], pole: [0, -1, -.2], index: 1, rest: 1, thumb: 1 }), right: hand([-1.95, 2.95, .10], { fingers: [-1, .10, .05], thumbSide: [0, 1, .1], pole: [0, -1, -.2], index: 1, rest: 1, thumb: 1 }),
  small: [-1.15, 1.95, .85], small2: [1.15, 1.95, .85], leftFoot: foot([.95, .22, .05], [.45, 0, .9], [.3, 0, 1]), rightFoot: foot([-.95, .22, .05], [-.45, 0, .9], [-.3, 0, 1]) }); };

// ---------------------------------------------------------------- the fly's own six motions
const TAU = Math.PI * 2, { sin, cos, max, abs, floor } = Math;
function key(t, k) { for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) return lerp(k[i][1], k[i + 1][1], ease((t - k[i][0]) / max(1e-4, k[i + 1][0] - k[i][0]))); return k[k.length - 1][1]; }
const relaxed = (x, y, z) => hand([x, y, z], { fingers: [0, -1, .18], pole: [x * .4, 0, -1], index: .2, rest: .15, thumb: .3 });

const motions = {
  smoking(t) {
    const br = sin(t * TAU), up = key(t, [[0, 0], [.10, 0], [.27, 1], [.50, 1], [.66, 0], [1, 0]]), drag = key(t, [[0, 0], [.27, 0], [.34, 1], [.48, 1], [.54, 0], [1, 0]]);
    const hold = add(mix([1.72, 2.12, .42], [.03, 3.12, 2.08], up), mul([.10, -.06, .12], sin(up * Math.PI))), f = nz(mix([.45, .10, .88], [-.95, .16, .18], up)), th = nz(mix([-.25, 1, -.2], [.05, 1, -.05], up)), dir = mix([.62, .55, .55], [.02, -.12, 1], up);
    return { pitch: -.03 + .03 * br, squash: 1 + .03 * drag + .012 * br, roll: .03 * up, headPitch: key(t, [[0, 0], [.27, .06], [.50, .04], [.62, -.20], [.86, -.14], [1, 0]]), headYaw: .12 * up - .10 * (1 - up),
      jaw: key(t, [[0, .05], [.22, .10], [.30, 0], [.52, 0], [.62, .30], [.84, .22], [1, .05]]), snoutCurl: .10 * drag, glow: drag, puff: t > .55 ? Math.min(1, (t - .55) / .45) : -1, cigInHand: 1, toMouth: up, cigDir: dir, cigAt: sub(hold, mul(nz(dir), .50)),
      left: hand(sum(hold, mul(f, -.69), mul(th, .05)), { fingers: f, thumbSide: th, pole: [.5, -1, -.3], index: .85, rest: .55, thumb: .45 }), right: relaxed(-1.10, 1.82 + .02 * br, .10), small: [-1.05, 1.42, .34],
      leftFoot: foot([.44, .21, -.06], [.66, .34 * max(0, sin(t * TAU * 6)), .75]), smokeTime: t * 3, smokeOn: 1 - .6 * drag };
  },
  walking(t) {
    const w = t * 3, a = w * TAU, step = (u0, x) => { const u = u0 - floor(u0); if (u < .5) { const s = u * 2; return foot([x, .21, lerp(.66, -.62, s)], [x * .5, s < .2 ? .45 * (1 - s * 5) : s > .75 ? -(s - .75) * 2.2 : 0, 1]); } const s = (u - .5) * 2; return foot([x, .21 + .46 * sin(s * Math.PI), lerp(-.62, .66, ease(s))], [x * .5, lerp(-.75, .45, s), 1]); };
    const l = relaxed(.98, 1.98 + .16 * abs(cos(a)), -.05 - .62 * cos(a)), r = relaxed(-.98, 1.98 + .16 * abs(cos(a)), -.05 + .62 * cos(a)); l.fingers = [0, -1, -.55 * cos(a)]; r.fingers = [0, -1, .55 * cos(a)];
    return { leftFoot: step(w, .30), rightFoot: step(w + .5, -.30), pos: [.05 * sin(a), -.05 - .085 * cos(2 * a), 0], squash: 1 - .035 * cos(2 * a), pitch: .10, roll: .07 * sin(a), yaw: -.16 * cos(a), headPitch: -.08 + .07 * cos(2 * a + .8), headYaw: .14 * cos(a), headRoll: -.05 * sin(a),
      snoutCurl: .12 * cos(2 * a + 1.4), jaw: .05 + .04 * cos(2 * a + 1), capUp: .05 + .05 * cos(2 * a + 2.2), left: l, right: r, small: [-1.02, 1.50 + .05 * cos(2 * a), .25 + .25 * cos(a)], wingFlap: .25 * cos(2 * a + 1), smokeTime: t * 3, wind: [0, -.10, -1.25], shadow: .92 };
  },
  flying(t, i) {
    const b = sin(t * TAU * 2), b2 = sin(t * TAU * 2 - .9), b3 = sin(t * TAU * 2 - 1.7), sw = sin(t * TAU), o = [.10 * sw, 1.05 + .17 * b, -.55];
    return { pos: o, pitch: 1.02 + .07 * b2, roll: .12 * sw, headPitch: -.92 - .06 * b2, headRoll: -.06 * sw, snoutCurl: .16 * b3, jaw: .16 + .07 * b2, capUp: .06 + .06 * b3, capTilt: .10, stand: 0, wingUp: 1, wingFlap: i % 2 === 0 ? .60 : -.45,
      right: hand(add(o, [-.72, 1.55 + .05 * b3, 1.75]), { fingers: [-.25, -.30 + .06 * b, .95], thumbSide: [-.1, 1, .2], pole: [-1, -.6, 0], index: 1, rest: 0, thumb: 1 }), left: hand(add(o, [.95, .95 + .10 * b3, 1.05]), { fingers: [.10, -.92, .35 + .12 * b3], thumbSide: [-.1, .3, 1], pole: [1, .1, -.4], index: .45, rest: .30, thumb: .5 }), small: add(o, [-.72, .55 + .08 * b3, .45]),
      leftFoot: foot(add(o, [.52, .62 + .12 * b3, -.75]), [.15, -.80, -.35 + .15 * b3], [.5, -.4, 1]), rightFoot: foot(add(o, [-.48, .85 + .12 * b2, -1.10]), [-.1, -.70, -.6 + .15 * b2], [-.4, -.3, 1]), smokeTime: t * 6, wind: [0, -.30, -1.9], shadow: .62 - .06 * b };
  },
  dancing(t) {
    const a = t * 3 * TAU, s = sin(a), bt = cos(2 * a), u = ease(.5 + .62 * s);
    return { pos: [.17 * s, -.13 + .075 * bt, 0], roll: -.17 * s, squash: 1 + .055 * bt, yaw: .10 * s, headRoll: .24 * s, headPitch: .05 - .09 * cos(2 * a - .7), headUp: .04 * bt, headSquash: 1 + .04 * cos(2 * a - .6), jaw: .13 + .11 * cos(2 * a - .5), capUp: .07 + .08 * cos(2 * a - 1.3), capTilt: .06 * s, snoutSide: .22 * s, snoutCurl: .14 * cos(2 * a - 1),
      right: hand(add(mix([-1.15, 3.72, .62], [.12, 1.88, 1.12], u), mul([-.25, 0, .25], sin(u * Math.PI))), { fingers: mix([-.45, .90, .15], [.55, -.72, .42], u), thumbSide: mix([.9, .4, .1], [.6, .7, .2], u), pole: [-1, -.5, .2], index: 1, rest: 0, thumb: .7 }),
      left: hand([.93 + .17 * s, 1.98 + .05 * bt, .24], { fingers: [-.75, -.35, .45], thumbSide: [-.2, .6, -.8], pole: [1, .2, -.5], index: .3, rest: .2, thumb: .6 }), small: [-1.0 + .17 * s, 1.55 + .12 * bt, .40],
      leftFoot: foot([.56, .21 + .16 * max(0, -s), .05], [.60, .25 * max(0, -s), .8], [.8, 0, 1]), rightFoot: foot([-.56, .21 + .16 * max(0, s), .05], [-.60, .25 * max(0, s), .8], [-.8, 0, 1]), wingUp: .25 + .15 * bt, smokeTime: t * 3 };
  },
  wired(t, i) {
    const a = t * 9 * TAU, f = i % 4, j = i % 2 * 2 - 1, hop = abs(sin(t * 3 * TAU)), o = [.05 * j, .05 + .42 * hop, .04 * (f - 1.5)];
    return { pos: o, squash: .90 + .20 * hop, roll: .10 * sin(t * 3 * TAU + .5) + .03 * j, pitch: -.08, headYaw: .34 * sin(a), headRoll: .12 * j, headPitch: -.16, headSquash: 1.06 + .06 * j, headUp: .05, jaw: .40 + .07 * j, snoutCurl: .45 + .12 * j, snoutSide: .30 * sin(a + 1), capUp: .34 + .20 * hop + .04 * j, capTilt: -.25 + .10 * j, wingUp: .40, wingFlap: j * .65,
      left: hand(add(o, [1.42 + .16 * cos(a), 3.42 + .42 * sin(a), .45]), { fingers: [.35 + .4 * cos(a), .90, .15], thumbSide: [-.8, .1, .5], pole: [1, -.7, 0], index: 1, rest: 1, thumb: 1 }), right: hand(add(o, [-1.42 - .16 * cos(a), 3.42 - .42 * sin(a), .45]), { fingers: [-.35 - .4 * cos(a), .90, .15], thumbSide: [.8, .1, .5], pole: [-1, -.7, 0], index: 1, rest: 1, thumb: 1 }), small: add(o, [-1.12, 1.95 + .25 * sin(a), .40]),
      leftFoot: foot([.55, .21 + .55 * hop + .10 * max(0, sin(a)), .15 * cos(a)], [.55, -.45 * hop, .8], [1, 0, .8]), rightFoot: foot([-.55, .21 + .55 * hop + .10 * max(0, -sin(a)), -.15 * cos(a)], [-.55, -.45 * hop, .8], [-1, 0, .8]), smokeTime: t * 9, glow: .6, shadow: .95 - .25 * hop };
  },
  sleeping(t) {
    const b = sin(t * TAU), n = key(t, [[0, 0], [.70, 1], [.78, 1.12], [.86, 0], [1, 0]]);
    return { stand: -1, pos: [0, -1.22, -.25], pitch: -.10 + .02 * b, squash: .97 + .03 * b, headPitch: .12 + .26 * n + .02 * b, headRoll: .10 + .05 * n, headUp: -.05, jaw: .14 + .07 * b, snoutCurl: -.32 - .14 * n, lid: .98, capTilt: -.10 - .06 * n, capUp: .02,
      left: hand([1.08, .42, .12], { fingers: [.35, -.42, .85], thumbSide: [-.8, .3, .3], pole: [1, .4, -.5], index: .5, rest: .45, thumb: .4 }), right: hand([-1.08, .42, .12], { fingers: [-.35, -.42, .85], thumbSide: [.8, .3, .3], pole: [-1, .4, -.5], index: .5, rest: .45, thumb: .4 }), small: [-.62, .82 + .03 * b, .62],
      leftFoot: foot([.66, .20, 1.08], [.42, .88, .22], [.5, 1, 0]), rightFoot: foot([-.62, .20, 1.08], [-.42, .88, .22], [-.5, 1, 0]), smokeTime: t * 3, shadow: 1.15, shadowAt: [0, 0, .35] };
  },
};
const R = Math.PI / 180;
/// Camera (round, up) and how many pen pixels a unit takes.
export const clips = { smoking: { cam: [48 * R, 3 * R], ppu: 66, foto: .42 }, walking: { cam: [66 * R, 4 * R], ppu: 66, foto: .15 }, flying: { cam: [62 * R, 3 * R], ppu: 62, foto: .15 }, dancing: { cam: [-34 * R, 4 * R], ppu: 66, foto: .15 }, wired: { cam: [17 * R, 3 * R], ppu: 55, foto: .15 }, sleeping: { cam: [46 * R, 8 * R], ppu: 66, foto: .5 } };
export const poseOf = (id, t, i) => Object.assign(newPose(), motions[id](t, i));

const floats = ['yaw', 'pitch', 'roll', 'squash', 'headPitch', 'headYaw', 'headRoll', 'headUp', 'headSquash', 'jaw', 'snoutCurl', 'snoutSide', 'capUp', 'capTilt', 'wingUp', 'wingFlap', 'toMouth'], places = ['pos', 'small', 'cigAt', 'cigDir'];
/// `a` on the way to `b`. What is yes or no stays as in `b`.
export function between(a, b, k) {
  const p = copyPose(b); for (const q of floats) p[q] = lerp(a[q], b[q], k); for (const q of places) p[q] = mix(a[q], b[q], k);
  for (const [q, dirs] of [['left', ['fingers', 'thumbSide', 'pole']], ['right', ['fingers', 'thumbSide', 'pole']], ['leftFoot', ['toe', 'knee']], ['rightFoot', ['toe', 'knee']]]) { p[q].at = mix(a[q].at, b[q].at, k); for (const d of dirs) { const v = mix(a[q][d], b[q][d], k); p[q][d] = len(v) < .15 ? b[q][d] : v; } }
  return p;
}
