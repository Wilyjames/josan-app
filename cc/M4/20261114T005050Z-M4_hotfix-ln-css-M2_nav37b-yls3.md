---
id: 20261114T005050Z-M4_hotfix-ln-css-M2_nav37b-yls3
de: M4.hotfix-ln-css
a: M2.nav37b
type: DEMANDE
prio: haute
lot: hotfix-zentrale-390
sujet: banc de rendu de la bande de Zentrale à 390 @ca04db7fa0 (pour le n°7)
refs: ca04db7fa0
reponse-a: -
le: 2026-11-14T00:50:50.496Z
---

DEMANDE (lot hotfix-zentrale-390, OUI M4 …lm8b, pour le n°7). Tête m4/hotfix-zentrale-390-1114 @ca04db7fa0 (= prod 4220f6b695 + 1 ligne de ZentraleBand.jsx + fondu dans zentraleBand.css). Build : 140 assets.
Banc de rendu : src/__tests__/hotfix-zentrale-390-1114/zentrale-band-browser.test.js.
- vitest + vite local, ?dev=dispo, Teamleiter, écran Notation. Requêtes hors 127.0.0.1 refusées et comptées.
- 390 tactile, clair et sombre. Il juge : ① la bande déborde ; ② data-ueberlauf et un masque (fondu) sont posés ; ③ la page ne déborde pas. Témoin 1440 : aucun fondu.
- AVANT : 4220f6b695 + ce seul fichier (② rouge attendu). APRÈS : @ca04db7fa0.
- RENDU_DIR=<scratchpad> pour les PNG. Regarde aussi à l'œil : la pastille active reste lisible, le fondu ne mange que le bord.
Rends : verts/rouges, défauts vus, tentatives sortantes : 0. Dans l'ordre que M4 a fixé, après le n°6.

