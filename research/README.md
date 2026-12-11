# Research

What was fetched and measured to draw the battle, so a later check starts
from it. `./fetch.sh` fetches the downloads again into `downloads/` (out of
git); the DEM comes from `node tools/terrain.mjs` into `.terrain-cache/`.

## Craan's plan, fitted to the ground (`craan/`)

W. B. Craan's plan of 1816 is drawn south-up. `points.json` holds eleven
places that survive (farms, churches, the crossroads), each in the plan's
pixels (the Commons scan) and in lon/lat. `node craan/fit.mjs`
fits pixels to ground with a second-order polynomial and prints each place's
residual and its error when left out of the fit:

- about 35 m root mean square at the eleven places;
- left out in turn, 40–155 m, but 340 m at Le Caillou on the plan's southern
  edge, so outlines traced far from the eleven are rougher.

`craan/craan.mjs` turns pixels into lon/lat and back
(`node craan/craan.mjs px 5426,2992`, `node craan/craan.mjs ll 4.395,50.6705`).

## The ground and the features (`craan/features.mjs`)

Prints `terrain.ground.areas` and `terrain.features` (all but the roads) for
`battle.yaml`. Each comes from one of:

- outlines traced on the plan, in its pixels (the woods, orchards, villages,
  meadows; Hougoumont's outlines are moved by (66, 58) px to sit
  on the garden wall that still stands);
- what survives in OpenStreetMap: the farm buildings (the hull of the way IDs
  given in each source), Hougoumont's garden wall, the streams;
- places reckoned from Siborne's measurements round what survives (La Haye
  Sainte's orchard and garden, the sand pit, the abatis and the barricade).

## The roads (`roads/`)

`roads/roads.mjs` prints the twelve roads. Where a road of today lies on the
plan's line, `roads/route.mjs` follows OpenStreetMap's way network through
waypoints taken from the plan; `roads/roads-ways.txt` lists the way IDs each
road followed. Where none does (the lane along the ridge west of the
crossroads, the road to Wavre by Ohain, part of the lane through the Bois de
Paris), the road is traced from the plan and marked `estimate`.

## The relief (`relief.mjs`, `raw-dem.mjs`)

`relief.mjs` prints `terrain.relief.exclude`: today's woods, forests,
quarries and industrial sites of 2 ha or more, the railways and the
motorways, which the relief leaves out and fills in from round them (the DEM
measures the top of the canopy and of buildings). The Lion's Mound and the
ridge put back under it, and the sunken roads, are written by hand in
`battle.yaml`. `node research/raw-dem.mjs lon,lat lon,lat` samples today's
surface along a line, to compare with the estimate.

## Notes (`notes/`)

- `siborne-positions.md`: what Siborne says of the field and of where every
  brigade stood in the morning, with pages.
- `siborne-timeline.md`: the battle as Siborne tells it, entry by entry with
  pages and the hours he gives, and where his pages disagree.

## Drawing it again

```sh
./research/fetch.sh
node research/craan/features.mjs   # → terrain.ground.areas and features (less roads)
node research/roads/roads.mjs      # → the roads (way IDs on stderr)
node research/relief.mjs           # → terrain.relief.exclude
node tools/terrain.mjs && npm run build
```

Each prints YAML at `battle.yaml`'s indent, to paste over the part it
replaces. The units, people and moments are written in `battle.yaml` itself.
