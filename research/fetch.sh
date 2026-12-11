#!/bin/sh
# Fetches what the research scripts read into research/downloads/ (out of git):
# OpenStreetMap extracts from Overpass (queries/), Craan's plan of 1816 from
# Wikimedia Commons, Siborne's text from the Internet Archive, and the
# English Wikipedia articles cited in battle.yaml. The DEM is fetched by
# tools/terrain.mjs into .terrain-cache/.
set -e
cd "$(dirname "$0")"
mkdir -p downloads
UA="battle-map-research/1.0"
for q in places churches osm houg farms; do
  for ep in https://overpass-api.de/api/interpreter https://overpass.kumi.systems/api/interpreter https://overpass.private.coffee/api/interpreter; do
    curl -s -A "$UA" --data-urlencode "data@queries/$q.overpassql" "$ep" -o "downloads/$q.json" || true
    head -c 1 "downloads/$q.json" | grep -q '{' && break
    rm -f "downloads/$q.json"
  done
  [ -f "downloads/$q.json" ] || { echo "Overpass gave no answer for queries/$q.overpassql; try again later" >&2; exit 1; }
  echo "downloads/$q.json"
done
curl -s -A "$UA" -o downloads/craan-1816.jpg "https://upload.wikimedia.org/wikipedia/commons/1/11/Plan_du_Champ_de_Bataille_de_Waterloo%2C_dit_de_la_Belle-Alliance._Victoire_M%C3%A9morable_remport%C3%A9e_le_18_juin_1815_par_les_Arm%C3%A9es_Alli%C3%A9es_sous_les_ordres_de_SS_le_Duc_de_Wellington_et_de_S.A._le_Prince_Blucher_de..._-_btv1b531005475.jpg"
curl -sL -A "$UA" -o downloads/siborne-1900.txt "https://archive.org/download/waterloocampaign00sibouoft/waterloocampaign00sibouoft_djvu.txt"
for p in Battle_of_Waterloo Waterloo_campaign_order_of_battle Hougoumont La_Haye_Sainte Lion%27s_Mound Papelotte; do
  curl -s -A "$UA" -o "downloads/wp-$p.txt" "https://en.wikipedia.org/w/index.php?title=$p&action=raw"
done
ls -l downloads
