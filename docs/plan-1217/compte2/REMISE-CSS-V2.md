# REMISE — C2-CSS-PAGES-V2 (compte 2, 21.12.2026)

Mission (COORD2) : relevé visuel de chaque page V2 autre que la Lage et « Heute zuerst », puis corrections CSS par paquets
de 3-4 pages, chacun derrière une clé `css:v2_<pages>_1221` AUS.

## Fait
- **Relevé** : `docs/plan-1217/compte2/CSS-PAGES-V2-1221.md` (12 pages, Chromium 390 / 1280, données inventées) ; mesures
  brutes `docs/captures/css-v2-1221/releve-mesures.json`.
- **Un seul module** `src/modules/v2/ansicht/seiten1221.js` (`PAKETE`, `regelnFuer`, `seitenDazu`), posé par `V2Stil`
  (Teile.jsx, 2 compléments en ligne, entre `ciblesDazu()` et `feinDazu()`). Chaque paquet = une clé, une portée
  (`.v2e[data-anker^=…]`), des règles communes + un `zusatz` propre. AUS : chaîne vide, V2Stil à l'octet.
- **P1** `c2/css-v2-p1-1221` @b1ac09a198 — `css:v2_krise_szenarien_dossier_1221` — Szenarien + Krise, Dossier, Ziele —
  CONTROLE-OK, PRÊT.
- **P2** `c2/css-v2-p2-1221` — `css:v2_vergleich_selbst_pilot_1221` — Vergleich, Selbst, Pilot (+ Nutzen) — @3df3adf4ea, empilé sur P1, CONTROLE-OK, PRÊT.
- **P3** `c2/css-v2-p3-1221` — `css:v2_wochenplan_terrain_ergebnis_1221` — Wochenplan/Zeit, Terrain · MA, Ergebnis, Stadt —
  @f1dd5cacac, empilé sur P2, CONTROLE-OK, PRÊT. Voisins (v2, zwillingRegler, planspiel1215) : 0 échec nouveau vs prod.
- Bancs : `src/modules/v2/ansicht/__tests__/seiten-1221.test.jsx` (pur : AUS à l'octet par clé, portée règle par règle,
  jetons, contre-épreuves) ; `seiten-1221-chromium.test.js` (chaque page de chaque paquet, 390/1280, clair/sombre : pas de
  défilement en largeur, pas de texte écrasé, pas de colonne étroite, titre > texte, listes ≤ titre, Kennung du Verlauf
  invisible, Verlauf empilé au téléphone ; contre-épreuve AUS). Scène et mesures partagées : `_seiten1221Buehne.js`.
- Gardes de Teile.jsx (listes fermées) mises à jour : `ecrans-echt-1218`, `warum-1218`.
- Captures avant/après : `docs/captures/css-v2-1221/p1|p2|p3/` (`*-vorher-*` = AUS, `*-nachher-*` = AN).

## Ordre de pose
P1 → P2 → P3 (même fichier, même ligne de V2Stil). Les trois clés sont indépendantes à l'écran (portées disjointes).

## Signalé, non touché (texte, pas style)
- Lage (tête, 1280) : « Bestätigung nicht gemessen » écrasé en 66 px — clé `fix:v2_lage_kopf_raster_1221` (COORD3).
- Pilot · Nutzen : « Stand 6a43136fc0, 2026-12-18 21:50 UTC » (sha et date ISO à l'écran).
- Ergebnis · Wochenkette : « Methode: v2-wochen-1216 (l0/regeln.js …) · früher: q6-wirkung-1213 » (identifiants techniques).
- Bandeaux « Kopie … » / « Simulation … » répétés (un par hôte).
- Ausführung : vide sur la copie, non jugée.
- Relevé sur la copie seulement (données réelles éteintes) ; les écrans « echt » ont les mêmes classes et la même portée.

## Outils pour la suite
- Relevé d'une page : la scène `_seiten1221Buehne.js` (`window.__zeigen(szene, "chefin", karteFuer({...}))`, `MESSEN`).
- Ajouter un paquet : une entrée dans `PAKETE` (+ `zusatz`), sa fiche docs/schalter, l'entrée `SZENE` du banc Chromium,
  `node scripts/zwilling-fichen-index.mjs`.

## NON FAIT — priorité du Chef reçue en fin de contexte : css:v2_quellen_unten_1221
Bandeau des sources (KopieBand/QuellenBand) en fin de page sur toutes les pages V2, replié en « Quellen: N gelesen · M nicht
gelesen », petite mention en haut si une source n'est pas lue ; + puce « Fahrzeuge: nicht gelesen · gelesen am … » contradictoire.
Plan envoyé à COORD2 (21.12, ~19:25Z). Branche locale vide c2/css-v2-quellen-unten-1221 (depuis ba76e0521a, NON poussée) :
repartir de la prod. Ce n'est PAS du CSS seul : il faut un repli (<details>) et un déplacement dans le DOM (portail).
Points d'entrée : Teile.jsx:20 (KopieBand), anschluss/EchtAnsicht.jsx (4 × <QuellenBand />), anschluss/Fortschritt.jsx:70 ;
QuellenBand.jsx est un hôte gardé (c2-montages-fremd) : ne pas y toucher. Gardes de Teile.jsx : ecrans-echt-1218, warum-1218.
