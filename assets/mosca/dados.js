// Reads mosca.bin, the other half of exportador/empacotar.py: every number is how far it is from what its neighbours suggest.
export async function carregar(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(`mosca.bin: ${r.status}`); let b = await r.arrayBuffer(); const h = new Uint8Array(b, 0, 2);
  // Some servers open the file on the way.
  if (h[0] === 0x1f && h[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return abrir(b);
}

export function abrir(buffer) {
  const all = new Uint8Array(buffer); if (String.fromCharCode(...all.subarray(0, 6)) !== 'MOSCA1') throw new Error('Not a mosca.bin');
  const size = new DataView(buffer).getUint32(8, true), d = JSON.parse(new TextDecoder().decode(all.subarray(12, 12 + size))), { n, faces } = d; let at = 12 + size;
  const plane = k => all.subarray(at, at += k), unzig = z => (z >>> 1) ^ -(z & 1), wide = k => { const a = plane(k), b = plane(k); return i => unzig(a[i] | b[i] << 8); }, narrow = k => { const a = plane(k); return i => unzig(a[i]); };

  const steps = [0, 1, 2, 3].map(() => wide(faces)), idx = new Uint16Array(faces * 6), guess = new Int32Array(n * 3).fill(-1), q = [0, 0, 0, 0]; let last = 0;
  for (let f = 0; f < faces; f++) {
    last = q[0] = last + steps[0](f) & 65535; for (let k = 1; k < 4; k++) q[k] = last + steps[k](f) & 65535; idx.set([q[0], q[1], q[2], q[0], q[2], q[3]], f * 6);
    const v = Math.max(...q), k = q.indexOf(v); for (let j = 1; j < 4; j++) guess[v * 3 + j - 1] = q[k - j & 3];
    for (let j = 0; j < 4; j++) for (const m of [q[j + 3 & 3], q[j + 1 & 3]]) if (m < q[j] && guess[q[j] * 3] < 0) guess.fill(m, q[j] * 3, q[j] * 3 + 3);
  }
  for (let v = 0; v < n; v++) if (guess[v * 3] < 0) guess.fill(Math.max(0, v - 1), v * 3, v * 3 + 3);

  // The typed array itself wraps the sums around.
  const points = (Type, c, slope, stride = c) => {
    const a = new Type(n * stride), read = a.BYTES_PER_ELEMENT === 2 ? wide : narrow;
    for (let k = 0; k < c; k++) { const step = read(n); for (let v = 0; v < n; v++) { let x = step(v); if (v) { const g = v * 3; x += a[guess[g] * stride + k]; if (slope) x += a[guess[g + 2] * stride + k] - a[guess[g + 1] * stride + k]; } a[v * stride + k] = x; } }
    return a;
  };
  return { ...d, idx, pos: points(Uint16Array, 3, true), nor: points(Int8Array, 3, true, 4), info: points(Uint8Array, 4), boca: points(Int8Array, 1), ind: points(Uint8Array, 4), pes: points(Uint8Array, 4) };
}
