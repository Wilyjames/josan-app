# D01 — Supabase Advisor trié par usage réel (Production + Staging, 26.10.2026)

**Production (référence, lecture seule)** : `pg_stat_statements` depuis le 22.10 16:03 —
`app_state key = $1` = **53,1 %** du temps DB (573 470 appels, 16,6 ms : lignes chaudes
`state:eventlog` 66 951 versions, `state:dokumente` 6,4 Mo → P15) ; `key LIKE $1` = 4,1 %
(4 053 appels, 183 ms). EXPLAIN sous `authenticated` : LIKE = Seq Scan **50,7 ms**, bornes de
motif = Index Only Scan **8,9 ms**. Advisor de Production : mêmes familles que Staging
(unused_index 375, rls_enabled_no_policy 15).

Staging : `pg_stat_statements` (depuis le 22.10 19:53), `pg_stat_user_tables`,
`pg_stat_user_indexes`, `EXPLAIN (ANALYZE, BUFFERS)` sous le rôle `authenticated`
(transaction annulée). Advisor lu par l'API de management.

## Corrigé (preuve mesurée)

| Constat | Mesure | Correction |
|---|---|---|
| `app_state … key LIKE $1 ORDER BY key` (getPraefix) | 26 % du temps DB, 6 962 appels, 309 ms. L'index `app_state_key_prefix_idx` existe et sert à `postgres` (0,26 ms), **pas** à `authenticated` : `textlike` n'est pas leakproof → la RLS évalue `app_state_lesbar(key)` sur 1 118 lignes (Seq Scan, **201 ms**). | RPC `app_state_praefix_lesen` (20261026200300), bornes `~>=~`/`~<~` (leakproof) → Bitmap Index Scan, **3,2 ms** sous `authenticated`. `src/supabase.js` l'appelle, repli LIKE si absente. Le reste (~110 ms) est l'agrégation JSON de ~12 Mo d'archive du journal → P15. |
| `auth_rls_initplan` profiles « self read » | profiles : 166 704 Seq Scans (table la plus balayée) | `(select auth.uid())` (20261026200400) |
| `duplicate_index` material_bewegungen | deux index uniques identiques sur `source_key` | index en double retiré, contrainte gardée (20261026200400) |
| `authenticated_security_definer_function_executable` → `event_log_partition_anlegen` | seule des 82 sans contrôle d'autorisation ; DDL | EXECUTE retiré à anon/authenticated (20261026200500) |
| `security_definer_view` (6, ERROR) | voir D03 | 20261026200000 |

## Trié sans action (et pourquoi)

| Lint | Nombre | Raison |
|---|---|---|
| `unused_index` | 353 | L'usage de Staging = des bancs, pas l'usage de la production. Supprimer un index sur cette base serait deviner. À re-mesurer sur la production (lecture) avant tout retrait. |
| `unindexed_foreign_keys` | 297 | Coût seulement aux `DELETE` du parent / jointures ; aucune requête du top `pg_stat_statements` n'en souffre. Tables de quelques centaines de lignes. |
| `no_primary_key` | 205 | Partitions et tables de journal append-only ; aucune n'est écrite par UPDATE ciblé. |
| `multiple_permissive_policies` | 140 | Paires SELECT + ALL voulues (lire ≠ écrire). Coût mesuré négligeable (notifications : 86 k appels, 1,9 ms). |
| `function_search_path_mutable` | 43 | Toutes SECURITY INVOKER (vérifié : 0 SECURITY DEFINER sans `search_path`). Poser `search_path` sur des fonctions SQL utilisées par la RLS empêcherait leur inlining. |
| `authenticated_security_definer_function_executable` | 81 autres | Surface RPC voulue, déjà taillée par A01 ; chacune vérifiée porte `authorize(…)`/`auth.uid()`. |
| `rls_enabled_no_policy` | 222 | Partitions `event_log_*` et tables servies par RPC seulement : RLS sans policy = fermé. |
| `auth_leaked_password_protection`, `auth_db_connections_absolute` | 1 + 1 | Réglages Auth du tableau de bord, pas de la base : décision du Inhaber (à reporter sur Prod par le déploiement). |
| `schichten` 8 556 Seq Scans | 1 869 lignes | `plan_woche_lesen` filtre par `block_id` indexé ; les Seq Scans viennent de lectures de plan complètes sur petite table. Pas de candidat prouvé. |
