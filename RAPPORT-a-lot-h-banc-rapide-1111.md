# LOT H — le banc du train doit aller vite · rapport d'étape (11.11.2026, 02:35 Berlin) — ARRÊTÉ SUR ORDRE (chef de groupe 1, ordre de Wilfrid)

**Arrêt à 02:35.** Tout est poussé. La tranche 6 « après » tournait encore au moment de l'arrêt (non mesurée). But : −50 % ; mesuré : −35 % sur les tranches 1–5 (4 056 s → 2 759 s). Le reste à faire est sous « PROCHAINES ÉTAPES ».

Branche `a/lot-h-banc-rapide-1111` (depuis `claude/coord-trains-27-28-pamhni` @d27b867a57). Pas de PR. Rien de posé, rien de déployé.

## OÙ J'EN SUIS (à lire d'abord)

- **Fait et poussé** : base modèle PGlite (LOT H 1, 4), attente « ruhe » au silence réel (LOT H 6), script `scripts/banc-tranches.mjs` + son banc (WIP → à numéroter), bancs datés corrigés (LOT H 3, 5), migration décision n°32 `20261111301000_sante_prod_ablauf_berliner_tag.sql` NON POSÉE (LOT H 7, 10), fautes d'outils de banc P013-F6, P010-B1, P063-H2 (LOT H 2, 8, 9).
- **En cours** : le banc complet « après » (`node scripts/banc-tranches.mjs`), tranches 5 et 6 en train de tourner sur ma machine.
- **But pas encore atteint** : −30 % mesuré, il faut −50 %.

| tranche | avant (s) | après (s) | tests avant → après |
|---|---|---|---|
| 1/6 | 995 | 690 | 9 089 → 9 090 (+1 : banc P013-F6) |
| 2/6 | 811 | 597 | 9 808 → 9 810 (+2 : banc P013-F6 arrivé dans cette tranche — à recompter au rapport final) |
| 3/6 | 754 | 531 | 9 361 → 9 371 |
| 4/6 | 753 | 509 | 8 959 → 8 962 |
| 5/6 | 743 | 432 | 9 795 → 9 803 |
| 6/6 | 930 | non mesurée (arrêt) | 10 007 → … |
| total | 4 986 (83 min) | … | 57 019 → … (les tests ajoutés sont les bancs neufs du lot ; aucun retiré, aucun sauté) |

Référence mesurée sur 4 cœurs / 15 Go, `npx vitest run src/__tests__ src/lib src/components src/modules --shard=i/6 --maxWorkers=4`.

## PROCHAINES ÉTAPES (dans l'ordre)

1. Lire `apres1.txt` (tranches 5–6), dresser l'écart tranche par tranche et le compte exact des tests (fichier par fichier, avant/après : seuls les bancs neufs du lot doivent s'ajouter).
2. Ce qui borne encore chaque tranche, mesuré sur la tranche 1 « après » (690 s) :
   - ~330 s : un seul fichier de calcul, `src/__tests__/lauf4/m4-rejeu-des-presumes.test.js` (311 s, trois « chaînes du jour » rejouées : 160 + 58 + 14 s) → à profiler (`--cpu-prof`), pas à assouplir ;
   - ~120 s : ~720 petits fichiers, ~0,6 s de démarrage + import chacun → mesurer `isolate:false` par dossier sûr / `pool: threads` sur un échantillon AVANT de décider ;
   - ~240 s : la file séquentielle des bancs de coût (`zeitbaenke`, un fichier à la fois par décision EXT-34) : ext17 koepfe 94 s, dispoteam-modern-browser 94 s, perf-0311 28 s. Ne pas les paralléliser (ils mesurent des millisecondes).
3. Rejouer `ma-offline.mjs` après P063-H2 (la lecture versionnée répond maintenant 200 dans le monde de banc).
4. Numéroter le commit du script (`LOT H n : scripts/banc-tranches.mjs`) après une course complète verte, puis rapport final.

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

`git diff --numstat` des trois fichiers à invariant (App.jsx, styles.js, roles.js) : vide (non touchés).

## FAUTES HORS PÉRIMÈTRE

Voir `docs/LOT-H-FAUTES-HORS-PERIMETRE.md` : F-H1 reste — `dokument_status_wert` (20260718400000:159 et :232) compte par `current_date` (UTC) ; correction exacte décrite.
