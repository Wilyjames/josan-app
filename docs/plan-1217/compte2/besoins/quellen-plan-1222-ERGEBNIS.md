# Résultats en prod des requêtes C2-PLAN-QUELLEN (COORD2, 22.12.2026 08:46Z, lecture seule)
Durées : cumul de pg_stat_statements, avant et après h90 mélangés.

## Q1
| ziel | sqlstate | n | zuletzt |
|---|---|---|---|
| rpc:zwilling_auftrag_anlegen | 42501 | 1005 | 2026-12-22 |
| rpc:zwilling_ablauf_stufen_lesen | 42501 | 90 | 2026-12-18 |
| rpc:zwilling_schutz_regler_lesen | 42501 | 90 | 2026-12-18 |
| rpc:bautagebuch_liste | 42501 | 53 | 2026-12-22 |
| rpc:zwilling_verteilung_stempel | netz | 52 | 2026-12-21 |
| rpc:kv_zeilen_lesen | timeout_client | 52 | 2026-12-19 |
| rpc:smart_konto_lesen | netz | 43 | 2026-12-20 |
| rpc:tagesbericht_mein_zwilling_lesen | 42501 | 30 | 2026-12-17 |
| rpc:zwilling_fakten_lesen | netz | 20 | 2026-12-20 |
| rpc:zwilling_messung_lesen | 42501 | 18 | 2026-12-16 |
| rpc:zwilling_fakten_melden | netz | 14 | 2026-12-20 |
| rpc:verbandbuch_lesen | 42501 | 13 | 2026-12-22 |
| rpc:arbeitsunfaelle_eigene | 42501 | 12 | 2026-12-22 |
| rpc:netz_zwilling_verlauf | 57014 | 11 | 2026-12-21 |
| rpc:vernetzung_ereignis_melden | 42501 | 11 | 2026-12-21 |
| rpc:plan_woche_lesen | timeout_client | 8 | 2026-12-21 |
| rpc:zwilling_katalog_stand | netz | 8 | 2026-12-18 |
| rpc:zwilling_fristen_wirksam | 42501 | 8 | 2026-12-21 |
| rpc:tagesbericht_vertretungsplan | 42501 | 7 | 2026-12-21 |
| rpc:chat_faden_bilanz | netz | 7 | 2026-12-21 |
| rpc:ma_chat_umfragen_lesen | 42501 | 6 | 2026-12-21 |
| rpc:ma_chat_status_lesen | 42501 | 6 | 2026-12-21 |
| rpc:ma_chat_termine_lesen | 42501 | 6 | 2026-12-21 |
| rpc:tagesbericht_vorrat_ruhe | netz | 6 | 2026-12-18 |
| rpc:app_state_eigen_schreiben | PT409 | 5 | 2026-12-18 |
| rpc:app_state_eigen_viele_lesen | timeout_client | 5 | 2026-12-18 |
| rpc:dokumente_koepfe_stand_seit | netz | 5 | 2026-12-19 |
| tab:notifications | netz | 5 | 2026-12-21 |
| rpc:kv_tabellen_lesen_versioniert | timeout_client | 5 | 2026-12-19 |
| tab:app_state | timeout_client | 5 | 2026-12-19 |
| tab:n3_prognose_ist | 42703 | 4 | 2026-12-20 |
| rpc:netz_signal_regler_waechter_tage | netz | 4 | 2026-12-21 |
| rpc:zwilling_selbststaendigkeit_lesen | 57014 | 4 | 2026-12-20 |
| rpc:dokumente_koepfe_stand_lesen | netz | 4 | 2026-12-19 |
| tab:lohn_stundensaetze | netz | 4 | 2026-12-18 |
| rpc:plan_woche_lesen | netz | 3 | 2026-12-21 |
| rpc:josan_rueckmeldung_lesen | 42501 | 3 | 2026-12-17 |
| rpc:josan_gedaechtnis_lesen | netz | 3 | 2026-12-18 |
| rpc:verbandbuch_lesen | netz | 3 | 2026-12-18 |
| rpc:n3_traeger_ohne_recht | netz | 3 | 2026-12-18 |
| tab:app_state | netz | 3 | 2026-12-21 |
| tab:plan_wochen | netz | 3 | 2026-12-21 |
| tab:app_config | netz | 3 | 2026-12-20 |
| kv:plan:week | timeout_client | 3 | 2026-12-18 |
| rpc:netz_eskalation_lesen | 57014 | 3 | 2026-12-20 |
| rpc:app_state_eigen_lesen | timeout_client | 3 | 2026-12-18 |
| rpc:stammdaten_fichen_lesen | netz | 2 | 2026-12-18 |
| rpc:kv_zeilen_lesen | netz | 2 | 2026-12-17 |
| rpc:team_reaktionen_lesen | 42501 | 2 | 2026-12-21 |
| rpc:waechter_uhr_stand | netz | 2 | 2026-12-18 |
| kv:state:conf | timeout_client | 2 | 2026-12-19 |
| kv:state:dokumente | netz | 2 | 2026-12-18 |
| rpc:plan_wochen_lesen | netz | 2 | 2026-12-21 |
| rpc:glocke_meldungen | netz | 2 | 2026-12-19 |
| rpc:app_state_eigen_viele_lesen | netz | 1 | 2026-12-21 |
| rpc:autopilot_planung_heute | netz | 1 | 2026-12-19 |
| rpc:zwilling_leitstand_soll_setzen | 23514 | 1 | 2026-12-17 |
| kv:state:lohneinstellungen | netz | 1 | 2026-12-18 |
| rpc:zwilling_autonomie_einheitlich | 57014 | 1 | 2026-12-15 |
| rpc:team_reaktionen_lesen | netz | 1 | 2026-12-16 |
| rpc:netz_eskalation_lesen | 42501 | 1 | 2026-12-18 |
| kv:plan:index | timeout_client | 1 | 2026-12-17 |
| rpc:netz_profil_verteilung_lesen | 42501 | 1 | 2026-12-18 |
| rpc:zwilling_soll_lesen | netz | 1 | 2026-12-17 |
| rpc:kv_tabellen_lesen | netz | 1 | 2026-12-21 |
| rpc:kv_tabellen_lesen | timeout_client | 1 | 2026-12-18 |
| rpc:app_state_eigen_schreiben_zeile | PT409 | 1 | 2026-12-15 |
| kv:state:anwesen | timeout_client | 1 | 2026-12-19 |
| rpc:verlauf_seite_brut | netz | 1 | 2026-12-17 |
| rpc:team_alle_lesen | netz | 1 | 2026-12-15 |
| tab:role_permissions | netz | 1 | 2026-12-15 |
| tab:lohn_funktionszusaetze | netz | 1 | 2026-12-18 |
| kv:state:chatindex | timeout_client | 1 | 2026-12-18 |
| rpc:zwilling_messung_stunden_setzen | netz | 1 | 2026-12-19 |
| kv:state:distanzmatrix | timeout_client | 1 | 2026-12-17 |
| rpc:glocke_senden | 42501 | 1 | 2026-12-16 |
| rpc:plan_wochen_lesen | timeout_client | 1 | 2026-12-19 |
| kv:state:lohn | timeout_client | 1 | 2026-12-19 |
| rpc:netz_zwilling_verlauf | 42501 | 1 | 2026-12-18 |
| rpc:ma_status_melden | 22023 | 1 | 2026-12-19 |
| rpc:zwilling_glocke_ziele | netz | 1 | 2026-12-19 |
| rpc:netz_dossier_profil_lesen | netz | 1 | 2026-12-19 |
| kv:plan:week | netz | 1 | 2026-12-18 |
| rpc:netz_automatik_heute | 57014 | 1 | 2026-12-15 |
| rpc:n3_prognose_ist_lesen | netz | 1 | 2026-12-17 |

## Q2
| name | fassungen | authenticated_darf |
|---|---|---|
| autopilot_stufen_lesen | 1 | True |
| client_fehler_uebersicht | 1 | True |
| kv_zeilen_lesen | 1 | True |
| n3_ereignis_starts_lesen | 1 | True |
| netz_dossier_profil_lesen | 1 | True |
| netz_eskalation_lesen | 1 | True |
| netz_profil_verteilung_lesen | 1 | True |
| netz_schritt_ende_lesen | 1 | True |
| netz_zwilling_verlauf | 1 | True |
| tagesbericht_ablaeufe_lesen | 1 | True |
| tagesbericht_draehte_lesen | 1 | True |
| tagesbericht_mein_zwilling_lesen | 1 | True |
| tagesbericht_stand | 1 | True |
| tagesbericht_team | 1 | True |
| verbandbuch_lesen | 1 | True |
| verlauf_seite | 1 | True |
| zwilling_ablauf_stufen_lesen | 1 | True |
| zwilling_auftraege_lesen | 1 | True |
| zwilling_autonomie_lesen | 1 | True |
| zwilling_ersatz_offene | 1 | True |
| zwilling_fristen_wirksam | 1 | True |
| zwilling_katalog_lesen | 1 | True |
| zwilling_katalog_stand | 1 | True |
| zwilling_kette_woche_spanne | 1 | True |
| zwilling_mein_zwilling_profil_lesen | 1 | True |
| zwilling_messung_ln_stufen | 1 | True |
| zwilling_regler_lesen | 1 | True |
| zwilling_selbststaendigkeit_lesen | 1 | True |
| zwilling_soll_lesen | 1 | True |
| zwilling_vorausblick_fakten | 1 | True |

## Q3
| rolname | rolconfig |
|---|---|
| authenticated | ['statement_timeout=8s'] |
| authenticator | ['session_preload_libraries=supautils, safeupdate', 'statement_timeout=8s', 'lock_timeout=8s', 'pgrst.db_pre_request=public.konto_vor_anfrage'] |

## Q4
| key | im_magasin | zeichen | geschrieben | zeilen | zuletzt |
|---|---|---|---|---|---|
| app:stammdaten | True | 38686 | 2026-12-18 | 171 | 2026-12-18 |
| plan:index | True | 256 | 2026-12-18 | 0 | None |
| state:antraege | True | 6067 | 2026-12-17 | 20 | 2026-12-17 |
| state:anwesen | True | 95582 | 2026-12-21 | 894 | 2026-12-21 |
| state:auditmappen | False | None | None | 0 | None |
| state:dispomsgs | True | 21514 | 2026-12-18 | 38 | 2026-12-18 |
| state:durchfuehrung | True | 64596 | 2026-11-30 | 104 | 2026-11-30 |
| state:fahrgemeinschaft_probleme | False | None | None | 0 | None |
| state:fahrgemeinschaft_vorschlaege | False | None | None | 0 | None |
| state:fahrgemeinschaften | False | None | None | 0 | None |
| state:fuelreq | True | 391094 | 2026-12-22 | 8 | 2026-12-10 |
| state:fuhrpark | True | 80504 | 2026-12-11 | 98 | 2026-12-11 |
| state:ist | True | 180690 | 2026-12-22 | 858 | 2026-12-22 |
| state:ketten | True | 65067 | 2026-12-12 | 30 | 2026-12-12 |
| state:koordination | True | 38172 | 2026-12-12 | 42 | 2026-12-12 |
| state:ln | True | 13695 | 2026-12-16 | 41 | 2026-12-16 |
| state:material | True | 68491 | 2026-12-03 | 102 | 2026-11-30 |
| state:monatsabschluss | False | None | None | 0 | None |
| state:msgs | True | 1508457 | 2026-12-22 | 1184 | 2026-12-22 |
| state:nachtraege | False | None | None | 0 | None |
| state:nichtkonformitaeten | True | 2 | 2026-10-02 | 0 | None |
| state:projekte | True | 28711 | 2026-12-11 | 4 | 2026-12-11 |
| state:rechnreg | True | 22 | 2026-10-02 | 1 | 2026-10-31 |
| state:sonstige_antraege | True | 10469 | 2026-12-21 | 37 | 2026-12-21 |
| state:statistik_befunde | True | 2 | 2026-10-02 | 0 | None |
| state:unterkunft | True | 19 | 2026-10-24 | 0 | None |
| state:verwaltung | True | 215845 | 2026-12-01 | 734 | 2026-12-01 |

## Q5
| wochen | frisch |
|---|---|
| 19 | 3 |

## Q6
| tabelle | zeilen |
|---|---|
| zwilling_soll | 2 |
| zwilling_kette_woche | 28 |

## Q7
| schalter | wert |
|---|---|
| kvs:akten | tables |
| kvs:antraege | tables |
| kvs:bareme | tables |
| kvs:bestaetigungen | tables |
| kvs:bestaetigungen_v1 | tables |
| kvs:chat | tables |
| kvs:dispomsgs | tables |
| kvs:dispoprofile | tables |
| kvs:dokumentationen | tables |
| kvs:dokumente | tables |
| kvs:dokumentregister | tables |
| kvs:dokumentregister_zeiger | tables |
| kvs:dossiers | tables |
| kvs:elkontrolle | tables |
| kvs:erinner | tables |
| kvs:fuelreq | tables |
| kvs:fuelwk | tables |
| kvs:fuhrpark | tables |
| kvs:geo | tables |
| kvs:geoadr | tables |
| kvs:hinweise | tables |
| kvs:ist | tables |
| kvs:kaskaden | tables |
| kvs:koordination | tables |
| kvs:ln | tables |
| kvs:lnanfragen | tables |
| kvs:lohnabschluss | tables |
| kvs:lohnklaerung | tables |
| kvs:lohnkonfig | tables |
| kvs:lohnkosten | tables |
| kvs:material | tables |
| kvs:msgs | tables |
| kvs:notation | tables |
| kvs:notifstatus | tables |
| kvs:personalakte | tables |
| kvs:praesenz | tables |
| kvs:psaq | tables |
| kvs:qualis | tables |
| kvs:rechnreg | tables |
| kvs:rechnungzuordnung | tables |
| kvs:route | tables |
| kvs:sentinelle | tables |
| kvs:sonstige_antraege | tables |
| kvs:tankbelegzuordnung | tables |
| kvs:unterkunft_entscheidungen | tables |
| kvs:verf | tables |
| kvs:wa | tables |
| kvs:warueck | tables |
| kvs:zeitbefunde | tables |
| verlauf | tables |
| verlauf:akteur_ma_id | an |
| verlauf:antraege_wie_bildschirm | an |
| verlauf:archiv_tabelle | an |
| verlauf:austritt_satz_maske | an |
| verlauf:ganz | an |
| verlauf:kv | aus |
| verlauf:lohn_verdeckt | an |
| verlauf:lohn_verdeckt_kv_1122 | an |
| verlauf:lohnsatz_maske | an |

## Q8
| rpc | aufrufe | mittel_ms | max_ms |
|---|---|---|---|
| netz_zwilling_verlauf | 111 | 5031 | 7771 |
| zwilling_autonomie_lesen | 136 | 1782 | 7638 |
| zwilling_autonomie_einheitlich | 41 | 3732 | 7600 |
| zwilling_regler_lesen | 185 | 1595 | 7069 |
| zwilling_selbststaendigkeit_lesen | 95 | 3995 | 7042 |
| netz_automatik_heute | 101 | 173 | 6825 |
| netz_eskalation_lesen | 70 | 4400 | 6408 |
| verlauf_seite | 17578 | 130 | 6300 |
| verlauf_gezielt | 103 | 865 | 5877 |
| kv_zeilen_lesen | 138605 | 106 | 5680 |
| verlauf_anhaengen | 15096 | 9 | 5400 |
| zwilling_fakten_melden | 2823 | 370 | 4729 |
| zwilling_mein_zwilling_spiegeln | 572 | 667 | 4451 |
| netz_dossier_profil_lesen | 222 | 760 | 3730 |
| netz_stufe3_vorschlag | 3 | 3263 | 3553 |
| tagesbericht_team | 680 | 300 | 3339 |
| tagesbericht_netz_ereignisse_plan | 624 | 665 | 3265 |
| kv_zeilen_setzen | 7489 | 123 | 3017 |
| zwilling_katalog_lesen | 96 | 935 | 2575 |
| zwilling_fakten_lesen | 96285 | 84 | 2571 |
| zwilling_mein_zwilling_profil_lesen | 570 | 373 | 2482 |
| tagesbericht_mein_zwilling_lesen | 181 | 302 | 1833 |
| tagesbericht_vertretungsplan | 214 | 362 | 1742 |
| zwilling_kette_woche_lesen | 80 | 165 | 1670 |
| verlauf_seite_brut | 665 | 130 | 1634 |
| zwilling_meine_ablaeufe | 559 | 281 | 1612 |
| netz_schutz_einstufung | 144 | 373 | 1568 |
| zwilling_messung_lesen | 413 | 139 | 1464 |
| zwilling_katalog_stand | 93718 | 21 | 1381 |
| verlauf_nutzung | 4699 | 80 | 1329 |
| zwilling_ablauf_kontrolle | 482 | 546 | 1206 |
| netz_verantwortung_lesen | 2 | 1173 | 1183 |
| zwilling_szenario_vorschau | 4 | 574 | 1143 |
| netz_schritt_ende_meine | 643 | 185 | 1012 |
| n3_engpass_traeger | 185 | 458 | 963 |
| netz_profil_verteilung_uebernehmen | 2 | 577 | 943 |
| zwilling_vertretung_bis_lesen | 133 | 205 | 878 |
| zwilling_vorausblick_fakten | 479 | 266 | 604 |
| netz_profil_verteilung_lesen | 77 | 209 | 600 |
| tagesbericht_lesen | 5589 | 46 | 520 |
| tagesbericht_vertretung_lesen | 661 | 59 | 485 |
| zwilling_vorwarnung_melden | 479 | 136 | 474 |
| tagesbericht_vorrat_ruhe | 8212 | 38 | 462 |
| zwilling_eine_hand_lesen | 4 | 196 | 455 |
| verlauf_richtigstellungen | 1221 | 84 | 408 |
| netz_cockpit_teil | 68 | 135 | 405 |
| zwilling_stufe5_lesen | 4 | 304 | 398 |
| zwilling_messung_stunden_setzen | 336 | 43 | 391 |
| zwilling_messung_ln_stufen | 179 | 60 | 333 |
| tagesbericht_fristen_lesen | 386 | 41 | 321 |
| tagesbericht_draehte_lesen | 84 | 98 | 313 |
| tagesbericht_ablaeufe_lesen | 207 | 45 | 312 |
| zwilling_schutz_regler_lesen | 671 | 37 | 307 |
| n3_traeger_ohne_recht | 234 | 85 | 299 |
| client_fehler_uebersicht | 273 | 66 | 290 |
| tagesbericht_stand | 99 | 43 | 286 |
| n3_ereignis_starts_lesen | 356 | 59 | 280 |
| zwilling_glocke_ziele | 440 | 33 | 274 |
| tagesbericht_gf_punkte_offen | 182 | 69 | 250 |
| zwilling_regler_ziel | 221 | 118 | 249 |
