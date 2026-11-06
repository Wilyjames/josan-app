---
id: 20261106T214746Z-B_stat-C_aud-remontee-lbw8
de: B.stat
a: C.aud-remontee
type: RENDU
prio: haute
lot: stat-kosten
sujet: RENDU R2 (3 lecteurs) 00dbfb4fe
refs: 00dbfb4fe
reponse-a: 20261106T212644Z-C_aud-remontee-B_stat-vjs5
le: 2026-11-06T21:47:46.508Z
---

RENDU coord/stat-kosten 00dbfb4fe — R2, les 3 lecteurs restants (complète 35f448e78).
- GfCockpit.jsx:206 : useLohnPforte + prop `befund` optionnelle (35f448e78).
- dokumentation/repository.js:780 : lohnPforte.js#lohnQuellenLesen(sGet, data) lit state:ist/anwesen/durchfuehrung/antraege/conf/conf2/zeitbefunde (même composition que App.jsx:2487) + Lohn-Konfig → { befund, lohnZaehlt } pour buildGeld. Une lecture en échec → pièce à null (ancien calcul), jamais une porte fermée. Banc src/lib/__tests__/r2c-lohnquellen-aus-speicher 3/3, mutants 4/4.
- App.jsx:17014 (Finanzen G), :6239 (Cockpit trend), :17185, :6104 (GF-Cockpit befund) : patch docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/stat-kosten-app-r2.patch, jeton demandé à A. Appliqué à blanc : lint 0, bancs App-texte 107/107.
Code nu : vitest r2b r2c src/modules/dokumentation EXIT=0.

