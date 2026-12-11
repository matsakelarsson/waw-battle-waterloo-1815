// The modern works left out of the relief (battle.yaml terrain.relief.exclude),
// from ../downloads/osm.json: woods and forests standing today (GLO-30 is a
// surface model, so their canopy reads as ground), quarries and industrial
// sites, railways and motorways. Prints YAML.
import { readFileSync } from 'node:fs';
const els = JSON.parse(readFileSync(new URL('downloads/osm.json', import.meta.url), 'utf8')).elements;
const kx = 70600, ky = 111200;
const area = (g) => { let a = 0; for (let i = 0, n = g.length; i < n; i++) { const p = g[i], q = g[(i + 1) % n]; a += p[0] * kx * q[1] * ky - q[0] * kx * p[1] * ky; } return Math.abs(a / 2); };
function simplify(p, tol) {
  if (p.length < 3) return p; const [a, b] = [p[0], p.at(-1)]; let best = 0, k = 0;
  for (let i = 1; i < p.length - 1; i++) { const ax = (b[0] - a[0]) * kx, ay = (b[1] - a[1]) * ky, qx = (p[i][0] - a[0]) * kx, qy = (p[i][1] - a[1]) * ky, L = ax * ax + ay * ay, t = L ? Math.max(0, Math.min(1, (qx * ax + qy * ay) / L)) : 0, d = Math.hypot(qx - t * ax, qy - t * ay); if (d > best) { best = d; k = i; } }
  return best > tol ? [...simplify(p.slice(0, k + 1), tol).slice(0, -1), ...simplify(p.slice(k), tol)] : [a, b];
}
const r5 = (p) => `[${p[0].toFixed(5)}, ${p[1].toFixed(5)}]`;
const out = [];
for (const w of els) {
  const t = w.tags || {};
  if (w.type === 'way' && w.geometry && (t.natural === 'wood' || t.landuse === 'forest' || t.landuse === 'quarry' || t.landuse === 'industrial')) {
    const g = w.geometry.map((p) => [p.lon, p.lat]);
    if (area(g) < 20000) continue; // under 2 ha the smoothing hides it
    const s = simplify(g, 15).slice(0, -1);
    if (s.length < 3) continue;
    out.push(`      - { name: ${JSON.stringify((t.name ? t.name + ', ' : '') + (t.landuse || t.natural) + ' today')}, polygon: [${s.map(r5).join(', ')}], source: "OpenStreetMap way ${w.id}" }`);
  }
  if (w.type === 'way' && w.geometry && (t.railway === 'rail' || t.highway === 'motorway')) {
    const s = simplify(w.geometry.map((p) => [p.lon, p.lat]), 10);
    out.push(`      - { name: ${JSON.stringify(t.railway ? 'Railway' : 'Motorway')}, line: [${s.map(r5).join(', ')}], width_m: ${t.railway ? 40 : 60}, source: "OpenStreetMap way ${w.id}" }`);
  }
}
console.log(out.join('\n'));
