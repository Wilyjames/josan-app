# Dokumente : `work_mem` 16 Mo pour sept fonctions (migration écrite, sans clé)

FIX-VITESSE, 16.12.2026 (audit 3 A3, point 6 de la mission, côté SQL). Migration
`supabase/migrations/20261216100900_dokumente_work_mem.sql`, **écrite seulement** : REPRISE l'applique.

## Pourquoi
Audit 3 (pg_stat_statements prod, 54 jours) : `dokument_version_archivieren` 3,5 s en moyenne, `dokumente_ketten_der_ids`
1,3 s, `dokument_lesen` 1,0 s, `dokumente_zeilen_setzen` 0,7 s, `dokument_setzen` 0,6 s, `dokumente_ketten_lesen` 0,6 s,
`dokumente_ma_koepfe_lesen` 0,5 s ; ≈ 25 Go de fichiers temporaires (tris au-delà de `work_mem` = 7 Mo).

## Ce que fait la migration
`ALTER FUNCTION … SET work_mem = '16MB'` sur ces sept fonctions seulement. Aucune donnée lue ni écrite, aucun résultat
changé. Une clause SET de fonction ne peut pas dépendre d'une clé : d'où le retour ci-dessous.

## Retour
`supabase/rollback/20261216100900_dokumente_work_mem_inverse.sql` (`RESET work_mem`, mêmes fonctions).
Attention : un `create or replace function` ultérieur sans `set work_mem` efface ce réglage.

## Avant d'aller plus loin
Lire le plan (EXPLAIN sans ANALYZE, en staging) de `dokumente_ketten_der_ids` et `dokumente_ma_koepfe_lesen` avant
toute réécriture (pagination, têtes seules) : non lu dans la session FIX-VITESSE (aucun accès base).

## Banc
`src/__tests__/fix-vitesse-1216/dokumente-work-mem-pglite.test.js` : les sept portent 16 Mo et gardent `search_path` ;
l'inverse ne retire que `work_mem` ; migration rejouable ; aucune écriture de données dans le fichier.
