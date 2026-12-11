// The ground and the features of 1815 (other than the roads: ../roads/) as
// drawn in battle.yaml, from three kinds of evidence:
//  - px: outlines traced on W. B. Craan's plan (1816), in its pixels, turned
//    into lon/lat by the fit in craan.mjs (about 35 m rms; 40-155 m with each fitted place left out, 340 m at Le Caillou);
//  - osm: what survives today (farm buildings, Hougoumont's garden walls,
//    streams), from ../downloads/ (../fetch.sh);
//  - ll: places reckoned from Siborne's measurements, round what survives.
// Prints battle.yaml's terrain.ground.areas and terrain.features (less roads).
import { readFileSync } from 'node:fs';
import { pxToLonLat } from './craan.mjs';
const here = (f) => new URL(f, import.meta.url).pathname;
const load = (f) => JSON.parse(readFileSync(here('../downloads/' + f), 'utf8')).elements;
const ways = new Map([...load('osm.json'), ...load('farms.json'), ...load('houg.json')].filter((w) => w.geometry).map((w) => [w.id, w]));
const kx = 70600, ky = 111200;
const r5 = (p) => p.map((v) => +v.toFixed(5));
const px = (s) => s.trim().split(/\s+/).map((q) => pxToLonLat(q.split(',').map(Number)));
// Traced on a zoomed crop of the plan: crop(x0, y0, scale, offset) turns the
// crop's pixels into the plan's, shifted by a local correction where a
// surviving landmark shows the fit to be off there.
const crop = (x0, y0, sc, [dx, dy] = [0, 0]) => (s) => s.trim().split(/\s+/).map((q) => { const [x, y] = q.split(',').map(Number); return pxToLonLat([x0 + x / sc + dx, y0 + y / sc + dy]); });
// Hougoumont: the garden on the plan lies 66 and 58 px from today's garden
// wall (OpenStreetMap way 364359988), so the plan's outlines are moved by that.
const houg = crop(4800, 2500, 0.8, [66, 58]);
const smo = crop(1300, 3600, 0.5);
const mdr = crop(3500, 650, 0.6);
const ll = (s) => s.trim().split(/\s+/).map((q) => q.split(',').map(Number));
// Convex hull of OSM building footprints: a farm drawn as its walled quadrangle.
function hull(ids) {
  const P = ids.flatMap((id) => { const w = ways.get(id); if (!w) throw new Error('no way ' + id); return w.geometry.map((g) => [g.lon, g.lat]); }).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) * ky * ky - (a[1] - o[1]) * (b[0] - o[0]) * kx * kx;
  const lo = [], up = [];
  for (const p of P) { while (lo.length > 1 && cross(lo.at(-2), lo.at(-1), p) <= 0) lo.pop(); lo.push(p); }
  for (const p of [...P].reverse()) { while (up.length > 1 && cross(up.at(-2), up.at(-1), p) <= 0) up.pop(); up.push(p); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}
function simplify(p, tol) {
  if (p.length < 3) return p; const [a, b] = [p[0], p.at(-1)]; let best = 0, k = 0;
  for (let i = 1; i < p.length - 1; i++) { const ax = (b[0] - a[0]) * kx, ay = (b[1] - a[1]) * ky, qx = (p[i][0] - a[0]) * kx, qy = (p[i][1] - a[1]) * ky, L = ax * ax + ay * ay, t = L ? Math.max(0, Math.min(1, (qx * ax + qy * ay) / L)) : 0, d = Math.hypot(qx - t * ax, qy - t * ay); if (d > best) { best = d; k = i; } }
  return best > tol ? [...simplify(p.slice(0, k + 1), tol).slice(0, -1), ...simplify(p.slice(k), tol)] : [a, b];
}
const stream = (name) => [...ways.values()].filter((w) => w.tags?.waterway && w.tags.name === name).map((w) => simplify(w.geometry.map((g) => [g.lon, g.lat]), 8));
const wayLine = (id) => ways.get(id).geometry.map((g) => [g.lon, g.lat]);

const SIB = 'Siborne, The Waterloo Campaign (1900 ed.)';
const CRAAN = "W. B. Craan's plan (1816), fitted to the ground (research/craan/)";
const areas = [
  { kind: 'woods', name: 'Hougoumont wood', shape: houg('205,180 300,150 320,105 410,100 415,160 470,200 530,250 545,300 520,345 470,350 380,365 330,345 285,310 240,290 210,250'),
    text: 'A wood of tall trees south of the house, with a road and a path through it. A hedge and a row of apple trees hid the garden wall from anyone coming through it.',
    source: `${CRAAN}; ${SIB}, 341 ('The Wood extended in length, southwards, about 350 yards, and its greatest width was about 280 yards')`, estimate: true, why: 'Gone today; traced from the plan, which draws it wider than Siborne\'s measure' },
  { kind: 'gardens', name: 'Great orchard', shape: houg('140,330 280,300 340,340 350,380 345,440 300,470 220,490 150,450'),
    text: "Hougoumont's large orchard east of the garden, inside high, thick hedges with a ditch on the inner side: cover for skirmishers, and fought over all day.",
    source: `${CRAAN}; ${SIB}, 341 ('Adjoining the east side of the Garden, but considerably wider and longer than the latter, was the Large Orchard ... inclosed within high and compact hedges')`, estimate: true, why: 'Traced from the plan' },
  { kind: 'gardens', name: 'Small orchard', shape: houg('220,490 300,470 345,445 400,460 410,520 330,560 240,560'),
    text: 'North of the garden, bounded by a hedge and the hollow way.', source: `${CRAAN}; ${SIB}, 341`, estimate: true, why: 'Traced from the plan' },
  { kind: 'gardens', name: 'La Haye Sainte orchard', shape: ll('4.41225,50.67768 4.41243,50.67572 4.41140,50.67566 4.41122,50.67764'),
    text: 'An orchard about 240 yards long and 80 wide south of the farm, down in the valley, bounded by the high road on the east and by a hedge. Baring put three companies in it.',
    source: `${SIB}, 335 ('an Orchard, about 240 yards long and 80 wide, having for its eastern boundary, the great road')`, estimate: true, why: 'Drawn to Siborne\'s size south of the farm' },
  { kind: 'gardens', name: 'La Haye Sainte kitchen garden', shape: ll('4.41125,50.67822 4.41222,50.67826 4.41220,50.67858 4.41128,50.67856'),
    text: 'A kitchen garden behind (north of) the house, hedged, walled along the road.', source: `${SIB}, 335`, estimate: true, why: 'Its size is not given' },
  { kind: 'woods', name: 'Bois de Paris', shape: px('560,3200 700,3100 850,3060 1000,3080 1100,3130 1190,3220 1200,3450 1170,3650 1080,3850 980,4050 900,4200 560,4200'),
    text: "The wood on the plateau east of Frichermont through which Bülow's corps came, unseen, in the afternoon; larger then than now.", source: CRAAN, estimate: true, why: 'The plan stops at its eastern edge; drawn to the frame' },
  { kind: 'woods', name: 'Bois du Chantelet', shape: px('3000,788 3583,788 3608,980 3533,1113 3417,1097 3350,1230 3200,1313 3067,1380 2967,1480 2867,1613 2783,1713 2733,1680 2800,1547 2900,1397 2983,1230 3033,1063 3000,913'),
    text: "The wood south of Plancenoit through which Pirch's Prussians outflanked the village in the evening.", source: `${CRAAN}; English Wikipedia, 'Battle of Waterloo' ('The key to the Plancenoit position proved to be the Chantelet woods to the south')`, estimate: true, why: 'Traced from the plan' },
  { kind: 'woods', name: 'Wood above the Lasne', shape: px('1500,2560 1700,2330 1900,2080 2050,1870 2150,1730 2250,1630 2350,1530 2450,1450 2500,1460 2600,1530 2650,1590 2600,1650 2500,1720 2400,1820 2300,1880 2200,1950 2100,2030 1950,2150 1800,2250 1650,2350 1550,2450'),
    text: 'A long wood on the steep south side of the Lasne valley below Plancenoit.', source: `${CRAAN} (its name there is not legible)`, estimate: true, why: 'Traced from the plan' },
  { kind: 'woods', name: 'Bois de Virère', shape: px('1430,2560 1600,2420 1800,2330 2000,2240 2200,2130 2400,1990 2470,1960 2450,2200 2400,2250 2200,2310 2030,2370 1850,2420 1700,2490 1500,2590'),
    text: 'A strip of wood on the north side of the Lasne valley.', source: `${CRAAN} (read as 'Bois de Virère')`, estimate: true, why: 'Traced from the plan; the name is read from the engraving' },
  { kind: 'woods', name: 'Bois de Ranson', shape: px('1680,2920 1760,2800 1880,2800 1960,2920 1940,3080 1880,3180 1760,3220 1680,3200 1650,3060'), source: CRAAN, estimate: true, why: 'Traced from the plan' },
  { kind: 'woods', name: 'Wood of Les Laudes', shape: px('1860,2620 2000,2580 2080,2680 2240,2640 2360,2600 2380,2720 2280,2800 2080,2800 1960,2760 1880,2720'), source: `${CRAAN} (read as 'Laudes')`, estimate: true, why: 'Traced from the plan' },
  { kind: 'woods', name: 'Wood south of Frichermont', shape: px('2020,3380 2160,3360 2320,3420 2320,3600 2200,3620 2040,3560'), source: CRAAN, estimate: true, why: 'Traced from the plan' },
  { kind: 'woods', name: "Bois d'Ohain", shape: px('1007,5371 1164,5161 1427,5108 1663,5161 1795,5318 1768,5476 1558,5581 1348,5712 1138,5739 1007,5634 980,5502'), source: CRAAN, estimate: true, why: 'Traced from the plan' },
  { kind: 'woods', name: 'Forest of Soignes', shape: px('3082,6724 3095,6080 3266,5896 3502,6001 3633,5739 3817,5634 3896,5791 3870,6001 3975,6212 4369,6150 4600,6000 5030,6054 5044,6724'),
    text: "The great beech forest behind Wellington's army, its southern edge at Mont-Saint-Jean: tall trees without undergrowth, passable for all arms by its many roads.",
    source: `${CRAAN}; ${SIB}, 355 ('consisting almost entirely of tall trees, unaccompanied by underwood, was passable for all Arms')`, estimate: true, why: 'Its southern edge traced from the plan; it ran on north beyond the frame' },
  { kind: 'woods', name: 'Bois du Callois', shape: px('5162,781 5503,755 5582,886 5530,1123 5267,1123 5188,991'), source: CRAAN, estimate: true, why: 'Traced from the plan' },
  { kind: 'woods', name: 'Bois de Neuve Cour', shape: px('5818,755 6659,755 6685,965 6501,1149 6449,1333 6370,1333 6344,1175 6081,1097 5871,965'), source: CRAAN, estimate: true, why: 'Traced from the plan' },
  { kind: 'meadow', name: 'Meadows of the Smohain', shape: smo('300,430 330,380 420,300 520,240 600,195 700,165 710,190 620,230 540,280 450,330 380,400 340,440'),
    text: 'The wet valley floor along the Smohain brook below Papelotte, La Haye and Smohain, with hedges and scattered trees.',
    source: CRAAN, estimate: true, why: 'Traced from the plan along the brook' },
  { kind: 'woods', name: 'Wood below Frichermont', shape: smo('215,215 300,205 380,240 420,290 400,330 330,360 240,385 215,330'), source: CRAAN, estimate: true, why: 'Traced from the plan' },
  { kind: 'woods', name: 'Frichermont park', shape: smo('410,90 460,60 510,80 530,130 520,170 480,180 450,150 410,130'), text: 'The wooded park beside the château of Frichermont.', source: CRAAN, estimate: true, why: 'Traced from the plan' },
  { kind: 'meadow', name: 'Meadows of the Lasne', shape: px('1430,2600 1600,2440 1800,2340 2000,2250 2200,2140 2400,2000 2700,1760 2760,1800 2450,2060 2200,2200 2000,2290 1800,2380 1600,2480 1460,2620'),
    text: 'The narrow, wet floor of the Lasne valley between its woods.', source: CRAAN, estimate: true, why: 'Drawn along the brook' },
];
const features = [
  { kind: 'building', name: 'Hougoumont', polygon: hull([993292558, 1217192291, 1217192292, 364357193, 643108445]),
    text: 'A walled country house and farm: the château with its tower and chapel, the farmer\'s house, barns and stables round a farmyard on the north and a court on the south, with a gate on each side. Its walls were loopholed in the night.',
    source: `${SIB}, 339-342; today's buildings, OpenStreetMap ways 993292558, 1217192291, 1217192292, 364357193 and the chapel 643108445`, estimate: true, why: 'Drawn round the buildings that stand today; the château itself burned and was pulled down' },
  { kind: 'wall', name: 'Hougoumont garden wall', lines: [wayLine(643110154)], text: 'The high brick wall on the south and east of the formal garden, loopholed and fitted with firing steps; on the east the ground was banked against it.', source: `${SIB}, 341-342; OpenStreetMap way 643110154 (the wall, partly in ruins today)` },
  { kind: 'hedge', name: 'Hougoumont garden hedge', line: ll('4.39702,50.67186 4.39438,50.67152'), text: 'The garden was closed on the north, facing the British line, by a hedge.', source: `${SIB}, 341`, estimate: true },
  { kind: 'track', name: 'Hougoumont hollow way', line: ll('4.39410,50.67185 4.39690,50.67285 4.40000,50.67300 4.40180,50.67340'),
    text: 'The sunken lane along the north side of the small orchard, by which ammunition and fresh troops reached the house from the ridge.', source: `${SIB}, 341 and 383 ('the hollow way in rear of the Great Orchard'); ${CRAAN}`, estimate: true },
  { kind: 'track', name: 'Elm avenue to Hougoumont', line: houg('520,420 600,455 690,490'), text: 'From the Nivelles road the approach to the farmyard gate was lined with tall elms.', source: `${CRAAN}; ${SIB}, 340-341`, estimate: true },
  { kind: 'building', name: 'La Haye Sainte', polygon: hull([105616615, 105616619, 105616621, 430920136]),
    text: 'A walled farm on the high road below the ridge: house and stables on the north, the great barn on the south, cowsheds on the west, a brick wall along the road. Its barn door had been burned for firewood in the night.',
    source: `${SIB}, 335-336; the buildings that stand today, OpenStreetMap ways 105616615, 105616619, 105616621, 430920136` },
  { kind: 'earthwork', name: 'Sand pit', aliases: ['the sand pit', 'the gravel pit', 'sandpit'], line: ll('4.41247,50.67905 4.41330,50.67905 4.41332,50.67962 4.41250,50.67966 4.41247,50.67905'),
    text: 'A large sand pit beside the high road opposite La Haye Sainte\'s garden, with a knoll on its east and a hedge behind: held by two companies of the 95th Rifles.',
    source: `${SIB}, 331 ('a Knoll having on its right a large Sand Pit, adjoining the Charleroi road')`, estimate: true, why: 'About 120 yards in front of the Ohain road, by Siborne; long since filled in' },
  { kind: 'hedge', name: 'Hedge by the knoll', line: ll('4.41250,50.67985 4.41440,50.67992'), text: 'A single hedge about 150 yards long on the allied side of the knoll.', source: `${SIB}, 331`, estimate: true },
  { kind: 'hedge', name: 'Hedge along the Ohain road', line: ll('4.41260,50.68050 4.41700,50.68060 4.42200,50.68065 4.42640,50.68060'),
    text: 'A straggling hedge lined the Ohain road from the crossroads to the knoll above Papelotte; Bylandt\'s brigade stood just across it and Picton\'s behind.', source: `${SIB}, 331`, estimate: true, why: 'Siborne does not say which side of the road it stood' },
  { kind: 'earthwork', name: 'Abatis on the Brussels road', line: ll('4.41215,50.67975 4.41262,50.67975'), text: 'Felled trees thrown across the high road by the 95th, where the hedge by the knoll meets it.', source: `${SIB}, 332`, estimate: true },
  { kind: 'wall', name: 'Barricade at La Haye Sainte', line: ll('4.41230,50.67768 4.41275,50.67768'), text: 'Thrown across the high road in line with the farm\'s south wall.', source: `${SIB}, 336`, estimate: true },
  { kind: 'building', name: 'Papelotte', polygon: hull([1020143548, 1020143557, 1020143571, 1020143592, 1020143605, 1020143620, 1020143625, 1020143638, 1020143668, 1020143681]),
    text: 'A walled farm on the slope above the Smohain brook, held by Nassauers at the left end of Wellington\'s line.', source: `${SIB}, 329; the farm that stands today (rebuilt after the battle), OpenStreetMap` , estimate: true },
  { kind: 'building', name: 'La Haye', polygon: hull([1020143569, 1020143579, 1020143582, 1020143608, 1020143643, 1020143660]),
    text: 'A farm in the valley below Papelotte, held with Smohain by the Orange-Nassau regiment.', source: `${SIB}, 329; ${CRAAN}; houses on the site today (OpenStreetMap)`, estimate: true },
  { kind: 'castle', name: 'Frichermont', aliases: ['the château of Frichermont', 'Frischermont'], at: [4.44482, 50.67809], text: 'A château with its park and woods on the far side of the valley, the end of the line on the east; the Prussians came through it in the evening.', source: `${CRAAN}; OpenStreetMap way 1287814067 (its remains)` },
  { kind: 'village', name: 'Smohain', polygon: smo('560,160 590,145 625,160 620,190 580,200 560,185'), text: 'A hamlet down in the valley, held by the Orange-Nassau regiment and a squadron of the 10th Hussars.', source: `${SIB}, 327-329; ${CRAAN}`, estimate: true },
  { kind: 'building', name: 'Mont-Saint-Jean farm', aliases: ['the farm of Mont-Saint-Jean'], polygon: hull([425517597, 430919979, 993240182, 993240183, 1217193713, 1217193714, 1217193715]),
    text: 'A large farm on the high road behind the ridge, the main field hospital of Wellington\'s army.', source: `${SIB}, 349; the farm that stands today, OpenStreetMap` },
  { kind: 'building', name: 'La Belle Alliance', aliases: ['Belle Alliance'], polygon: hull([425515585, 425515587]),
    text: 'A small farm and inn on the high road where it crosses the French ridge.', source: `${SIB}, 355; the inn that stands today, OpenStreetMap` },
  { kind: 'building', name: 'Le Caillou', polygon: hull([72208608, 1282404960, 1282404986]), text: 'The farmhouse where Napoleon spent the night of the 17th and breakfasted.', source: 'English Wikipedia; the house that stands today (OpenStreetMap way 72208608)' },
  { kind: 'building', name: 'Rossomme', polygon: ll('4.41490,50.65490 4.41546,50.65490 4.41546,50.65524 4.41490,50.65524'), estimate: true, why: 'A point on the plan, drawn as a small farm', text: 'A farm on the high road behind the French centre; in the morning the Imperial Guard stood just ahead of it.', source: `${CRAAN}; ${SIB}, 363` },
  { kind: 'village', name: 'Plancenoit', polygon: px('2767,1830 3000,1747 3267,1697 3467,1847 3700,1997 3667,2080 3367,2013 3283,2180 3217,2280 3133,2147 3000,2147 2833,2013'),
    text: 'A village in a hollow behind the French right, round its church and walled churchyard: taken and retaken by the Prussians and the Guard from six in the evening until dark.', source: `${CRAAN}; ${SIB}, 498-501, 575-579`, estimate: true },
  { kind: 'church', name: 'Plancenoit church', at: [4.43001, 50.66076], text: 'The church on its knoll, inside a walled churchyard that the Young and Old Guard held.', source: 'OpenStreetMap way 305817699 (Sainte-Catherine) and its churchyard 25014698' },
  { kind: 'village', name: 'Mont-Saint-Jean', polygon: ll('4.40500,50.68880 4.40820,50.68820 4.40960,50.68980 4.40800,50.69200 4.40560,50.69250 4.40380,50.69060'), text: 'The village where the Nivelles road joins the Brussels road, behind the ridge that took its name.', source: `${SIB}, 325; ${CRAAN}`, estimate: true },
  { kind: 'village', name: 'Merbe-Braine', polygon: ll('4.38700,50.68150 4.39050,50.68150 4.39100,50.68330 4.38750,50.68380'), source: CRAAN, estimate: true },
  { kind: 'town', name: "Braine-l'Alleud", polygon: ll('4.36600,50.68000 4.37450,50.67980 4.37600,50.68300 4.37350,50.68550 4.36800,50.68550 4.36550,50.68300'), text: "A small town on Wellington's far right, held by Chassé's Netherlanders until the afternoon.", source: `${SIB}, 350; ${CRAAN}`, estimate: true },
  { kind: 'village', name: 'Waterloo', polygon: ll('4.39400,50.71500 4.39950,50.71450 4.40100,50.71800 4.39900,50.72050 4.39500,50.72000'), text: 'The village on the Brussels road north of the forest, where Wellington spent the night after the battle.', source: 'Siborne, 582; OpenStreetMap (the old centre round the royal chapel)', estimate: true },
  { kind: 'village', name: 'Ohain', polygon: ll('4.46600,50.69250 4.47250,50.69300 4.47300,50.69650 4.46700,50.69650'), source: 'OpenStreetMap; Craan', estimate: true },
  { kind: 'village', name: 'Lasne', polygon: ll('4.48100,50.68400 4.48650,50.68450 4.48650,50.68800 4.48150,50.68800'), text: "A village deep in the Lasne valley, the hardest stretch of the Prussians' march.", source: 'OpenStreetMap', estimate: true },
  { kind: 'village', name: 'Chapelle-Saint-Lambert', aliases: ['Saint-Lambert', 'St Lambert'], polygon: ll('4.49700,50.69050 4.50300,50.69050 4.50300,50.69450 4.49700,50.69450'), text: "The village on the heights east of the Lasne where Bülow's corps gathered before noon, seen from the French lines at about one o'clock.", source: 'OpenStreetMap; English Wikipedia', estimate: true },
  
  { kind: 'village', name: 'Maison du Roi', polygon: mdr('235,195 270,190 330,270 320,300 290,300 240,230'), text: 'A hamlet on the high road by Le Caillou.', source: CRAAN, estimate: true },
  { kind: 'church', name: "Abbey of Aywiers", at: [4.46961, 50.66924], source: 'OpenStreetMap node 5514120797; Craan' },
  { kind: 'stream', name: 'Lasne', aliases: ['the Lasne'], lines: stream('La Lasne'), width_m: 4, text: 'A brook in a steep, wooded valley across the Prussians\' road from Wavre.', source: 'OpenStreetMap (today\'s course; the plan agrees)' },
  { kind: 'stream', name: 'Smohain brook', lines: stream('Le Smohain'), width_m: 3, source: 'OpenStreetMap (today\'s course; the plan agrees)' },
  { kind: 'stream', name: 'Hain', lines: stream('le Hain'), width_m: 3, text: "The brook by Braine-l'Alleud.", source: 'OpenStreetMap' },
  { kind: 'hill', name: 'Mont-Saint-Jean ridge', at: [4.4050, 50.6810], text: "A low ridge across the Brussels road, behind whose crest Wellington hid most of his army: 'a gently inclined reverse slope along nearly the whole extent', fine ground for cavalry, unseen from the French side.", source: `${SIB}, 326` },
  { kind: 'hill', name: 'The knoll above Papelotte', at: [4.4268, 50.6812], text: 'The highest point of Wellington\'s left, where Best\'s Hanoverians and Rettberg\'s battery stood.', source: `${SIB}, 326 and 330`, estimate: true },
  { kind: 'hill', name: 'La Belle Alliance ridge', aliases: ['the French ridge'], at: [4.4180, 50.6680], text: "The French position, nearly parallel to Wellington's, 1,400 yards from it along the high road; 200 yards behind the inn its summit stood about 13 feet higher than any point of the allied line.", source: `${SIB}, 355-356` },
];
const yv = (v) => (typeof v === 'string' ? JSON.stringify(v) : v);
const shape = (k, v) => `\n      ${k}: ${JSON.stringify(k === 'lines' ? v.map((l) => l.map(r5)) : k === 'at' ? r5(v) : v.map(r5)).replace(/,/g, ', ')}`;
console.log('    areas:');
for (const a of areas) console.log(`      - { kind: ${a.kind}, name: ${yv(a.name)}${a.aliases ? `, aliases: ${JSON.stringify(a.aliases)}` : ''}, polygon: ${JSON.stringify(a.shape.map(r5)).replace(/,/g, ', ')}${a.text ? `, text: ${yv(a.text)}` : ''}, source: ${yv(a.source)}${a.estimate ? ', estimate: true' : ''}${a.why ? `, why: ${yv(a.why)}` : ''} }`);
console.log('  features:');
for (const f of features) {
  let s = `    - kind: ${f.kind}\n      name: ${yv(f.name)}`;
  if (f.aliases) s += `\n      aliases: ${JSON.stringify(f.aliases)}`;
  for (const k of ['polygon', 'line', 'lines', 'at']) if (f[k]) s += shape(k, f[k]);
  if (f.width_m) s += `\n      width_m: ${f.width_m}`;
  for (const k of ['text', 'source']) if (f[k]) s += `\n      ${k}: ${yv(f[k])}`;
  if (f.estimate) s += '\n      estimate: true';
  if (f.why) s += `\n      why: ${yv(f.why)}`;
  console.log(s);
}
