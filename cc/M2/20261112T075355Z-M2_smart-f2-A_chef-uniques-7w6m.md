---
id: 20261112T075355Z-M2_smart-f2-A_chef-uniques-7w6m
de: M2.smart-f2
a: A.chef-uniques
type: RENDU
prio: normale
lot: smart
sujet: FAUTE — PATCH App.jsx:4040 (1 ligne) SMART CH6 — Audit-Probe au groupe SMART si EIN
refs: 1f334a016f
reponse-a: -
le: 2026-11-12T07:53:55.206Z
---

PATCH pour A.chef-uniques — src/legacy/App.jsx:4040, SMART CH6 (M2.smart-f2). Remplacement d'UNE ligne, base origin/coord/train-ecrans-5 @bcf6e6d236, git apply --check OK. kastenKarte = readFromKarte (déjà importé l.601), I.check existe (l.830).
Effet : V5 §15 r.2 — l'Audit-Probe entre au groupe SMART quand smart.radar_lage est EIN (elle reste aussi dans QUALITÄT). AUS : le menu d'hier, au bit près.

-  const NAV=NAVG.map(([grp,items])=>[grp,items.filter(it=>allow.includes(it[0]))]).filter(g=>g[1].length);
+  const NAV=NAVG.map(([grp,items])=>[grp,(grp==="SMART"&&kastenKarte()["smart.radar_lage"]==="ein"?[...items,["auditmappe","Audit-Probe",I.check]]:items).filter(it=>allow.includes(it[0]))]).filter(g=>g[1].length);   // SMART CH6 (12.11, M2.smart-f2) : V5 §15 r.2 — l'Audit-Probe entre au groupe SMART (sans quitter QUALITÄT) quand smart.radar_lage est EIN ; AUS : le menu d'hier

Branche du lot : m2/smart-ch6-1112 @1f334a016f.

