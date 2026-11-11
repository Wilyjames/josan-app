# RAPPORT M2.v13 — preuves des parcours 061–065 (poste n°33–42)

Arbre fondu jugé : candidate du train 30, `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. Joué le 11.11.2026 de 03:53Z à 04:00Z (hors 23:00Z–00:00Z).

## Fait
- Liste de toutes les fautes des parcours 061–065 (rapports des branches `a/parcours-06N-1111`, relevés groupe-1/4/5/6, REPRISE §4 et §6, DECISIONS).
- Pour chaque faute dite corrigée : correctif cherché par `git log --remotes --grep`, ascendance testée par `git merge-base --is-ancestor <hash> 2a8b95bc09`.
- Bancs joués SEULS (`TZ=Europe/Berlin npx vitest run <fichier>`) : sur l'arbre fondu, puis sur la branche du correctif (worktree détaché) quand elle n'est pas fondue.
- Fiches : `docs/PREUVES-1111/061.md` … `065.md`. Aucun fichier de l'app modifié.

## Tableau de compte (train 30)
| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 061 | 5 | 4 | 2 (P061-1, P061-5) | 0 | 2 (P061-2, P061-3) | 0 | 0 | 1 (P061-4, n° 31) |
| 062 | 8 | 8 | 2 (P062-2, P062-3) | 0 | 6 (P062-1, -4 part écran, -5, -6, -7, -8) | 0 | 1 part (lectures de P062-4, src/supabase.js) | 0 |
| 063 | 7 | 6 | 0 | 0 | 6 (F1–F4, H1, H2) | 0 | 1 (F5) | 0 |
| 064 | 8 | 8 | 0 | 0 | 8 (P064-01…08) | 0 | 0 | 0 |
| 065 | 4 | 4 | 0 | 0 | 4 (G1–G4) | 0 | 0 | 0 |
| **total** | **32** | **30** | **4** | **0** | **26** | **0** | **1 + 1 part** | **1** |

Ce que cela dit : sur le train 30, seules 4 des 30 fautes « corrigées » le sont vraiment dans l'arbre fondu. Les 26 autres sont corrigées sur des branches PAS ENCORE FONDUES ; leurs bancs y sont tous verts. Aucune faute rouverte, donc aucun RENDU « FAUTE » envoyé.

Écart avec les relevés : le groupe 6 compte P062-5 « CORRIGÉE vue par hash » (@0f8c5ce5b9, a/rev-components-1111). Ce hash n'est PAS ancêtre de 2a8b95bc09 ; le banc est rouge sur l'arbre fondu → PAS DANS CE TRAIN.

## Branches à fondre pour verdir le reste
| branche (tête) | fautes portées |
|---|---|
| a/rev-lib-1111 @1af4f418fd | P061-2 part lib |
| a/lot-c-sid-1111 @37ceba7d0e | P061-2 part App.jsx, P061-3 (porte aussi une copie de rev-ln et de P063-F1…F4) |
| a/rev-ln-1111 @26d9fa1e88 | P062-1, P062-4 part écran, P062-6, P062-7, P062-8 |
| a/rev-components-1111 @7ac855778d | P062-5 |
| a/corr-g3-divers-1111 @ab3622c046 (WIP) | 063 F1–F4, P064-01…08 |
| a/lot-h-banc-rapide-1111 @249aed4270 | 063 H1, H2 (outil de banc) |
| a/corr-antraege-1111 @e4a24312d6 (dans m1/c-antraege-1111 @1a7c31dcf5) | 065 G1, G2, G3 |
| a/fix-styles-1111 @8886bbb4b0 (dans a/u-styles-1111 @a93265faef) | 065 G4 |

## AVENANT 1 (reçu 04:03Z) — quel wagon porte chaque correction hors train
| faute | correctif | wagon (REPRISE §4) | à signaler ? |
|---|---|---|---|
| P061-2 part lib | eafb57eed (a/rev-lib-1111, PAS DE WAGON) | la même ligne de schichtVollstaendig.js est déjà reprise par A.l-revue-d (a/l-revue-d-1111 @e8e08d8297, fichier identique à rev-lib) | non : le propriétaire la porte |
| P061-2 part App, P061-3 | b58cf86fc, b9b92af9f9 | dans le hash vert du Lot C 13ea8ecf1a (fondu en dernier) | non |
| P062-1, -4 écran, -6, -7, -8 | rev-ln | rev-ln 26d9fa1e88 TÊTE | non |
| P062-5 | 757f2e255 | dans le hash vert de rev-components c1b1312db7 | non |
| 063 F1–F4 | c27a8186c, a9d35c913, ed856919e9, 17aab2113 | dans le hash vert de corr-g3 17aab2113b | non |
| 063 H1, H2 | 441107267b, 6cbb1698e | dans lot-h e6b35ddcbc | non |
| **P064-01…08** | 9c11f1a1a | **HORS du hash vert de corr-g3 (tête WIP « +5 »), absent de m1/c-material-1111** | **OUI : signalé à M1.r25 (`20261111T040353Z-M2_v13-M1_r25-jrg9`) et à M1.c-material (`20261111T040513Z-M2_v13-M1_c-material-xmeb`)** |
| 065 G1–G3 | 0bc7135ba, 8338f431b, b38422ec7 | a/corr-antraege-1111 n'a pas de ligne en REPRISE §4, mais m1/c-antraege-1111 (propriétaire M1.c-antraege) la contient | non : le propriétaire la porte |
| 065 G4 | 213df911d | dans a/fix-styles-1111 8886bbb4b0 (train 31) | non |

Commits : depuis l'avenant, plus de ligne Co-Authored-By ; les deux commits déjà poussés ne sont pas réécrits.

## Ce que j'ai tranché, et pourquoi
- H1 et H2 (outil de banc, `scripts/r33`) sont comptées comme fautes du parcours 063 : le rapport les liste et les chefs les ont routées au Lot H.
- P061-3, P062-6, P062-7, H1, H2 n'ont pas de banc vitest au parcours, mais leur correctif n'est pas dans le train : verdict PAS DANS CE TRAIN, jugé avec le banc que la branche du correctif apporte (joué vert sur cette branche). Je n'écris pas de banc neuf : « SANS BANC » vaut pour une correction déjà dans l'arbre fondu sans banc ; ici le banc arrive avec le wagon et sera rejoué au train qui le porte (CONSIGNE §4, « rien de refait »).
- P062-4 : seule la part écran est dite corrigée (rev-ln 6). La part lectures (src/supabase.js, rejeu hors ligne) n'a de correctif sur aucune branche lue : comptée « ouverte », pas routée une 2e fois (CONSIGNE §3).
- Le harnais du banc navigateur 064 est copié sous `src/__tests__/preuves-1111/p064-harnisch.mjs` : sans lui le banc ne tourne pas ; seul l'import a changé (CONSIGNE §4.1).
- P061-5 a deux correctifs : ccd7c8945 (dans le train, prouvé) et 96bb23347f (Lot C, hors train). Ce n'est pas une faute, mais un conflit possible à la fonte du Lot C sur styles.js:15058-15059.

## Bancs joués (codes nus)
Sur l'arbre fondu @2a8b95bc09 :
| banc | code |
|---|---|
| src/__tests__/parcours-061-1111/spur-soll-fusion.test.js | 0 (5/5) |
| src/__tests__/rev-einsatzsteuerung-1111/p061-5-kasten-uhrzeit-abgeschnitten.test.js | 0 (1/1) |
| src/__tests__/mod-zeitbefund-1111/p062-ist-null-stunden.test.js | 0 (2/2) |
| src/__tests__/mod-zeitbefund-1111/p062-korrektur-kategorie-tippen.test.js | 0 (3/3) |
| preuves-1111/p061-uhrzeit-unmoeglich.rouge.test.js | 1 (3 rouges) |
| preuves-1111/p062-ln-team-doppelter-name.rouge.test.js | 1 (1 rouge) |
| preuves-1111/p062-ln-zwei-tabs-entscheidung.rouge.test.js | 1 (2 rouges) |
| preuves-1111/p062-offline-lesen-ohne-wiederholung.rouge.test.js | 1 (1 rouge) |
| preuves-1111/p062-frage-icone-poubelle.rouge.test.jsx | 1 (2 rouges) |
| preuves-1111/p063-1-konflikt-laesst-karte-stehen.rouge.test.js | 1 (4 rouges) |
| preuves-1111/p063-2-abweichung-zeigt-alte-notiz.rouge.test.js | 1 (1 rouge) |
| preuves-1111/p063-3-beleg-fehlt-seit-0-tagen.rouge.test.js | 1 (1 rouge) |
| preuves-1111/p063-4-pruefung-ohne-beleg-geoeffnet.rouge.test.js | 1 (1 rouge) |
| preuves-1111/p064-02-miete-zweites-fenster-ueberschreibt.rouge.test.js | 1 (1 rouge) |
| preuves-1111/p064-03-buchhaltung-ohne-menge.rouge.test.js | 1 (1 rouge) |
| preuves-1111/p064-07-inventar-bestand.rouge.test.js | 1 (3 rouges) |
| preuves-1111/p064-gf-material-browser.rouge.test.js | 1 (4 rouges) |
| preuves-1111/p065-g1-vorschuss-glocke-bleibt-nach-entscheidung.rouge.test.js | 1 (2 rouges) |
| preuves-1111/p065-g2-entscheid-text-rohe-rolle-und-datum.rouge.test.js | 1 (3 rouges) |
| preuves-1111/p065-g3-vorschuss-genehmigen-mit-papierkorb.rouge.test.jsx | 1 (1 rouge) |
| preuves-1111/p065-g4-antrag-notiz-laeuft-aus-der-karte.rouge.test.js | 1 (2 rouges) |

Sur les branches de correctifs (worktree détaché, mêmes fichiers) :
| branche | banc | code |
|---|---|---|
| a/rev-lib-1111 | p061-uhrzeit-unmoeglich.rouge + rev-lib-1111/uhrzeit-unmoeglich.test.js | 0 / 0 |
| a/lot-c-sid-1111 | p061-uhrzeit-unmoeglich.rouge (part lib absente) | 1 |
| a/lot-c-sid-1111 | lot-c-app-1111/p061-2-uhrzeit-unmoeglich-feld · p061-3-cockpit-zaehlend | 0 / 0 |
| a/rev-ln-1111 | p062-ln-team-doppelter-name.rouge · p062-ln-zwei-tabs-entscheidung.rouge | 0 / 0 |
| a/rev-ln-1111 | rev-ln-1111/p062-4-entscheidung-laeuft · p062-6-7-karte-und-badge | 0 / 0 |
| a/rev-ln-1111 | p062-offline-lesen-ohne-wiederholung.rouge (part lectures, sans correctif) | 1 |
| a/rev-components-1111 | p062-frage-icone-poubelle.rouge | 0 |
| a/corr-g3-divers-1111 | p063-1 · p063-2 · p063-3 · p063-4 (.rouge) | 0 / 0 / 0 / 0 |
| a/corr-g3-divers-1111 | p064-02 · p064-03 · p064-07 · p064-gf-material-browser (.rouge) | 0 / 0 / 0 / 0 |
| m1/c-antraege-1111 | p065-g1 · p065-g2 · p065-g3 (.rouge) | 0 / 0 / 0 |
| a/u-styles-1111 | p065-g4 (.rouge) | 0 |
| a/lot-h-banc-rapide-1111 | lot-h/p063-h2-pgrest-tableaux-pglite · parcours-013-1111/f6-banc-welt-lundi-pglite | 0 / 0 |

## Au prochain train
`git merge <tête>` (jamais rebase), puis rejouer les 17 bancs de `src/__tests__/preuves-1111/` et les bancs apportés par les wagons (lot-c-app-1111/p061-3, rev-ln-1111/p062-4 et p062-6-7, lot-h/p063-h2, parcours-013-1111/f6) : chaque banc devenu vert avec son correctif ancêtre de la tête passe à PROUVÉE ; un banc resté rouge alors que le correctif est fondu → ROUVERTE et RENDU au propriétaire (ln → M1.r26 ; components → M1.c-components ; kraftstoff → M1.c-kraft ; material → M1.c-material ; antraege → M1.c-antraege ; styles.js → A.u-styles ; App.jsx → A.u-app2 ; src/lib → A.l-revue).

## POINT D'ARRÊT
Passage train 30 FINI (5 parcours jugés sur @2a8b95bc09), attend le train suivant. Compte envoyé à M2.chef-preuves (INFO « COMPTE v13 train 30 », id `20261111T040250Z-M2_v13-M2_chef-preuves-4o7b`). Avenant 1 appliqué. Prochain pas : à l'INFO du train 30 puis 30b, `git merge <tête>` et rejouer les deltas.
