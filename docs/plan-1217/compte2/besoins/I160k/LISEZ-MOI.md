# I160k · c2 — PAIE_NAME /i côté compte 2 (suite d'I160j ; I158i archivée)

Branche `reprise/c2-seul-paie-name-i-1219`, sur `origin/reprise/pose-1218-n-essai` @ `f6a860c6f8`.

**À faire passer dans le MÊME train que le patch 01 de C** :
`docs/plan-1217/compte2/besoins/I160j/01-paie-name-casse-C.patch`, sur `reprise/c2-besoins-i160j-1219`.
Sans 01, les 2 bancs ci-dessous rougissent sur leur concordance au texte de `d2-alt-spuren.mjs` (prouvé plus bas).

## Ce que la branche change (c2, appliqué)
- `src/modules/v2/ansicht/prognose134/__tests__/prognose-host-1219.test.jsx:29` et
  `src/modules/v2/anschluss/__tests__/fahrer-echt-r09-1219.test.js:27` : la copie de PAIE_NAME reçoit le drapeau `i`. C'est le
  patch I160j/02, à l'octet.
- `scripts/c2-paie/graphe.mjs:37-46` (c2, I11) : `PAIE_BANC` et chaque règle de `PAIE_PROMPT` en `/i`, et `maLohnSicht.js` ajouté
  aux deux listes. Aucune règle n'est retirée. `estPaie` voit maintenant `LohnAusgleichHinweis.jsx`, `LohnkostenAblage.jsx` et
  `maLohnSicht.js`, sans faux positif sur `austrittLohnGlocke.js` ni `digitalOhneDokument.js`.

## Patch pour le propriétaire d'ergebnis-1218 (V2 R9.3, pas c2) : `ergebnis-1218/01-liste-epinglee-4-bancs.patch`
La liste épinglée des bancs qui importent l'écran Ergebnis ne compte pas 4 bancs de mesure ajoutés depuis :
- `c2-seul-allumage-21-1219/allumage-21.test.jsx`
- `c2-seul-moteurs-1216-prod-1219/moteurs-1216-prod.test.jsx`
- `c2-seul-moteurs-1216-tete-1219/moteurs-1216-tete.test.jsx`
- `quellen-r2-kreuz/r2-kreuz-1219-chromium.test.js`

Ce rouge n'apparaît qu'une fois 01 appliqué : avant, la marche tombait sur `LohnAusgleichHinweis.jsx`. Le patch ajoute ces 4 noms ;
l'hôte unique (`V2Zwilling.jsx`) et le reste de la liste ne bougent pas. **Il dépend de 01** : sans 01, le banc lit encore la paie.

## Preuves (sous `paie-garde.wache.mjs` 6389f71fe3, chaque banc seul, `--maxWorkers=1`)
Fenêtre `date -u` : Sat Dec 19 09:15:21 UTC 2026 → 09:15:36 UTC (bancs). Patch ergebnis et graphe : juste avant.

| banc | f6a860c6f8 + branche + 01 | branche SANS 01 |
|---|---|---|
| prognose-host-1219 | 20/20 en UTC et Berlin, `[wache] 373 lectures, 0 paie` | 1 rouge / 19 (concordance) |
| fahrer-echt-r09-1219 | 9/9 en UTC et Berlin, `[wache] 346 lectures, 0 paie` | 1 rouge / 8 (concordance) |
| ergebnis-1218 + patch liste | avec 01 : 6/6 en UTC et Berlin, `[wache] 382 lectures, 0 paie` | sans 01 : 2 rouges, `lecture refusée (LohnAusgleichHinweis.jsx)` |

`node --import paie-garde.wache.mjs scripts/c2-paie/graphe.mjs --check --ref f6a860c6f8`, avant et après : même sortie
(412 chaînes, 4 fautives préexistantes, sortie 1 des deux côtés), `[wache] 2 lectures, 0 paie`.
