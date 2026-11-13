# 4 bis — T40 e5 (M3.t40e5), branche m3/t40-e5-39-1113 @8ec68e07c9
Base : a/train38 @729e94851f + étapes 1-2 T40 (198ec4ec80). Prod : coord/train-ecrans-5 @46b5f01613.
Liste : 4bis-liste-t40e5.txt (2393 bancs = voisins des fichiers touchés + dossiers des 5 modules porteurs ; blanche.mjs puis
filtre-transitif.mjs --propres ; p033/p057/p068 retirés par nom, absents de `vitest list` : 0). Préfixe env -u (15 variables) ; sous le
piège v2, un journal par passe ; tentatives sortantes : 0 à CHAQUE passe. Aucun navigateur ; dist supprimé.

## Passe lourde (instantané @cf4b0a033a) : 2388 verts, 1 sauté, 3 rouges
| banc | patch @cf4b | patch @8ec6 (après corrections) | base 198ec | prod 46b5 | verdict |
|---|---|---|---|---|---|
| w2-datenschicht (carte générée) | rouge | rouge | rouge | vert | PRÉEXISTANT au 38 (carte en retard) ; la carte se régénère au GEL (M4) ; le patch y retire ["antraege"] de chat:bilanz |
| kraftstoff/projektion-fahrzeuge | rouge | VERT | vert | vert | causé par l'extraction → banc migré DÉCLARÉ (lit fuelreqRein.js + exige que tablesFahrzeuge l'emploie), aucune assertion retirée |
| lohn/t47-feiertag-stundengenau | rouge | VERT | vert | vert | mock backendFlag → 2e vi.mock schalterKarte (condition s-lib37 …exjc) |
| lauf4/liens (④⑦⑧⑨⑩) | rouge | rouge | rouge (mêmes nombres) | rouge ⑦ seul | PRÉEXISTANT au 38 ; voir liens ci-dessous |
| t40/t40-regel-graph-rein | vert | ROUGE DÉCLARÉ | — | — | 2 arêtes : vertrag.js, rechteKatalog.js rendus à la base EN ATTENTE DE JETON |
Dossier t40 + p052-4 + les 2 migrés : 12 fichiers, 80 tests verts à @5680d21185 (avant le retrait des 2 fichiers en attente de jeton).

## Liens LAUF 4 (liensBerechnen, mesuré sur les deux arbres)
base 5274 liens ; branche 5272. Les 2 perdus = rouge ① connu (geldSicht.js lit le lecteur pur) :
dokumentationRepository.senden>lokal:v2:schalter_gemerkt, entscheidungRepository.vorschlagen>lokal:v2:schalter_gemerkt.
2 autres pertes (kraftstoffRepository.rueckzahlungAnfordern/Erledigen>kv:state:tankbelegzuordnung) causées par l'extraction : trouvées
par bissection (le relevé découpe par ligne : la ligne 120 doit garder « }; » en tête) et CORRIGÉES (5680d21185).
Un alias simple dans liens.mjs (schalterKarte → backendFlag) NE rend PAS les 2 liens geldSicht (mesuré, non commité).
