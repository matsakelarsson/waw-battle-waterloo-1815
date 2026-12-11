// Fits Craan's plan to lon/lat with a second-order polynomial (the engraving
// and the paper are not uniformly scaled), with leave-one-out errors as a check
// against over-fitting; order 1 (affine) is printed for comparison. craan.mjs
// refits order 2 from points.json itself.
import fs from 'fs';
const here = new URL('.', import.meta.url).pathname;
const { points } = JSON.parse(fs.readFileSync(here + 'points.json', 'utf8'));
const lat0 = 50.675, lon0 = 4.41, kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 110950;
const toM = ([lon, lat]) => [(lon - lon0) * kx, (lat - lat0) * ky];
const S = 1000; // pixels scaled to thousands, for conditioning
const terms = (order) => ([u, v]) => { u /= S; v /= S; const t = [1, u, v]; if (order > 1) t.push(u * u, u * v, v * v); return t; };
function lsq(A, b) {
  const n = A[0].length, M = Array.from({ length: n }, () => Array(n + 1).fill(0));
  for (let r = 0; r < A.length; r++) for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) M[i][j] += A[r][i] * A[r][j]; M[i][n] += A[r][i] * b[r]; }
  for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]];
    for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } }
  return M.map((r, i) => r[n] / r[i]);
}
const fit = (pts, order) => { const T = terms(order), A = pts.map((p) => T(p.px)); return { order, cx: lsq(A, pts.map((p) => toM(p.lonlat)[0])), cy: lsq(A, pts.map((p) => toM(p.lonlat)[1])) }; };
const apply = (f, px) => { const t = terms(f.order)(px); return [t.reduce((s, x, i) => s + x * f.cx[i], 0), t.reduce((s, x, i) => s + x * f.cy[i], 0)]; };
for (const order of [1, 2]) {
  const f = fit(points, order); let ss = 0, sl = 0;
  console.log(`order ${order}: residual, leave-one-out error (m)`);
  for (const p of points) {
    const [X, Y] = toM(p.lonlat), [x, y] = apply(f, p.px), d = Math.hypot(x - X, y - Y);
    const [lx, ly] = apply(fit(points.filter((q) => q !== p), order), p.px), l = Math.hypot(lx - X, ly - Y);
    ss += d * d; sl += l * l; console.log(d.toFixed(0).padStart(5), l.toFixed(0).padStart(5), p.name);
  }
  console.log(' rms', Math.sqrt(ss / points.length).toFixed(0), 'loo rms', Math.sqrt(sl / points.length).toFixed(0));
}
