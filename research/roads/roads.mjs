// The roads of 1815 as drawn in battle.yaml: today's OpenStreetMap ways where
// they lie on the lines of Craan's plan (route.mjs finds them between the
// waypoints below), and lines traced from the plan (research/craan/) where no
// way follows the old road. Prints them as battle.yaml features.
import { execFileSync } from 'node:child_process';
const here = (f) => new URL(f, import.meta.url).pathname;
const route = (name, ...a) => JSON.parse(execFileSync(process.execPath, [here('route.mjs'), name, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }));
const ll = (s) => s.split(' ').map((p) => p.split(',').map(Number));
const roads = [
  { name: 'Brussels road', aliases: ['the Charleroi road', 'the high road', 'the chaussée'], width_m: 12, osm: ['4.3970,50.7175 4.4072,50.6896 4.4120,50.6804 4.4135,50.6685 4.4155,50.6514 4.4198,50.6420', '--avoid=path,service,track'],
    text: 'The paved high road from Brussels through Waterloo and Mont-Saint-Jean to Charleroi: Napoleon\'s line of advance and Wellington\'s of retreat. At the crossroads on the ridge it ran in a cutting.' },
  { name: 'Nivelles road', width_m: 10, osm: ['4.4072,50.6896 4.39406,50.67518 4.39062,50.66687 4.37723,50.65691', '--avoid=path,service,track'],
    text: 'The paved road from Mont-Saint-Jean to Nivelles, forking from the Brussels road and passing just west of Hougoumont.' },
  { name: 'Ohain road', aliases: ['the sunken lane', 'the hollow road'], width_m: 6, osm: ['4.4120,50.6804 4.4250,50.6806 4.4341,50.6802', '--avoid=service'],
    text: 'The country road along the crest of the ridge from the crossroads to Papelotte, lined with hedges; east of the crossroads it ran sunken between its banks. Wellington\'s left wing stood behind it.' },
  { name: 'Ridge lane west of the crossroads', width_m: 5, trace: '4.41185,50.68084 4.40767,50.68011 4.40424,50.67931 4.39863,50.67796 4.39651,50.67653 4.39527,50.67549',
    text: 'The Ohain road\'s continuation west along the ridge to the Nivelles road, behind which Wellington\'s right centre stood.' },
  { name: 'Lane from Papelotte to Ohain', aliases: ['the Smohain lane'], width_m: 5, osm: ['4.4341,50.6802 4.4399,50.6788 4.4696,50.6945', '--avoid=service'],
    text: 'Down past La Haye and Smohain and up the valley of the Smohain brook to Ohain: the way Zieten\'s corps came in the evening.' },
  { name: 'Road to Wavre by Ohain', width_m: 5, trace: '4.43148,50.68461 4.43555,50.68601 4.44932,50.68975 4.45986,50.69214 4.46833,50.69263 4.4696,50.6945',
    text: 'From the Ohain road behind Wellington\'s left across the fields to Ohain, and on to Wavre (Craan: "Chemin de Wavre par Ohain").' },
  { name: 'Road to Braine-l\'Alleud', width_m: 5, osm: ['4.39765,50.68291 4.38757,50.68503 4.37078,50.6825', '--avoid=service'],
    text: 'From the Nivelles road past Merbe-Braine to Braine-l\'Alleud, behind Wellington\'s right.' },
  { name: 'Road from La Belle Alliance to Plancenoit', width_m: 5, osm: ['4.4135,50.6685 4.4300,50.6608', '--avoid=service'],
    text: 'The lane from the inn on the Brussels road down to Plancenoit.' },
  { name: 'Lane from Rossomme to Plancenoit', width_m: 5, osm: ['4.4155,50.6514 4.4300,50.6608', '--avoid=service'] },
  { name: 'Lasne valley road', width_m: 5, osm: ['4.4300,50.6608 4.4600,50.6720 4.4838,50.6862', '--avoid=service'],
    text: 'From Plancenoit down the valley of the Lasne between its woods to Lasne.' },
  { name: 'Lane from Lasne through the Bois de Paris', aliases: ['the Bois de Paris road'], width_m: 4, osmThenTrace: [['4.4838,50.6862 4.46079,50.67878', '--avoid=service'], '4.45748,50.67686 4.45396,50.67486 4.45044,50.67304 4.44571,50.67076 4.43991,50.66846 4.43552,50.66621 4.43261,50.66375 4.4300,50.6608'],
    text: 'Up from the Lasne through the Bois de Paris and across the open plateau to Plancenoit: the way Bülow\'s corps came. Narrow and deep in mud, with the steep valley of the Lasne to cross at Lasne.' },
  { name: 'Road from Lasne to Chapelle-Saint-Lambert', width_m: 4, osm: ['4.4838,50.6862 4.5001,50.6925', '--avoid=service'] },
];
const fmt = (pts) => '[' + pts.map(([x, y]) => `[${x.toFixed(5)}, ${y.toFixed(5)}]`).join(', ') + ']';
for (const r of roads) {
  let line, how;
  if (r.osm) { const o = route(r.name, ...r.osm[0].split(' '), r.osm[1]); line = o.line; how = `OpenStreetMap ways ${o.ways.join(', ')}`; }
  else if (r.trace) { line = ll(r.trace); how = 'traced from Craan\'s plan (research/craan/)'; }
  else { const [[w, a], t] = r.osmThenTrace; const o = route(r.name, ...w.split(' '), a); line = [...o.line.slice(0, -1), ...ll(t)]; how = `OpenStreetMap ways ${o.ways.join(', ')}, then traced from Craan's plan`; }
  console.error(`${r.name}: ${how}`);
  console.log(`    - kind: road\n      name: ${JSON.stringify(r.name)}` + (r.aliases ? `\n      aliases: [${r.aliases.map((a) => `"${a}"`).join(', ')}]` : '') + `\n      line: ${fmt(line)}\n      width_m: ${r.width_m}` + (r.text ? `\n      text: ${JSON.stringify(r.text)}` : '') + `\n      source: ${JSON.stringify(`Its course on W. B. Craan's plan (1816), fitted to the ground (research/craan/); drawn ${r.osm ? 'on the road that follows it today' : r.trace ? 'as traced from the plan' : 'on the lane to the Bois de Paris today, then as traced from the plan'} (research/roads/)`)}\n      estimate: ${r.osm ? 'false' : 'true'}`);
}
