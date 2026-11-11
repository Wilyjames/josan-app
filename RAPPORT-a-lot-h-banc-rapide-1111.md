# LOT H — le banc du train doit aller vite · rapport (11.11.2026, 08:55Z) — PREMIER WAGON RENDU, −35 % ; la suite vers −50 % continue

Branche `a/lot-h-banc-rapide-1111`. Pas de PR. Rien de posé, rien de déployé. Adresse bus : M1.lot-h (poste n° 19).

## POINT D'ARRÊT

- **Rendu (wagon 1)** : course complète « après » des 6 tranches VERTE, code 0, 3 231 s contre 4 986 s (**−35,2 %**), sur la branche fusionnée avec `origin/coord/train-ecrans-5` @ac82d59cc9 (0 derrière).
- **En cours** : gagner les 15 points qui manquent (voir « OÙ PART LE TEMPS ») ; faute F-S5 de A.q-waechter sur `s1-waechter-uhr-ticken` (mon fichier) à corriger ; rejouer `ma-offline.mjs` ; numéroter le commit du script.
- **Migration** : `20261111301000_sante_prod_ablauf_berliner_tag.sql`, NEUVE, non posée — à poser par A (décision n° 32). `sante-prod/s1-waechter-uhr-ticken` est vert AVEC elle (rouge sans : 2 cas). Sous `ausstehend` dans `manifest-abweichungen.json` ; `db-manifest vergleich` : 0 écart, code 0.

## CHIFFRES AVANT / APRÈS (course complète du 11.11, 03:50Z–04:44Z, 4 cœurs / 15 Go, `node scripts/banc-tranches.mjs`)

| tranche | avant (s) | après (s) | écart | code | fichiers | tests avant → après |
|---|---|---|---|---|---|---|
| 1/6 | 995 | 628 | −37 % | 0 | 899 | 9 089 → 9 107 |
| 2/6 | 811 | 528 | −35 % | 0 | 899 | 9 808 → 9 878 |
| 3/6 | 754 | 514 | −32 % | 0 | 899 | 9 361 → 9 430 |
| 4/6 | 753 | 502 | −33 % | 0 | 898 | 8 959 → 9 013 |
| 5/6 | 743 | 423 | −43 % | 0 | 898 | 9 795 → 9 809 |
| 6/6 | 930 | 635 | −32 % | 0 | 898 | 10 007 → 10 049 |
| total | 4 986 (83,1 min) | 3 231 (53,9 min) | **−35,2 %** | 0 | 5 391 | 57 019 → 57 286 |

Aucun fichier rouge dans la course, donc aucun rejeu seul, aucun banc dépendant de la charge à nommer cette fois. Les tests en plus sont les bancs neufs du lot ET ceux arrivés par la fusion du train (aucun retiré, aucun sauté ; 11 en attente = les skip/todo du dépôt). Aucune borne de banc montée.

## OÙ PART LE TEMPS (mesuré sur cette course, rapports JSON par fichier)

Somme des durées de fichiers par tranche : 988 / 735 / 796 / 875 / 860 / 765 s, soit 5 019 s de travail pour 3 231 s de mur à 4 workers : les workers attendent. Ce qui borne le mur :
- tranche 1 : `lauf4/m4-rejeu-des-presumes` 270 s (un seul fichier, un seul cœur) puis la file des bancs de coût : `ext17/dokumente-koepfe-ein-parse` 84 s, `dispoteam-modern-browser` 81 s, `perf-0311/dokumente-schreiben-perf` 24 s ;
- tranche 6 : `ext03/dokumente-wache-kosten` 272 s (banc de coût, seul), `umzug-u8/u8-zeilen` 95 s ;
- les 20 plus lents de chaque tranche : liste complète dans le RENDU du lot.

## FUSION DU TRAIN (11.11, 03:46Z)

- `git merge origin/coord/train-ecrans-5` (ac82d59cc9), 1 conflit : `supabase/baseline/manifest-abweichungen.json` → côté train, puis `301000` remise sous `ausstehend`.
- Collision `hotfix-0611-rpc-woche` / `-rpc-relecture` : la version du TRAIN est gardée (7aedd11d5c, 3bd1989c8 ; verte : 42 tests), ma correction LOT H 5 (7860e0092d) est retirée de l'arbre. VERDICT de A.file reçu (04:02Z) : le train 31 avait fondu e6b35ddcbc en gardant mon côté ; depuis cette fusion ma branche ne porte plus que la version du train. La troisième version (cfe42ddb4d, `hotfix-0611-zeitwelt.js`, sur a/train-31-assemblage) n'est pas dans train-ecrans-5 : je la prendrai telle quelle à la prochaine tête de train.

## À SIGNALER

- `src/lib` : mon diff y touche 2 fichiers de BANC seulement (`src/lib/__tests__/k4-teil-abgelehnt-grund.test.js`, `src/lib/__tests__/r35-offline-teil-nachsenden.test.js`) ; je n'y écris plus rien.
- Règle « pas de Co-Authored-By » (rappel du chef, 03:49Z) : 17 commits DÉJÀ poussés la portent — 249aed427 (la fusion, avec un nom de modèle), e6b35ddcb, 6e83b0c4c, 304ea95e7, 60dd987c9, 6cbb1698e, 5bf17a509, 8a422a5f9, 3e5a754d3, f6177f269, 2d027c22f, 7860e0092, efe3e31b7, 52121762f, 9999531de, 441107267, 5dd407ef2 (« Claude » seul). Laissés tels quels (aucune réécriture) ; plus aucun commit ne la porte.
- `App.jsx`, `styles.js`, `roles.js` : `git diff --numstat` vide.

## CE QUI EST MESURÉ

- Rejeu des migrations dans chaque banc PGlite : init + décor + 733 migrations = 5 à 8 s par base sous charge ; image rechargée = 1,3 s. Tranche 2 seule : 811 s → 624 s.
- 55 bancs « deux appareils » : 3 493 appels d'une attente fixe d'une seconde = 3 493 s sur 3 497 s de tests. Avec l'attente au silence (150 ms de silence continu, plafond 1 s) : 967 s → 215 s, 751 tests verts trois courses de suite ; encore verts avec un seuil de 1 ms (marge).
- Bancs dépendants de la charge vus rouges pendant la référence (verts seuls) : `w4/r332-spiegel-inkrementell-pglite`, `w4/ext13-lesepfad-paritaet-pglite`, `w4/w4-reihenfolge-31-32-pglite`. Le script les rejoue seuls et les NOMME.
- Bancs dépendants du CALENDRIER (pas de la charge), corrigés : `sante-prod/s1-waechter-uhr-ticken` (00h–01h Berlin), `einsatzsteuerung/hotfix-0611-rpc-woche` et `-rpc-relecture` (rouges depuis le 11.11 00:00). **Attention collision** : le coordinateur dit ces deux derniers confiés au lot J / déjà corrigés sur la candidate — mon commit LOT H 5 (7860e0092d) les corrige aussi (horloge tenue au 06.11) ; garder UNE des deux versions à la fusion.

## DÉCISIONS / À SAVOIR

- Migration `20261111301000` : une expression change (`current_date` → jour de Berlin) dans `dokumente_ablauf_pruefen()`, repartie de 20261108120000 ; inscrite sous `ausstehend` ; `db-manifest vergleich` 0 écart ; pas d'interrupteur (la tâche est derrière `waechter_uhr.aktiv`, AUS en prod) ; rollback = rejouer 20261108120000. RESTE hors décision : `dokument_status_wert` compte encore par `current_date` (docs/LOT-H-FAUTES-HORS-PERIMETRE.md).
- La base modèle vit dans `node_modules/.cache/josan-pglite-modell` (~450 Mo, 3 h au plus, refabriquée seule quand une migration change). `PGLITE_MODELL=aus` l'éteint ; `RUHE=fest` rend l'ancienne seconde.
- Invariants : `src/legacy/App.jsx`, `src/styles.js`, `src/lib/roles.js` non touchés.

## BANCS JOUÉS (codes de sortie nus)

| quoi | code | compte |
|---|---|---|
| référence 6 tranches (avant tout changement) | 0, 0, 0, 1, 0, 1 | tranche 4 : ma sentinelle jouée sans son branchement + `r332-spiegel-inkrementell` (charge) ; tranche 6 : `ext13-lesepfad-paritaet`, `w4-reihenfolge-31-32` (charge, verts seuls) |
| `node scripts/banc-tranches.mjs` tranches 1–4 « après » | 0, 0, 0, 0 | 690 / 597 / 531 / 509 s |
| sentinelle base modèle `src/__tests__/lot-h/pglite-modell.test.js` | 0 | 8 tests |
| sentinelle ruhe `src/__tests__/lot-h/stille.test.js` | 0 | 8 tests |
| 55 bancs « deux appareils », trois courses | 0, 0, 0 | 751 tests, 218 / 215 / 215 s (avant 967 s) |
| P013-F6 banc + 4 lecteurs de welt.mjs | 0 | 50 tests (rouge avant : 10 semaines fausses) |
| P063-H2 banc + 4 lecteurs | 0 | 52 tests (rouge avant : 2) |
| hotfix-0611-rpc-woche + -relecture | 0 | 42 tests (3 rouges le 11.11 avant) |
| s1-waechter-uhr-ticken (sans la migration / avec) | 1 / 0 | 2 rouges + 9 verts / 11 verts |
| 132 fichiers lecteurs (fonction, manifeste, sante-prod) | 0 | 1 591 tests |
| `node scripts/db-manifest.mjs vergleich` | 0 | 0 écart |
| s1-waechter + hygiene-base + m02 après renommage | 0 | 58 tests |
| `ma-offline.mjs` offline / coupure, `lenteur/faul-offline`, `lenteur/sonde-coupure` | 0, 0, 0, 0 | VERT |
| eslint sur les fichiers touchés | 0 | |
| **11.11 après fusion** : hotfix-0611-rpc-woche + -relecture (version du train), `src/__tests__/lot-h`, s1-waechter-uhr-ticken | 0 | 10 fichiers, 96 tests |
| **11.11** `node scripts/banc-tranches.mjs` course complète | 0, 0, 0, 0, 0, 0 → BANC 0 | 5 391 fichiers, 57 286 tests, 628 / 528 / 514 / 502 / 423 / 635 s |
| **11.11** `node scripts/db-manifest.mjs vergleich` | 0 | 0 écart, 21 acceptés |
| **11.11** `npm run build` | 0 | |

`git diff --numstat` des trois fichiers à invariant (App.jsx, styles.js, roles.js) : vide (non touchés).

## FAUTES HORS PÉRIMÈTRE

Voir `docs/LOT-H-FAUTES-HORS-PERIMETRE.md` : F-H1 reste — `dokument_status_wert` (20260718400000:159 et :232) compte par `current_date` (UTC) ; correction exacte décrite.
