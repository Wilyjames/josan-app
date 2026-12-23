# Résultats de vitesse-serveur-1223-LECTURE.sql, production, 23.12.2026 ≈ 10:06 (Berlin), lecture seule (COORD2)

L2 et les deux EXPLAIN ANALYZE ne sont pas joués (ils exécutent les fonctions sur la base en service). `pg_stat_statements` : jamais remis à zéro depuis le 22.10.

## L1 · tâches planifiées, depuis le 20.12.
| jobname | n_avant | s_avant | n_apres | s_apres | s_max | echecs | s_total_apres |
|---|---|---|---|---|---|---|---|
| sicherung-taeglich | 0 | – | 3 | 12.042 | 12.3 | 0 | 36 |
| ma-fristen-glocken | 0 | – | 4 | 7.692 | 8.2 | 0 | 31 |
| signale-v2-ln-woche | 0 | – | 1 | 7.183 | 7.2 | 0 | 7 |
| waisen-berechnen-stuendlich | 0 | – | 78 | 4.804 | 7.5 | 0 | 375 |
| team-anforderung-auto-erinnern | 0 | – | 77 | 4.222 | 20.7 | 0 | 325 |
| waechter-uhr | 0 | – | 933 | 3.196 | 6.5 | 0 | 2982 |
| g6-event-log-pflege | 0 | – | 4 | 2.710 | 2.8 | 0 | 11 |
| notify-auto-taeglich | 0 | – | 4 | 1.495 | 1.5 | 0 | 6 |
| netz-motor | 0 | – | 311 | 1.424 | 2.7 | 0 | 443 |
| bestaetigung-ep-erinnern | 0 | – | 4 | 0.939 | 1.1 | 0 | 4 |
| netz-wort-memo-fuellen-1222 | 0 | – | 1 | 0.438 | 0.4 | 0 | 0 |
| komm-autopilot-1214 | 0 | – | 155 | 0.360 | 0.7 | 0 | 56 |
| l1-abgelehnt-ohne-ersatz | 0 | – | 78 | 0.315 | 0.5 | 0 | 25 |
| verlauf-archiv-tage | 0 | – | 4 | 0.278 | 0.3 | 0 | 1 |
| tagesbericht-auto-erinnerung-nachmittag | 0 | – | 4 | 0.250 | 0.5 | 0 | 1 |
| tagesbericht-auto-erinnerung-morgen | 0 | – | 6 | 0.186 | 0.4 | 0 | 1 |
| v2-befund-l2 | 0 | – | 311 | 0.184 | 0.8 | 0 | 57 |
| v2-ereignisse-r10 | 0 | – | 311 | 0.148 | 0.5 | 0 | 46 |
| push-uhr-kehraus | 0 | – | 4 | 0.114 | 0.1 | 0 | 0 |
| planungsfall-offen-erinnern | 0 | – | 77 | 0.102 | 0.5 | 0 | 8 |
| signale-v2-digest | 0 | – | 8 | 0.100 | 0.1 | 0 | 1 |
| signale-v2-fuhrpark | 0 | – | 8 | 0.091 | 0.1 | 0 | 1 |
| push-abo-erinnerung | 0 | – | 4 | 0.087 | 0.2 | 0 | 0 |
| netz-vorschlaege | 0 | – | 311 | 0.072 | 0.3 | 0 | 22 |
| material-bestand | 0 | – | 78 | 0.069 | 0.2 | 0 | 5 |
| n3-lv-verbrauch | 0 | – | 4 | 0.062 | 0.1 | 0 | 0 |
| netz-vorschlaege-folgen | 0 | – | 312 | 0.060 | 0.1 | 0 | 19 |
| psa-ausgabe-erinnern | 0 | – | 4 | 0.057 | 0.1 | 0 | 0 |
| zwilling-kette-woche-mahnen | 0 | – | 3 | 0.052 | 0.1 | 0 | 0 |
| v2-ueberwachung-waechter | 0 | – | 311 | 0.052 | 0.2 | 0 | 16 |
| l2-fristen-glocken | 0 | – | 78 | 0.046 | 0.1 | 0 | 4 |
| unterkunft-fristen-glocken | 0 | – | 4 | 0.046 | 0.1 | 0 | 0 |
| smart-dauerauftraege | 0 | – | 311 | 0.040 | 0.1 | 0 | 13 |
| vernetzung-tick | 0 | – | 311 | 0.034 | 0.1 | 0 | 11 |
| planspiel-prognose-datiert | 0 | – | 1 | 0.032 | 0.0 | 0 | 0 |
| material-miete-ende | 0 | – | 8 | 0.029 | 0.0 | 0 | 0 |
| n3-bg-frist | 0 | – | 4 | 0.025 | 0.0 | 0 | 0 |
| ln-mail | 0 | – | 467 | 0.024 | 0.0 | 0 | 11 |
| kraftstoff-lexoffice | 0 | – | 933 | 0.024 | 0.1 | 0 | 22 |
| au-fehlt-server | 0 | – | 8 | 0.023 | 0.0 | 0 | 0 |
| push-uhr | 0 | – | 4667 | 0.022 | 0.2 | 0 | 102 |
| l3-klaerung-fristen | 0 | – | 78 | 0.021 | 0.0 | 0 | 2 |
| kv-spiegel-fehler-alarm | 0 | – | 78 | 0.020 | 0.1 | 0 | 2 |
| netz-signal-digest | 0 | – | 311 | 0.019 | 0.1 | 0 | 6 |
| v2-sicht-audit-purge | 0 | – | 3 | 0.018 | 0.0 | 0 | 0 |
| s2-profil-austritt | 0 | – | 3 | 0.017 | 0.0 | 0 | 0 |
| geld-lexoffice-auto-abgleich | 0 | – | 4 | 0.015 | 0.0 | 0 | 0 |
| papierkorb-frist | 0 | – | 3 | 0.015 | 0.0 | 0 | 0 |
| tagesbericht-anhang-loeschen | 0 | – | 467 | 0.014 | 0.1 | 0 | 7 |
| netz-perf-weiter | 0 | – | 4667 | 0.012 | 2.0 | 0 | 57 |
| geld-lexoffice-auto-freigabe | 0 | – | 311 | 0.012 | 0.0 | 0 | 4 |
| dokumente-blob-nachzug | 0 | – | 4666 | 0.009 | 0.1 | 0 | 40 |
| notifications-gelesen-purge | 0 | – | 4 | 0.007 | 0.0 | 0 | 0 |

## L3 · temps réel : tables publiées
| tabelle | ecritures | lignes | identite | abonnes |
|---|---|---|---|---|
| public.app_state_signal | 95219 | 632 | d | 2 |
| public.role_permissions | 1627 | 1965 | d | 2 |

## L4 · migrations enregistrées
| version | enregistree |
|---|---|
| 20261222122000 | false |
| 20261222123000 | false |
| 20261222125000 | true |
| 20261222125100 | true |
| 20261222125200 | true |
| 20261222125300 | true |
| 20261222125400 | true |
| 20261222125500 | true |
| 20261223110000 | true |
| 20261223130000 | true |

## L5 · fonctions les plus chères
| calls | ms | ms_max | s_total | blocs | q |
|---|---|---|---|---|---|
| 7621580 | 9.5 | 14749 | 72341 | 1950 | SELECT wal->>$5 as type, wal->>$6 as schema, wal->>$7 as table, COALESCE(wal->>$8, $9) as columns, COALESCE(wal->>$10, $11) as record, COALE |
| 15295 | 3134.8 | 46030 | 47946 | 49828 | select public.waechter_uhr_ticken() |
| 144592 | 108.1 | 7158 | 15634 | 1324 | WITH pgrst_source AS (SELECT pgrst_call.* FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_keys FROM json_to_record(pgrst_ |
| 87298 | 148.4 | 7953 | 12955 | 1858 | WITH pgrst_source AS (SELECT pgrst_call.* FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_keys FROM json_to_record(pgrst_ |
| 685790 | 14.9 | 846 | 10232 | 59 | WITH pgrst_source AS ( SELECT public.app_state.value, public.app_state.version FROM public.app_state WHERE public.app_sta |
| 97202 | 86.1 | 2571 | 8374 | 2877 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT public.zwilling_fakten_lesen() pgrst_scalar) pgrst_call) SELECT $3::bi |
| 121780 | 58.1 | 7836 | 7070 | 924 | WITH pgrst_source AS (SELECT pgrst_call.* FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_keys, p_versionen FROM json_t |
| 43794 | 159.9 | 7988 | 7002 | 1521 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_keys FROM json_to_reco |
| 48366 | 125.0 | 7972 | 6048 | 697 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_key FROM json_to_recor |
| 52536 | 89.5 | 959 | 4700 | 485 | WITH pgrst_source AS (SELECT pgrst_call.* FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_von, p_bis FROM json_to_recor |
| 927 | 4864.5 | 13381 | 4509 | 117195 | select public.app_state_datei_waisen_berechnen() where public.app_state_datei_waise_an() |
| 3294 | 1209.6 | 7954 | 3984 | 5874 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_ids FROM json_to_recor |
| 120852 | 31.1 | 1752 | 3760 | 429 | WITH pgrst_source AS ( SELECT public.app_state.key, public.app_state.value, public.app_state.version, public.app_state |
| 1482 | 2347.5 | 9909 | 3479 | 1629 | select key, value from public.app_state where key like $1 or key like $2 or key like $3 -- source: POST /v1/projects/:ref/database/query --  |
| 1140011 | 2.9 | 176 | 3282 | 105 | select public.konto_vor_anfrage() |
| 96164 | 28.1 | 3141 | 2699 | 1218 | WITH pgrst_source AS (UPDATE public.app_state SET updated_at = pgrst_body.updated_at, value = pgrst_body.value, version =  |
| 2144 | 1132.7 | 3918 | 2428 | 13017 | select public.netz_motor_ticken() r -- source: POST /v1/projects/:ref/database/query -- user: scoped_pat:… |
| 17621 | 130.0 | 6300 | 2291 | 3585 | WITH pgrst_source AS (SELECT pgrst_call.* FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_domaene, p_von, p_bis, p_r |
| 12391 | 170.1 | 3454 | 2108 | 10154 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_tags FROM json_to_reco |
| 94163 | 22.3 | 1381 | 2103 | 298 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT public.zwilling_katalog_stand() pgrst_scalar) pgrst_call) SELECT $3::b |
| 3297 | 532.8 | 5873 | 1757 | 7783 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT public.dokumente_ma_koepfe_lesen() pgrst_scalar) pgrst_call) SELECT $3 |
| 88076 | 19.4 | 644 | 1711 | 447 | WITH pgrst_source AS ( SELECT public.app_state.version, public.app_state.updated_at FROM public.app_state WHERE public.ap |
| 377 | 3524.0 | 7994 | 1329 | 21320 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_key, p_id, p_versio |
| 3250 | 396.4 | 4729 | 1288 | 5551 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_quelle, p_herkunft,  |
| 72156 | 17.6 | 827 | 1273 | 531 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_tag FROM json_to_recor |
| 2140 | 576.8 | 6548 | 1234 | 7235 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_key, p_wert, p_vers |
| 4433 | 258.4 | 1359 | 1146 | 26656 | WITH -- Recursively get the base types of domains base_types AS ( WITH RECURSIVE recurse AS ( SELECT oid, typbasetype, typnamespace AS base_ |
| 32984 | 34.4 | 1351 | 1136 | 890 | WITH pgrst_source AS (SELECT pgrst_call.* FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_typen FROM json_to_record(pgrst |
| 35918 | 31.4 | 1358 | 1126 | 506 | WITH pgrst_source AS (SELECT pgrst_call.* FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_gruppen, p_mich, p_dedup FR |
| 88860 | 11.5 | 232 | 1018 | 885 | select public.push_uhr_ticken() |
| 160104 | 6.3 | 1061 | 1001 | 58 | WITH pgrst_source AS ( SELECT public.app_state.value, public.app_state.version, public.app_state.updated_at FROM public. |
| 7546 | 122.7 | 3017 | 926 | 1728 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_key, p_aenderungen F |
| 70380 | 12.6 | 9842 | 889 | 324 | select public.dokumente_blob_nachziehen() |
| 196 | 4166.5 | 7771 | 817 | 28977 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_tage FROM json_to_reco |
| 4077 | 183.4 | 1851 | 748 | 650 | WITH pgrst_source AS ( SELECT public.app_state.key, public.app_state.value FROM public.app_state WHERE public.app_state. |
| 1186 | 616.8 | 7141 | 731 | 4904 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_key, p_dok, p_versi |
| 340 | 2057.6 | 5761 | 700 | 43922 | do $$ declare u uuid; r jsonb; t0 timestamptz; fn text; begin select x into u from (select id x from auth.users) a where 'chefin' = any(publ |
| 4746 | 136.9 | 4499 | 650 | 465 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT public.dokumente_wahlkoepfe_lesen() pgrst_scalar) pgrst_call) SELECT $ |
| 334 | 1807.0 | 3948 | 604 | 36944 | do $$ declare u uuid; r jsonb; t0 timestamptz; fn text; begin select x into u from (select id x from auth.users) a where 'chefin' = any(publ |
| 1243 | 454.0 | 6679 | 564 | 5832 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_marke FROM json_to_rec |
| 3611 | 152.3 | 885 | 550 | 1355 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT public.dokumente_koepfe_stand_seit() pgrst_scalar) pgrst_call) SELECT  |
| 3456 | 149.5 | 1322 | 517 | 149 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT public.dokumente_koepfe_stand_lesen() pgrst_scalar) pgrst_call) SELECT |
| 12170 | 40.4 | 931 | 491 | 124 | WITH pgrst_source AS (SELECT pgrst_call.* FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_praefix, p_limit FROM json_to |
| 658 | 710.7 | 4451 | 468 | 4243 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT public.zwilling_mein_zwilling_spiegeln() pgrst_scalar) pgrst_call) SEL |
| 169 | 2746.4 | 5050 | 464 | 37791 | select coalesce(jsonb_agg(to_jsonb(t)), $1::jsonb) r from (select key, version, updated_at from public.app_state where updated_at: |
| 1964 | 234.6 | 1491 | 461 | 3626 | select public.netz_vorschlaege_folgen() r -- source: POST /v1/projects/:ref/database/query -- user: scoped_pat:… |
| 719 | 613.7 | 4554 | 441 | 638 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_wurzeln FROM json_to_r |
| 656 | 669.6 | 3265 | 439 | 3954 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT public.tagesbericht_netz_ereignisse_plan() pgrst_scalar) pgrst_call) S |
| 3950 | 107.4 | 20732 | 424 | 4143 | select public.team_anforderung_auto_erinnern() |
| 189 | 2192.9 | 7042 | 414 | 12463 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT public.zwilling_selbststaendigkeit_lesen() pgrst_scalar) pgrst_call) S |
| 106 | 3730.8 | 6408 | 395 | 5834 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT public.netz_eskalation_lesen() pgrst_scalar) pgrst_call) SELECT $3::bi |
| 4801 | 82.2 | 1329 | 395 | 3801 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_rolle, p_von, p_ohn |
| 18642 | 20.8 | 765 | 387 | 644 | WITH pgrst_source AS ( SELECT public.app_state.key, public.app_state.version, public.app_state.updated_at FROM public.a |
| 7991 | 46.1 | 954 | 368 | 1880 | WITH pgrst_source AS ( SELECT public.notifications.id, public.notifications.quelle_id, public.notifications.an, public. |
| 267 | 1379.1 | 7069 | 368 | 18264 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT public.zwilling_regler_lesen() pgrst_scalar) pgrst_call) SELECT $3::bi |
| 4433 | 77.3 | 1061 | 343 | 0 | SELECT name FROM pg_timezone_names |
| 8553 | 39.6 | 462 | 339 | 805 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT public.tagesbericht_vorrat_ruhe() pgrst_scalar) pgrst_call) SELECT $3: |
| 217 | 1503.4 | 7638 | 326 | 21313 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT public.zwilling_autonomie_lesen() pgrst_scalar) pgrst_call) SELECT $3: |
| 4433 | 73.0 | 305 | 324 | 4315 | WITH -- Recursively get the base types of domains base_types AS ( WITH RECURSIVE recurse AS ( SELECT oid, typbasetype, typnamespace AS base_ |
| 448 | 693.4 | 4246 | 311 | 6028 | WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT p_key, p_aenderungen F |

## L6 · state:dokumente
| version | octets | koepfe_a_jour | lignes_a_jour | blob_en_retard |
|---|---|---|---|---|
| 7653 | 2703211 | true | true | false |

## L7a · kv_zeilen, 25 plus lourdes
| schluessel | lignes | octets |
|---|---|---|
| plan:praesenz:07.12-13.12.26 | 20 | – |
| plan:praesenz:19.10-25.10.26 | 2 | – |
| plan:praesenz:30.11-06.12.26 | 16 | – |
| plan:praesenz:14.12-20.12.26 | 29 | – |
| plan:praesenz:02.11-08.11.26 | 33 | – |
| chat:… | 1 | – |
| plan:praesenz:09.11-15.11.26 | 65 | – |
| plan:praesenz:26.10-01.11.26 | 8 | – |
| state:erinner | 1 | – |
| chat:… | 1 | – |
| plan:praesenz:23.11-29.11.26 | 28 | – |
| plan:praesenz:21.12-27.12.26 | 15 | – |
| state:dokumente | 1109 | 1157989 |
| state:msgs | 1197 | 1079218 |
| state:zeitbefunde | 969 | 492680 |
| state:conf2 | 304 | 259402 |
| state:verwaltung | 734 | 222306 |
| state:ist | 924 | 177094 |
| state:dokumentregister | 109 | 126653 |
| state:unterkunft_entscheidungen | 256 | 114173 |
| state:anwesen | 1000 | 76595 |
| state:durchfuehrung | 105 | 65801 |
| state:notifv2 | 171 | 63093 |
| state:fuhrpark | 130 | 57526 |
| state:dokumentregister_zeiger | 109 | 53547 |

## L7b · app_state, par famille de clé
| cle | n | octets | plus_grosse | version |
|---|---|---|---|---|
| file:… | 269 | 155187015 | 5405015 | 8 |
| state:eventlog_archiv_tag_2026-10-26__12 | 1 | 5531666 | 5531666 | 127 |
| state:eventlog_archiv_tag_2026-10-19 | 1 | 5091378 | 5091378 | 355 |
| state:eventlog_archiv_tag_2026-10-22 | 1 | 4971675 | 4971675 | 260 |
| state:eventlog_archiv_tag_2026-10-30__09 | 1 | 4264817 | 4264817 | 2975 |
| backup:… | 41 | 4145522 | 502435 | 1 |
| state:eventlog_archiv_tag_2026-10-21 | 1 | 3368200 | 3368200 | 168 |
| state:dokumente | 1 | 2703211 | 2703211 | 7653 |
| state:eventlog_archiv_tag_2026-10-23 | 1 | 2016282 | 2016282 | 182 |
| state:eventlog_archiv_tag_2026-10-16 | 1 | 1765562 | 1765562 | 103 |
| plan:week | 19 | 1653197 | 243982 | 1036 |
| state:eventlog_archiv_tag_2026-10-14 | 1 | 1650335 | 1650335 | 85 |
| state:eventlog_archiv | 1 | 1646868 | 1646868 | 6391 |
| state:msgs | 1 | 1618847 | 1618847 | 569 |
| state:eventlog_archiv_tag_2026-10-30__10 | 1 | 1573116 | 1573116 | 1829 |
| state:eventlog_archiv_tag_2026-10-26__13 | 1 | 1377968 | 1377968 | 32 |
| state:eventlog_archiv_tag_2026-10-26__15 | 1 | 919597 | 919597 | 44 |
| state:eventlog_archiv_tag_2026-10-26__14 | 1 | 835154 | 835154 | 37 |
| state:eventlog_archiv_tag_2026-10-24 | 1 | 710356 | 710356 | 74 |
| state:eventlog_archiv_tag_2026-10-15 | 1 | 473038 | 473038 | 52 |
| state:zeitbefunde | 1 | 466501 | 466501 | 2928 |
| state:eventlog_archiv_tag_2026-10-09 | 1 | 435429 | 435429 | 1068 |
| state:eventlog_archiv_tag_2026-10-26__10 | 1 | 433528 | 433528 | 22 |
| state:eventlog_archiv_tag_2026-10-27__11 | 1 | 407243 | 407243 | 30 |
| state:eventlog_archiv_tag_2026-10-26__11 | 1 | 405808 | 405808 | 27 |
| state:fuelreq | 1 | 397928 | 397928 | 632 |
| foto:… | 15 | 341578 | 44133 | 6 |
| state:smart-bilanz | 1 | 337304 | 337304 | 12 |
| state:eventlog_archiv_tag_2026-10-30__12 | 1 | 330772 | 330772 | 610 |
| state:conf2 | 1 | 330562 | 330562 | 1169 |
| state:eventlog_tag_2026-10-13 | 1 | 281321 | 281321 | 2 |
| state:eventlog_archiv_tag_2026-10-08 | 1 | 255807 | 255807 | 693 |
| state:eventlog_archiv_tag_2026-10-26__16 | 1 | 254464 | 254464 | 13 |
| state:eventlog_archiv_tag_2026-10-11 | 1 | 252350 | 252350 | 570 |
| state:eventlog_archiv_tag_2026-10-17 | 1 | 252221 | 252221 | 12 |
| state:verwaltung | 1 | 215892 | 215892 | 1078 |
| state:eventlog_tag_2026-10-26 | 1 | 214527 | 214527 | 1 |
| state:eventlog_archiv_tag_2026-10-20 | 1 | 213892 | 213892 | 13 |
| state:eventlog_archiv_tag_2026-10-25 | 1 | 210107 | 210107 | 32 |
| state:eventlog_tag_2026-10-05 | 1 | 186342 | 186342 | 1 |
