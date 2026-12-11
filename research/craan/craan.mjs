// Craan's plan <-> lon/lat, by second-order polynomials fitted both ways on
// points.json (fit.mjs prints the residuals).
//   node craan.mjs px 5426,2992 4325,3750 ...   pixels -> [lon, lat]
//   node craan.mjs ll 4.395,50.6705 ...         lon/lat -> pixels
import fs from 'fs';
const here = new URL('.', import.meta.url).pathname;
const { points } = JSON.parse(fs.readFileSync(here + 'points.json', 'utf8'));
const lat0 = 50.675, lon0 = 4.41, kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 110950, S = 1000;
const quad = ([u, v]) => [1, u, v, u * u, u * v, v * v];
function lsq(A, b) {
  const n = A[0].length, M = Array.from({ length: n }, () => Array(n + 1).fill(0));
  for (let r = 0; r < A.length; r++) for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) M[i][j] += A[r][i] * A[r][j]; M[i][n] += A[r][i] * b[r]; }
  for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]];
    for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } }
  return M.map((r, i) => r[n] / r[i]);
}
const P = points.map((p) => [p.px[0] / S, p.px[1] / S]);
const L = points.map((p) => [(p.lonlat[0] - lon0) * kx / S, (p.lonlat[1] - lat0) * ky / S]);
const make = (from, to) => { const A = from.map(quad), cx = lsq(A, to.map((t) => t[0])), cy = lsq(A, to.map((t) => t[1]));
  return (q) => { const t = quad(q); return [t.reduce((s, x, i) => s + x * cx[i], 0), t.reduce((s, x, i) => s + x * cy[i], 0)]; }; };
const p2l = make(P, L), l2p = make(L, P);
export const pxToLonLat = ([u, v]) => { const [x, y] = p2l([u / S, v / S]); return [+(lon0 + x * S / kx).toFixed(5), +(lat0 + y * S / ky).toFixed(5)]; };
export const lonLatToPx = ([lon, lat]) => { const [u, v] = l2p([(lon - lon0) * kx / S, (lat - lat0) * ky / S]); return [Math.round(u * S), Math.round(v * S)]; };
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [mode, ...xs] = process.argv.slice(2);
  const pts = xs.map((s) => s.split(',').map(Number));
  console.log(JSON.stringify(pts.map(mode === 'px' ? pxToLonLat : lonLatToPx)));
}
