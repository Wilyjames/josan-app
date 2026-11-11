# rev-erfahrung-1111 — rapport de revue (domaine src/modules/erfahrung)

Base : claude/coord-trains-27-28-pamhni (78a8e01ea3). Audit fusionné : a/mod-erfahrung-1111 @ d4084b4b3d.

## (a) Corrections de la revue
| id | gravité | fichier:ligne | entrée → obtenu → attendu | commit |
|---|---|---|---|---|
| F17 (= D1 audit) | haute (avant branchement lot C) | src/modules/erfahrung/lageQuellen.js:111 | semaine avec un Kasten sans Einsatz et un Kasten tout « Storniert » (client Bahn Beta) → `baustellenDerWoche` les rend, la Lage compte la leçon « Bahn Beta » → seuls les Kästen avec Einsatz sur un jour non storniert ; client lu sur un jour non storniert ; réexport depuis hooks.js | rev-erfahrung 1 |
| D2 (TRANCHÉ) | moyenne | src/modules/erfahrung/hooks.js:35, components/ErfahrungAbschnitt.jsx:465 | hors ligne, tap « Archiv laden » → « Archiv wird geladen … » bouton gelé, puis la lecture complète échouée (verlauf/lehren null) REMPLACE la lecture étroite réussie : leçons et sources disparaissent → l'étroite reste, la carte dit « Archiv nicht geladen — keine Verbindung? », bouton « Erneut versuchen » relance | rev-erfahrung 2 |

## (b) Verdict sur les commits de l'audit
- 268671d21c (1, treffen avant unklar dans la Lage) : BON — faute réelle, banc de comportement.
- 70b1faead9 (2, jour de Berlin) : BON — `berlinTag` pour un horodatage, jour pur inchangé ; bornes hiver/été/Silvester jouées.
- 1758ce4645 (3, useId pour label/champ) : BON.
- 9bcdc9a4b2 (4, « Archiv wird geladen … ») : CORRIGÉ par rev-erfahrung 2 — l'état venait du seul clic (`archivGeklickt`), jamais de la lecture : hors ligne il restait figé, bouton gelé (son propre D2).
- c8f62785e0 (5, source par identité) : BON.
- d4084b4b3d (6, « schon da » ≠ « festgehalten ») : BON — `lehre.stand` existe bien (`lehreGelesen`).
Aucun banc assoupli, aucun fichier à invariant touché, rien hors périmètre.

## (c) Hors périmètre
- src/legacy/App.jsx:4491 (lot C, H1) : la Lage reçoit `aktiveBaustellenNamen` (noms sans client) → toute leçon à portée « Kunde » tombe en « unklar ». Remplacement une-pour-une proposé :
  `const wochenKaesten=useMemo(()=>baustellenDerWoche(week),[week]);const erfahrungLage=useErfahrungLageQuellen({baustellen:wochenKaesten});`
  et ajouter `baustellenDerWoche` à l'import existant de `../modules/erfahrung/hooks.js` (même ligne). Garder `wochenBaustellen` (noms) pour le Beifahrer (l.5218, 6153) : `baustellenDerWoche` ⊆ `aktiveBaustellenNamen`, storniert en moins.

## Bancs écrits/réécrits
- neufs : src/__tests__/rev-erfahrung-1111/r1-*, r2-*
- réécrits aussi stricts : src/lib/smart/__tests__/smart-j-erfahrung-lage-band.test.js ⑫ ; src/modules/unterkunft/__tests__/r3638-tempo-archiv-unterkunft.test.jsx ③
