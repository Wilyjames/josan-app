# Bilan 4 bis — m2/a2-durch-min4-1113 @9df936022b
Liste : filtre-transitif.mjs --propres, 7140 fichiers locaux ; p033-f1-doppeltipp-frage absent au vitest list. Piège v2, tentatives sortantes : 0.
Lecteurs-complets : 6203/7605, md5 afec8f581381380a58c42dd54056991f → suite entière.

| partie | tests | rouges | rouge | rouge aussi sur ee18deeb2c ? (worktree ee18, joué) | note |
|---|---|---|---|---|---|
| 00 | 9622 | 2 | audit-gesten-und-gardes ③ | OUI | préexistant |
| 00 | | | audit-knopf-ohne-grund | OUI | préexistant |
| 01 | 7498 | 6 | sceaux-morts ② | OUI | préexistant |
| 01 | | | l-woche-1111/ics-uid-stabil 2c | NON (vert) | VERT rejoué seul sur 9df936022b : rouge de charge |
| 01 | | | lauf4/kontrollen ① (jour 2026-12-02) | NON (vert) | fichier de jour produit par la chaîne, à régénérer (drehbuch : chef de train) |
| 01 | | | lauf4/leser-anker-poser ⑬ | NON (vert) | artefact produit par la chaîne, à régénérer |
| 01 | | | lauf4/liens ⑦ ⑧ | NON (vert) | registre produit par la chaîne (scripts/v10/lauf4/liens.mjs), à régénérer |
| 02 | | 0 | — | | |
| 03 | 11228 | 2 | wortlaut-532 ⑪ | OUI | préexistant |
| 03 | | | w2-datenschicht « la carte générée est identique au relevé du code » | NON (vert) | carte produite par node scripts/echtzeit-karte.mjs, à régénérer |
| 04 | | 0 | — | | |

Note : kontrollen ①, liens ⑦⑧, leser-anker-poser ⑬ et w2-datenschicht (echtzeit-karte) sont tous produits par la chaîne passation/A/outils/kette.sh (kontrollen.mjs, liens.mjs, leser-anker-poser.mjs, echtzeit-karte.mjs). Ils se régénèrent au train, après la fusion des wagons. Je ne les régénère pas sur ma branche (drehbuch et artefacts de la chaîne : chef de train).
| 05 | | 0 | — | | |
| 06 | | 0 | — | | |
| 07 | 7501 | 0 | — | | |

Total : 7140 fichiers, 64158 tests, 10 rouges ; journaux du piège vides (0 tentative). Rouges de temps d'avant (papierkorb-stufe2, datei-kopf ④, ketten-filter-vorher ②) : verts dans cette suite.
