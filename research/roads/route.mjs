// Draws a road of 1815 along today's OpenStreetMap ways: the shortest path
// on the way network through the given waypoints (taken from Craan's plan),
// simplified to 5 m. Prints the way IDs it followed, so a later check can
// start from them. Needs ../downloads/osm.json (../fetch.sh).
//   node route.mjs name lon,lat lon,lat ... [--avoid=path,service]
import { readFileSync } from 'node:fs';
const here = (f) => new URL(f, import.meta.url).pathname;
const kx = 70600, ky = 111200, dist = (a, b) => Math.hypot((a[0] - b[0]) * kx, (a[1] - b[1]) * ky);
const args = process.argv.slice(2), name = args.shift();
const avoid = new Set((args.find((a) => a.startsWith('--avoid=')) || '--avoid=').slice(8).split(',').filter(Boolean));
const pts = args.filter((a) => !a.startsWith('--')).map((s) => s.split(',').map(Number));
const osm = JSON.parse(readFileSync(here('../downloads/osm.json'), 'utf8'));
const node = new Map(), adj = new Map();
const COST = { primary: 1, secondary: 1, tertiary: 1, unclassified: 1, residential: 1.1, track: 1.1, service: 1.5, path: 1.8, road: 1.2 };
for (const w of osm.elements) {
  const h = w.tags?.highway; if (!h || !w.nodes || avoid.has(h) || h === 'motorway') continue;
  const f = COST[h.replace('_link', '')] ?? 2;
  w.nodes.forEach((id, i) => node.set(id, [w.geometry[i].lon, w.geometry[i].lat]));
  for (let i = 1; i < w.nodes.length; i++) {
    const a = w.nodes[i - 1], b = w.nodes[i], d = dist(node.get(a), node.get(b)) * f;
    for (const [p, q] of [[a, b], [b, a]]) { if (!adj.has(p)) adj.set(p, []); adj.get(p).push([q, d, w.id]); }
  }
}
const nearest = (p) => { let best = null, bd = Infinity; for (const [id, q] of node) { if (!adj.has(id)) continue; const d = dist(p, q); if (d < bd) { bd = d; best = id; } } return [best, bd]; };
function path(a, b) {
  const D = new Map([[a, 0]]), prev = new Map(), done = new Set(), heap = [[0, a]];
  while (heap.length) {
    heap.sort((x, y) => y[0] - x[0]); const [d, u] = heap.pop(); if (done.has(u)) continue; done.add(u); if (u === b) break;
    for (const [v, w, way] of adj.get(u) || []) { const nd = d + w; if (nd < (D.get(v) ?? Infinity)) { D.set(v, nd); prev.set(v, [u, way]); heap.push([nd, v]); } }
  }
  if (!prev.has(b) && a !== b) throw new Error('no path');
  const steps = [[b, null]]; let u = b; while (u !== a) { const [p, way] = prev.get(u); steps[steps.length - 1][1] = way; steps.push([p, null]); u = p; }
  return steps.reverse().map(([id], i, all) => [id, all[i - 1]?.[1] ?? null]);   // [node, way it was reached by]
}
function simplify(p, tol) {
  if (p.length < 3) return p; const [a, b] = [p[0], p.at(-1)]; let best = 0, k = 0;
  for (let i = 1; i < p.length - 1; i++) { const ax = (b[0] - a[0]) * kx, ay = (b[1] - a[1]) * ky, px = (p[i][0] - a[0]) * kx, py = (p[i][1] - a[1]) * ky, L = ax * ax + ay * ay, t = L ? Math.max(0, Math.min(1, (px * ax + py * ay) / L)) : 0, d = Math.hypot(px - t * ax, py - t * ay); if (d > best) { best = d; k = i; } }
  return best > tol ? [...simplify(p.slice(0, k + 1), tol).slice(0, -1), ...simplify(p.slice(k), tol)] : [a, b];
}
const ids = pts.map((p) => { const [id, d] = nearest(p); if (d > 60) console.error(`${name}: waypoint ${p} is ${Math.round(d)} m from the nearest way`); return id; });
// The legs joined end to end; where the route comes back to a node it passed
// (a waypoint that snapped to a side way, gone out to and back), the loop is cut.
const seq = [];
for (let i = 1; i < ids.length; i++) for (const step of path(ids[i - 1], ids[i]).slice(seq.length ? 1 : 0)) {
  const j = seq.findIndex(([id]) => id === step[0]);
  if (j >= 0) seq.length = j + 1; else seq.push(step);
}
const line = seq.map(([id]) => node.get(id)), ways = [];
for (const [, w] of seq) if (w != null && ways.at(-1) !== w) ways.push(w);
// A point where the simplified line turns back on itself within 150 m (out
// along a side or parallel way and back) is a spur, not a bend of the old
// road: dropped. A longer hairpin is kept.
const unspur = (p) => {
  for (let i = 1; i < p.length - 1; i++) {
    const ax = (p[i][0] - p[i - 1][0]) * kx, ay = (p[i][1] - p[i - 1][1]) * ky, bx = (p[i + 1][0] - p[i][0]) * kx, by = (p[i + 1][1] - p[i][1]) * ky;
    if (Math.hypot(ax, ay) < 150 && Math.hypot(bx, by) < 150 && (ax * bx + ay * by) / Math.hypot(ax, ay) / Math.hypot(bx, by) < -0.7) return unspur([...p.slice(0, i), ...p.slice(i + 1)]);
  }
  return p;
};
const s = unspur(simplify(line, 5)), L = line.slice(1).reduce((a, p, i) => a + dist(p, line[i]), 0);
// The ways the drawn line still follows: those with at least half the nodes
// reached along them within 6 m of it (a spur's way may still end on the line).
const off = (q) => Math.min(...s.slice(1).map((b, i) => { const a = s[i], ax = (b[0] - a[0]) * kx, ay = (b[1] - a[1]) * ky, qx = (q[0] - a[0]) * kx, qy = (q[1] - a[1]) * ky, l = ax * ax + ay * ay, t = l ? Math.max(0, Math.min(1, (qx * ax + qy * ay) / l)) : 0; return Math.hypot(qx - t * ax, qy - t * ay); }));
const kept = ways.filter((w) => { const on = seq.filter(([, via]) => via === w).map(([id]) => off(node.get(id)) < 6); return on.filter(Boolean).length * 2 >= on.length; });
// A way credited with a single node between two stretches of another (an edge
// two ways share) is left out too.
const single = (w) => seq.filter(([, via]) => via === w).length <= 1;
ways.length = 0;
for (const [i, w] of kept.entries()) if (!(i > 0 && kept[i - 1] === kept[i + 1] && single(w)) && ways.at(-1) !== w) ways.push(w);
console.log(JSON.stringify({ name, length_m: Math.round(L), ways, line: s.map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)]) }));
