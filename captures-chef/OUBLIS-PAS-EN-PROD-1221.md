# Tout ce qui est programmé mais pas en production — relevé COORD2, 21.12.2026 ~00:00 (Berlin)

Production comparée : 053f28f7a9 (index-ma-jdwo5.js). 6 890 branches lues, 2 539 pas entièrement en prod ; une fonction = une fiche de clé (docs/schalter).

## A. Prêts, oubliés par COORD2 (ma faute) — À POSER MAINTENANT
- concept-v2-lv-ursache-1220.md — branche c3/v2-lv-ursache-1220 — HOTFIX PROD (PRÊT C3, n°105 lot 20, remplace e88459e370)
- fix-planspiel-innen-meldungen-1220.md — branche c3/p-innen-meldungen-1220 — HOTFIX PROD (PRÊT C3, n°102 L2+L3, remplace 1a461edcb9)
- fix-v2-neubewerten-einheit-1220.md — branche c3/v2-neubewerten-einheit-1220 — HOTFIX PROD (PRÊT C3, n°105 lot 6, remplace 8b28fc62f4)

## B. Prêts avec base de données, en file (livrés aujourd'hui) — À POSER MAINTENANT
- concept-v2-dossier-mehrere-auftraege-1220.md — branche c3/concept-dossier-mehrere-1220 — PRÊT (concept lot 14, contient le lot 13, migration à poser)
- concept-v2-dossier-phasen-1220.md — branche c3/concept-dossier-mehrere-1220 — PRÊT (concept lot 14, contient le lot 13, migration à poser)
- concept-v2-sicht-audit-1220.md — branche c3/concept-sicht-audit-1220 — PRÊT (concept lot 17, migration à poser)
- concept-v2-sicht-baustelle-1220.md — branche c3/concept-sicht-baustelle-1220 — prod (lot 18 ; migration COORD2 avant AN)
- concept-v2-sicht-kanal-1220.md — branche c3/concept-sicht-kanal-1220 — prod (lot 19 ; avec le 18)
- fix-n91-euro-texte-1220.md — branche c3/n91-euro-1220 — prod (hotfix n91 ; écart option A à trancher par COORD2)
- fix-v2-ja-veraltet-1220.md — branche c3/fix-ja-veraltet-1220 — PRÊT (concept lot 15, migration à poser)

## C. Programmés depuis plus d'une semaine, JAMAIS posés ni classés (clé absente du code prod)
- 2026-11-11 — verwaltung:ad4_urlaub_anteilig — branche m2/verwaltung-ad4-prorata-1111
- 2026-11-12 — verwaltung:av12_board_monat_zu — branche m2/fix-verw-2-1111
- 2026-11-13 — abschluss:durchfuehrung_sperre — branche m2/a2-partiels-mineures-1113
- 2026-11-13 — abschluss:grund_pflicht — branche m2/a2-partiels-mineures-1113
- 2026-11-13 — abschluss:nach_monatsende — branche m2/a2-partiels-mineures-1113
- 2026-11-14 — plan:duplikat_lesung_streng — branche m3/t42-plan-a-1114
- 2026-11-14 — verwaltung:schulung_datum_und_avisfolge — branche m5/t41-vw06-1114
- 2026-11-19 — zeit:ist_bestreiten_1119 — branche m6/hf-oublis-ob01-appjsx-1119
- 2026-11-21 — mitteilungen:loeschen_glocke_1121 — branche m8/nuit-mitteilung-loeschen-glocke-1121
- 2026-11-21 — netz:lese_reprise_einmal_1121 — branche m6/pile-v8f-1121
- 2026-11-22 — bestaetigung:gehalten_sie_1122 — branche m3/hf-gehalten-sie-1122
- 2026-11-23 — fahrgemeinschaft:d3_23_1123 — branche m3/w10-606-d323-1123
- 2026-11-23 — unterkunft:d3_05_1123 — branche m3/w10-606-d305-1123
- 2026-11-23 — unterkunft:d3_04_1123 — branche m3/w12-606-d304-1123

## D. Programmés cette semaine, jamais posés ni classés (clé absente du code prod)
- 2026-12-18 — concept:v2_ecran_warum_1218 — branche reprise/v2-warum-1218
- 2026-12-19 — concept:v2_alarm_vorrang_1219 — branche reprise/c2-corrige-delta-n-1219
- 2026-12-19 — fix:bestand_aus_bewegungen_1219 — branche c3/bestand-bewegung-1219
- 2026-12-19 — fix:planspiel_demo_netzverlauf_1219 — branche reprise/rouges-demo-netzverlauf-1219
- 2026-12-19 — fix:v2_experte_ohne_codes_1219 — branche c3/experte-codes-1219
- 2026-12-19 — fix:v2_graph_uk_id_1219 — branche reprise/c2-corrige-delta-n-1219b
- 2026-12-19 — perf:huelle_ohne_pont_1219 — branche reprise/c2-langsam-geteilt-1219
- 2026-12-19 — perf:zwilling_vorrang_1219 — branche reprise/zwilling-vorrang-1219
- 2026-12-20 — concept:v2_unterkunft_storno_1220 — branche c3/concept-unterkunft-storno-1220
- 2026-12-20 — fix:gf_cockpit_schnell_1220 — branche c3/gf-cockpit-schnell-1220
- 2026-12-20 — fix:v2_lage_schnell2_1220 — branche c3/v2-lage-schnell2-1220

## E. Dans le code de prod mais pas allumées — fiche « Empfehlung: an » (17)
- bestaetigung:erinnerung_ep_server
- concept:v2_audit_reste_1219
- concept:v2_domaenen_alle_1219
- concept:v2_fristen_fragil_1219
- concept:v2_projekte_deckel_1219
- dokumente:fristen_server
- fix:projekte_kein_falsches_gruen_1219
- ln:unterschrift_server
- ma:status_ehrlich
- plan:woche_jahr_garde
- planung:arbzg_ausnahme_gf
- push:abo_erinnerung
- unterkunft:fristen_server
- unterweisung:fristen_server
- v2:schalter_gemerkt
- vernetzung:luecken_
- vernetzung:wirkung_

## F. Dans le code de prod, pas allumées, fiche « aus » ou sans recommandation (53)
- app:stammdaten (?)
- audit:parcours_gefuehrt (?)
- autopilot:geld_1214 (?)
- bestaetigung:zellname_fiche_1121 (?)
- concept:geplant_im_band_1214 (aus)
- concept:v2_audit_zwilling_1218 (aus)
- concept:v2_buero_listen_1219 (aus)
- concept:v2_erinnerung_sofort_1218 (aus)
- concept:v2_events_factures_1219 (aus)
- d8:arbzg_zeilen (?)
- db:pflichten (?)
- dokumente:blob (?)
- ecrire:direkt_part (?)
- fix:ma_suche_ersatz_1218 (aus)
- fix:rollen_recht_1219 (aus)
- hotfix:entlasten_1215 (aus)
- komm:antraege_ansicht (?)
- kvs:dispomsgs (?)
- ln:anforderung_schliessen (?)
- ln:dossier_monatssperre (?)
- ln:ordre_entscheid_ln (?)
- netz:qe_saisie_1202 (aus)
- netz:testmodus_1201 (aus)
- notifications:purge_gelesen_1216 (aus)
- perf:huelle_leitstand_1123 (aus)
- perf:vendor_export_1216 (aus)
- plan:treffpunkt_nur_uk_kraft (?)
- planspiel:innen_projekte_1218 (?)
- planspiel:quartier_autopilot_1218 (?)
- planung:arbzg_nacht (?)
- planung:lokaler_flag_nur_ohne_team (?)
- planung:vertrag_kontingent_sperre_1119 (?)
- projekte:nachtrag_teilbetrag_1204 (?)
- rechte:gesundheit_lesen_katalog_1122 (?)
- rollen:loehne_nur_saetze_lesen (?)
- smart:bilanz_luecke (?)
- state:dokumente (?)
- state:fuelreq (?)
- state:fuelreq.belege (?)
- state:fuelreq.chats (?)
- state:koordination (?)
- statistik:regeln_lesen (?)
- t24:rejeu (?)
- tagesbericht:aufbewahrung_loeschen (?)
- tagesbericht:datenschutz (?)
- ui:responsive_gesamt (?)
- v2:outbox_idb (aus)
- verwaltung:av02_bestandsschutz_erneuerung (?)
- verwaltung:av17_schulung_monat_zu (?)
- verwaltung:urlaub_saisie_fest (?)
- wirtschaft:marge_rechnung (?)
- zeit:zf_mineurs (?)
- zwilling:material_klassement_1213 (aus)

## G. Refusés par le Chef (restent éteints)
- Projekte (toutes les clés), modifications de la paie, concept:v2_audit_zwilling_1218, concept:v2_audit_reste_1219 (jamais).
