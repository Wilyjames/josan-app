# LOT L · F-L2-2 — WAGON urgent détaché — RAPPORT (11.11.2026, M1.lot-l1)

Branche `m1/lot-l-f-l2-2-1111`, partie de la tête du train `origin/coord/train-ecrans-5` @fddbebab1e (ordre de M1.chef-lots, décision de A 09:31Z).
Contenu : `supabase/migrations/20261111419500_lot_l_antraege_eigen_nur_mit_id.sql`, `docs/schalter/lot-l-antraege-eigen-strikt.md`,
banc `src/__tests__/lot-l-f-l2-2/` (+ décor autonome `_welt.js`), `supabase/baseline/manifest-abweichungen.json` (ausstehend 419500).

## Défaut
Projecteur MA `app_state_ma_antraege_sicht` (corps de production, manifeste fa943865…) : une demande SANS maId est « la mienne » par le
nom → un homonyme reçoit detail/grund/AU de l'autre. Correction : corps repris mot pour mot + `and not v_strikt` sur la branche par nom ;
interrupteur `read_from.antraege_eigen_strikt` (AUS = absent). Garde : remplace seulement le corps de production (sinon NOTICE, convention 172100).

## Bancs (codes nus, sur cette branche)
- `src/__tests__/lot-l-f-l2-2` : vert 7/7 code 0 ; `LOTL_OHNE=1` (sans la migration) : 3 échecs / 3 verts / 1 sauté, code 1.
- 37 bancs pglite qui touchent `state:antraege` / `antraege_sicht` + hygiene-base + w2/m02 + sc1-ma-eigene-zeile + w4/r34 + projekte/r35-akte + ausloeser-nur-wenn-noetig : 47 fichiers, 1153 tests, code 0.
- `node scripts/db-manifest.mjs vergleich` : 0 écart, code 0. `npx eslint src/__tests__/lot-l-f-l2-2` : 0.
- Défaut trouvé en route et corrigé : la garde « exception » et le `revoke` hors bloc cassaient lot-c/eigen-lesen-schnell et w4/r35 (mondes sans la Prod-Fassung) → NOTICE + revoke dans le bloc.

## POINT D'ARRÊT (transmission à M2, ordre de le propriétaire 09:59Z)
FAIT : migration, fiche, banc rouge/vert, manifeste, bancs voisins verts.
MANQUE : `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` à relever (attendu propre : branche = train + 1 commit) ; `npm run build` non joué
sur cette branche (aucun fichier client touché) ; RENDU « WAGON urgent F-L2-2 » (prio urgente) à A.file + copie M1.chef-lots — NON ENVOYÉ.

## POINT D'ARRÊT (M1.lot-l1 repris par M2, 11.11 10:43Z)
FAIT depuis : RENDU envoyé à A à 10:01Z (bus …M1-A-ypmv, merge-tree propre relevé par M1). Ordre de M2 (10:20Z) : ne pas refaire le
wagon ; jouer le banc entier en 6 tranches et le build sur cette tête (06c33dbabb).
- Banc entier `TZ=Europe/Berlin npx vitest run --shard=i/6` : tranche 1/6 code 0 (958 fichiers, 9376 tests verts, 1 échec attendu,
  1 sauté) ; tranche 2/6 code 0 (957 passed | 1 skipped (958) ; 10192 passed | 2 skipped (10194)) ; tranche 3/6 code 0 (958 passed (958) ; 9746 passed | 2 skipped (9748)) ; tranche 4/6 code 1 (2 fichiers rouges sur 958 ; 2 tests en échec, 9432 verts) — rejoués seuls :
  `w4/r332-spiegel-inkrementell-pglite` VERT (borne de temps sous charge) ; `rechte/rollen-inventar-wache` ① ROUGE
  (`src/modules/koordination/logic.js:1575 r !== "qm"`) = rouge CONNU du train (A, bus vkla : « rollen-inventar-wache:44, levé au 31
  par a/rev-koordination-1111 »), hors du wagon (aucun fichier du wagon sous src/modules ni scripts) ;
  tranche 5/6 code 0 (957 passed (957) ; 10182 passed | 2 skipped (10184)) ; tranche 6/6 en cours ; puis `npm run build`.
RESTE : codes des tranches 2–6 et du build ici, puis INFO à A (« F-L2-2 : banc entier n/n, build 0 »).

## RENDU MIG F-L2-2 (11.11 11:5xZ) — train 32 = train des migrations
- Merge (pas de rebase) de origin/coord/train-ecrans-5 @d39850566f (train 31, prod), sans conflit. Manifeste : ausstehend 030100,
  106200 (train) + 419500 ; `db-manifest vergleich` 0.
- Bancs PGlite (BANK_TMP neuf) : lot-l-f-l2-2, hygiene-base, m02, w4-reihenfolge-31-32, wache-sonden-t26, lot-b → 15 fichiers,
  154 tests, code 0.
- Banc entier sur l'ancienne tête (fddbebab1e + wagon) : tranches 1, 2, 3, 5 code 0 ; 4 code 1 (rouges hors wagon, voir plus haut) ;
  6 et build arrêtés pour la fusion (priorité MIG, ordre de M2 11:40Z). À rejouer sur cette tête.
- Interrupteur `antraege_eigen_strikt` AUS ; c'est A qui pose et bascule.
