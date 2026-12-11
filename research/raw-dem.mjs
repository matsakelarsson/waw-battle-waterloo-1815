// Today's surface (Copernicus GLO-30, from .terrain-cache/, which
// tools/terrain.mjs fills) sampled along a line, to tell the lie of the land
// from buildings, trees and earthworks before drawing the 1815 relief.
//   node research/raw-dem.mjs lon,lat lon,lat [step_m]
import { fromFile } from 'geotiff';
const here = (f) => new URL(f, import.meta.url).pathname;
const tif = await fromFile(here('../.terrain-cache/Copernicus_DSM_COG_10_N50_00_E004_00_DEM.tif'));
const img = await tif.getImage(); const [w0, , , n0] = img.getBoundingBox(); const [rx, ry] = img.getResolution();
const W = img.getWidth(); const data = (await img.readRasters({ interleave: true }));
export const raw = (lon, lat) => { const i = Math.round((lon - w0) / rx), j = Math.round((lat - n0) / ry); return data[j * W + i]; };
if (process.argv[1] === here('raw-dem.mjs')) {
  const [a, b] = process.argv.slice(2, 4).map((s) => s.split(',').map(Number)); const step = +(process.argv[4] || 30);
  const kx = 70600, ky = 111200, L = Math.hypot((b[0] - a[0]) * kx, (b[1] - a[1]) * ky), n = Math.round(L / step);
  for (let k = 0; k <= n; k++) { const f = k / n, lon = a[0] + f * (b[0] - a[0]), lat = a[1] + f * (b[1] - a[1]); console.log(Math.round(f * L).toString().padStart(5), lon.toFixed(5), lat.toFixed(5), raw(lon, lat).toFixed(1)); }
}
