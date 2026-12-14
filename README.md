# The Battle of Waterloo, 18 June 1815

The battle minute by minute, from the wet morning to the meeting of Wellington
and Blücher at La Belle Alliance: part of
[World at War](https://matsakelarsson.github.io/world-at-war/#/war/napoleonic-wars/16),
where it opens from the Napoleonic Wars' step "The Hundred Days and Waterloo".

**Site:** https://matsakelarsson.github.io/waw-battle-waterloo-1815/
(`#/t/19:25/follow/napoleon` follows Napoleon as he leads the Guard forward
and leaves the field).

- 71 units: Wellington's brigades and batteries on the ridge of
  Mont-Saint-Jean and in Hougoumont, La Haye Sainte and Papelotte; d'Erlon's
  and Reille's divisions, the grand battery, Milhaud's and Kellermann's
  cavalry, Lobau's corps and the Imperial Guard; Bülow's, Pirch's and
  Zieten's Prussians coming from Wavre.
- 21 people to follow: Napoleon, Ney, d'Erlon, Jérôme, Lobau, Duhesme,
  Cambronne and Pelet; Wellington, Uxbridge, Picton, William Ponsonby, the
  Prince of Orange, Baring, Macdonell, Ompteda, Colborne and Hugh Halkett;
  Blücher, Bülow and Zieten.
- 26 moments: Hougoumont and its north gate, d'Erlon's attack and the heavy
  cavalry's charge, the cavalry against the squares, Bülow out of the Bois de
  Paris, the fall of La Haye Sainte, Plancenoit, the attack of the Imperial
  Guard and the general advance at sunset. Where the sources disagree (times,
  the Guard's columns, Lobau's move, Cambronne's words) the text says so.

Positions and times are reconstructions, chiefly from Siborne's history,
which was built on letters from hundreds of officers who fought; where he
gives no hour the English Wikipedia article's times are used. Times are local,
as the eyewitnesses gave them; see the notes in `battle.yaml`.

## Sources

- William Siborne, The Waterloo Campaign, 1815 (one-volume edition, 1900),
  Internet Archive
- W. B. Craan, Plan du champ de bataille de Waterloo, dit de la
  Belle-Alliance (1816), Bibliothèque nationale de France, via Wikimedia
  Commons
- Battle of Waterloo, Waterloo campaign order of battle, Hougoumont, La Haye
  Sainte, Papelotte, Lion's Mound - English Wikipedia
- OpenStreetMap (the roads that survive, the farm buildings, Hougoumont's
  walls, the streams)

## The ground

The ground is the battle's, not today's. The relief is estimated: today's
elevation (Copernicus GLO-30 DEM, © DLR e.V. 2010–2014 and © Airbus Defence and
Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA)
smoothed to its broad lie, with today's woods, quarries, railways and
motorways left out and filled in from the ground round them, and the Lion's
Mound (1823–1826) taken away and part of the ridge it was dug from put back.
The sunken stretches of the Ohain road and the high road, and the hollow way
at the crossroads, are cut in from Siborne's and English Wikipedia's
descriptions; how deep they were is a guess. Contours are every 5 m.

The fields were high rye and wheat, soaked by the night's rain. The roads,
woods, villages and farms follow Craan's plan, fitted to the ground
(`research/`); the farm buildings are drawn round those that stand today. The
château of Hougoumont and its wood are gone, and are drawn from the plan.
What is estimated is marked so in `battle.yaml`, with why.

## Working on it

Made from [waw-battle-template](https://github.com/matsakelarsson/waw-battle-template):
its README tells the `battle.yaml` format and BATTLES.md how battle sites
work. `npm install`, `npm test`, `npm run build`, `node tools/serve.mjs`.
`npm run tracks` checks the units' tracks; the findings the battle means are
in `research/check-allow.txt`, each with why.
How the ground was drawn, and how to draw it again: `research/README.md`.

GPL-3.0 (LICENSE), with the attribution terms in NOTICE.md.
