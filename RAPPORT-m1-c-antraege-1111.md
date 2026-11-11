# RAPPORT — m1/c-antraege-1111 (M1.c-antraege, propriétaire de antraege ; 11.11.2026)

## Où on en est
Branche neuve depuis `origin/coord/train-ecrans-5` @ac82d59cc9, puis **fusion (merge) de `origin/a/corr-antraege-1111` @e4a24312d6** (22 commits qui n'étaient pas dans le train). Rien de refait.

## Wagon 1 = les correctifs déjà écrits (a/corr-antraege-1111), repris tels quels
F15 (ff77c84d2), P005-07 texte (a52760acb), P005-01 (59739bb88), X3 (7a7de5daf), P015-F1 logic (d3bc66075), H1 client (07e08f0fc), P015-F5 (7aff8b767), P015-F6 (6e960fad3), P095-Q1 lecture seule (865d1a05f), P065-G1 (0bc7135ba), P065-G2 (8338f431b), P065-G3 (b38422ec7), 075-2 (046a6d6c8), P055-F4 (3a9776d90), P055-F5 banc (b95cab55c), P080-8 (e4a24312d).
Reste hors de mes fichiers : `src/modules/antraege/__tests__/CORR-ANTRAEGE-1111-hors-perimetre.md` (App.jsx, chat, serveur H1, styles.js P065-G4).

## Lots qui ont priorité (vérifié par les commits PROPRES de chaque lot sur mes dossiers)
- Lot J (a/lot-j-geld-sicht-1111, 08cf58162) : `antraege/logic.js` → je n'y écris pas avant son VERDICT.
- Lot C (a/lot-c-sid-1111) : `__tests__/ext09-ablehnung-eine-nachricht.test.js`, `__tests__/t2a-e3-antragmodal.test.js` → idem.
- Lots K, H, L : rien dans antraege.
- Tranché (PROTOCOLE §5) : les autres fichiers listés par `git diff --name-only train...lot` n'y sont que parce que J et C ont fusionné une tête ancienne de a/corr-antraege-1111 ; aucun commit propre du lot → pas de collision, je peux y travailler.

## Bancs (codes nus)
- `npx vitest run src/modules/antraege` → **0** (79 fichiers, 752 tests)
- `npx eslint src/modules/antraege` → **0**
- voisins (107 fichiers hors module qui lisent antraege + bancs de parcours repris par corr-antraege) `--maxWorkers=4` → **0** (1777 tests)
- App.jsx 22520, styles.js 21440, roles.js 1901 lignes : inchangés.

## Migrations
Aucune.

## POINT D'ARRÊT
Wagon 1 rendu à A. Suite : revue en profondeur (fonction, serveur, lenteur, collisions, CSS 390/820/1440) de repository.js, timeline.js, aktionen.js, hooks.js, checkinStatus.js et des deux composants ; logic.js relu seulement (Lot J).
