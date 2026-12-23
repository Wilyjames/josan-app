# Les demandes les plus chères de la production, relevé 1 (23.12.2026, 16:09), lecture seule

[{"stats_reset":"2026-10-22 16:03:12.253864+00","depuis":"61 days 23:06:13.23754"}]

## P1, par temps total

| queryid | rôle | appels | total ms | moyenne ms | pire ms | demande |
|---|---|---|---|---|---|---|
| 8524875144602073148 | supabase_admin | 7663545 | 72736457 | 9.5 | 14749 | `SELECT wal->>$5 as type, wal->>$6 as schema, wal->>$7 as table, COALESCE(wal->>$8, $9) as columns, COALESCE(wal->>$10, $11) as record, COALESCE(wal->>$12, $13) as old_record, wal->>$14 as commit_timestamp, subscription_i` |
| 7084264522252068830 | postgres | 15368 | 48082225 | 3128.7 | 46030 | `select public.waechter_uhr_ticken()` |
| -9099867736251811884 | authenticated | 147645 | 15823790 | 107.2 | 7158 | `WITH pgrst_source AS (SELECT "pgrst_call".* FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_keys" FROM json_to_record(pgrst_payload.json_data) AS _("p_keys" text[]) LIMIT $4) pgrst_body , LATERAL "public"` |
| -4542772424790376244 | authenticated | 87758 | 13063460 | 148.9 | 7953 | `WITH pgrst_source AS (SELECT "pgrst_call".* FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_keys" FROM json_to_record(pgrst_payload.json_data) AS _("p_keys" text[]) LIMIT $4) pgrst_body , LATERAL "public"` |
| 1446293775020684545 | authenticated | 685790 | 10231813 | 14.9 | 846 | `WITH pgrst_source AS ( SELECT "public"."app_state"."value", "public"."app_state"."version" FROM "public"."app_state" WHERE "public"."app_state"."key" = $1 LIMIT $2 OFFSET $3 ) SELECT $4::bigint AS total_result_set, pg_ca` |
| 7701012069349404134 | authenticated | 97774 | 8469440 | 86.6 | 2571 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."zwilling_fakten_lesen"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgrest_t.pgrst` |
| -7357451946959196296 | authenticated | 123753 | 7165935 | 57.9 | 7836 | `WITH pgrst_source AS (SELECT "pgrst_call".* FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_keys", "p_versionen" FROM json_to_record(pgrst_payload.json_data) AS _("p_keys" text[], "p_versionen" bigint[]) ` |
| -7253034637457494379 | authenticated | 44047 | 7057084 | 160.2 | 7988 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_keys" FROM json_to_record(pgrst_payload.json_data) AS _("p_keys" text[]) LIMIT $4) pgrst_body , LATERAL` |
| 4858800524880044440 | authenticated | 48792 | 6060265 | 124.2 | 7972 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_key" FROM json_to_record(pgrst_payload.json_data) AS _("p_key" text) LIMIT $4) pgrst_body , LATERAL (SE` |
| 148767301792120613 | service_role | 53696 | 4814195 | 89.7 | 959 | `WITH pgrst_source AS (SELECT "pgrst_call".* FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_von", "p_bis" FROM json_to_record(pgrst_payload.json_data) AS _("p_von" date, "p_bis" date) LIMIT $4) pgrst_body` |
| 747888254320609075 | postgres | 933 | 4544890 | 4871.3 | 13381 | `select public.app_state_datei_waisen_berechnen() where public.app_state_datei_waise_an()` |
| -7498304107625629424 | authenticated | 3303 | 3993863 | 1209.2 | 7954 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_ids" FROM json_to_record(pgrst_payload.json_data) AS _("p_ids" text[]) LIMIT $4) pgrst_body , LATERAL (` |
| -5775617384137168436 | authenticated | 123147 | 3890091 | 31.6 | 1752 | `WITH pgrst_source AS ( SELECT "public"."app_state"."key", "public"."app_state"."value", "public"."app_state"."version", "public"."app_state"."updated_at" FROM "public"."app_state" WHERE "public"."app_state"."key" = ANY (` |
| -6336149650417614586 | postgres | 1482 | 3479049 | 2347.5 | 9909 | `select key, value from public.app_state where key like $1 or key like $2 or key like $3 -- source: POST /v1/projects/:ref/database/query -- user: scoped_pat:67246350-8f7a-4968-a8b3-78800d2c3cbd -- date: 2026-11-21T14:38:` |
| -6332015418611050142 | authenticated | 1171040 | 3352186 | 2.9 | 176 | `select "public"."konto_vor_anfrage"()` |
| 2614373625940179273 | authenticated | 96170 | 2700814 | 28.1 | 3141 | `WITH pgrst_source AS (UPDATE "public"."app_state" SET "updated_at" = "pgrst_body"."updated_at", "value" = "pgrst_body"."value", "version" = "pgrst_body"."version" FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SEL` |
| 3112080020993506721 | postgres | 2168 | 2461004 | 1135.1 | 3918 | `select public.netz_motor_ticken() r -- source: POST /v1/projects/:ref/database/query -- user: scoped_pat:67246350-8f7a-4968-a8b3-78800d2c3cbd -- date: 2026-12-01T01:16:37.032Z` |
| -6383978958900903818 | authenticated | 17654 | 2297608 | 130.1 | 6300 | `WITH pgrst_source AS (SELECT "pgrst_call".* FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_domaene", "p_von", "p_bis", "p_ref", "p_vor_am", "p_vor_id", "p_limit" FROM json_to_record(pgrst_payload.json_da` |
| -1242522304282189975 | authenticated | 13198 | 2296499 | 174.0 | 3454 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_tags" FROM json_to_record(pgrst_payload.json_data) AS _("p_tags" text[]) LIMIT $4) pgrst_body , LATERAL` |
| -6969961836139954089 | authenticated | 94437 | 2138039 | 22.6 | 1381 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."zwilling_katalog_stand"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgrest_t.pgrs` |
| 807134837990270151 | authenticated | 3307 | 1765171 | 533.8 | 5873 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."dokumente_ma_koepfe_lesen"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgrest_t.p` |
| 8101467700574647375 | authenticated | 89515 | 1744862 | 19.5 | 644 | `WITH pgrst_source AS ( SELECT "public"."app_state"."version", "public"."app_state"."updated_at" FROM "public"."app_state" WHERE "public"."app_state"."key" = $1 AND NOT "public"."app_state"."value" IS NULL LIMIT $2 OFFSET` |
| 2509588995450503183 | authenticated | 3488 | 1328825 | 381.0 | 4729 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_quelle", "p_herkunft", "p_fakten" FROM json_to_record(pgrst_payload.json_data) AS _("p_quelle" text, "p` |
| -1566936089890654913 | authenticated | 377 | 1328541 | 3524.0 | 7994 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_key", "p_id", "p_version" FROM json_to_record(pgrst_payload.json_data) AS _("p_key" text, "p_id" text, ` |
| -1810565071572271437 | authenticated | 72281 | 1278910 | 17.7 | 827 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_tag" FROM json_to_record(pgrst_payload.json_data) AS _("p_tag" text) LIMIT $4) pgrst_body , LATERAL (SE` |

## P2, écran, plus de 500 ms en moyenne

| queryid | rôle | appels | total ms | moyenne ms | pire ms | demande |
|---|---|---|---|---|---|---|
| -7498304107625629424 | authenticated | 3303 |  | 1209 | 7954 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_ids" FROM json_to_record(pgrst_payload.json_data) AS _("p_ids" text[]) LIMIT $4) pgrst_body , LATERAL (` |
| 807134837990270151 | authenticated | 3307 |  | 534 | 5873 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."dokumente_ma_koepfe_lesen"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgrest_t.p` |
| -1566936089890654913 | authenticated | 377 |  | 3524 | 7994 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_key", "p_id", "p_version" FROM json_to_record(pgrst_payload.json_data) AS _("p_key" text, "p_id" text, ` |
| 8147344103356274058 | authenticated | 2155 |  | 581 | 6548 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_key", "p_wert", "p_version" FROM json_to_record(pgrst_payload.json_data) AS _("p_key" text, "p_wert" te` |
| -8202775751947346289 | authenticated | 310 |  | 3695 | 7771 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_tage" FROM json_to_record(pgrst_payload.json_data) AS _("p_tage" integer) LIMIT $4) pgrst_body , LATERA` |
| 4817185314045083903 | authenticated | 1186 |  | 617 | 7141 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_key", "p_dok", "p_version" FROM json_to_record(pgrst_payload.json_data) AS _("p_key" text, "p_dok" text` |
| 5970506068028836514 | authenticated | 163 |  | 3189 | 6547 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."netz_eskalation_lesen"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgrest_t.pgrst` |
| -6790217067353499301 | authenticated | 713 |  | 702 | 4451 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."zwilling_mein_zwilling_spiegeln"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgre` |
| 8217460733608491132 | authenticated | 169 |  | 2746 | 5050 | `select coalesce(jsonb_agg(to_jsonb(t)), $1::jsonb) r from (select "key", "version", "updated_at" from public."app_state" where "updated_at"::text > $2 order by "updated_at" asc limit $3) t` |
| -987637972576432553 | authenticated | 721 |  | 612 | 4554 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_wurzeln" FROM json_to_record(pgrst_payload.json_data) AS _("p_wurzeln" text[]) LIMIT $4) pgrst_body , L` |
| -7496118506622358832 | authenticated | 301 |  | 1460 | 7042 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."zwilling_selbststaendigkeit_lesen"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postg` |
| -8395282011433784743 | authenticated | 372 |  | 1160 | 7069 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."zwilling_regler_lesen"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgrest_t.pgrst` |
| 8166983485757295193 | authenticated | 314 |  | 1276 | 7638 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."zwilling_autonomie_lesen"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgrest_t.pg` |
| 40174720508598056 | authenticated | 448 |  | 693 | 4246 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_key", "p_aenderungen" FROM json_to_record(pgrst_payload.json_data) AS _("p_key" text, "p_aenderungen" j` |
| 7027349729242052302 | authenticated | 349 |  | 841 | 3730 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_kette_id" FROM json_to_record(pgrst_payload.json_data) AS _("p_kette_id" text) LIMIT $4) pgrst_body , L` |
| -8663257647458513579 | authenticated | 476 |  | 541 | 3258 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_von", "p_bis" FROM json_to_record(pgrst_payload.json_data) AS _("p_von" date, "p_bis" date) LIMIT $4) p` |
| -6049622194356879048 | authenticated | 419 |  | 536 | 2575 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."zwilling_katalog_lesen"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgrest_t.pgrs` |
| 6309053177973665188 | authenticated | 344 |  | 589 | 1265 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."zwilling_ablauf_kontrolle"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgrest_t.p` |
| 8377395333123895981 | authenticated | 46 |  | 3400 | 7600 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."zwilling_autonomie_einheitlich"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgres` |
| -6743239614185744523 | authenticated | 272 |  | 558 | 3297 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_key", "p_wert", "p_version", "p_basis" FROM json_to_record(pgrst_payload.json_data) AS _("p_key" text, ` |
| -8725100897244725350 | authenticated | 268 |  | 534 | 5877 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_aktionen", "p_ids", "p_von", "p_bis", "p_max" FROM json_to_record(pgrst_payload.json_data) AS _("p_akti` |
| -4846363937709013100 | authenticated | 71 |  | 1179 | 2329 | `select md5(x.key) k, x.version v, md5(coalesce(x.value,$1)) w, x.da::text // $2 // x.quelle // $3 // coalesce(x.grund,$4) g from generate_series($5, $6) s, lateral public.kv_zeilen_lesen((select array_agg(t.v) from jsonb` |
| -4565044001981600299 | authenticated | 44 |  | 1825 | 4169 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_tabellen", "p_schluessel" FROM json_to_record(pgrst_payload.json_data) AS _("p_tabellen" text[], "p_sch` |
| 566146185915772174 | authenticated | 122 |  | 547 | 782 | `WITH pgrst_source AS ( SELECT "public"."app_state"."key", "public"."app_state"."value" FROM "public"."app_state" WHERE "public"."app_state"."key" like $1 AND "public"."app_state"."value" ~ $2 ORDER BY "public"."app_state` |
| -277569418009078670 | authenticated | 19 |  | 2484 | 7063 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_fassung", "p_gelesen", "p_teile" FROM json_to_record(pgrst_payload.json_data) AS _("p_fassung" text, "p` |

## Par fonction (toutes les variantes réunies), les 45 plus chères en temps total

| fonction | appels | total s | moyenne ms | pire ms |
|---|---|---|---|---|
| `kv_zeilen_lesen` | 147645 | 15824 | 107 | 7158 |
| `kv_tabellen_lesen` | 87758 | 13063 | 149 | 7953 |
| `zwilling_fakten_lesen` | 97774 | 8469 | 87 | 2571 |
| `kv_tabellen_lesen_versioniert` | 123753 | 7166 | 58 | 7836 |
| `app_state_eigen_viele_lesen` | 44047 | 7057 | 160 | 7988 |
| `app_state_eigen_lesen` | 48792 | 6060 | 124 | 7972 |
| `ln_mail_lns` | 53696 | 4814 | 90 | 959 |
| `dokumente_ketten_der_ids` | 3303 | 3994 | 1209 | 7954 |
| `plan_wochen_lesen` | 15160 | 2544 | 168 | 3454 |
| `verlauf_seite` | 17654 | 2298 | 130 | 6300 |
| `zwilling_katalog_stand` | 94437 | 2138 | 23 | 1381 |
| `dokumente_ma_koepfe_lesen` | 3307 | 1765 | 534 | 5873 |
| `zwilling_fakten_melden` | 3488 | 1329 | 381 | 4729 |
| `dokument_version_archivieren` | 377 | 1329 | 3524 | 7994 |
| `plan_woche_lesen` | 72281 | 1279 | 18 | 827 |
| `app_state_eigen_schreiben` | 2155 | 1252 | 581 | 6548 |
| `glocke_meldungen` | 33240 | 1150 | 35 | 1351 |
| `netz_zwilling_verlauf` | 310 | 1145 | 3695 | 7771 |
| `chat_faden_bilanz` | 36446 | 1138 | 31 | 1358 |
| `kv_zeilen_setzen` | 7561 | 928 | 123 | 3017 |
| `dokument_setzen` | 1186 | 731 | 617 | 7141 |
| `dokumente_wahlkoepfe_lesen` | 4759 | 650 | 137 | 4499 |
| `dokumente_ma_koepfe_seit` | 1253 | 568 | 454 | 6679 |
| `dokumente_koepfe_stand_seit` | 3672 | 558 | 152 | 885 |
| `netz_eskalation_lesen` | 163 | 520 | 3189 | 6547 |
| `dokumente_koepfe_stand_lesen` | 3459 | 517 | 149 | 1322 |
| `zwilling_mein_zwilling_spiegeln` | 713 | 500 | 702 | 4451 |
| `app_state_praefix_lesen` | 12171 | 492 | 40 | 931 |
| `verlauf_seite_brut` | 5272 | 490 | 93 | 1634 |
| `tagesbericht_netz_ereignisse_plan` | 663 | 444 | 670 | 3265 |
| `dokumente_ketten_lesen` | 721 | 441 | 612 | 4554 |
| `zwilling_selbststaendigkeit_lesen` | 301 | 439 | 1460 | 7042 |
| `zwilling_regler_lesen` | 372 | 432 | 1160 | 7069 |
| `verlauf_nutzung` | 4854 | 401 | 83 | 1329 |
| `zwilling_autonomie_lesen` | 314 | 401 | 1276 | 7638 |
| `zwilling_mein_zwilling_profil_lesen` | 854 | 357 | 418 | 2482 |
| `tagesbericht_vorrat_ruhe` | 8719 | 347 | 40 | 462 |
| `zwilling_ablauf_kontrolle` | 596 | 324 | 544 | 1265 |
| `tagesbericht_team` | 958 | 322 | 336 | 3339 |
| `plan_woche_schreiben_zeile` | 1585 | 313 | 197 | 1357 |
| `dokumente_zeilen_setzen` | 448 | 311 | 693 | 4246 |
| `tagesbericht_lesen` | 6288 | 303 | 48 | 520 |
| `team_buendel_lesen` | 3794 | 300 | 79 | 769 |
| `netz_dossier_profil_lesen` | 349 | 294 | 841 | 3730 |
| `josan_gedaechtnis_lesen` | 69434 | 257 | 4 | 67 |
