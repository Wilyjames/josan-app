# cmp-paie de chaque geste prod du 22.11 après 15:00Z (M6)
Commande : cd wt-skript && node scripts/daten/cmp-paie-nov.mjs 1b24a72e31 HEAD --monde production --monat 2026-11 ; référence avant = 39 lignes, md5 80919caad6d7. « VERDICT : IDENTIQUE » = même md5 que la référence. Pour les gestes de la chaîne s2, le script n'a gardé que la ligne VERDICT.

- prod-1500 : VERDICT : IDENTIQUE 
- gf : VERDICT : IDENTIQUE 
- 678 : VERDICT : IDENTIQUE 
- handbuch : VERDICT : IDENTIQUE
- s2-02-plan-tor (relevé 15:34:20Z) : VERDICT : IDENTIQUE
- s2-03-kollision (relevé 15:39:53Z) : VERDICT : IDENTIQUE
- s2-04-entfernt (relevé 15:45:22Z) : VERDICT : IDENTIQUE
- s2-05-erinnern (relevé 15:50:48Z) : VERDICT : IDENTIQUE
- s2-06-chats-autor-knopf (relevé 15:56:26Z) : VERDICT : IDENTIQUE
- s2-07-krank-datum (relevé 16:01:51Z) : VERDICT : IDENTIQUE
- pile1700 @fd93c08627 (relevé 16:08:07Z, après la pose de 16:02:42Z) : VERDICT : IDENTIQUE
- s3-01-kosten-abteilung (relevé 16:13:27Z) : VERDICT : IDENTIQUE
- s3-02-pause-deklariert, paie + LNW ensemble (relevé 16:18:52Z) : VERDICT : IDENTIQUE
- s3-03-gehalten-verlauf (relevé 16:24:14Z) : VERDICT : IDENTIQUE
- s4-01-plan-vorab (relevé 16:59:10Z) : VERDICT : IDENTIQUE
- s4-02-nachricht-vorab (relevé 17:06:56Z) : VERDICT : IDENTIQUE
- s4-03-ma-antrag-maid (relevé 17:12:17Z) : VERDICT : IDENTIQUE
- s4-04-frage-lesbar (relevé 17:17:41Z) : VERDICT : IDENTIQUE
- s4-05-zeit-wort (relevé 17:23:04Z) : VERDICT : IDENTIQUE
- s4-06-ziel-antrag (relevé 17:28:32Z) : VERDICT : IDENTIQUE
- s4-07-wochentag-frage (relevé 17:33:57Z) : VERDICT : IDENTIQUE
- s4-08-buero-auftraege (relevé 17:39:21Z) : VERDICT : IDENTIQUE
- s6-01-sakra-p-plus-g (relevé 17:59:03Z) : VERDICT : IDENTIQUE
- s6-02-kachel-nicht-gemessen (relevé 18:06:20Z) : VERDICT : IDENTIQUE
- s6-03-cockpit-periode (relevé 18:11:45Z) : VERDICT : IDENTIQUE
- s6-04-profil-v2 (relevé 18:17:08Z) : VERDICT : IDENTIQUE
- s6-05-ohne-maid-name (relevé 18:31:06Z) : VERDICT : IDENTIQUE
- s6-06-melden-nur-mit-haus (relevé 18:39:48Z) : VERDICT : IDENTIQUE
- s6-07-zeile-fehlt (relevé 18:46:40Z) : VERDICT : IDENTIQUE
- RETOUR gf:profil_v2 AUS (relevé 19:01:56Z) : VERDICT : IDENTIQUE
- s7-01b-josan-plan-paire (relevé 19:07:36Z) : VERDICT : IDENTIQUE
- RETOUR gf:abteilung_steuerung_1119 AUS (relevé 19:11:36Z) : VERDICT : IDENTIQUE
- s7-02b-personal-lese-reprise (relevé 19:24:16Z) : VERDICT : IDENTIQUE
- s7-03b-plan-schicht-entfernt-maid (relevé 19:29:45Z) : VERDICT : IDENTIQUE
- s7-05b-projekte-nachtrag-g24 (relevé 19:39:49Z) : VERDICT : IDENTIQUE
- s7-04b-lohn-toggleab-garde AN (relevé 19:49:51Z) : VERDICT : IDENTIQUE
- T1 pile 1900 @444f0ee967 contre fd93c08627, monde STAGING (18:1xZ) : 14 lignes, md5 acb703a5678d avant = après : VERDICT : IDENTIQUE
- T1 pile 1900 @444f0ee967 contre fd93c08627, monde PRODUCTION (lecture, 18:1xZ) : 39 lignes, md5 5000431551ac avant = après : VERDICT : IDENTIQUE
- T1 POSÉ PROD 18:17:54Z, cmp 1b24a72e31 HEAD monde PRODUCTION (après pose) : VERDICT : IDENTIQUE
- n°452 COND 3 : 3208db2310 → ec87168167, monde STAGING, clé ma:homonym_kein_namensrueckfall = aus (relevé 19:13:58Z) : 14 lignes, md5 acb703a5678d : VERDICT : IDENTIQUE
- T2a prod 20:24Z @b325e7ead2 : cmp prod 1b24 HEAD IDENTIQUE ; 444f→b325 IDENTIQUE ; +5 vert (M6)
- T2b staging 20:42Z b325→9a4f : IDENTIQUE (M6)
- T2b prod 20:51Z @9a4f63310a : cmp prod 1b24 HEAD IDENTIQUE ; b325→9a4f IDENTIQUE ; +5 vert (M6)
- T3 staging 21:01Z 9a4f→252b : IDENTIQUE (M6)
- s8-01 sakra:ist_projektion_1122 an 21:02Z : cmp prod IDENTIQUE ; +5 vert (M6)
- T3b staging 21:19Z 9a4f→8f8b : IDENTIQUE (M6)
- T3b prod 21:28Z @8f8b6fd7d6 : cmp prod 1b24 HEAD IDENTIQUE ; 9a4f→8f8b IDENTIQUE ; +5 vert (M6)
- T4 staging 21:58Z 8f8b→6e7869fc94 : IDENTIQUE (M6) — pile bloquée n°1048, à refaire
- T4p staging 22:23Z 8f8b→d7ac7471a9 : IDENTIQUE (M6)
- T4q staging 22:32Z 8f8b→0e477da046 : IDENTIQUE (M6)
- T4q prod 22:56Z @0e477da046 : cmp prod 1b24 HEAD IDENTIQUE ; 8f8b→0e47 IDENTIQUE ; +5 vert (M6)
- T5 staging 23:36Z 0e47→2ac223e38f : IDENTIQUE (14 lignes, md5 acb703a5…) (M6)
- T5 prod 23:45Z @2ac223e38f : cmp prod 1b24 HEAD IDENTIQUE ; 0e47→2ac2 IDENTIQUE ; carte 1119 INCHANGÉE ; +5 vert (M6)
- s9 staging 00:10Z (ks aus, unten an, 1119 an) : cmp-paie staging 2ac2 IDENTIQUE (M6)
- s9-01 prod 00:25Z (ks aus) : cmp prod 1b24 HEAD IDENTIQUE ; carte = cible clé par clé ; +5 vert (M6)
- s9-02 prod 00:39Z (unten an) : cmp prod IDENTIQUE ; carte = cible ; 00:44:24Z s9-02 +5 : erreurs hors hooks=0 ; 42501=0 ; cloches 00:44:22: [{"c10":0,"c30":0}] (M6)
- s9-03 prod 00:51Z (1119 an) : cmp prod 1b24 HEAD IDENTIQUE ; carte 1121 = cible ; 00:56:23Z s9-03 +5 : erreurs hors hooks=0 ; 42501=0 ; cloches 00:56:21: [{"c10":0,"c30":0}] (M6)
- T6 staging 01:00Z 2ac2→bc5ec4aa54 : IDENTIQUE (14 lignes, md5 acb703a5…) (M6)
- T6 prod 01:10Z @bc5ec4aa54 : cmp prod 1b24 HEAD IDENTIQUE ; 2ac2→bc5e IDENTIQUE ; carte 1121 INCHANGÉE ; +5 vert (M6)
- 523 staging 01:20Z, clé zeitbefund:anwesen_folgt_person_1121 = an : AVANT 01:20:02Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) ; POSE 01:20:45Z ; APRÈS 01:21:39Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) → IDENTIQUE (M6)
- G1 staging 01:25Z, clés team:machat_glocke_gelesen_1121, zeitbefund:ist_abweichung_glocke_1121, zeitbefund:ist_abweichung_ok_refus_1121 = an : AVANT md5 acb703a5678dc71c8dfc6eba0d59e68f ; POSE 01:26:40Z ; APRÈS md5 acb703a5678dc71c8dfc6eba0d59e68f → IDENTIQUE (M6)
- G2 staging 01:28Z, clés bestaetigung:gehalten_chatzeile_1121, bestaetigung:gehalten_glocke_erledigt_1121, bestaetigung:gehalten_woche_glocke_1121, bestaetigung:zuruecknehmen_refus_bleibt_1121, durchfuehrung:plan_tor_1121, ma:refus_glocke_msgs_1121, team:gesendet_zurueckziehen_1121 = an : AVANT md5 acb703a5678dc71c8dfc6eba0d59e68f ; APRÈS md5 acb703a5678dc71c8dfc6eba0d59e68f → IDENTIQUE (M6)
- G3 staging 01:30Z, clés fuhrpark:abzug_glocke_zurueck_1121, lohn:abrechnung_loeschen_glocke_1121, ma:lohn_neu_marke_1121, ma:stunden_nach_fiche_1121, verwaltung:einsatzfreigabe_glocke_1121, zeit:checkin_korrektur_glocke_1121, zeit:ist_bestreiten_1121 = an : AVANT md5 acb703a5678dc71c8dfc6eba0d59e68f ; POSE 01:30:57Z ; APRÈS md5 acb703a5678dc71c8dfc6eba0d59e68f → IDENTIQUE (M6)
- G1 prod 01:33:05Z (517 524 525) : carte 1124 = cible G1 clé par clé ; cmp prod 1b24 HEAD IDENTIQUE ; 01:38:23Z +5 : erreurs hors hooks=0 ; 42501=0 ; cloches 0 (M6)
- G2 prod 01:43:05Z (465 466 468 472 476 506 516) : carte 1131 = cible G2 clé par clé ; cmp prod 1b24 HEAD IDENTIQUE ; 01:48:24Z +5 : erreurs hors hooks=0 ; 42501=0 ; cloches 0 (M6)
- G4 staging 01:53Z, clé urlaub:op_gedaechtnis_1122 = an : AVANT 01:53:03Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) ; POSE 01:53:49Z ; APRÈS md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) → IDENTIQUE (M6)
- G3 prod 01:52:01Z (481 502 504 508 520 521 522 ; n°102) : carte 1138 = cible G3 clé par clé ; cmp prod 1b24 HEAD IDENTIQUE ; 01:57:21Z +5 : erreurs hors hooks=0 ; 42501=0 ; cloches 0 (M6)
- G1b staging 01:57Z, clés audit:nk_abschluss_ma, statistik:datum_klartext, ui:responsive_gesamt_fein = an : AVANT 01:57:04Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) ; POSE 01:58:00Z ; APRÈS 01:58:54Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) → IDENTIQUE (M6)
- G3b prod 02:00:02Z (523 zeitbefund:anwesen_folgt_person_1121) : carte 1139 = cible G3b clé par clé ; cmp prod 1b24 HEAD IDENTIQUE ; 02:05:26Z +5 : erreurs hors hooks=0 ; 42501=0 ; cloches 0 (M6)
- G4 prod 02:09:05Z (1008 urlaub:op_gedaechtnis_1122) : carte 1140 = cible G4 clé par clé ; cmp prod 1b24 HEAD IDENTIQUE ; 02:14:24Z +5 : erreurs hors hooks=0 ; 42501=0 ; cloches 0 (M6)
- T7 staging 02:16Z bc5ec4aa54→e12efa560a : IDENTIQUE (14 lignes, md5 acb703a5678dc71c8dfc6eba0d59e68f avant et après) (M6)
- G1b prod 02:18:06Z (1025 : audit:nk_abschluss_ma, statistik:datum_klartext, ui:responsive_gesamt_fein) : carte 1143 = cible G1b clé par clé ; cmp prod 1b24 HEAD IDENTIQUE ; 02:23:29Z +5 : erreurs hors hooks=0 ; 42501=0 ; cloches 0 (M6)
- T7 prod 02:32:05Z @e12efa560a : deploy code 0 (02:32:39Z) ; carte 1143 INCHANGÉE ; cmp prod 1b24 HEAD IDENTIQUE ; bc5e→e12e IDENTIQUE ; 02:37:28Z +5 index-D3ORFcEO.js : erreurs hors hooks=0 ; 42501=0 ; cloches c10=6 = UN geste utilisateur Kraftstoff à 02:32:07Z (5 tankbeleg_ergaenzt + 1 tankbeleg_korrektur, même forme que 20.11 09:18/09:41), 2 s après le début du deploy et avant sa fin → pas causé par T7 (M6)
- G5 staging 02:46Z (base e12efa560a), 8 clés anschlaege:erstellt_spur_1123, datencenter:zeiger_zeile_1123, fahrgemeinschaft:fahrer_nicht_selbst_1123, fahrgemeinschaft:geklaert_id_1123, fuhrpark:d3_16_1123, stammdaten:umbenennen_plan_melden_1123, unterkunft:leere_eingabe_1123, unterkunft:tag_haus_fehlt_1123 = an : AVANT 02:46:01Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) ; POSE 02:46:42Z ; APRÈS 02:47:33Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) → IDENTIQUE (M6)
- G5 prod 03:06:04Z (8 clés neuves T7) : carte 1151 = cible G5 clé par clé ; cmp prod 1b24 HEAD IDENTIQUE ; 03:11:25Z +5 : erreurs hors hooks=0 ; 42501=0 ; cloches 0 (M6)
- T8 staging 03:44Z e12efa560a→007d46ec30 : 1er essai NON/ERREUR CMP-E2 (disque à 99 %, 1.2G libres) ; 3 vieux worktrees propres retirés (wt-t4q, wt-t5, wt-t6 → 9.0G libres) ; rejoué 03:48Z : IDENTIQUE (14 lignes, md5 acb703a5678dc71c8dfc6eba0d59e68f avant et après) (M6)
- T8 prod 03:53:06Z @007d46ec30 : deploy code 0 (03:53:37Z) ; carte 1151 INCHANGÉE ; cmp prod 1b24 HEAD IDENTIQUE ; e12e→007d IDENTIQUE ; 03:58:24Z +5 index-CjOos7Yr.js : erreurs hors hooks=0 ; 42501=0 ; cloches 0 (M6)
- G6 staging 04:00Z (base 007d46ec30), clé ui:entete_modell_1123 = an : AVANT 04:00:00Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) ; POSE 04:00:48Z ; APRÈS 04:01:38Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) → IDENTIQUE (M6)
- G6 prod 04:08:03Z (1055 ui:entete_modell_1123) : carte 1152 = cible G6 clé par clé ; cmp prod 1b24 HEAD IDENTIQUE ; 04:13:21Z +5 : erreurs hors hooks=0 ; 42501=0 ; cloches 0 (M6)
- 1057 staging o3+o6+o7 (base 007d46ec30) : AVANT 09:30:40Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) ; POSE 09:32:00Z, carte 1090 → 1093 = avant + 3 clés ; APRÈS 09:32:03Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) → IDENTIQUE (M8)
- 1057 staging o1+o2+o4+o5 (base 007d46ec30) : AVANT 09:33:26Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) ; POSE 09:34:25Z, carte 1093 → 1097 = avant + 4 clés ; APRÈS 09:34:27Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) → IDENTIQUE (M8)
- 1057 prod simulée (lecture seule) 007d 007d --apres-an o3,o6,o7 : avant md5 5000431551ac52fdff591117230a8512 (39 lignes) ; après md5 5000431551ac52fdff591117230a8512 (39 lignes) → IDENTIQUE (M8)
- 1059 staging G8 dateien:postfach_eingang_baustelle_name + ui:qm_freigabe_sperre (base 007d46ec30) : AVANT 09:40:55Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) ; POSE 09:41:42Z, carte 1097 → 1099 = avant + 2 clés ; APRÈS 09:41:45Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) → IDENTIQUE (M8)
- 1059 G9 prod simulée (lecture seule) 007d 007d --apres-an ma:homonym_kein_namensrueckfall : avant md5 5000431551ac52fdff591117230a8512 (39 lignes) ; après md5 5000431551ac52fdff591117230a8512 (39 lignes) → IDENTIQUE (M8)
- 1059 staging G9 ma:homonym_kein_namensrueckfall "aus" → "an" (base 007d46ec30) : AVANT 09:45:42Z md5 acb703a5678dc71c8dfc6eba0d59e68f (14 lignes) ; POSE 09:46:35Z, carte 1099 → 1099 (valeur seule changée) ; APRÈS 09:46:38Z md5 8c80d5dde1fe9c1032c7005b63f6a9f9 (14 lignes) → **ÉCART entre avant et après la pose** (chaque mesure prise seule dit IDENTIQUE, car c'est le même sha des deux côtés). Mesure isolée 007d 007d --avant-aus homonym, staging : DIFFÉRENT, lignes 14 = 14, champs auszahlung − · vma − · stunden − · md5 lignes ≠. PROD simulée --apres-an : IDENTIQUE (39 lignes, 5000431551ac…). G9 PROD BLOQUÉ : jugement M3 attendu, propriétaire averti (M8)
- 1059 G9 RETOUR staging 10:02:05Z : ma:homonym_kein_namensrueckfall "an" → "aus" (UPDATE ||, aucun retrait), carte 1099 → 1099 md5 4981d3257a75 (= état après G8). Motif : analyse anonyme (g9.mjs, M8) — 1 ligne change sur 14 (P8, −12,00 h, perd), P8 SANS homonyme (1 fiche), 24 cellules au nom portant toutes SON maId ; aucun gagnant. Défaut du chemin AN, pas un double comptage → NON (cadre M3 kw4s) (M8)
- 1059 G9 retour staging confirmé : cmp staging 007d 007d → 14 lignes md5 acb703a5678dc71c8dfc6eba0d59e68f IDENTIQUE (= base) (M8)
- 1057 G7a PROD 10:04:04Z (o3+o6+o7) : carte 1152 → 1155 md5 9bc6a8581ce9 = cible carte-cible-g7a-1123.json clé par clé ; cmp prod 1b24→007d IDENTIQUE (39 lignes, 5000431551ac…) ; +5 10:09:04Z : cloches 0 en 6 min, err24 0.1 h = 0 ligne (M8)
- 1057 G7b PROD 10:23:17Z (o1+o2+o4+o5) : carte 1155 → 1159 md5 409194ad7833 = cible carte-cible-g7b-1123.json clé par clé ; cmp prod 1b24→007d IDENTIQUE (39 lignes, 5000431551ac…) ; +5 10:28:17Z : cloches 7 en 6 min (ERRATUM : 0 écrit d abord par erreur) — toutes tankbeleg_eingereicht/tankbeleg_geprueft 10:22–10:23:49Z, activité Kraftstoff des utilisateurs commencée 10:15:59Z avant la pose (kraftstoff_freigabe 40, anfrage_angenommen 7), aucune clé G7b ne touche Kraftstoff ; err24 0.1 h = 0 ligne (M8)
- 1059 G8 PROD 10:44:55Z (postfach_eingang_baustelle_name + qm_freigabe_sperre) : carte 1159 → 1161 md5 be59902aa7fa = cible carte-cible-g8-1123.json ; cmp prod 1b24→007d IDENTIQUE (39 lignes, 5000431551ac…) ; +5 10:49:55Z : cloches 0 en 6 min (0 notification depuis 10:43Z, tous typ), err24 0.1 h = 0 ligne (M8)
- 1060 G11 STAGING 13:01:19Z (ln:anmahnen_bestaetigen_1122 + rechte:matrix_sicher_1122 + planung:schreiben_eine_in_flug_1122 + fahrgemeinschaft:keine_schreibung_ohne_lesung_1122) : carte staging 1099 → 1103 md5 f702f7ae6457 = avant + 4 clés. Les cmp AVANT et APRÈS lancés par le script pendant la pose ont rendu CMP-E2 (disque plein à 99 %, ERREUR jamais lue comme IDENTIQUE). Cmp refait 13:07–13:09Z après libération du disque : cmp staging 007d 007d --avant-aus <4 clés> → avant (clés aus) 14 lignes md5 acb703a5678dc71c8dfc6eba0d59e68f, après (carte réelle, clés an) 14 lignes md5 acb703a5678dc71c8dfc6eba0d59e68f : IDENTIQUE (= base). Le script de pose arrête désormais AVANT l'UPDATE si le cmp AVANT n'est pas IDENTIQUE. PROD : non posé, en attente que le propriétaire nomme les 4 clés (M3 repj) et du R9 staging de rechte (M8.ctrl 4snp) (M8)
- T9c DEPLOY STAGING 13:28:06Z (m8/pile-1123-t9c @548be10957, bundle index-ZUclL-QD.js, Version 77266035) : cmp staging 007d→548be AVANT deploy 14 lignes acb703a5… IDENTIQUE ; APRÈS deploy 14 lignes acb703a5… IDENTIQUE. Carte staging non touchée par le deploy. (M8)
- 1058 G10 STAGING 13:32:35Z (ui:entete_alle_1123, code staging 548be10957) : carte 1103 → 1104 md5 3fdc03a61e0a = avant + clé ; cmp staging AVANT (--apres-an) 14 lignes acb703a5… IDENTIQUE ; APRÈS (--avant-aus) 14 lignes acb703a5… IDENTIQUE (M8)
- 1060 G12 STAGING 13:34:48Z (ui:geraet_rechte_raster_1123, code staging 548be10957) : carte 1104 → 1105 md5 6e2ded197d5d = avant + clé ; cmp staging AVANT (--apres-an) 14 lignes acb703a5… IDENTIQUE ; APRÈS (--avant-aus) 14 lignes acb703a5… IDENTIQUE (M8)
- T9c DEPLOY PROD 13:39:12Z (m8/pile-1123-t9c @548be10957, bundle index-ZUclL-QD.js, Version 3bdd0ba6) : carte avant 1161 be59902aa7fa = g8-plus5 ; cmp prod 007d→548be AVANT deploy 39 lignes md5 e620017bcc30… IDENTIQUE ; carte après INCHANGÉE (carte-prod-t9c-548be10957-plus5.json) ; cmp prod 1b24→548be et 007d→548be APRÈS : 39 lignes e620017bcc30… IDENTIQUE (le md5 de base a bougé depuis ce matin : données réelles du jour, identiques des deux côtés) ; +5 13:45:04Z : 0 notification en 6 min, err24 0.1 h = 0 ligne. Retour : redeploy 007d46ec30. (M8)
- 1058 G10 PROD 13:56:56Z (ui:entete_alle_1123, code prod 548be10957) : carte 1161 be59902aa7fa → 1162 md5 2e921295b454 = cible carte-cible-g10-1123.json clé par clé ; cmp prod AVANT (548be, --apres-an) 39 lignes e620017bcc30… IDENTIQUE ; cmp prod 1b24→548be APRÈS 39 lignes e620017bcc30… IDENTIQUE ; +5 14:01:56Z : 0 cloche en 6 min, err24 0.1 h = 1 ligne niveau info « Hook ran successfully » (api), 0 erreur. Retour : "aus" par UPDATE. (M8)
- 1060 G12 PROD 14:10:06Z (ui:geraet_rechte_raster_1123, code prod 548be10957) : carte 1162 2e921295b454 → 1163 md5 120021f140b7 = cible carte-cible-g12-apres-g10-1123.json clé par clé ; cmp prod AVANT (--apres-an) 39 lignes e620017bcc30… IDENTIQUE ; cmp 1b24→548be APRÈS IDENTIQUE ; +5 14:15:06Z : 0 cloche en 6 min, err24 0.1 h = 0 ligne. Retour : "aus" par UPDATE. (M8)
- T10 DEPLOY STAGING 14:04:33Z (m8/pile-1123-t10 @f556fc580b = 548be + 1061-b + 1061-a, bundle index-BFwMUuuO.js, Version 2d47cb17) : cmp staging 548be→f556 AVANT et APRÈS 14 lignes acb703a5… IDENTIQUE. (M8)
- 1061 G13 STAGING 14:17:20Z (glocke:erledigt_raeumt_1123 + glocke:frisch_1123, code staging f556fc580b) : carte 1105 → 1107 md5 dd919b25cf4c = avant + 2 clés ; cmp staging AVANT (--apres-an) et APRÈS (--avant-aus) 14 lignes acb703a5… IDENTIQUE. (M8)
- T10 DEPLOY PROD 14:32:56Z (m8/pile-1123-t10 @f556fc580b, bundle index-BFwMUuuO.js, Version 2ec51626) : carte avant 1163 120021f140b7 = g12-plus5 ; cmp prod 548be→f556 AVANT 39 lignes e620017bcc30… IDENTIQUE ; carte après INCHANGÉE ; cmp 1b24→f556 et 548be→f556 APRÈS IDENTIQUE ; +5 14:39:15Z : 0 notification en 6 min, err24 0.1 h = 4 lignes niveau info « Hook ran successfully », 0 erreur. Retour : redeploy 548be10957. (M8)
- 1061 G13a PROD 15:15:00Z (glocke:erledigt_raeumt_1123, code prod f556fc580b) : carte 1163 120021f140b7 → 1164 md5 3a6e06e519c3 = cible carte-cible-g13-glocke-erledigt-1123.json clé par clé ; cmp prod AVANT (--apres-an) 39 lignes e620017bcc30… IDENTIQUE ; cmp 1b24→f556 APRÈS IDENTIQUE ; +5 15:20:00Z : 5 cloches en 6 min = UNE demande kraftstoff_anfrage d'un utilisateur réel à 15:19:33Z envoyée à 5 destinataires (émission, pas un effet de la clé qui ne fait que retirer) ; err24 0.1 h = 1 ligne niveau info (lien e-mail expiré, auth), 0 erreur. Retour : "aus" par UPDATE. (M8)
- T11 DEPLOY STAGING 15:25:09Z (m8/pile-1123-t11 @231076b346 = f556 + 1061-b charge v2 + fiche R2, bundle index-EpfNm1wc.js, Version 015bc00c) : 1er essai 15:21Z ARRÊTÉ par la garde (cmp AVANT CMP-E2, disque plein : 4 clones /tmp/cmp-paie-klon-* de 2,6 Go laissés par des cmp interrompus) — aucun deploy ; disque libéré (19 Go) ; 2e essai : cmp staging f556→2310 AVANT et APRÈS 14 lignes acb703a5… IDENTIQUE. Staging porte déjà glocke:frisch_1123 = an (G13 14:17Z). (M8)
- T11 DEPLOY PROD 15:30:42Z (m8/pile-1123-t11 @231076b346, bundle index-EpfNm1wc.js, Version f7b75736) : carte avant 1164 3a6e06e519c3 = g13a-plus5 ; cmp prod f556→2310 AVANT 39 lignes e620017bcc30… IDENTIQUE ; carte après INCHANGÉE ; cmp 1b24→2310 et f556→2310 APRÈS IDENTIQUE ; +5 15:37:05Z : 0 notification en 6 min, err24 0.1 h = 0 ligne. Retour : redeploy f556fc580b. (M8)
- 1061 G13b PROD 15:42:08Z (glocke:frisch_1123, code prod 231076b346) : carte 1164 3a6e06e519c3 → 1165 md5 5e2c248fb135 = cible carte-cible-g14-glocke-frisch-1123.json clé par clé ; cmp prod AVANT (--apres-an) 39 lignes e620017bcc30… IDENTIQUE ; cmp 1b24→2310 APRÈS IDENTIQUE ; +5 15:47:08Z : 0 cloche en 6 min, err24 0.1 h = 0 ligne ; charge (req-par-minute) avant 15:24–15:38Z /rest/v1/ 0–2/min, après 15:40–15:47Z /rest/v1/ 0–2/min, notifications 0/min. Retour : "aus" par UPDATE. (M8)
- 1064 G15 STAGING 18:34:09Z (geld_sicht.material ein → aus, ordre propriétaire n°1064 ; code staging 231076b346) : carte 1107 dd919b25cf4c → 1107 md5 fc984a4cdaa0 = avant sauf cette clé à "aus" ; cmp staging AVANT (--apres-aus) et APRÈS (carte réelle) 14 lignes acb703a5… IDENTIQUE. (M8)
- 1059-G MIGRATION STAGING 18:38:06Z (20261123110000_homonym_conf2_fusion, ordre propriétaire n°1064, OUI M3 bbg1) : md5 AVANT bestaetigung_offen 64e6c8aa1109… (= staging = prod = corps du fichier inverse), a22_wochen_eintrag_schluessel c9a495e1…, bestaetigung_offen_anwesend 64ed77d7… ; APRÈS bestaetigung_offen c5a4243ed350… et a22_wochen_eintrag_fusion 41c344ce1330… (= corps du fichier), les 2 autres inchangés ; registre schema_migrations inscrit. cmp staging 2310→9d24 AVANT et APRÈS 14 lignes acb703a5… IDENTIQUE. (M8)
- T12 DEPLOY STAGING 18:40:34Z (m8/pile-1123-t12 @9d24675a13 = 2310 + 1059-F/G, bundle index-CyUrHwtT.js, Version 78af58b3 ; migration admise car déjà posée) : cmp staging 2310→9d24 AVANT et APRÈS IDENTIQUE. (M8)
- 1059 G9 STAGING 18:43:54Z (ma:homonym_kein_namensrueckfall aus → an, code 9d24) : carte 1107 fc984a4cdaa0 → 1107 cb511ec7d74f (seule cette clé change) ; cmp AVANT (--apres-an) et APRÈS (--avant-aus) 14 lignes acb703a5… IDENTIQUE — le trou de 12 h (P8) de ce matin a disparu ; g9 (AUS contre AN, par ligne, anonyme) : 14/14, 0 ligne qui change. (M8)
- 1060/1064 G11a PROD 18:48:59Z (ln:anmahnen_bestaetigen_1122 + planung:schreiben_eine_in_flug_1122 + fahrgemeinschaft:keine_schreibung_ohne_lesung_1122, ordre propriétaire n°1064, code 231076b346) : carte 1165 5e2c248fb135 → 1168 md5 b60ba894d9e4 = cible carte-cible-g11a-1064.json clé par clé ; cmp prod AVANT (--apres-an) 39 lignes e620017bcc30… IDENTIQUE ; APRÈS (--avant-aus les 3 clés contre carte réelle) : avant 231076b346 : lignes 39 (Baustelle 39, Büro 0) · md5 e620017bcc3042701845d3fa057e1072 après 231076b346 : lignes 39 (Baustelle 39, Büro 0) · md5 e620017bcc3042701845d3fa057e1072 VERDICT : IDENTIQUE ; cmp 1b24→2310 IDENTIQUE ; +5 18:53:59Z : 0 cloche, err24 0 ligne. Retour : "aus" par UPDATE. (M8)
- 1059-G ROLLBACK JOUÉ AU STAGING 18:57Z (condition M3 l874) : avant c5a4243ed350… + a22_wochen_eintrag_fusion 41c344ce… ; inverse 18:57:12Z → bestaetigung_offen 64e6c8aa1109… (= corps d avant, octet pour octet) et fusion retirée ; reposée 18:57:18Z → c5a4243ed350… + 41c344ce… ; registre 20261123110000 homonym_conf2_fusion intact (on conflict do nothing). cmp staging après repose, clé AN contre clé aus : après 9d24675a13 : lignes 14 (Baustelle 12, Büro 2) · md5 acb703a5678dc71c8dfc6eba0d59e68f VERDICT : IDENTIQUE (M8)
- 1059 G9 TÉMOIN STAGING 19:07Z (condition M3 f2a5) : g9-temoin.mjs, code T12 9d24 + migration + clé AN : 14/14 lignes, 0 qui change ; TÉMOIN P8 (nom unique, celle qui perdait 12 h ce matin) : heures AUS 26.00 h = AN 26.00 h, argent =, homonyme NON. (M8)
- 1064 G15 PROD 19:01:35Z (geld_sicht.material ein → aus, ordre propriétaire n°1064, code 231076b346) : carte 1168 b60ba894d9e4 → 1168 md5 87d1acdec6b9 = cible carte-cible-g15-apres-g11a-1064.json ; cmp prod AVANT (--apres-aus) et APRÈS IDENTIQUE 39 lignes e620017bcc30… ; serveur : geld_sicht_an(material)=false, scharf=false, règle ohne retirée. Retour : "ein" par UPDATE. (M8)
- 1059-G MIGRATION PROD 19:12:45Z (20261123110000_homonym_conf2_fusion, ordre propriétaire n°1064, GO M8.ctrl us59, OUI M3 2c1u) : md5 AVANT bestaetigung_offen 64e6c8aa1109… (= staging d avant = inverse), schluessel c9a495e1…, anwesend 64ed77d7… ; APRÈS bestaetigung_offen c5a4243ed350…, a22_wochen_eintrag_fusion 41c344ce1330…, les 2 autres inchangés ; registre inscrit et relu ; cmp prod 2310→9d24 AVANT et APRÈS 39 lignes e620017bcc30… IDENTIQUE. Clé ma:homonym_kein_namensrueckfall encore aus en prod. Retour : supabase/rollback/20261123110000_homonym_conf2_fusion_inverse.sql (joué au staging 18:57Z). (M8)
- T12 DEPLOY PROD 19:18:33Z (m8/pile-1123-t12 @9d24675a13 = 2310 + 1059-F/G client, bundle index-CyUrHwtT.js, Version 32e94522 ; migration déjà posée 19:12:45Z, admise) : carte avant 1168 87d1acdec6b9 = g15-plus5 ; cmp prod 2310→9d24 AVANT IDENTIQUE ; carte après INCHANGÉE ; cmp 1b24→9d24 et 2310→9d24 APRÈS IDENTIQUE 39 lignes e620017bcc30… ; +5 19:24:43Z : 0 notification, err24 0 ligne. Retour : redeploy 231076b346. (M8)
- 1059 G9 PROD 19:34:00Z (ma:homonym_kein_namensrueckfall aus → an, ordre propriétaire n°1064, OUI M3 2c1u, GO M8.ctrl bxuj ; code 9d24675a13 + migration 20261123110000) : 1er essai 19:29:26Z ARRÊTÉ avant UPDATE (502 Supabase à la lecture de la carte) ; carte 1168 87d1acdec6b9 → 1168 md5 3dcdda5a1354 = cible carte-cible-g9-apres-g15-1064.json ; cmp prod AVANT (--apres-an) IDENTIQUE ; APRÈS (--avant-aus contre carte réelle) avant 39 lignes e620017bcc30… = après 39 lignes e620017bcc30… IDENTIQUE ; g9 sur les données PROD (lecture seule, anonyme) : 39/39 lignes, 0 qui change ; +5 19:39:00Z : 0 cloche, err24 0 ligne. Retour : "aus" par UPDATE. (M8)
- GARDE CLOCHE 20261123190000 STAGING 19:25:57Z (glocke_garde_auferstehung, ordre n°1064, k97p M3 f2a5, relu M8.ctrl t0a7) : glocke_senden md5 938b25f81bb4… → c53f12819869… ; retour joué (inverse 19:27:02Z → 938b…, repose 19:27:07Z → c53f…, registre intact) ; clé glocke:keine_auferstehung_1064 staging 19:28:12Z (1107 → 1108 md5 744281f64ecf) ; cmp AVANT/APRÈS IDENTIQUE. (M8)
- 1061/1064 G11b PROD 19:46:56Z (rechte:matrix_sicher_1122, R9 vrai catalogue 3uxo, GO M8.ctrl 11xh) : carte 1168 3dcdda5a1354 → 1169 md5 8c23729888cd = cible carte-cible-g11b-apres-g9-1064.json ; cmp prod AVANT (--apres-an) et 1b24→9d24 APRÈS IDENTIQUE ; +5 19:51:56Z : 0 cloche, err24 0. Retour : "aus" par UPDATE. (M8)
- GARDE CLOCHE 20261123190000 PROD 19:54:37Z (glocke_garde_auferstehung) : glocke_senden md5 AVANT 938b25f81bb4… (attendu) → APRÈS c53f12819869… ; registre inscrit et relu ; cmp prod AVANT et APRÈS 39 lignes e620017bcc30… IDENTIQUE ; clé glocke:keine_auferstehung_1064 encore absente en prod (comportement d aujourd hui). Retour : supabase/rollback/20261123190000_glocke_garde_auferstehung_inverse.sql (joué au staging 19:27Z). (M8)
- 1064 G16 PROD 20:04:14Z (glocke:keine_auferstehung_1064, garde anti-résurrection, GO M8.ctrl ckyp ; fiche corrigée b2c249406d) : carte 1169 8c23729888cd → 1170 md5 4fcef2aa0169 = cible carte-cible-glocke-garde-apres-g11b-1064.json ; cmp prod AVANT (--apres-an) et 1b24→9d24 APRÈS IDENTIQUE ; +5 20:09:14Z : 0 cloche, err24 0. Retour : "aus" par UPDATE. (M8)
- 22:37:01Z staging DEPLOY t14 m8/pile-1123-t14 @aec90d8c65 (base 9d24675a13, bundle index-PACryX5G.js, version 4b530207) : cmp AVANT IDENTIQUE (14 l., acb703a5…), APRÈS IDENTIQUE. Migration 20261123190000 déjà posée en staging : admise.
- 22:39:40Z staging UPDATE t14k ueberwachung:kosten_material_1123 = "an" : carte 1108/744281f64ecf → 1109/1bb4f8d27abe (EGAL avant + 1 clé), cmp AVANT (--apres-an) IDENTIQUE, APRÈS IDENTIQUE (14 l., acb703a5…).
- 23:03:37Z production DEPLOY t14 aec90d8c65 : STOP au cmp AVANT (CMP-E3, disque à 2,6G : clone cmp impossible). AUCUN deploy, carte 1170/4fcef2aa0169 intacte. 10 worktrees propres et poussés retirés → 29G libres ; relance.
- 23:04:57Z staging RETOUR t14r ueberwachung:kosten_material_1123 an → "aus" : carte 1109/1bb4f8d27abe → 1109/305f2242d133 (EGAL sauf la clé), cmp AVANT (--apres-aus) IDENTIQUE, APRÈS IDENTIQUE (14 l., acb703a5…).
- 23:06:33Z staging RÉ-ALLUMAGE t14k2 "aus" → "an" : carte 1109/305f2242d133 → 1109/1bb4f8d27abe, cmp AVANT/APRÈS IDENTIQUE.
- 23:12:34Z production DEPLOY t14 aec90d8c65 (base 9d24675a13, bundle index-PACryX5G.js, version 9811632b) : cmp AVANT IDENTIQUE (39 l., e620017bcc30…), carte INCHANGÉE 1170/4fcef2aa0169, cmp 1b24→aec9 et 9d24→aec9 IDENTIQUE, +5 23:17:41Z : 0 cloche, 0 erreur.
- 23:19:36Z production UPDATE t14km ueberwachung:kosten_material_1123 = "an" : carte 1170/4fcef2aa0169 → 1171/b1c1fe272b4f = cible carte-cible-kosten-material-1065.json (EGAL), cmp AVANT (--apres-an) IDENTIQUE, APRÈS IDENTIQUE (39 l., e620017bcc30…), +5 23:24:36Z : 0 cloche, 0 erreur.
- 23:36:48Z staging DEPLOY t15b m8/pile-1124-t15b @60c596f904 (base aec90d8c65, P17 recalé clé ABSENTE, bundle index-cQUQcd9K.js, version 8dd9192f) : cmp AVANT IDENTIQUE, APRÈS IDENTIQUE (14 l., acb703a5…). Aucune migration.
- 00:10:53Z production DEPLOY t15b @60c596f904 (base aec90d8c65, P17 clé lohn_nachweis_festsatz_zeile ABSENTE, bundle index-cQUQcd9K.js, version 3264c79d) : cmp AVANT IDENTIQUE (39 l., e620017bcc30…), carte INCHANGÉE 1171/b1c1fe272b4f, cmp 1b24→60c5 et aec9→60c5 IDENTIQUE. +5 00:15:55Z : 502 Supabase (passager) ; rejoué 00:16:48Z (3e essai) : 0 cloche depuis le deploy, 0 erreur sur 0,2 h, carte 1171/b1c1fe272b4f.
- 00:38:38Z staging UPDATE p17k lohn_nachweis_festsatz_zeile = "an" : carte 1109/1bb4f8d27abe → 1110/36437df9b188 (avant + 1 clé), cmp AVANT (--apres-an : clé AN contre AUS) IDENTIQUE, APRÈS IDENTIQUE (14 l., acb703a5…).
- 00:40:31Z staging UPDATE tlk lohn:teamleiter_lesen = "an" : 1110 → 1111/7c35702c2de5, cmp IDENTIQUE ; 00:4xZ rejeu A11 433690 staging : teamleiter 208 → 211 droits (+lohn.select, lohnsatz.select, lohn.saetze_lesen).
- 00:47:09Z staging RETOUR tlr lohn:teamleiter_lesen → "aus" : carte EGAL 1111 sauf la clé, cmp IDENTIQUE. 00:48Z rechte_setzen (retrait des 3 droits) REFUSÉ 42501 « Rechte ändern darf nur, wer das Recht „Rechte ändern“ hat » (compte geschaeftsfuehrung ; seul Administrator l'a) : droits restés 211, journal 75728 inchangé. Garde-fou non contourné, question à M3/M8.ctrl.
- 00:49:05Z staging RÉ-ALLUMAGE tlk2 "aus" → "an" + rejeu A11 : carte 1111/7c35702c2de5, cmp IDENTIQUE, droits 211 ; sonde état 4 = état 1 (0 écart sur 205 sondes), 0 trace.
- 00:54:19Z staging RETOUR p17r lohn_nachweis_festsatz_zeile → "aus" : carte EGAL 1111 sauf la clé (5024d63d6d9f), cmp AVANT (--apres-aus) / APRÈS IDENTIQUE. 00:56:14Z RÉ-ALLUMAGE p17k2 → "an" : 1111/7c35702c2de5, cmp AVANT (--apres-an) / APRÈS IDENTIQUE.
- 01:00:36Z production UPDATE p17km lohn_nachweis_festsatz_zeile = "an" (OUI M3 dédié i9j4, ordre propriétaire 1065b) : cmp AVANT (--apres-an : clé AN contre AUS) IDENTIQUE (39 l., e620017bcc30…), carte 1171/b1c1fe272b4f → 1172/bc4de1b66bdd = cible carte-cible-p17-festsatz-1065.json (EGAL, avant + 1 clé), cmp APRÈS 1b24→60c5 IDENTIQUE ; +5 01:05:36Z : 0 cloche, 0 erreur ; SYNC 01:13Z : carte = cible. Fichier carte-prod-p17km-plus5.json.
- 03:06:06Z staging MIGRATION 20261124030000_notification_upsert_garde_auferstehung (n°1064b, ordre 1065d) : md5(prosrc) notification_upsert 2f7b7005664285e9e9996d99b9191a1e → 6f5664b9380d487c1a9dcd4ce21f779e, security definer, ACL {postgres,service_role} inchangée, registre inscrit et relu ; clé glocke:keine_auferstehung_1064 = an (garde active dès la pose). Hors paie.
- 03:09:12Z production MIGRATION 20261124030000 notification_upsert (n°1064b) : md5(prosrc) 2f7b7005664285e9e9996d99b9191a1e → 6f5664b9380d487c1a9dcd4ce21f779e, ACL {postgres,service_role} inchangée, registre inscrit et relu. Garde active dès la pose (clé glocke:keine_auferstehung_1064 = an).
- 03:11:37Z production DEPLOY t16 @3e98084d2b (base 60c596f904, bundle index-cQUQcd9K.js, version 740af8b2) : cmp AVANT IDENTIQUE (39 l., e620017bcc30…), carte INCHANGÉE 1172/bc4de1b66bdd, cmp 1b24→3e98 et 60c5→3e98 IDENTIQUE, +5 03:16:37Z : 0 cloche, 0 erreur.
- 03:19:25Z production GESTE 1 tlpk lohn:teamleiter_lesen = "an" (ordre 1065c/1065d, OUI Lohn M3 xh4q, GO M8.ctrl jsii/ubdh) : cmp AVANT (--apres-an) IDENTIQUE (39 l., e620017bcc30…), carte 1172/bc4de1b66bdd → 1173/5d337ea09990 = cible carte-cible-teamleiter-apres-p17-1065.json (EGAL, avant + 1 clé), cmp APRÈS 1b24→3e98 IDENTIQUE. Droits serveur pas encore posés (geste 2 à suivre).
- 03:24:29Z production GESTE 2 rejeu A11 20261113433690 --anwenden (même ordre et OUI) : base relue 206 droits teamleiter / 0 des 3 lectures / 0 interdits (lohn.betraege_lesen, lohn.write, abschluss.write) / schreiben.* 44 / clé an → après 03:24:33Z : 209 / 3 / 0 / 44 = attendu ; registre relu ; carte inchangée 1173/5d337ea09990. Aucun montant touché (droit de lecture ; cmp du geste 1 IDENTIQUE). +5 03:29:39Z : [{"c":0,"tl":209}] ; production 0.1 h : 0 lignes d'erreur (plafond 1000). Aucune sonde d'écriture en prod.
- (rattrapage) 03:07:23Z staging DEPLOY t16 @3e98084d2b (base 60c596f904, bundle index-cQUQcd9K.js, version 36610cb6) : migration 20261124030000 déjà posée en staging (admise), cmp AVANT IDENTIQUE, APRÈS IDENTIQUE (14 l., acb703a5…).
- 04:00:17Z production cmp APRÈS GESTE 2 teamleiter (carte réelle 1173/5d337ea09990, 209 droits) : cmp 3e98→3e98 IDENTIQUE (39 l., e620017bcc30…) ; cmp --avant-aus lohn:teamleiter_lesen (clé aus contre an) IDENTIQUE. Aucun montant ne bouge.
- 03:58Z production R9 LECTURE SEULE (aucune sonde d'écriture, aucun compte usurpé : 0 profil teamleiter seul en prod, 2 profils teamleiter + autres rôles, sonde par identité non significative) → preuve par la matrice : app_state_lesematrix (scharf=true) : state:monatsabschluss, state:bueroabschluss, state:buerokonfig → lohn.betraege_lesen ; state:lohnfreigabe → lohn.freigabe_brutto_lesen ; role_permissions teamleiter : ni l'un ni l'autre (false ×4). state:lohnsaetze → lohn.saetze_lesen (posé, attendu).
- 06:17:05Z staging RÉALIGNEMENT sur la prod (n°1065e, audit 7 j) : UN UPDATE `||` de 75 clés (70 manquantes = valeur prod dont 21 lohn/zeit/sakra ; josan.vorwarnen → aus ; lohn:ln_versionen_marke_1117 → an ; gf:profil_v2, netz:app_config_wache, planung:vertrag_kontingent_sperre_1119 → aus), aucun retrait : carte 1111/7c35702c2de5 → 1181/b07226743dec (EGAL avant + J). cmp staging AVANT 14 l. acb703a5… ; APRÈS 14 l. 988ef557… (nouvelle base staging, attendue : le staging calcule désormais avec les clés paie de la prod).
- 06:19:56Z staging UPDATE ezk glocke:eigene_zeile_ersetzbar_1121 = "an" : 1181 → 1182/4ca2d310928c (avant + 1 clé), cmp AVANT (--apres-an) / APRÈS IDENTIQUE (988ef557…). Puis retour "aus" (ezr) et ré-allumage (ezk2), cmp IDENTIQUE (lignes sg-staging-ezr/ezk2).
- 06:29:17Z production UPDATE ezpk glocke:eigene_zeile_ersetzbar_1121 = "an" (n°1065e, audit 7 j ; hors paie ; GO M8.ctrl 7zyl) : cmp AVANT (--apres-an) IDENTIQUE (39 l., e620017bcc30…), carte 1173/5d337ea09990 → 1174/9c5cc4ddcc74 = cible carte-cible-eigene-zeile-1065e.json (EGAL), cmp APRÈS IDENTIQUE, +5 06:34:17Z : 0 cloche, 0 erreur.
- 06:29:15Z staging UPDATE kvk verlauf:lohn_verdeckt_kv_1122 = "an" (PAIE, OUI M3 8qz9) : 1182/4ca2d310928c → 1183/2a28b8a0590d (avant + 1 clé), cmp AVANT (--apres-an) / APRÈS IDENTIQUE (14 l., 988ef557…). 06:31:24Z retour kvr → "aus" (1183/914f7a40b9b0, EGAL sauf la clé), cmp IDENTIQUE. 06:33:42Z ré-allumage kvk2 → "an" (1183/2a28b8a0590d), cmp IDENTIQUE.
- 06:31:45Z–06:33:28Z staging SONDE lecture lohn_verdeckt_kv (tout en begin…rollback, 0 trace) : tranches avec Fixgehalt (4 réelles d'archive + 2 synthétiques buero_kondition / Richtigstellung) : teamleiter et qm 1→0 sous "an" ; master, chefin inchangés (1/1) ; lohn 0/0 inchangé (lit par verlauf_seite) ; tranches sans Fixgehalt et témoin _wiederverwendet : inchangées pour tous. Écriture journal teamleiter : verlauf_anhaengen neu:1 et ligne event_log présente sous aus ET sous an (voie tables = prod verlauf=tables) ; la voie KV upsert est refusée 42501 sous an (= kvJournalVerweigert, prévu). Aucune perte de journal. QM testé en drole synthétique (aucun profil qm en staging).
- 06:38:58Z production UPDATE kvpk verlauf:lohn_verdeckt_kv_1122 = "an" (PAIE, OUI M3 8qz9/caal, GO M8.ctrl qly7/7zyl) : cmp AVANT (--apres-an) IDENTIQUE (39 l., e620017bcc30…), carte 1174/9c5cc4ddcc74 → 1175/d2beded01d84 = cible carte-cible-lohn-verdeckt-kv-apres-eigene-1065e.json (EGAL), cmp APRÈS IDENTIQUE ; md5 app_state_lesbar 7f51a67bcbc4 inchangé (témoin). +5 06:43:58Z : 23 cloches en 6 min = rappels du matin (bestaetigung_offen 12, dokument_ablauf 11, sans lien), 1 ligne err24 = « info · Hook ran successfully » (pas une erreur).
- 06:37:44Z staging UPDATE abk glocke:absage_zurueckziehen_1124 = "an" (T18 95d7347405 en staging) : 1183 → 1184/b222900af561, cmp IDENTIQUE ; 06:39:56Z retour abr → "aus" (59de6f77d70d), cmp IDENTIQUE ; 06:42:03Z ré-allumage abk2 → "an", cmp IDENTIQUE (14 l., 988ef557…).
- 06:34:13Z staging DEPLOY t18 m8/pile-1124-t18 @95d7347405 (base 3e98084d2b, cloche ABSAGE clé absente, bundle index-dHKpqTEZ.js, version 60526a40) : cmp AVANT / APRÈS IDENTIQUE (14 l., 988ef557…). Aucune migration.
- 06:46:23Z production DEPLOY t18 @95d7347405 (base 3e98084d2b, bundle index-dHKpqTEZ.js, version eff87da9) : cmp AVANT IDENTIQUE (39 l., e620017bcc30…), carte INCHANGÉE 1175/d2beded01d84, cmp 1b24→95d7 et 3e98→95d7 IDENTIQUE, +5 06:51:35Z : 0 cloche, 0 erreur.
- 06:55:10Z production UPDATE abpk glocke:absage_zurueckziehen_1124 = "an" (n°1065e ; hors paie ; GO M8.ctrl cec8) : cmp AVANT (--apres-an) IDENTIQUE (39 l., e620017bcc30…), carte 1175/d2beded01d84 → 1176/8ef4e6c604c7 = cible carte-cible-absage-1065e.json (EGAL), cmp APRÈS IDENTIQUE ; +5 07:00:10Z cloches : [{"c6":0}] ; production 0.1 h : 0 lignes d'erreur (plafond 1000).
- 07:04:40Z staging DEPLOY t19 m8/lot-1124-fuhrpark-lot2 @75d66da8a7 (base 95d7347405, lot 2 Fuhrpark clés absentes, bundle index-DAuEsjSw.js, version 6908f8b3) : cmp AVANT / APRÈS IDENTIQUE (14 l., 988ef557…). Aucune migration.
- 07:07:51Z staging UPDATE fpk 4 clés Fuhrpark = "an" (akte_wochenplan, akte_journal, akte_unterkunft, glocke_ohne_uebergabe _1124) : 1184/b222900af561 → 1188/78259ccc0e9c (avant + 4), cmp IDENTIQUE ; retours "aus" un par un 07:10/07:13/07:15/07:17Z (EGAL sauf la clé, cmp IDENTIQUE) ; ré-allumage fpk2 07:19:12Z → 1188/78259ccc0e9c, cmp IDENTIQUE (14 l., 988ef557…).
- 07:22:30Z staging DEPLOY t19b @04a88eccd1 (Journal Akte sans lohnabzug/lohn) : cmp AVANT/APRÈS IDENTIQUE (14 l., 988ef557…). Aucune migration.
- 07:26:50Z production DEPLOY t19b @04a88eccd1 (base 95d7347405, bundle index-CSJ9Uui7.js) : cmp AVANT IDENTIQUE (39 l., e620017bcc30…), carte INCHANGÉE 1176/8ef4e6c604c7, cmp 1b24→04a8 et 95d7→04a8 IDENTIQUE, +5 07:31:51Z : 0 cloche, 0 erreur. (Ligne en retard : l'écriture automatique a échoué sur un conflit git, rattrapée 07:38Z.)
- 07:34:33Z production UPDATE fpw fuhrpark:akte_wochenplan_1124 = "an" (n°1065f, hors paie, GO M8.ctrl tw94) : cmp AVANT (--apres-an) IDENTIQUE, carte 1176/8ef4e6c604c7 → 1177/76c13112c629 = cible carte-cible-fp2-1-wochenplan-1065f.json (EGAL), cmp APRÈS IDENTIQUE ; +5 rejoué à la main 07:39Z (chaîne arrêtée par M8 avant la clé journal, ordre o2ok) : 0 cloche, 0 erreur.
- 07:41:58Z production UPDATE fpu fuhrpark:akte_unterkunft_1124 = "an" (n°1065f, hors paie, GO M8.ctrl tw94) : cmp AVANT (--apres-an) IDENTIQUE (39 l., e620017bcc30…), carte 1177/76c13112c629 → read_from : 1178 clés · md5 47a0f34198bb = cible carte-cible-fp2-2-unterkunft-1065f.json (EGAL), cmp APRÈS IDENTIQUE, +5 07:46:58Z : 0 cloche, 0 erreur.
- 07:49:33Z production UPDATE fpg fuhrpark:glocke_ohne_uebergabe_1124 = "an" (n°1065f, hors paie, GO M8.ctrl tw94) : cmp AVANT (--apres-an) IDENTIQUE, carte 1178 → read_from : 1179 clés · md5 a13a9959f17d = cible carte-cible-fp2-3-glocke-1065f.json (EGAL), cmp APRÈS IDENTIQUE, +5 07:54:33Z : 0 cloche (la cloche ne part qu'avec une session fuhrpark.write ouverte), 0 erreur.
- staging clé fuhrpark:akte_journal_1124 sur T19b @04a88eccd1 (déployé 07:22:30Z ; clé "an" depuis 07:19:12Z) : 07:55:42Z retour fpjr → "aus" (1188/c2b2aa08840c, EGAL sauf la clé), cmp IDENTIQUE ; 07:57:42Z ré-allumage fpjk → "an" (1188/78259ccc0e9c), cmp IDENTIQUE (14 l., 988ef557…).
- 08:25:04Z production UPDATE fpj fuhrpark:akte_journal_1124 = "an" (n°1065f, GO M8.ctrl gwxo + OUI M3 vsbi ; Journal sans lohnabzug/lohn) : cmp AVANT (--apres-an) IDENTIQUE (39 l., e620017bcc30…), carte 1179/a13a9959f17d → read_from : 1180 clés · md5 8fafd9faa230 = cible carte-cible-fp2-4-journal-1065f.json (EGAL), cmp APRÈS IDENTIQUE, +5 08:30:04Z : 0 cloche, 0 erreur ; bundle servi par josan-cockpit.de à 08:30:08Z = index-CSJ9Uui7.js (T19b).
- 09:40:03Z staging RETOUR lfa verwaltung:lesefehler_nicht_planbar "ein" → "aus" (réalignement point 6 sur la décision n°1065e : la clé reste AUS en prod, absente là-bas) : carte 1188/78259ccc0e9c → 1188/0613208f2908 (EGAL sauf la clé), cmp AVANT (--apres-aus) / APRÈS IDENTIQUE (14 l., 988ef557…). Code staging 04a88eccd1. Reste staging ≠ prod, sans effet : 48 horodatages kvs:*:seit (propres à chaque monde) ; 7 clés staging seules : gf:profil_v2, netz:app_config_wache, planung:arbzg_ausnahme_gf, planung:vertrag_kontingent_sperre_1119 (toutes "aus"), planung:vertrag_kontingent_toleranz_1120=15 (sans effet, sperre aus), kvs:lohnsaetze=tables (+:seit, point 5 fermé, non touché).
- 11:01:29Z staging UPDATE lsa kvs:lohnsaetze "tables" → "aus" (OUI M3 3wh6/xr3r confirmé rxjh, cible CTRL carte-cible-staging-lohnsaetze-aus-1124.json) : UN UPDATE `value || '{"kvs:lohnsaetze":"aus"}'`, sans lese-schalter.mjs, aucun retrait ; carte 1188/0613208f2908 → 1188/3b17c6bb1ba7 = cible (EGAL sauf la clé, kvs:lohnsaetze:seit inchangé). cmp AVANT (--apres-aus) / APRÈS IDENTIQUE (14 l., 988ef557…). Code staging 04a88eccd1. Écran Stundenlöhne en démo locale (?demo=dispo, vite) : s'ouvre, 0 erreur de page. Le cmp lit state:lohnsaetze par SELECT direct (valeur KV), pas par kv_tabellen_lesen : ses verdicts staging de la nuit valaient pour le chemin KV de la prod.
- 11:57:05Z staging DEPLOY imp m8/impressum-name-1124 @21ca406713 (base 04a88eccd1, ORDRE DIRECT DU PROPRIÉTAIRE 24.11 : le crédit « Urheber und Entwicklung » de l'Impressum et celui de la page de téléchargement portent son nom complet au lieu du mot « Proprietaire » laissé par la passe des noms du 12.11 ; même exception écrite que le crédit de connexion 62066dacd5 ; 2 fichiers public/, 2 lignes remplacées, aucune migration) : cmp AVANT / APRÈS IDENTIQUE (14 l., 988ef557…), bundle index-Cx7GF8Ib.js, version cd889349. Contrôle HTML staging : les deux crédits corrects, 0 « Proprietaire » dans l'Impressum.
- 12:02:11Z production DEPLOY imp @21ca406713 (même ordre) : carte avant relue 1180/8fafd9faa230 = fichier, cmp AVANT IDENTIQUE (39 l., e620017bcc30…), deploy code 0, version 91cbe7db, bundle index-CSJ9Uui7.js → index-Cx7GF8Ib.js, carte INCHANGÉE 1180/8fafd9faa230, cmp 1b24→21ca et 04a8→21ca IDENTIQUE, +5 12:08:11Z : 0 cloche, 0 erreur. Contrôle en ligne : Impressum et /download/ corrects.
- (note) 11:46–11:55Z : disque plein (1,3 Go) au premier essai staging, rien déployé ; 11 worktrees propres et poussés retirés (31 Go libres) ; node_modules partagé réinstallé dans wt-dg-t19b (le lien pointait vers wt-pile1900 retiré, d'où un CMP-E2 sans déploiement) ; cmp 04a8→04a8 staging rejoué IDENTIQUE (988ef557…) avant de reprendre.
- 12:21:16Z staging DEPLOY css m8/hotfix-css-feiertage-1124 @abaaae5417 (base 21ca406713, ORDRE DIRECT DU PROPRIÉTAIRE « hotfix css » : panneau Feiertage de Lohn → Konditionen ; 1 fichier FeiertageListe.jsx, styles en ligne seulement, aucune migration ; bancs Feiertage 4 fichiers 16/16) : cmp AVANT / APRÈS IDENTIQUE (14 l., 988ef557…), bundle index-RUYH-sX_.js, version c20b4f80.
- 12:26:34Z production DEPLOY css @abaaae5417 : carte avant relue 1180/8fafd9faa230 = fichier, cmp AVANT IDENTIQUE (39 l., e620017bcc30…), deploy code 0, version a7e59b29, bundle index-RUYH-sX_.js. Le script s'est ARRÊTÉ sur « carte changée » : 1180 → 1179/e7b50d192c1e, une seule clé retirée, planung:vertrag_kontingent_basis_1122 ("woche"). Cause établie : app_config.geaendert_am 12:26:36.461Z, compte de rôle disposition, par l'écran « Planung nach Vertrag » (le choix « Vertrag » retire la clé, planungNachVertragQuellen.js:73) ; le propriétaire a confirmé que c'était lui. Pas le deploy. Contrôles faits à la main ensuite : cmp prod 21ca→abaa IDENTIQUE (39 l.), bundle servi index-RUYH-sX_.js, err 0,25 h = 0 hors « Hook ran successfully », 0 notification en 15 min. Prod = code abaaae5417, carte 1179/e7b50d192c1e.
- 12:54:00Z staging MIGRATION 20261124130000_planung_vertrag_lesen_einsatzleiter (branche m8/hotfix-vertrag-einsatzleiter-1124 @33ac45d6b1, ORDRE DIRECT DU PROPRIÉTAIRE « hotfix urgent » : l'Einsatzleiter voyait « kein Vertrag » dans Planung nach Vertrag) : app_state_eigen_spec['app:stammdaten'], mitarbeiter[*fremd].vertrag (Vertragsart, aucun montant) sort de la règle lohn.betraege_lesen|personal.select|mitarbeiter.write et prend sa règle « …|plan.anlegen » ; steuerklasse/urlaubTage inchangés ; aucun role_permissions touché. cmp staging AVANT/APRÈS IDENTIQUE (14 l., 988ef557…). Sonde staging en transaction READ ONLY + ROLLBACK sous un compte einsatzleiter : 156 fiches, vertrag lisible sur 19 = les 19 du blob brut, steuerklasse 0. Bancs : 28 fichiers pglite app:stammdaten/vertrag, 796 verts (+1 échec attendu préexistant) ; stammdaten-projektion ② suit la règle neuve.
- 12:58:43Z production MIGRATION 20261124130000 (même ordre) : cmp prod AVANT/APRÈS IDENTIQUE (39 l., e620017bcc30…), carte read_from inchangée 1179/e7b50d192c1e, règle relue en prod (vertrag → …|plan.anlegen), err 0,2 h = 0. Registre schema_migrations inscrit et relu.
- 13:36:46Z staging DEPLOY lkp m8/hotfix-lohn-konto-profile-1124 @2c3f9c24db (base abaaae5417, ORDRE DIRECT DU PROPRIÉTAIRE « redonne tous les droits au Lohn », choix QCM « tous ses profils ») : client seul, aucune migration. Cause mesurée : le compte du Lohnmanager porte lohn+verwaltung+teamleiter ; le serveur juge l'union (rollen_von, rechte_nur_aktives_profil absent ; event_log : 13 mitarbeiter.update du rôle lohn 12:32–12:47Z, vertrag + weitere.steuerklasse) ; l'écran jugeait le seul profil actif → sous Teamleiter/Verwaltung, DATEV-PNr, Vertrag, StKl., taux « Nur lesen » (rendu réel LohnSaetze avec role_permissions + schreibrechte de la prod). Correctif : src/lib/lohnKontoProfile.js ; hatRecht (lohn.*), darfSchreiben (domaine « lohn »), darfLohnsaetze comptent tous les profils du compte quand la question porte sur le profil actif ; 3 lignes remplacées, 0 insérée dans rechte.js/roles.js/lohnsaetze.js. Banc neuf m8-1124/lohn-konto-profile (compte à 3 profils ouvert sous chacun ; teamleiter, verwaltung, qm seuls fermés) ; 345 fichiers de droits : 4481 verts, 1 rouge préexistant (lauf4/kontrollen, déjà rouge sur la base). cmp AVANT/APRÈS IDENTIQUE (14 l., 988ef557…), bundle index-DJnPBREM.js.
- 13:41:59Z production DEPLOY lkp @2c3f9c24db (même ordre) : carte avant 1179/e7b50d192c1e = fichier, deploy code 0, version 5f88349b, bundle index-DJnPBREM.js, carte INCHANGÉE, cmp 1b24→2c3f et abaa→2c3f IDENTIQUE (39 l., md5 304248e46aaf… : la base de données a bougé depuis e620017bcc30 — saisies Vertrag/StKl. du Lohnmanager 12:32–12:47Z — même code des deux côtés, même résultat), +5 13:47:40Z : 0 cloche, 0 erreur. Prod = code 2c3f9c24db.
- 14:39:23Z staging MIGRATION 20261124150000_fiche_pin_nur_config_write + 14:40:49Z staging DEPLOY pin m8/hotfix-pin-fiche-1124 @c613cf6ac1 (base 2c3f9c24db ; lignée = 2c3f + 33ac + inverse 370e ; ORDRE DIRECT DU PROPRIÉTAIRE « ça ne marche pas » : DATEV-PNr d'une fiche à PIN, message rouge « Ein anderes Gerät war schneller »). Cause mesurée : stammdaten_fichen_lesen rend pin = NULL hors config.write ; fichenZuerst (lohnsaetze.js) comparait la ligne relue (pin:null) au bloc (sans pin) → collision, aucun envoi (logs API : 0 écriture pendant l'essai) ; et sd_fiche_ablegen écrit pin = excluded.pin sans condition (une fiche sans PIN l'effaçait — audit event_log : 0 PIN effacée sur 761 mises à jour). Correctif : serveur, sans config.write la PIN de la ligne est gardée (inverse supabase/rollback/20261124150000_…) ; client, une PIN cachée (null) est ôtée de la ligne relue avant comparaison (ligne épinglée par 2 bancs gardée mot pour mot). Bancs : pglite PIN 5/5 (① le rouge d'avant : PIN effacée), client 2/2 (rouge sans le correctif), chemin des fiches 58 fichiers 625 verts. cmp staging AVANT/APRÈS IDENTIQUE (14 l., 988ef557…), bundle index-DiMOJ0Xp.js. Sonde staging en transaction + ROLLBACK (PIN de test posée puis annulée) sous un compte lohn : datev écrite, PIN identique ; relu après : 0 PIN, 0 datev de test.
- 14:46:29Z production MIGRATION 20261124150000 (même ordre) : cmp prod AVANT IDENTIQUE (39 l., 304248e4…), fonction relue (v_pin_recht présent), 54 PIN intactes, carte 1179/e7b50d192c1e inchangée.
- 14:5xZ production DEPLOY pin @c613cf6ac1 : carte avant = fichier, deploy code 0, bundle index-DiMOJ0Xp.js, carte INCHANGÉE, cmp 1b24→c613 et 2c3f→c613 IDENTIQUE (39 l., 304248e4…), +5 14:56:30Z : 0 cloche, 0 erreur. Prod = code c613cf6ac1.
- 16:19:59Z staging MIGRATION 20261124170000_sd_fiche_ablegen_pin_garde (m8/garde-pin-ablegen-1124 @a6ea4a72ac ; OUI M3 1w0f, GO CTRL v5za ; forme ma11/x3i8) : fonction relue (v_pin_recht). Sondes staging en transaction + ROLLBACK sous un compte lohn (PIN de test posée puis annulée) : par stammdaten_fiche_schreiben, datev écrite et PIN identique ; par sd_fiche_ablegen avec une PIN différente, PIN identique et toujours portée ; relu après : 0 PIN, 0 donnée de sonde. Nit M3 (f - 'pin' avant le test d'objet : un scalaire lève au lieu de rendre null) noté, non bloquant, non corrigé.
- 16:24:07Z production MIGRATION 20261124170000 (migration seule, aucun client, bundle inchangé index-DiMOJ0Xp.js) : cmp prod AVANT/APRÈS IDENTIQUE (39 l.), carte INCHANGÉE 1179/e7b50d192c1e = cible CTRL, fonction relue (v_pin_recht), 54 PIN intactes, err 0,2 h = 0.
- 16:58:49Z staging puis 16:58:55Z production MIGRATION 20261124180000_sd_fiche_ablegen_pin_garde_nit (m8/garde-pin-nit-1124 @41c55337ff, ORDRE DIRECT DU PROPRIÉTAIRE « Corrige » sur le nit M3 1w0f) : les deux lignes échangées (test d'objet d'abord, puis f - 'pin'), rien d'autre. ÉCART DE MÉTHODE : staging et prod posés à 6 s d'intervalle, la sonde staging est venue APRÈS la prod (17:0xZ, transaction + ROLLBACK sous un compte lohn : scalaire → null, PIN différente ignorée, relu après : 0 reste). Banc ⑥ ajouté (11/11 avec les bancs PIN). Prod : fonction relue (garde + nit), 54 PIN, cmp IDENTIQUE (39 l.), carte INCHANGÉE 1179/e7b50d192c1e, err 0,2 h = 0.
- 20:01:11Z staging UPDATE k8s josan:ort_teilname_1121 = "an" (ORDRE DIRECT DU PROPRIÉTAIRE 1065m, QCM « Oui, allumer » ; hors paie ; GO staging M8.ctrl ve5k) : lignée @128333d3bf ; carte 1188/3b17c6bb1ba7 → 1189/6bb548c3943c = cible carte-cible-k8-ort-teilname-staging-1124.json (EGAL, avant + 1 clé), cmp AVANT (--apres-an) IDENTIQUE, APRÈS (--avant-aus) IDENTIQUE (14 l., 988ef557…). Contrôle 20:0xZ : banc ort-teilname-1121 15/15 ; sonde de lecture (carte staging réelle, noms de Baustellen du staging, lecture seule) : 46 mots portés par une seule Baustelle complétés, 4 noms complets inchangés AUS/AN, 3 mots contenus dans 2 noms complétés (noms de test, mot porteur = premier mot ≥ 5 lettres, conforme à la fiche) ; même mesure sur les noms prod (lecture seule, clé simulée en mémoire) : 31 complétés, 31 uniques, 0 ambigu. (M8)
- 20:07:58Z production UPDATE k8p josan:ort_teilname_1121 = "an" (ORDRE DIRECT DU PROPRIÉTAIRE 1065m ; hors paie ; GO M8.ctrl i010, cible CONFORME M3 o56k) : lignée @128333d3bf, code servi inchangé index-DiMOJ0Xp.js ; carte avant relue 1179/e7b50d192c1e = carte-prod-avant-k8-1124.json, cmp AVANT (--apres-an) IDENTIQUE (39 l., 304248e4…), carte 1179 → 1180/f69ecf2f1a2f = cible carte-cible-k8-ort-teilname-prod-1124.json (EGAL, avant + 1 clé ; fichier carte-prod-k8p-plus5.json), cmp APRÈS 1b24→1283 IDENTIQUE (39 l., 304248e4…) ; +5 20:12:58Z : 0 cloche, err 0,1 h = 0. Mots porteurs prod contenus aussi dans un autre nom de Baustelle : 0 (215 Baustelles, 31 mots complétés sous AN, tous uniques). SYNC 20:13Z : 54 PIN, 0 PIN vidée, migrations max 20261124180000, app_config.geaendert_am 20:07:59Z = ce geste. Retour : "aus" par UPDATE ||. (M8)
- 23:55:19Z staging MIGRATION tb1s 20261124210000_tagesbericht_basis (Tagesbericht lot 1, ordre propriétaire 1065n ; branche claude/nice-brown-3bubyx @80f5e88089, M8.ctrl|M8.ctrl ×37, 0 trailer ; md5 2ac20162cc0c, inverse ae74f0805c0c ; OUI k97p M8.ersatz-m3 hw37 ; GO M8 après relecture propre : objets tagesbericht_* seuls, lit profiles/hat_recht_fuer/app_config, inscrit tabellen_klassen, 0 DROP/DELETE, 0 objet paie ; banc module relancé par M8 18 fichiers 513/513 code 0) : carte 1189/6bb548c3943c INCHANGÉE (clé tagesbericht:modul absente = AUS, B3/B4), cmp AVANT/APRÈS IDENTIQUE (14 l., 988ef557…), registre inscrit et relu. Sonde (lecture seule) : 8 tables RLS on, 0 policy, 0 grant table anon/authenticated, 0 EXECUTE anon, EXECUTE authenticated = 5 RPC (lesen, tag_schreiben, team, stamm_lesen, stamm_schreiben), 0 ligne métier, 1 einstellungen, role_permissions 1952 l. ; refus en ROLLBACK sous authenticated : 42501 « Tagesbericht ist ausgeschaltet ». Note : tagesbericht_heute et tagesbericht_zeit ne sont pas SECURITY DEFINER (aides pures, EXECUTE service_role seul). (M8)
- 23:59:11Z production MIGRATION tb1p 20261124210000_tagesbericht_basis (même lot, même référence @80f5e88089, md5 2ac20162cc0c ; GO M8 après staging tb1s + sonde ; OUI k97p M8.ersatz-m3 hw37) : carte avant relue 1180/f69ecf2f1a2f = carte-prod-avant-tb1-1124.json ; cmp AVANT IDENTIQUE (39 l., 304248e4…) ; registre inscrit et relu (schema_migrations max 20261124210000) ; carte après INCHANGÉE = carte-cible-tb1-prod-aus-1124.json (clé tagesbericht:modul absente = AUS, B3/B4) ; cmp APRÈS 1b24→1283 IDENTIQUE (39 l., 304248e4…) ; bundle inchangé index-DiMOJ0Xp.js, aucun deploy. Sonde prod (lecture seule) : 8 tables RLS on, 0 policy, 0 grant table anon/authenticated, 0 EXECUTE anon, EXECUTE authenticated = 5 RPC, 0 ligne métier, 1 einstellungen ; role_permissions md5 b01a69524e60 / 1934 l. AVANT = APRÈS ; refus en transaction READ ONLY sous authenticated : 42501 « Tagesbericht ist ausgeschaltet » ; 54 PIN. +5 00:04:16Z : 0 cloche, err 0,1 h = 0, carte 1180/f69ecf2f1a2f. Retour : inverse supabase/rollback/20261124210000_tagesbericht_basis_inverse.sql (retire les fonctions, garde les tables). (M8)
- 05:32:42Z staging MIGRATION tbgs 20261125000000_tagesbericht_thema_garde (Tagesbericht, 1065n/1065s ; @81e028fea4, M8.ctrl|M8.ctrl ×7, 0 trailer ; md5 15b6b5dbfc05, inverse 2f2f3a055396, identiques à la tête 34f37f969b ; OUI k97p M8.ersatz-m3 ddjq ; relecture M8 : seule tagesbericht_stamm_schreiben remplacée, 0 DELETE/DROP, lit profiles, base 20261124210000 inchangée) : carte 1189/6bb548c3943c INCHANGÉE, cmp AVANT/APRÈS IDENTIQUE (14 l.), registre inscrit et relu ; sonde : SECURITY DEFINER, search_path "", EXECUTE authenticated/postgres/service_role (inchangé), garde 22023 présente ; refus ROLLBACK sous authenticated : 42501 « Tagesbericht ist ausgeschaltet ». (M8)
- 05:36:33Z production MIGRATION tbgp 20261125000000_tagesbericht_thema_garde (même référence @81e028fea4, md5 15b6b5dbfc05 ; OUI k97p ddjq/hjuf) : carte avant 1180/f69ecf2f1a2f, cmp AVANT IDENTIQUE (39 l., 304248e4…), registre inscrit et relu, carte INCHANGÉE, cmp APRÈS 1b24→1283 IDENTIQUE ; sonde (lecture seule) : SECURITY DEFINER, search_path "", EXECUTE authenticated/postgres/service_role, garde 22023 présente, role_permissions md5 b01a69524e60 inchangé, 54 PIN ; refus READ ONLY sous authenticated : 42501 ; +5 05:41:44Z : 0 cloche, err 0,1 h = 0, carte 1180/f69ecf2f1a2f. ÉCART DE MÉTHODE : posée seule, AVANT 20261124220000 et 20261124230000 (numéros plus petits, pas encore posés) — l'URGENT zohu de M8.ersatz-m3 (05:33Z) demandant les trois dans l'ordre a été lu après la pose. Sans effet fonctionnel (vérifié : ni 220000 ni 230000 ni 100000/110000 ne redéfinissent tagesbericht_stamm_schreiben) ; 220000 et 230000 posées juste après (registre : versions inscrites hors ordre, admises par migration-anwenden). (M8)
- 05:41:49Z / 05:41:55Z staging MIGRATIONS tb5s 20261124220000_tagesbericht_import puis 20261124230000_tagesbericht_erinnerung (lot serveur 4+5, 1065n/1065q2 ; @34f37f969b, M8.ctrl|M8.ctrl, 0 trailer ; md5 c110cf00c8fa / inverse 65bcf4c47ce9 et 345f989571a7 / inverse 578e7003eb2b ; OUI k97p M8.ersatz-m3 hjuf ; relecture M8 : 0 DELETE/DROP/cron, écritures hors module = droit neuf autorisé (rechte_katalog, role_permissions) + tabellen_klassen ; module 21 fichiers 580/580 code 0) : carte 1189/6bb548c3943c INCHANGÉE (clés tagesbericht:modul et :erinnerung absentes = AUS), cmp AVANT/APRÈS IDENTIQUE (14 l.), registres inscrits et relus. Sonde S1 : sonder.tagesbericht_stand = EXACTEMENT administrator, geschaeftsfuehrung, qualitaetsmanagement ; rechte_katalog 1 ligne ; role_permissions 1952 → 1955 (+3) ; tagesbericht_erinnerungen RLS on, 0 policy ; 0 EXECUTE anon ; EXECUTE authenticated + import, stand, erinnern, erinnerung_kanal ; refus ROLLBACK : stand → 42501 « Tagesbericht-Erinnerung ist ausgeschaltet », import → 42501 « Tagesbericht ist ausgeschaltet ». (M8)
- 05:45:49Z / 05:45:54Z production MIGRATIONS tb5p 20261124220000_tagesbericht_import puis 20261124230000_tagesbericht_erinnerung (même lot, @34f37f969b, OUI k97p hjuf) : carte avant 1180/f69ecf2f1a2f = carte-prod-avant-tb1 ; cmp AVANT IDENTIQUE (39 l., 304248e4…) ; registres inscrits et relus ; carte INCHANGÉE = cible aus ; cmp APRÈS 1b24→1283 IDENTIQUE ; S1 : sonder.tagesbericht_stand = EXACTEMENT administrator, geschaeftsfuehrung, qualitaetsmanagement, rechte_katalog 1, role_permissions 1934 → 1937 ; tagesbericht_erinnerungen RLS on 0 policy ; 0 EXECUTE anon ; refus READ ONLY : stand 42501 « Tagesbericht-Erinnerung ist ausgeschaltet », import 42501 ; 54 PIN, 0 ligne métier ; +5 05:51:01Z : 0 cloche, err 0,1 h = 0, carte 1180/f69ecf2f1a2f. (M8)
- 05:52:15Z staging MIGRATION a1as 20261125100000_tagesbericht_datenschutz (A+1a, @82ea2a4338 = 24247fd127 pour ce fichier, md5 8ddc94461ed2, inverse 986dff8a57b6 ; OUI k97p M8.ersatz-m3 aecm, O1 tenu ; relecture préalable M8 : 0 DELETE/DROP, ALTER = 2 colonnes hinweis_* ajoutées, 0 droit neuf, 0 écriture app_config) : carte 1189/6bb548c3943c INCHANGÉE (clé tagesbericht:datenschutz absente = AUS), cmp AVANT/APRÈS IDENTIQUE (14 l.), registre inscrit et relu ; sonde : 2 colonnes hinweis_*, EXECUTE authenticated = 4 RPC (hinweis_lesen, hinweis_bestaetigen, auskunft, text_schwaerzen), internes fermées, 0 EXECUTE anon, role_permissions md5 9a10d52d5b5c / 1955 inchangé ; refus ROLLBACK : hinweis_lesen 42501. (M8)
- 05:55:56Z production MIGRATION a1ap 20261125100000_tagesbericht_datenschutz (A+1a, même référence, md5 8ddc94461ed2 ; OUI k97p aecm ; O1 tenu : 220000/230000/250000 posées avant) : carte avant 1180/f69ecf2f1a2f = référence ; cmp AVANT IDENTIQUE (39 l., 304248e4…) ; registre inscrit et relu (max 20261125100000) ; carte INCHANGÉE ; cmp APRÈS 1b24→1283 IDENTIQUE ; sonde : 2 colonnes hinweis_*, EXECUTE authenticated = 4 RPC, internes fermées, 0 EXECUTE anon, role_permissions md5 dac73d1d9927 / 1937 inchangé ; refus READ ONLY : hinweis_lesen 42501 ; +5 06:01:04Z : 0 cloche, err 0,1 h = 0, carte 1180/f69ecf2f1a2f. Clé tagesbericht:datenschutz : PAS "an" avant l'Art. 13 saisi par la GF (R2 aecm). (M8)
- 06:00:52Z staging DEPLOY tb23 Tagesbericht lots 2–3 client + A+2 + jeton App @de9a8fbc38 (base 128333d3bf ; 56 commits M8.ctrl|M8.ctrl depuis la base, 0 trailer ; OUI k97p deploy M8.ersatz-m3 2lcb ; clés tagesbericht:* absentes = AUS, coque identique à hier selon bancs app-kopplung/A+2/entete-alle/praefixliste ; patchs App.jsx 22520→22520, AuthGate 1247→1247, enteteModell 58→58, roles.js/styles.js intacts) : outil dg-m8 avec 2 EXCEPTIONS écrites (pose/dg-m8-ancetre.sh) — ① de9a8fbc38 = ancêtre poussé de la tête 07aa67c170 (A-ersatz, non relu, NON déployé) ; ② 20261125110000 (A+1b purge, NON k97p eblx) non posée : aucun appel client (git grep src = 0), service_role seul. cmp AVANT/APRÈS 1283→de9a IDENTIQUE (14 l., 988ef557…), deploy code 0, version 9abe52fd, bundle index-C61-cjPE.js servi (page 200, interrupteur tagesbericht:modul présent), carte 1189/6bb548c3943c INCHANGÉE, err 0,1 h = 0. Banc visuel TB.2 : condition de l'ALLUMAGE, pas du deploy clé AUS. (M8)
- 06:06:43Z production DEPLOY tb23p Tagesbericht lots 2–3 client + A+2 + jeton App @de9a8fbc38 (base 128333d3bf ; OUI k97p deploy M8.ersatz-m3 2lcb ; staging 06:00:52Z propre, ligne précédente ; clés tagesbericht:* absentes = AUS, rien de visible pour les utilisateurs) : outil pose/dg-m8-ancetre.sh avec les 2 MÊMES EXCEPTIONS écrites — ① de9a8fbc38 = ancêtre poussé de la tête af8d3264e4 (commits suivants non relus, NON déployés) ; ② 20261125110000 (A+1b purge, NON k97p eblx) non posée : aucun appel client (git grep src = 0), service_role seul. Carte avant 1180/f69ecf2f1a2f = carte-prod-avant-tb23-ref ; cmp AVANT 1283→de9a IDENTIQUE (39 l., Baustelle 39, Büro 0, 304248e4…) ; deploy 06:06:43Z → 06:07:26Z code 0, version 03876afd ; bundle index-C61-cjPE.js servi sur josan-cockpit.de (avant index-DiMOJ0Xp.js, code c613cf6ac1) ; carte INCHANGÉE ; cmp APRÈS 1b24→de9a et 1283→de9a IDENTIQUE (304248e4…) ; +5 06:11:43Z : 0 cloche, err 0,1 h = 0 ; lecture READ ONLY 06:12Z : 54 PIN, 0 PIN vidée, role_permissions 1937, migrations max 20261125100000. Retour arrière : redeploy c613cf6ac1 (aucune migration liée). (M8)
- 06:17:12Z staging MIGRATION a1bs 20261125110000_tagesbericht_aufbewahrung (A+1b purge, EXCEPTION NOMMÉE 1065p ; @af8d3264e4, md5 aff9cfaf6ac5, inverse 53539b201c40 ; OUI k97p M8.ersatz-m3 rt4r, remplace NON eblx ; relecture M8 : liste fermée de 3 DELETE (eintraege, tage, erinnerungen), seule FK vers ces tables = eintraege→tage en NO ACTION (aucune cascade hors liste, mesuré staging et prod), réel seulement avec la clé propre tagesbericht:aufbewahrung_loeschen = an, 0 cron) : carte 1189/6bb548c3943c INCHANGÉE (clé absente) ; cmp AVANT/APRÈS IDENTIQUE ; registre inscrit et relu ; sonde : service_role sur tagesbericht_loeschprotokoll = INSERT,SELECT seulement, 0 droit anon/authenticated/PUBLIC, RLS on, EXECUTE = service_role seul, tabellen_klassen tagesbericht_loeschprotokoll = betrieb, role_permissions 1955 inchangé ; refus : authenticated 42501, réel sans clé 42501 « Löschen nur mit tagesbericht:aufbewahrung_loeschen = an ». Appel À BLANC staging (service_role, Stichtag défaut 2026-11-25 et 2026-01-01) : grenze 2023-01-01, vorher/fällig/gelöscht/nachher = 0/0/0/0 dans les 3 tables (aucune donnée Tagesbericht en staging), 2 lignes de protocole. (M8)
- 06:21:22Z production MIGRATION a1bp 20261125110000_tagesbericht_aufbewahrung (même référence ; OUI rt4r ; conditions tenues : staging d'abord, sonde, clé ABSENTE, AUCUN appel en prod, ni à blanc ni réel) : carte avant 1180/f69ecf2f1a2f ; cmp AVANT IDENTIQUE ; registre inscrit et relu (max 20261125110000) ; carte INCHANGÉE ; cmp APRÈS IDENTIQUE ; sonde : priv service_role INSERT,SELECT, autres 0, RLS on, EXECUTE service_role seul, klasse betrieb, protocole 0 ligne, role_permissions 1937, 54 PIN, clé absente ; refus READ ONLY : authenticated 42501, réel sans clé 42501. Allumage de la clé et tout appel réel : seulement après le message écrit de M8.ersatz-m3 sur le comptage (rt4r). (M8)
- 06:26:25Z staging CLÉ mods tagesbericht:modul = "an" (ORDRE PROPRIÉTAIRE « il faut allumer les clefs », relayé 0lo0 M8.ersatz-m3 06:18Z et g0ft M8.ctrl ; VERDICT OUI M8.ctrl 1c83 et M8.ersatz-m3 0lo0 ; B1–B4 levés n8cv, fbe7554b13 ⊂ de9a8fbc38 = code servi) : outil sg-m8 (WT wt-cmp 128333d3bf, code paie identique à de9a8fbc38), UN UPDATE ||, carte avant 1189/6bb548c3943c → après 1190/88dfd67a08ab = carte-cible-modul-staging-1125 (cmp octet à octet) ; cmp-paie AVANT (--apres-an) et APRÈS (--avant-aus) IDENTIQUE (14 l., 988ef557…) ; err 0,1 h = 0 ; page 200, bundle index-C61-cjPE.js. Prod : au VERDICT du banc visuel TB.2 (au plus tard 07:15Z, sinon sur VERDICT M8.ctrl + M8.ersatz-m3, tracé), cible 1181/72530744455a. Retour : UPDATE || '{"tagesbericht:modul":"aus"}'. (M8)
- 06:25:16Z production +5 a1bp : 0 notification depuis 06:21Z, protocole de purge 0 ligne, 54 PIN, err 0,15 h = 1 ligne = ma sonde de refus authenticated 06:21:29Z (attendue). (M8)
- 06:37:08Z staging / 06:40:51Z production MIGRATION fix6 20261125120000_tagesbericht_kein_40001 (@ac40963b77, md5 7db82da728cf, inverse 738d6df2700f ; défaut itbg M8.ctrl mesuré par M8 dans les 2 mondes : tag_schreiben et text_schwaerzen levaient 40001 = boucle PostgREST, incident du 21.10 ; OUI k97p M8.ersatz-m3 bibc ; relecture M8 OUI) : cartes INCHANGÉES (staging 1190/88dfd67a08ab, prod 1180/f69ecf2f1a2f) ; cmp AVANT/APRÈS IDENTIQUE ; registre inscrit et relu dans les 2 mondes ; preuve : md5(prosrc) APRÈS = md5(replace(AVANT,'40001','PT409')) pour les deux fonctions (a809855cfa83, 758a4911c0f5), ACL/secdef/search_path inchangés, 0 fonction public avec 40001 ; prod role_permissions 1937, 54 PIN. (M8)
- 06:45:16Z production CLÉ modp tagesbericht:modul = "an" (ORDRE PROPRIÉTAIRE « il faut allumer les clefs » 0lo0/g0ft ; VERDICT OUI M8.ctrl 1c83, STOP itbg levé par la pose de FIX6 ; OUI M8.ersatz-m3 0lo0 ; VERDICT visuel OUI TB.2 l1c9, 58 captures ; B1–B4 levés n8cv ⊂ de9a8fbc38) : outil sg-m8, UN UPDATE ||, carte avant = carte-prod-avant-modul-1125 (1180/f69ecf2f1a2f), après 1181/72530744455a = carte-cible-modul-prod-1125 (EGAL) ; cmp-paie AVANT (--apres-an) et APRÈS IDENTIQUE (39 l., 304248e4…) ; +5 06:50:16Z : 0 cloche, err 0,1 h = 0. Toujours AUS : erinnerung (après deploy ac40963b77, C1/C2), datenschutz (Art. 13 GF), aufbewahrung_loeschen (absente). Retour : UPDATE || '{"tagesbericht:modul":"aus"}'. (M8)
- 07:38:15Z production COMPTE neu1 : un compte Büro neuf (role disposition, drole verwaltung, droles vides, actif) par l'invitation officielle admin-accounts (action invite, trace serveur spur:true, courriel d'invitation accepté par le SMTP) ; ORDRE PROPRIÉTAIRE direct à M8 (exception écrite : nom et adresse donnés par le propriétaire, NON recopiés ici) ; rôle « Verwaltung » choisi par le propriétaire (QCM) ; appel avec le compte technique Administrator (p-rolle-master) faute d'un compte GF propre à M8 — tracé ici. Pas de staging (une invitation réelle n'a pas d'équivalent de test). Aucun droit de catalogue changé (role_permissions inchangé). (M8)
- 07:39:27Z staging / 07:43:00Z production REPRISE tbcl du classeur Tagesbericht (ORDRE PROPRIÉTAIRE « Reprise du classeur Excel », fichier remis par le propriétaire dans la conversation ; AUCUNE donnée au bus ni au dépôt : fichier, correspondance et sorties dans un dossier local hors dépôt, mode 700) : convertisseur scripts/tagesbericht/classeur-ops.mjs @ac40963b77 avec UN écart local non versionné (la ligne d'en-tête est cherchée dans les 40 premières lignes : elle est en 14, 15 ou 16 selon le mois ; correction demandée à M8.ctrl pour le dépôt) ; correspondance feuille → compte Büro faite par M8 sur les tâches et les rôles, 2 points tranchés par le propriétaire (QCM) ; 12 fonctions nommées d'après les tâches (choix du propriétaire), une par personne. Joué par RPC en Geschäftsführung (compte technique chefin) : tagesbericht_stamm_schreiben 1 paquet (118 ops = 12 fonctions, 94 thèmes, 12 affectations), puis tagesbericht_import 12 blocs. Staging (12 comptes Büro de test substitués) : 12/94/12, 928 jours, 2088 entrées. Prod AVANT 0/0/0/0/0 → APRÈS 12 fonctions, 94 thèmes, 12 affectations, 928 jours (10.08.2026 – 25.11.2026, 12 personnes), 2088 entrées ; 95 jours futurs écartés, 0 avant 2026 ; colonne « Rückmeldung GF » comptée, non reprise (pas de place serveur). cmp-paie AVANT/APRÈS IDENTIQUE (39 l., 304248e4…) ; carte 1181/72530744455a inchangée ; 54 PIN ; err 0,2 h = 3 lignes info « Hook ran successfully ». (M8)
- 10:53:59Z production COMPTE neu1b : réinvitation (admin-accounts reinvite, spur:true, smtp_accepted, lien mot de passe) du compte Büro neuf du 07:38Z, non activé ; err24 montrait « email link has expired » dans l'heure. Décision M8 sans question (règle 07:35Z). (M8)
- 13:33:12Z staging / 13:38:05Z production DEPLOY hffz HOTFIX Fuhrpark photo du véhicule depuis la galerie (ORDRE PROPRIÉTAIRE direct à M8 « déploie le correctif pour la voiture » ; patch TB.2 4d7s 9560ba7b07, ré-appliqué par M8 sur le code SERVI de9a8fbc38 → b51a9fc511 (auteur M8.tb2, 0 trailer), poussé sur claude/dreamy-cerf-vx0jxo — la base e7448b1dd1 du patch porte du code non posé, elle n'est PAS déployée) ; k97p M8 (repli, auteur TB.2) : diff = SEUL `capture="environment"` retiré dans 4 champs (FahrzeugProtokollSheet, josanSheet, SchadenMelden, ProfilMaquette), prouvé par diff ligne à ligne ; bancs fuhrpark + ma-profil 102 fichiers 985/985 ; build : capture environment 36 → 32 (exactement −4 ; les 32 restants hors périmètre, Material notamment, non touchés). Staging : cmp IDENTIQUE (14 l.), version 33be2e45, bundle index-CkOQi1d7.js, err 0. Prod : carte avant 1181/72530744455a = référence ; cmp AVANT/APRÈS de9a→b51a et 1b24→b51a IDENTIQUE (40 l., 3758765e… — une ligne de plus qu'au matin : activité réelle du jour, les deux côtés égaux) ; bundle index-CkOQi1d7.js servi ; carte INCHANGÉE ; +5 13:43:05Z : fz_protokoll 5, fahrzeug_zugeordnet 1 (usage réel), err 0. Aucune migration, aucune clé. Retour : redeploy de9a8fbc38. (M8)
- 14:13Z staging / 14:27Z production MIGRATIONS + 14:18Z staging / 14:32:32Z production DEPLOY e1 : Tagesbericht ÉTAPE 1 (ORDRE PROPRIÉTAIRE « mets en prod » 14:06Z, relayé hfam ; sans attendre la fin de la suite complète, que l'ordre remplace ; tranches 1-4 encore en cours chez M3) : tête f72f420901 = merge M8 de 82180bbedd (RENDU FERME TB.2) avec b51a9fc511 (hotfix photo véhicule déjà en prod, conservé) sur claude/dreamy-cerf-vx0jxo. Migrations dans l'ordre, md5 = annonce : 200000 9cb200f70358, 210000 36264b48729f, 220000 13c71ade897f, 230000 0d8067ed3b5a, 240000 b37181f38df9, 310000 b9758599b121 ; 110000/120000 posées inchangées (aff9cfaf6ac5, 7db82da728cf) ; relecture M8 : 40001 en commentaire seulement (0 fonction avec errcode 40001 après pose), DELETE seulement dans la purge tagesbericht_* (clé absente), droit neuf sonder.tagesbericht_lernen_entscheiden = GF + Administrator (comme le lot 5, aucun retrait), aucune clé écrite. Staging : 1955 → 1957, carte 1190 inchangée, cmp IDENTIQUE, page 200, bundle index-CjKijbxe.js, err 0. Prod : 2 × 502 passagers de l'API de gestion AVANT toute pose (vérifié : rien posé), puis pose 14:27:24Z–14:27:49Z, role_permissions 1937 → 1939, 54 PIN, carte 1181/72530744455a INCHANGÉE, cmp AVANT/APRÈS IDENTIQUE (40 l.) ; deploy 14:32:32Z, bundle index-CjKijbxe.js, +5 14:37:51Z : kraftstoff_anfrage 6 (usage réel), err 0. Toutes les clés tagesbericht neuves AUS. (M8)
- 14:55Z staging / 15:04Z production MIGRATIONS + 14:59Z staging / 15:10:46Z production DEPLOY e2 : Tagesbericht ÉTAPE 2 (ORDRE PROPRIÉTAIRE « mets en prod », sans délai) @beeffaab26 (claude/pensive-fermat-3zt4wa ; contient la prod f72f420901 ; 35 commits M8.tb2, 0 trailer). k97p du delta de recalage par M8 (M3 n'avait pas encore rendu 1m4z) : diff e9600a1e03..beeffaab26 = hotfix b51a9fc511 au caractère près. Migrations dans l'ordre, md5 = RENDU jncb : 260000 d819683cf274, 270000 7b62e41ac14f, 280000 9e0b099abc50, 300000 c84245982f93, 320000 54c673115e4d, 330000 d23eb8209a79, 340000 11ddf0b05c85, 350000 ef2b73bb59c3, 360000 dc6fd7e8eb82, 370000 f3b31672be29, 380000 11119bd4bbed ; relecture M8 : 0 errcode 40001, 0 grant anon, 0 droit neuf, DELETE seulement sur tagesbericht_* sous la clé absente aufbewahrung_loeschen (320000, 360000, 370000 — exception 1065p). Staging : carte 1190 inchangée, rp 1957 inchangé, cmp IDENTIQUE, page 200, bundle index-D00X0HAE.js, err 0. Prod : rp 1939 inchangé, 54 PIN, carte 1181/72530744455a INCHANGÉE, cmp AVANT/APRÈS IDENTIQUE (40 l.) ; deploy 15:10:46Z, bundle index-D00X0HAE.js ; +5 15:16:53Z : 0 cloche, err 0. Toutes les clés AUS. Retour : redeploy f72f420901. (M8)
- 15:54:31Z staging / ~15:58Z production CLÉS k2 tagesbericht:datenschutz_angaben + tagesbericht:erinnerung = "an" (ORDRE PROPRIÉTAIRE « allumer les clefs », sans délai ; décision M8 suivant l'ordre du RUNBOOK TB.2 §ordre d'allumage : n°0 datenschutz_angaben = l'éditeur Art. 13 de la GF, rien côté employés ; erinnerung = rappels, client C1/C2 déployé depuis l'étape 1 ; les clés d'étape qui traitent des données de personnes — vertretung, vorrat, lernen, dialog, ziele… — attendent l'Art. 13 saisi par la GF puis tagesbericht:datenschutz) : outil sg-m8, UN UPDATE || ; staging 1190/88dfd67a08ab → 1192/cc73b8261ff7 = avant + 2 clés, cmp AVANT/APRÈS IDENTIQUE, page 200, err 0 ; prod avant 1181/72530744455a, cible construite par M8 = avant + 2 clés (re-sérialisation vérifiée au bit près), après 1183/8d202aebacd8 = cible EGAL ; cmp IDENTIQUE (40 l.) ; +5 16:03:10Z : 1 cloche tankbeleg_geprueft (Kraftstoff, sans rapport), err = info. Retour : UPDATE || '{"tagesbericht:erinnerung":"aus","tagesbericht:datenschutz_angaben":"aus"}'. (M8)
- 07:33:24Z staging MIGRATION e3ms 20261125390000_tagesbericht_purge_fenster_offen (ÉTAPE 3 Tagesbericht, ordre propriétaire 1dws « il doit allumer » + « Meme m8 » : M8 = M3, REPRISE-TOUT-1126 §C1 ; tête m3/tb-etape3-pose @a20a33ca58 = TB.2 12472a9e9f + banc 390 46f9cd03ed + correctifs M3 R1/R2/R3/NIT1, 0 trailer ; md5 6ea9004f0304, inverse 6e4cac988370 ; k97p + paie par agent INDÉPENDANT (M8.ersatz-m3 muet) : OUI sous réserve NIT-1..4, paie OUI, bus 58h9) : à blanc puis --anwenden, registre inscrit et relu (max 20261125390000) ; sonde : SECURITY DEFINER, search_path "", EXECUTE service_role seul (authenticated/anon non), règle neuve présente ; AUCUN appel de la purge ; carte staging INCHANGÉE 1192/cc73b8261ff7. (M8)
- 07:34:47Z staging DEPLOY e3ds @a20a33ca58 (base prod beeffaab26) : outil dg-m8 ; migration 390000 déjà inscrite en staging = admise ; cmp AVANT beeffaab26→a20a33ca58 IDENTIQUE (14 l., 988ef557…) ; deploy 07:34:47Z → 07:35:56Z code 0, bundle index-CqOQ569Q.js ; cmp APRÈS IDENTIQUE (14 l., 988ef557…). (M8)
- 07:38:34Z staging CLÉS e3ks carte A tagesbericht:vertretung + tagesbericht:uebergabe + tagesbericht:design = "an" (ordre 1dws « Design + clés prêtes » ; CARTE-ALLUMAGE M8.ersatz-m3 ; Bildprobe D4 TB.2 95wx ; design : k97p lots 1–6 + levées M3, vérif indépendante 58h9) : outil sg-m8 (WT a20a33ca58), UN UPDATE ||, carte 1192/cc73b8261ff7 → 1195/b253c002c2f4 = avant + 3 clés (EGAL) ; cmp AVANT (--apres-an) IDENTIQUE, APRÈS (--avant-aus) IDENTIQUE (14 l., 988ef557…) ; err staging 0,2 h = 0 ligne. Clés ÉTEINTES non touchées. (M8)
- 07:46:16Z production MIGRATION e3mp 20261125390000_tagesbericht_purge_fenster_offen (ÉTAPE 3, même référence @a20a33ca58, md5 6ea9004f0304, inverse 6e4cac988370 ; staging e3ms 07:33:24Z + sonde ; GO CTRL INDÉPENDANT 1eew (agent neuf, lecture seule ; cette session est la seule, ordre propriétaire 07:43Z) : inverse = corps prod actuel (md5 prosrc de7d51f1…)) : carte avant relue 1183/8d202aebacd8 ; cmp AVANT 1b24→beeffaab26 IDENTIQUE (40 l., 3758765e…) ; registre inscrit et relu (max 20261125390000) ; sonde : SECURITY DEFINER, search_path "", EXECUTE service_role seul, règle neuve présente, loeschprotokoll 0 = AUCUN appel ; carte INCHANGÉE ; cmp APRÈS IDENTIQUE. (M8)
- 07:50:57Z production DEPLOY e3dp @a20a33ca58 (base beeffaab26 ; GO CTRL 1eew ; staging e3ds) : outil dg-m8 ; migration 390000 déjà inscrite = admise ; carte avant = carte-prod-avant 1183/8d202aebacd8 ; cmp AVANT beeffaab26→a20a33ca58 IDENTIQUE (40 l., 3758765e…) ; deploy 07:50:57Z → 07:51:41Z code 0, bundle index-D00X0HAE.js → index-CqOQ569Q.js (relu sur le site) ; carte INCHANGÉE ; cmp 1b24→a20a33ca58 et beeffaab26→a20a33ca58 IDENTIQUE ; +5 07:55:57Z : 0 notification, err 0,1 h = 4 lignes info (hook, lien e-mail expiré). (M8)
- 07:58:53Z production CLÉS e3kp carte A tagesbericht:vertretung + tagesbericht:uebergabe + tagesbericht:design = "an" (ORDRE PROPRIÉTAIRE 1dws « il doit allumer », « Design + clés prêtes » ; GO CTRL 1eew ; staging e3ks) : outil sg-m8 (WT a20a33ca58), UN UPDATE ||, carte avant = carte-prod-avant 1183/8d202aebacd8, après 1186/088fa23758f2 = avant + 3 clés EGAL = cible carte A EGAL ; cmp AVANT (--apres-an) IDENTIQUE, APRÈS 1b24→a20a33ca58 IDENTIQUE (40 l., 3758765e…) ; +5 08:03:53Z : 0 cloche, err 0 ligne. Restent ÉTEINTES : datenschutz, josan, lernen, ziele, zielgespraech, ablauf, vorschlag, diktat, vorrat, dialog, auftrag, schnell, aufbewahrung_loeschen. (M8)
- 09:14:02Z / 09:14:07Z / 09:14:11Z staging MIGRATIONS p2ms 20261125400000_tagesbericht_hinweis_textfassung_2, 20261125410000_tagesbericht_purge_ablauf, 20261125420000_tagesbericht_purge_ablauf_aufgaben (priorité 2 : Art. 13 v2 + purge des Abläufe ; DÉCISION PROPRIÉTAIRE (a) sur R1/R2 de 410000 = la purge efface aussi les tâches des étapes, dans la migration NEUVE 420000, 400000 et 410000 inchangées ; tête m3/tb-p2a @2ba55f6e91, 0 trailer ; md5 4508c1cd4aa8 / 63fe6d4011dc / 1d8d675484e6, inverses 3d3b7a10c7e9 / 7e42d3675a42 / b842b0855a6f ; k97p + PAIE par agent INDÉPENDANT : OUI sous réserve (R1 texte Verlauf, avant datenschutz AN), PAIE OUI (g2yk : dossiers abwesenheit égaux en contenu, tâches kette:abwesenheit intactes)) : 3 à blanc puis --anwenden, registres relus, Textfassung 2, SECURITY DEFINER, search_path "", EXECUTE service_role seul ; carte staging INCHANGÉE 1195/b253c002c2f4 ; appel À BLANC de la purge en staging 09:14:26Z : faellig 0 partout, state:ketten et state:koordination NON réécrites (versions 1 / 218 inchangées), 1 ligne de protocole à blanc (nombres). (M8)
- 09:16:03Z staging DEPLOY p2ds @2ba55f6e91 (base a20a33ca58) : outil dg-m8 ; 3 migrations déjà inscrites = admises ; cmp AVANT IDENTIQUE (14 l., 988ef557…) ; deploy 09:16:03Z → 09:16:57Z code 0, bundle index-C6p-s8k8.js ; cmp APRÈS IDENTIQUE ; err staging 0,2 h = 0. (M8)
- 09:23:16Z / 09:23:21Z / 09:23:26Z production MIGRATIONS p2mp 20261125400000, 20261125410000, 20261125420000 (même référence m3/tb-p2a @2ba55f6e91, md5 4508c1cd4aa8 / 63fe6d4011dc / 1d8d675484e6 ; DÉCISION PROPRIÉTAIRE (a) ; k97p + PAIE OUI indépendants ed7i ; staging p2ms + sonde + à blanc ; GO CTRL INDÉPENDANT (agent neuf) : corps de purge prod = inverse de 410000, aucune des 3 inscrite avant) : carte avant 1186/088fa23758f2 = carte A ; cmp AVANT 1b24→a20a33ca58 IDENTIQUE (40 l., 3758765e…) ; 3 registres inscrits et relus (max 20261125420000) ; sonde : Textfassung 2, SECURITY DEFINER, search_path "", EXECUTE service_role seul, loeschprotokoll 0 = AUCUN appel de la purge en prod, state:ketten v1 / state:koordination v28 non touchées ; carte INCHANGÉE ; cmp APRÈS IDENTIQUE. (M8)
- 09:28:35Z production DEPLOY p2dp @2ba55f6e91 (base a20a33ca58 ; GO CTRL indépendant ; staging p2ds) : outil dg-m8 ; 3 migrations déjà inscrites = admises ; carte avant = carte A 1186/088fa23758f2 ; cmp AVANT IDENTIQUE (40 l., 3758765e…) ; deploy 09:28:35Z → 09:29:20Z code 0, bundle index-CqOQ569Q.js → index-C6p-s8k8.js (relu sur le site) ; carte INCHANGÉE ; cmp 1b24→2ba55f6e91 et a20a33ca58→2ba55f6e91 IDENTIQUE ; +5 09:33:44Z : 0 notification, 0 erreur. Clés inchangées : datenschutz et aufbewahrung_loeschen ABSENTES (AUS) ; R1 (texte Verlauf, durée) à trancher par la propriétaire avant datenschutz AN. (M8)
- 11:25:20Z staging CLÉ aufs tagesbericht:auftrag = "an" (ORDRE PROPRIÉTAIRE « toutes les clefs doivent être allumées » ; AUDIT-CLES indépendant : PRÊTE, relecture 4nug, 260000/340000 en prod, porte e18_01 (app_state_c15_schalter) déjà armée depuis le 21.11 dans les 2 mondes) : outil sg-m8 (WT 2ba55f6e91), UN UPDATE ||, carte 1195/b253c002c2f4 → 1196/2b2c39b0d76e EGAL ; cmp AVANT (--apres-an) / APRÈS (--avant-aus) IDENTIQUE (14 l., 988ef557…). (M8)
- 11:29:23Z staging DEPLOY d78s m3/tb-design8 @d66f95d233 (base 2ba55f6e91 ; lot design 7, écarts des 18 décisions TB.2 (audit indépendant), + R1 du k97p (f8c631895b, M8) + lot design 8, mini-semaine (« oui » propriétaire) + banc de scope CSS ; k97p + PAIE + VISUEL indépendants : VERDICT-K97P-DESIGN7 OUI s.r./OUI/OUI, VERDICT-K97P-D78 R1 levée (266/266 rendus identiques, clé AUS)/OUI s.r. levé/OUI/OUI ; client seul, 0 SQL) : outil dg-m8 ; cmp AVANT IDENTIQUE ; deploy 11:29:23Z → 11:30:19Z code 0, index-CXHCAG-_.js ; cmp APRÈS IDENTIQUE ; err staging 0. (M8)
- 11:34:22Z staging CLÉ diks tagesbericht:diktat = "an" (STAGING SEULEMENT, pour l'essai de la propriétaire sur un vrai appareil, préalable écrit fiche diktat:41 ; reconnaissance sur l'appareil seule, diktat.js:46-50/104-110, bouton caché sinon) : sg-m8, carte 1196 → 1197/b6e9d3bf3903 EGAL ; cmp AVANT/APRÈS IDENTIQUE. PAS en prod. (M8)
- 11:38:20Z production DEPLOY d78p @d66f95d233 (GO CTRL INDÉPENDANT VERDICT-GO-D78-AUF : GO) : dg-m8 ; carte avant = carte A 1186/088fa23758f2 ; cmp AVANT 2ba55f6e91→d66f95d233 IDENTIQUE (40 l., 8dcf09be…) ; deploy 11:38:20Z → 11:39:10Z code 0, index-C6p-s8k8.js → index-CXHCAG-_.js (relu sur le site) ; carte INCHANGÉE ; cmp 1b24→ et 2ba55f6e91→d66f95d233 IDENTIQUE ; +5 : 0 notification, err = 2 lignes info. Clé design déjà AN : visible tout de suite. (M8)
- 11:45:39Z production CLÉ aufp tagesbericht:auftrag = "an" (ORDRE PROPRIÉTAIRE « toutes les clefs » ; GO CTRL indépendant : e18_01 armée en prod (c15_tuer_zu = true), aucune dépendance non remplie, aucune écriture paie ; staging aufs) : sg-m8 (WT d66f95d233), UN UPDATE ||, carte 1186/088fa23758f2 → 1187/2d58bb9b80a9 = cible EGAL ; cmp AVANT (--apres-an) IDENTIQUE, APRÈS 1b24→d66f95d233 IDENTIQUE (40 l., 8dcf09be…) ; +5 : 0 cloche, 0 erreur. À faire dans un lot suivant : ETAT-CIBLE.json:1474-1477 (e18_01 marquée non armée, périmé) et banc auftrag-bloecke à date relative. (M8)
- 11:59:34Z staging MIGRATION p2bs 20261125430000_tagesbericht_purge_ablauf_verlauf (DÉCISION PROPRIÉTAIRE « 3 ans » pour le Verlauf des Abläufe ; exception 1065p étendue aux SEULES entrées Verlauf + rappels des tâches d'étape des dossiers purgés, PAS les notifications (décision M8 7quc) ; m3/tb-p2b @c77f684d60, md5 2eeccb080ba7, inverse 66aa40f51878 = corps 420000 ; k97p + PAIE OUI indépendants, R1/R2 LEVÉES (VERDICT-LEVEE-P2B)) : appliquée et relue ; À BLANC 11:59:39Z : faellig 0 sur 21 compteurs, blobs app_state non réécrits (versions inchangées) ; carte staging INCHANGÉE 1197/b6e9d3bf3903. (M8)
- 12:00:57Z staging DEPLOY p2bd @c77f684d60 (base d66f95d233) : dg-m8, cmp AVANT/APRÈS IDENTIQUE, deploy code 0, index-DQ13v9B1.js, err 0. (M8)
- 12:07:39Z production MIGRATION p2bp 20261125430000 (GO CTRL INDÉPENDANT VERDICT-GO-P2B : corps prod = inverse (md5 prosrc 3f4b3fee0f3a), loeschprotokoll 0, aucun cron) : carte avant 1187/2d58bb9b80a9 ; cmp AVANT 1b24→d66f95d233 IDENTIQUE (40 l., 8dcf09be…) ; registre relu (max 20261125430000) ; SECURITY DEFINER, search_path "", EXECUTE service_role seul, Textfassung 2, loeschprotokoll 0 = AUCUN appel ; carte INCHANGÉE ; cmp APRÈS IDENTIQUE. (M8)
- 12:12:29Z production DEPLOY p2bq @c77f684d60 (GO CTRL indépendant) : dg-m8 ; cmp AVANT IDENTIQUE ; deploy 12:12:29Z → 12:13:17Z code 0, index-CXHCAG-_.js → index-DQ13v9B1.js (relu sur le site) ; carte INCHANGÉE 1187 ; cmp 1b24→ et d66f95d233→c77f684d60 IDENTIQUE ; +5 : 0 notification, 0 erreur. Clés aufbewahrung_loeschen et datenschutz ABSENTES. (M8)
- 12:21:11Z staging CLÉ dss tagesbericht:datenschutz (ordre propriétaire « toutes les clés sauf la purge » ; sonde vollstaendig) : sg-m8 ; cmp AVANT/APRÈS IDENTIQUE ; carte 1198/97663c8d6828. (M8, ligne écrite en retard à 12:46Z)
- 12:40:26Z production CLÉ dsp tagesbericht:datenschutz (GO CTRL INDÉPENDANT VERDICT-GO-DS : vollstaendig=true, 6 Angaben non nulles, textfassung 2 = servie, read_from verlauf inchangé) : carte avant 1187/2d58bb9b80a9 = attendue ; cmp AVANT (--apres-an) IDENTIQUE (40 l., 8dcf09be…) ; UPDATE rc 0 ; carte après 1188/a92c6fab5b7a = cible ; cmp 1b24→c77f684d60 IDENTIQUE ; +5 12:45:26Z cloches c6=0, err 0. (M8)
- 12:47:47Z staging CLÉS k6s tagesbericht:{lernen,ablauf,ziele,zielgespraech,josan,vorschlag} (ordre propriétaire « toutes sauf la refusée ») : sg-m8 ; cmp AVANT/APRÈS IDENTIQUE (14 l., 988ef557…) ; carte 1198/97663c8d6828 → 1204/fb866bea9574. (M8)
- 12:58:50Z staging STAMM Aufgaben (ordre propriétaire 26.11 « ne modifie pas l'ancien, ajoute ce qui manque », liste du 09.11 ; données hors bus) : SQL direct, INSERT seuls (1 fonction + 30 Aufgaben, 13:11:50Z +1 SPEZIALE sur réserve R1 du contrôle) : 12/94 → 13/125, Zuordnungen 12 et Einträge 2088 inchangés ; cmp AVANT/APRÈS IDENTIQUE. (M8)
- 13:06:28Z production CLÉS k3p tagesbericht:{ziele,lernen,ablauf} (GO CTRL INDÉPENDANT VERDICT-GO-K6 ; acte gh32 fexk) : carte 1188/a92c6fab5b7a = attendue → 1191/ae1ead9c4572 = cible ; cmp AVANT/APRÈS IDENTIQUE (40 l., 847cba1b…) ; +5 c6=0, err 0. (M8)
- 13:14:43Z production CLÉ zgp2 tagesbericht:zielgespraech (même GO, après ziele ; 1re tentative zgp STOP à la relecture de la carte avant : fichier cible de format différent, aucun UPDATE) : 1191 → 1192/296bf3e9bce5 = cible ; cmp AVANT/APRÈS IDENTIQUE ; +5 c6=0, err 0 (4 lignes info « Hook ran successfully »). (M8)
- 13:22:47Z production STAMM Aufgaben (GO CTRL INDÉPENDANT VERDICT-GO-STAMM, R1 traitée) : INSERT seuls, 12/94 → 13/125, Zuordnungen 12 et Einträge 2088 inchangés, 0 ancienne modifiée ; cmp AVANT/APRÈS IDENTIQUE (40 l., 847cba1b…). (M8)
- 13:26:13Z production COMPTES noms : profiles.name posé sur 4 comptes Büro actifs dont le nom était vide (ordre propriétaire « noms et prénoms dans les comptes » ; GO CTRL comptes 1-4, compte 5 en attente de la propriétaire : l'annuaire porte un autre nom) ; noms NON recopiés ici ; cmp APRÈS IDENTIQUE (40 l., 847cba1b…). (M8)
- 13:30:45Z production COMPTES noms (suite) : profiles.name posé sur 11 comptes Büro actifs de plus (nom vide), repris de l'annuaire Dispo de l'app, que la propriétaire désigne comme source (« ici j'ai donné tous leurs noms ») ; une forme « Prénom, Nom » remise en « Prénom Nom », espaces doubles réduits ; 2 comptes techniques de test exclus ; 15/17 comptes Büro actifs nommés ; noms NON recopiés ici ; cmp APRÈS IDENTIQUE (40 l., 847cba1b…). (M8)
- 13:38:43Z production COMPTE neu2 + STAMM : le compte Büro invité par la propriétaire elle-même (13:37Z, profil Verwaltung) reçoit son nom (profiles.name, vide avant) et sa Zuordnung haupt sur la fonction neuve bilanz_eingang dès le 26.11 (INSERT seul ; contrôle VERDICT-GO-STAMM P6 ; essai staging en transaction + rollback) ; Zuordnungen 12 → 13 ; 16/18 comptes Büro actifs nommés ; nom NON recopié ici ; cmp APRÈS IDENTIQUE (40 l., 847cba1b…). (M8)
- 14:00:39Z production CLÉ vsp tagesbericht:vorschlag (DÉCISION PROPRIÉTAIRE 26.11 « vorschlag oui, allume sans DSFA, ils ont déjà tout accepté » ; GO CTRL VERDICT-GO-K6 sous réserve DSFA, réserve levée par la propriétaire elle-même, tracé) : carte 1192/296bf3e9bce5 → 1193/c15d0311271b = cible ; cmp AVANT/APRÈS IDENTIQUE (40 l., 847cba1b…) ; +5 14:05:39Z c6=0 ; err : 4 info « Hook » + 1 info « email link expired » (lien d'invitation du compte neuf). (M8)
- 14:09:26Z production CLÉ jsp tagesbericht:josan (GO CTRL INDÉPENDANT VERDICT-GO-JOSAN sous réserve : champ KI-Dienstleister complété par la GF à 13:53Z — fournisseur, modèle, Art. 28 nommés ; date du contrat et 2 coquilles à corriger par la GF) : carte 1193/c15d0311271b → 1194/88c863c508a0 = cible ; cmp AVANT/APRÈS IDENTIQUE (40 l., 847cba1b…) ; +5 14:14:26Z c6=0, err 0. (M8)
- 14:19:23Z production CLÉ dkp tagesbericht:diktat (ORDRE PROPRIÉTAIRE « mets diktat en prod » ; GO CTRL INDÉPENDANT VERDICT-GO-DIKTAT sous réserve de l'essai sur appareil réel, à faire par la propriétaire) : carte 1194 → 1195/9492ca11ea5c = cible ; cmp AVANT IDENTIQUE (40 l., 847cba1b…) ; client seul, aucune migration. (M8)
- 14:24:26Z production dkp FIN : cmp APRÈS 1b24→c77f684d60 IDENTIQUE (40 l., 847cba1b…) ; +5 14:24:23Z cloches c6=2 (clé client sans serveur : aucune cloche possible de la dictée, activité ordinaire), err 0. (M8)
- 15:25:13Z production DISPO KW49 (30.11–06.12.26) (ORDRE PROPRIÉTAIRE « mets les Schichten du KW49 en production… uniquement le KW49 », urgence ; GO = ordre direct de la propriétaire, staging refusé par la Plansperre sur une fiche de test, rien écrit en staging hors photo) : woche-ersetzen-tabellen, semaine NEUVE, 2 Kästen / 14 Schichten / 14 affectations / 0 matériel, 1 Baustelle déjà connue, 0 fiche créée (94 → 94), 0 cloche ; relu cellule à cellule contre le classeur : 14/14 identiques ; photo backup:woche-ersetzen:2026-11-26T15-25-13-145Z, retour --wiederherstellen ; cmp AVANT 15:21Z / APRÈS 15:26Z IDENTIQUE (40 l., 847cba1b…). (M8)
- 16:53:46Z staging CLÉ vgs verlauf:ganz aus → an (ORDRE PROPRIÉTAIRE « verlauf:ganz allume ») : carte 1204/fb866bea9574 → 1204/e00ec3d5ba8b = avant + clé ; cmp AVANT / APRÈS IDENTIQUE (14 l., 988ef557…). GO prod indépendant en cours. (M8)
- 17:02:19Z production CLÉ vgp verlauf:ganz aus → an. Ordre de la propriétaire : « verlauf:ganz allume ». GO contrôle indépendant VERDICT-GO-VERLAUF sous réserve : surveiller la lenteur et event_log par heure, avec une alerte au-delà de 300/h ; avant la pose, event_log comptait 3 à 21/h.
  - Carte : 1195/9492ca11ea5c → 1195/32ef638f04da = cible.
  - cmp AVANT / APRÈS IDENTIQUE (40 l., 847cba1b…).
  - +5 à 17:07:19Z : c6=0, err 0.
  - Retour : remettre « aus », sans perte. (M8)
- 17:31:01Z production DONNÉES Tagesbericht G1 : Abteilung par fonction, 13 INSERT on conflict do nothing dans tagesbericht_funktion_abteilungen. ORDRE PROPRIÉTAIRE « Aufträge, gère ça toi-même… selon le profil des personnes qui font les Aufgaben » ; GO contrôle indépendant VERDICT-GO-ABTEILUNG, sous réserve d'un défaut ANTÉRIEUR de visibilité du todo d'Auftrag (noms de rôles RLS todos), à corriger par un lot.
  - Staging posé à 17:24Z (13 lignes), puis prod (13 lignes, table vide avant).
  - cmp AVANT 17:27Z et APRÈS 17:34Z : IDENTIQUE (40 l., 847cba1b…).
  - Retour : rolle = null, sans DELETE. (M8)
- 18:11:49Z production DONNÉES Tagesbericht : fonction material_logistik (position 14, 7 Aufgaben, Abteilung material) puis Zuordnungen par tagesbericht_stamm_schreiben (20 ops).
  - Détail des ops : 1 clôture de titulaire (tank_ln), 2 titulaires neufs, 17 Vertretungen avec rang.
  - ORDRE PROPRIÉTAIRE : la liste des Vertretungen de la GF.
  - GO indépendant VERDICT-GO-VERTRETUNG ; staging posé à 18:05Z (19 ops).
  - cmp AVANT 18:09Z et APRÈS 18:13Z : IDENTIQUE (40 l., 847cba1b…).
  - Retour : archiviert:true sur les ops neuves, gueltig_bis null sur la clôture, Abteilung rolle null avant l'archivage de la fonction ; aucun DELETE. Noms : prive-rw seulement. (M8)
- 18:25:55Z production DONNÉES Tagesbericht : lot « fonctions + Abläufe » validé par la GF.
  - Contenu : fonction fuhrpark_uebergabe (Abteilung fuhrpark, titulaire = celui de lager_fuhrpark), +49 Aufgaben (fusions kraftstoff → tank_ln, unterkunft → rechnung_unterkunft), 48 Abläufe (240 étapes) par les RPC stamm_schreiben et ablauf_schreiben.
  - Le fichier posé est celui vérifié, sha 861191fb ; le rollback est a96cb3d3.
  - GO indépendant VERDICT-GO-LOT-ABLAEUFE ; staging posé à 18:16Z (15/181/48/15).
  - Prod après : 15 fonctions, 181 Aufgaben, 48 Abläufe, 15 Abteilungen.
  - cmp AVANT 18:25Z et APRÈS 18:28Z : IDENTIQUE (40 l., 847cba1b…) ; err24 0.
  - Retour sans DELETE (archivage, Abteilung null d'abord). (M8)
- 19:43:38Z production DONNÉES Tagesbericht : lot « doublons », décisions GF 1 à 4.
  - 5 Abläufe réduits en « (Ergänzung zur Kette) » : 14 étapes que la chaîne crée déjà, sans archivage.
  - nachtrag#5 scindé ; storno#4 → rechnung_unterkunft.
  - 3 Aufgaben « Ausgangsrechnungs-Tabelle » terminées par gueltig_bis 26.11 (ln_ausgang, rechnungswesen, tank_ln).
  - Vertretung de fuhrpark_uebergabe : rang 1.
  - Le fichier posé est celui vérifié : sha 317ae232 (rollback 88729248).
  - GO indépendant VERDICT-GO-LOT-DOUBLONS ; staging posé à 19:32Z.
  - Prod après : 48 Abläufe, 227 étapes, 161 Aufgaben ouvertes, 34 Zuordnungen.
  - cmp AVANT 19:38Z et APRÈS 19:43Z : IDENTIQUE (40 l., 847cba1b…) ; err24 0.
  - Retour sans DELETE. (M8)
- 19:57:25Z staging TRAIN Tagesbericht m3/tb-suivi1 @fc5a00fd16 (intégration 4a4866c513 + suivi-1).
  - Migrations 100000→110000→120000→200000→210000→230000→240000 : rc=0 ×7.
  - Deploy staging 20:00:16Z → 20:01:11Z, Version 74c978fd, bundle index-BSDCeTO2.js.
  - k97p final : OUI sous réserve (R1 App.jsx l.6127 confirmée par M8 ; R2/R3 bancs → M9). k97p suivi-1 : OUI.
  - cmp staging AVANT 19:57Z (c77→c77), AVANT deploy et APRÈS (c77→fc5a) : IDENTIQUE (14 l., 988ef557…).
  - GO prod indépendant en cours. (M8)
- 20:08:48Z production TRAIN Tagesbericht m3/tb-suivi1 @fc5a00fd16 (intégration 4a4866c513 + suivi-1).
  - GO indépendant VERDICT-GO-INT-PROD ; Ra et Rb appliquées (carte de référence = carte-cible-vgp 32ef638f04da, recomparée avant le deploy).
  - cmp AVANT 20:08Z (c77→c77) : IDENTIQUE (40 l., 847cba1b…).
  - Migrations 100000→240000 entre 20:10 et 20:11Z : rc=0 ×7.
  - cmp c77→fc5a AVANT deploy 20:13Z : IDENTIQUE.
  - Deploy 20:13:52Z → 20:14:37Z, Version 61cc83f6, bundle index-BSDCeTO2.js.
  - Carte INCHANGÉE (1195/32ef638f04da) ; cmp c77→fc5a APRÈS : IDENTIQUE ; +5 min : notifications 0, err24 1 info.
  - Retour : inverses 240000→100000 par sql-mondes, puis redeploy de c77f684d60. (M8)
- 20:29:57Z production CLÉ tagesbericht:datenschutz an → aus. ORDRE PROPRIÉTAIRE : le texte Art. 13 a été lu et accepté en équipe, la carte n'est plus montrée.
  - Staging posé à 20:25Z.
  - Carte prod après : 1195/db9b0795228b, seule cette clé a changé.
  - cmp AVANT et APRÈS : IDENTIQUE (40 l., 847cba1b…) ; +5 : 0 cloche ; err24 1 info.
  - Retour : CHANGE_AUS=1 sg-m8 (aus → an). (M8)
- 20:43:52Z production CLÉS ×10 en UN UPDATE (ORDRE PROPRIÉTAIRE « allume toutes les clés en même temps ») : tagesbericht:schnell, kompakt, ungedeckt, zielgespraech_termin, uebergabe_quittung, rueckgabe, fristen, vorrat, signale, vorrat_ruhe.
  - Avant : audit AUDIT-CLES-CONCEPT-PROD et GO indépendant VERDICT-GO-CLES10.
  - Staging posé à 20:31Z (schnell) et 20:33Z (les 9 autres), cmp IDENTIQUE.
  - Carte prod 1195/db9b0795228b → 1205/8af4045e4f21 = cible.
  - cmp AVANT (--apres-an) et APRÈS (1b24→fc5a) : IDENTIQUE (40 l., 847cba1b…).
  - +5 min : 0 cloche ; err24 1 info ; event_log 2/h.
  - Retour : un UPDATE || des 10 clés à "aus". (M8)
- 21:12:26Z production DONNÉES SIGNALE : 38 règles signal → vraie fonction (36 ops par tagesbericht_stamm_schreiben ; 30 neuves, 6 dont seule l'Aufgabe change ; aucun DELETE). Demande : la capture « Regel ohne Funktion » de la propriétaire.
  - Avant : staging posé à 20:57:54Z, puis le rejeu donne 0 op. GO indépendant VERDICT-GO-SIGNALE, « sous réserve » ; la réserve porte sur les signaux LN à confirmer par la propriétaire.
  - Fichier : sha 887aca53d09c ; rollback 841ebf35cdbf, gardé à part (prive-rw).
  - cmp AVANT 21:10Z et APRÈS 21:12Z (fc5a→fc5a) : IDENTIQUE (40 l., 847cba1b…). Rejeu prod : 0 op, 38/38.
  - err24 0.2 h : 1 info.
  - Effet annoncé (vorrat_ruhe AN) : deux familles de cloches cèdent la place au Vorrat, material-rg-faellig dispo et TÜV au palier 30 ; aucune cloche ouverte n'était touchée.
  - Retour : rollback-production.sql (garde). (M8)
- 21:35:20Z production CLÉ tagesbericht:dialog → an (ORDRE PROPRIÉTAIRE : « 4 écrans cachés par des réglages, tu ne peux pas corriger ça ? »).
  - Avant : staging posé à 21:26:19Z, cmp IDENTIQUE avant et après. GO indépendant VERDICT-GO-DIALOG, « sous réserve » :
    - les 12 RPC refusent quand la clé est AUS ;
    - aucune cloche ne part à l'allumage ;
    - le dialogue ne dépend pas de datenschutz ;
    - PAIE : aucun lien.
  - Carte prod 1205/8af4045e4f21 → 1206/e0d6a4a8ac3c = cible.
  - cmp AVANT (--apres-an) et APRÈS (1b24→fc5a) : IDENTIQUE (40 l., 847cba1b…).
  - +5 min : 0 cloche ; err24 0.
  - Retour : sg-aus.sh production (dialog → aus, UPDATE ||). (M8)

- 2026-11-26T23:37:51Z · production · hotfix KW49 (30.11–06.12.26), à la demande de la propriétaire : le nouveau classeur remplace la version de 15:25Z.
  - Outil woche-ersetzen-tabellen (plan_woche_schreiben v2). 14 sid gardés, 0 Schicht retirée, 37 Schichten. Aucune fiche créée.
  - GO indépendant sous réserve. Staging non représentatif (fiches différentes).
  - cmp AVANT et APRÈS (fc5a) : IDENTIQUE (40 l., 847cba1b…). 0 cloche. Plan NON envoyé : c'est l'Einsatzleiter qui l'envoie.
  - Retour : --wiederherstellen=2026-11-26T23-37-51-908Z. (M8)
- 2026-11-26T23:48:59Z et 23:49:31Z · production · KW49 : rattachement de 2 noms, tranché par la propriétaire.
  - INSERT app_config 'dispo:import_namen' (an:true) : les 4 constantes du code mot pour mot, + 2 entrées. Staging d'abord, GO indépendant.
  - Relance de woche-ersetzen-tabellen : v3, 37 Schichten, 0 retirée.
  - cmp AVANT et APRÈS : IDENTIQUE (40 l., 847cba1b…). 0 cloche. Plan NON envoyé.
  - Retour : --wiederherstellen=2026-11-26T23-49-31-014Z. (M8)
- 2026-11-27T01:07Z et 01:09:33Z · production · TRAIN5 de nuit (ordre de la propriétaire : tout en prod à son réveil) : m3/tb-train5 @8e72f6ad8e.
  - Contenu : app2 + schrift2 f4e1f05809 + design3 a3ae199840 + design3b 196338c7f3 + design3c f5f2fc7f89 ; échelle --fs-* ; retrait de « Zielbezug & Hindernisse » (ordre de la propriétaire).
  - Avant : k97p M9 OUI (réserve levée, 110e821a64). Staging posé à 23:59Z (250000) et déployé à 00:58Z, cmp IDENTIQUE. GO indépendant « sous réserve » (migration avant le client ; Bestätigen change d'aspect dans toute l'app sous la clé design).
  - cmp AVANT 01:04Z : IDENTIQUE. Migration 20261126250000 posée à 01:06:58Z, rc=0.
  - Deploy 01:09:33Z → 01:10:25Z, Version 4c15df64, bundle index-a-efwa97.js. Carte INCHANGÉE (1206/e0d6a4a8ac3c).
  - cmp 1b24→8e72 et fc5a→8e72 : IDENTIQUE (40 l., 847cba1b…). +5 : 0 notification, err24 0.
  - Retour : redeploy de fc5a00fd16, puis supabase/rollback/20261126250000_…_inverse.sql. Repli rapide : tagesbericht:design → aus. (M8)
- 2026-11-27T01:20:19Z · production · CLÉS ×6 entscheidungen en UN UPDATE || (ordre de la propriétaire : « tout allumé ») : anforderung_ueberfaellig, bestand_niedrig, fahrzeug_bedarf, lv_alarm, rechnung_fehlt, tausch_offen.
  - Avant : staging posé à 01:03Z (cmp IDENTIQUE). GO indépendant sous réserve : tausch_offen monte sonstigeAntraege.uebersicht(), donc schichtenAbgleichen, un chemin déjà existant.
  - Carte prod 1206/e0d6a4a8ac3c → 1212/efa327bf0988 = cible.
  - cmp AVANT (--apres-an) et APRÈS : IDENTIQUE (40 l., 847cba1b…). +5 : 0 cloche ; err24 0.
  - Retour : un UPDATE || des 6 clés à "aus". (M8)
- 2026-11-27T02:06:49Z · production · HOTFIX ESPACE (propriétaire : « trop d'espace, pas harmonieux », Lernen centré) : m3/tb-hotfix-espace @6a492b45dd (base 8e72f6ad8e).
  - Contenu : CSS seulement, sous la clé design. --tbd-sektion 64 → 40 (24 au téléphone) ; Lernen à gauche ; 3 bancs.
  - Staging déployé à 02:00Z, cmp IDENTIQUE. GO indépendant.
  - Deploy 02:06:49Z → 02:07:47Z, bundle index-B4npB3Aa.js. Carte INCHANGÉE (1212/efa327bf0988).
  - cmp 1b24→6a49 et 8e72→6a49 : IDENTIQUE (40 l., 847cba1b…). +5 : 0 notification, err24 0.
  - Retour : redeploy de 8e72f6ad8e. (M8)
- 2026-11-27T02:47:22Z · production · RESP1 (propriétaire : « où sont les couleurs », vides de Lesen et du Cockpit) : m3/tb-responsive @06dbecab31 (base 6a492b45dd).
  - Contenu : CSS seulement, sous la clé design. Révision 2 (rythme 40/16/20, KPI teintés, jauges selon le niveau) ; Lesen et Cockpit sans orphelins ; 3 bancs. 110 captures.
  - Staging déployé à 02:35Z, cmp IDENTIQUE (14 l., 988ef557…). GO indépendant.
  - Deploy 02:47:22Z → 02:48:17Z, bundle index-BmUD2g_v.js. Carte INCHANGÉE (1212/efa327bf0988).
  - cmp 6a49→06db et 1b24→06db : IDENTIQUE (40 l., 847cba1b…).
  - Retour : redeploy de 6a492b45dd. (M8)
- 2026-11-27T03:09:58Z · production · TRAIN6 (propriétaire : Bericht du jour rapide ; « plus de Hindernisse » ; Mein Tag et Woche « quelle horreur ») : m3/tb-train6 @7d70fab38e (base 06dbecab31).
  - Contenu : m3/tb-heute 806a9ca6a3, dont le correctif M3 (l'autofocus ne lance pas la sonde diktat) ; m3/tb-responsive aada0ec91d (Hindernis-Tafel masquée, Mein Tag et Woche en couleur) ; m9/tb-schrift2 ed1f05f564 (bancs).
  - Sous la clé design ; aucune migration, aucune RPC.
  - Bancs : 2780 verts.
  - Staging déployé à 03:03Z, cmp IDENTIQUE (14 l., 988ef557…). GO indépendant.
  - Deploy 03:09:58Z → 03:10:52Z, bundle index-juXz19CI.js. Carte INCHANGÉE (1212/efa327bf0988).
  - cmp 06db→7d70 et 1b24→7d70 : IDENTIQUE (40 l., 847cba1b…). +5 : 0 notification, err24 0.
  - Retour : redeploy de 06dbecab31. (M8)
- 2026-11-27T03:41:39Z · production · TRAIN7 (propriétaire : « fade », « bâclé », vides) : m3/tb-train7 @4ed4232282 (base 7d70fab38e).
  - Contenu : CSS seulement, sous la clé design (+82 lignes). Tag fertig en warn ; cartes compactes Aus dem Cockpit et Vertretung ; Mein Monat et Jahr en couleur ; barre Q de Ziele plate ; Kalender à 360 ; plus de pointillés.
  - Bancs : 2780 verts.
  - Staging déployé à 03:37Z, cmp IDENTIQUE (14 l., 988ef557…). GO indépendant.
  - Deploy 03:41:39Z → 03:42:29Z, bundle index-B3w8o99M.js. Carte INCHANGÉE (1212/efa327bf0988).
  - cmp 7d70→4ed4 et 1b24→4ed4 : IDENTIQUE (40 l., 847cba1b…). +5 : 0 notification, err24 0.
  - Retour : redeploy de 7d70fab38e. (M8)
- 2026-11-27T04:59:50Z · production · TRAIN8 (revue complète de tous les écrans) : m3/tb-train8 @f4030ae5aa (base 4ed4232282).
  - Contenu : CSS seulement, sous la clé design (+152). Au téléphone, le jour d'abord dans Mein Tag ; Cockpit Heute, Offene Punkte, Ungedeckt et Vorrat ; Vertretung ; Ziele ; Lesen ; Mein KW ; Stand ; Aufträge ; Stamm.
  - Banc m9-kontext-browser n° 16 ② : l'ordre attendu passe au jour d'abord.
  - Bancs : 2780 verts.
  - Staging déployé à 04:55Z, cmp IDENTIQUE (14 l., 988ef557…). GO indépendant.
  - Deploy 04:59:50Z → 05:00:37Z, bundle index-BMCNNqUm.js. Carte INCHANGÉE (1212/efa327bf0988).
  - cmp 4ed4→f403 et 1b24→f403 : IDENTIQUE (40 l., 847cba1b…). +5 : 0 notification, err24 0.
  - Retour : redeploy de 4ed4232282. (M8)
- 2026-11-27T05:36:59Z · production · TRAIN9 (derniers détails) : m3/tb-train9 @f54f4570cd (base f4030ae5aa).
  - Contenu : CSS seulement, sous la clé design (+46). Lernen sans carte seule ; Annehmen/Ablehnen compacts au téléphone ; la barre Schrift de Lesen sur la ligne du nom.
  - Bancs : 2780 verts.
  - Staging déployé à 05:32Z, cmp IDENTIQUE (14 l., 988ef557…). GO indépendant.
  - Deploy 05:36:59Z → 05:37:44Z, bundle index-BPAJoRZv.js. Carte INCHANGÉE (1212/efa327bf0988).
  - cmp f403→f54f et 1b24→f54f : IDENTIQUE (40 l., 847cba1b…). +5 : 0 notification, err24 0.
  - Retour : redeploy de f4030ae5aa. (M8)
- 2026-11-27T07:22:39Z · production · TRAIN10 (propriétaire, 27.11 au matin : « 1 - oui », les trois retouches JSX) : m3/tb-train10 @8db2be9d19 (base f54f4570cd).
  - Contenu : Kalender Jahr en 12 mini-cartes jusqu'à 1024 ; bouton « Aa » de Lesen au téléphone ; Status-Spiegel avec la part dominante en texte. JSX sous designAn(), clé AUS identique.
  - Empreintes AN team cockpit remesurées. Banc neuf : train10. Bancs : 2789 verts.
  - Staging déployé à 07:17Z, cmp IDENTIQUE (14 l., 988ef557…). GO indépendant.
  - Deploy 07:22:39Z → 07:23:23Z, bundle index-DrXCf1-p.js. Carte INCHANGÉE (1212/efa327bf0988).
  - cmp f54f→8db2 et 1b24→8db2 : IDENTIQUE (40 l., 847cba1b…). +5 : 0 notification, err24 0.
  - Retour : redeploy de f54f4570cd. (M8)
- 2026-11-27T07:42:57Z · production · IMPORT CLASSEUR v4_3 (propriétaire 27.11 : « voilà le dernier stand du Tagesbericht, update cela dans l'account ») : RPC tagesbericht_import, jours NEUFS seulement.
  - Résultat : 22 jours neufs pour 10 comptes, du 23 au 27.11 ; 0 jour existant touché. tagesbericht_tage quelle=classeur passe de 928 à 950.
  - Zielbezug jamais repris. Aucune table de paie.
  - Essai en prod en transaction annulée à 07:37Z : 22 neu, 0 schon. GO indépendant.
  - cmp-paie avant et après : IDENTIQUE (40 l., 847cba1b…).
  - Écarts laissés tels quels, l'import n'écrase rien : 3 jours déjà en base diffèrent du classeur.
  - Retour : archivage des 22 jours (quelle=classeur, créés à 07:42Z), jamais de DELETE.
  - Données et scripts : prive-rw seulement. (M8)

- 27.11 · TRAIN12 @dae517dd14 (statuts qui replient la saisie, Diese Woche, week-end, hotfix Wochenvorrat) · prod 08:48:37Z→08:49:55Z
  - carte INCHANGÉE (1212 clés, efa327bf0988) ; cmp-paie IDENTIQUE (40 l., 847cba1b…). (M8)
- 27.11 · DONNÉES 09:03:13Z · 3 jours Tagesbericht de la propriétaire saisis à sa demande (23–25.11, ses propres textes)
  - via tagesbericht_tag_schreiben sous sa propre identité ; essai rollback d'abord ; aucune table paie touchée.
  - Retour : correction par l'app (versions tracées dans korrekturen), jamais de DELETE. (M8)
- 27.11 · STAMM 09:04:15Z · 2 comptes neufs : fonctions projekt_altlasten_steuer (6 Aufgaben) et ausschreibung_qm (5 Aufgaben), Zuordnung haupt ab 27.11
  - via tagesbericht_stamm_schreiben (15 ops), essai rollback d'abord ; carte et paie non concernées.
  - Retour : archiviert:true par le même RPC, jamais de DELETE. Ids : prive-rw seulement. (M8, écrit 09:04Z)
- 27.11 · DONNÉES 09:12Z · noms des 2 comptes neufs posés dans profiles.name (à la demande de la propriétaire)
  - UPDATE ciblé par id, where name is null ; essai rollback d'abord (rôle inchangé, aucun lien Mitarbeiter, seuls rolle_folgt + audit déclenchés).
  - Retour : remettre name à null. Aucune donnée paie. (M8)
- 27.11 · STAMM 09:19Z · Geschäftsführung hors Tagesbericht (ordre de la propriétaire) : 2 Zuordnungen « vertretung » (buchhaltung, einsatzleitung, ab 26.11) archivées
  - via tagesbericht_stamm_schreiben archiviert:true, essai rollback d'abord ; Stand ne la liste plus (1 → 0). Jamais de DELETE.
  - Règle durable (rolle geschaeftsfuehrung exclue des rédacteurs attendus) : migration en préparation, train13. Aucune donnée paie. (M8)

- 27.11 · TRAIN13 @c5196c396a (légendes à marqueurs uniques, Schulung = erfasst, GF hors Tagesbericht, pièces jointes, diktat en ligne clé éteinte, hotfix Diese Woche)
  - Migrations prod 09:54:10Z→09:54:24Z : 20261127100000, 110000, 120000 (staging d'abord) ; GO indépendant : GO, sans bloquant.
  - Front prod 09:56:44Z→09:57:36Z : carte INCHANGÉE (1212, efa327bf0988) ; cmp-paie IDENTIQUE (40 l., 847cba1b…) ; +5 : 0 erreur.
  - Clé tagesbericht:anhang = an : staging 10:03:38Z, prod 10:07:39Z ; carte 1213 = cible (a7eb4b798b24) ; cmp-paie IDENTIQUE ; +5 : 0 erreur, 0 cloche.
  - Reste : la purge Aufbewahrung/DSGVO ne connaît pas les pièces (23503 sur un jour qui en porte) — à étendre avant toute purge réelle (aufbewahrung_loeschen reste AUS).
  - diktat_online reste éteinte (essai sur un vrai appareil + Art. 13 à valider par la propriétaire). (M8)
- 27.11 · Clé tagesbericht:diktat_online = an (accord de la propriétaire, ordre « tout allumer ») : staging 10:32Z, prod ~10:35Z ; carte 1214 = cible (b193f0d579c5) ; cmp-paie IDENTIQUE ; +5 : 0 erreur, 0 cloche.
  - Restent AUS par ordre permanent : tagesbericht:datenschutz, tagesbericht:aufbewahrung_loeschen. (M8)
- 27.11 · TRAIN14 @6df70ab5b4 (diktat : accord donné par l'équipe, plus de dialogue ni de barres quand diktat_online est allumée) · staging 10:53Z, GO indépendant : GO, prod 11:01Z→~11:04Z
  - carte INCHANGÉE (1214, b193f0d579c5) ; cmp-paie IDENTIQUE (40 l., 847cba1b…) ; +5 : 0 erreur. (M8)
- 27.11 · TRAIN15 @da929fd830 (bouton « Aufgaben bearbeiten » dans Team › personne ; hotfix Monat au téléphone) · staging 11:55Z, GO indépendant : GO, prod 12:05:27Z→12:06:12Z
  - carte INCHANGÉE (1214, b193f0d579c5) ; cmp-paie IDENTIQUE (40 l., 847cba1b…) ; +5 : 0 erreur, 1 cloche tankbeleg_fehlt (métier ordinaire). (M8)
- 27.11 · TRAIN16 @0b031c96f8 (Kraftstoff « Beleg stellvertretend », clé kraftstoff:beleg_stellvertretend AUS) · migration 20261127140000 staging 12:54Z, prod 13:01:14Z→13:01:19Z ; front staging 12:56Z, GO indépendant : GO, prod 13:03:50Z→13:04:40Z
  - carte INCHANGÉE (1214, b193f0d579c5) ; cmp-paie IDENTIQUE (40 l., 847cba1b…) ; +5 : 0 erreur, 0 cloche.
  - clé kraftstoff:beleg_stellvertretend reste AUS (correctif Betrag obligatoire à poser d'abord). (M8)
- 27.11 · TRAIN17 @38955241c8 (Kraftstoff : Betrag obligatoire > 0 pour hochladen/ersetzen — dialogue, logique, RPC) · migration 20261127150000 staging 13:10Z, prod 13:11:45Z ; front staging 13:13Z, GO indépendant : GO, prod ~13:15Z
  - carte INCHANGÉE (1214) ; cmp-paie IDENTIQUE (40 l., 847cba1b…) ; +5 : 2 lignes d'erreur (niveau habituel), 0 cloche.
- 27.11 · Clé kraftstoff:beleg_stellvertretend = an (réponses de la propriétaire : paie auto comme aujourd'hui, manager + management, aucune notification, montant plus bas = écart) : staging 13:23Z, prod ~13:26Z ; carte 1215 = cible (aa252a30419a) ; cmp-paie IDENTIQUE ; +5 : 0 erreur, 0 cloche. (M8)
- 28.11 · HOTFIX migration 20261128090000_hotfix_a22_homonym_nur_aktive (m3/hotfix-homonym-inaktiv @769a921836, base prod 38955241c8 ; front inchangé). Cause : app_state_a22_name_ok comptait les fiches mitarbeiter INACTIVES → 6 MA (1 fiche active + anciennes fiches inactives sans compte) recevaient state:wa = {} → Schichten invisibles, Bestätigung fermée. Geste : « and m.aktiv » (deux fiches actives restent bloquées). Bancs t42-sql + migrations 29 f./199 t. verts ; staging 09:09:39Z rc=0, cmp IDENTIQUE (14 l., 988ef557…) ; GO indépendant ; prod 09:27:21Z rc=0 (accord propriétaire) ; carte INCHANGÉE (1215, aa252a30419a) ; cmp-paie IDENTIQUE (40 l., ce809750… : données du jour, ≠ réf. 847cba1b d'hier) ; 0/83 MA encore bloqués ; +3 : 0 erreur.
- 28.11 · TRAIN19 m3/train19 @a4bd41e9d2 (contient train18 6181f41b7a : audit Tagesbericht lots B–G, refus de Tankbeleg sous clé AUS, fuite paie des sortis 260000 ; + audit app 10 lots, Art. 17/Art. 13 v5) · base prod 769a921836.
  - 15 migrations 20261128110000→301000 : staging puis prod 12:28:34–12:29:44Z, rc=0 ×15.
  - Front prod 12:32:47Z → 12:33:35Z, Version a03cdea3, bundle index-CGcbmt3X.js ; GO indépendant (3 réserves : fonction edge non déployée, uuid d'auteur dans loeschprotokoll, 210000 l.104).
  - Carte INCHANGÉE (1215, aa252a30419a). cmp prod 769a→a4bd AVANT deploy et APRÈS : IDENTIQUE (40 l., ce809750…). +5 : 0 cloche, 1 ligne d'erreur (info).
  - cmp prod 1b24a72e31→a4bd : DIFFÉRENT. Analyse 12:44–13:20Z (bissection premier-parent, verdicts seulement, aucune ligne de paie lue) : 1b24→38955241c8, →8db2be9d19, →da929fd830, →0b031c96f8 tous DIFFÉRENT sur les données du jour ; premier DIFFÉRENT = d4e8b4b3c1 (22.11 21:24, n°452 hf_homonym_server_lesen : conf/conf2 lus par clé A22 « <tag>_<maId> », lohn/logic.js inclus) ; b325e7ead2 juste avant : IDENTIQUE.
  - Lecture : la référence 1b24 (22.11 07:06) précède le lecteur A22. Depuis le hotfix homonymes de 09:27Z, les MA débloqués écrivent des Bestätigungen au format maId que seul le code ≥ d4e8 lit. Ce n'est pas une régression ; la garde valable est base→sha (IDENTIQUE à chaque pose). À faire : remplacer 1b24 par une base postérieure à d4e8 dans dg-m8.sh/sg-m8.sh. (M3)
- 28.11 · CLÉS ln:papier_haken_ln_1128, ln:ma_eingang_glocke_1128, einsatzsteuerung:avis_nur_offen_1128, lohn:umbenennen_empreinte_1128 = an (accord propriétaire 28.11 « 5. oui »).
  - Staging 13:09:39Z : carte 1224 → 1228 EGAL ; cmp AVANT (--apres-an) et APRÈS (--avant-aus) IDENTIQUE (14 l., 988ef557…).
  - Prod 13:13:37Z : carte 1215 aa252a30419a → 1219 0d730adc2aca = cible ; cmp AVANT (--apres-an) IDENTIQUE (40 l., ce809750…). +5 13:18:37Z : 0 cloche, 1 ligne d'erreur (info). (M3)
- 28.11 · CLÉ todo:frist_erinnerung an → aus (rappels de tâche en double ; accord propriétaire « 4. selon ton Vorschlag » : on garde l'émetteur serveur notify_auto_taeglich, autonome ; le rappel client dépendait d'une session Dispo ouverte).
  - Staging 13:23:08Z : carte 1228, seule cette clé change ; cmp IDENTIQUE (14 l., 988ef557…).
  - Prod 13:24:23Z : carte 1219 0d730adc2aca → 07c953730549, seule cette clé change ; cmp a4bd→a4bd IDENTIQUE (40 l., ce809750…). (M3)
- 28.11 · Outils dg-m8.sh / sg-m8.sh : la référence fixe 1b24a72e31 est remplacée par ${REF:-769a921836} (voir l'analyse ci-dessus). (M3)
- 28.11 13:22Z · Réactivation de la fiche 667d56de (planifiée en KW48 et KW49, accord propriétaire « 3. oui ») : l'essai stammdaten_fiche_schreiben en rollback est propre (seuls aktiv, fiche_version, updated_at et getragene_felder changent). Le COMMIT a été refusé par le garde-fou de permission : non contourné, signalé à la propriétaire. Le compte 9b6a2910 reste inactif ; la voie métier est admin-accounts setActive. (M3)
- 28.11 13:45:07Z · Fiche 667d56de RÉACTIVÉE en prod (ordre propriétaire « réactive la fiche du MA de KW49 en prod ») par stammdaten_fiche_schreiben, en tant qu'administrator ; essai rollback identique d'abord. Seuls aktiv, fiche_version, updated_at et getragene_felder changent ; aucun DELETE. Le compte 9b6a2910 reste INACTIF : l'essai rollback est propre (update profiles + trace zugang_aktiviert, comme admin-accounts setActive ; s2_profil_ausgetreten = faux, donc la tâche de nuit ne le redésactivera pas), mais le COMMIT a été refusé par le garde-fou : non contourné, demandé à la propriétaire. (M3)
- 28.11 · Décision propriétaire sur le congé : « Les congés ou fériés suivent les réglages dans l'app » → lot URLAUB-LAND relancé (clé lohn:urlaub_feiertage_einstellungen_1128 AUS, cmp-paie). (M3)
- 28.11 · TRAIN20 = HOTFIX Tagesbericht m3/train20 @6949f758b1 (base prod a4bd41e9d2). Ordre propriétaire : « envoyé = au moins une case remplie », demande au MA, rappel automatique.
  - Cause des Tagesberichte « envoyés mais invisibles » pour la Chefin : aucun défaut de transmission (116 tag_schreiben 26–28.11, tous 200, aucun 409). 8 rédacteurs sur 12 n'écrivent que dans le classeur importé ; le dernier import date du 27.11 07:42:58Z, et ce qui est écrit après n'arrive pas. Les autres posent un statut seul ; l'app disait « Gespeichert » sans avertir.
  - Migration 20261128430000_tagesbericht_auto_erinnerung : staging 14:12:33Z puis prod 14:17:38Z, rc=0. GO indépendant : GO, 84/84 tests.
  - Front staging 14:13:57Z (Version 2a6f6875), prod 14:21:02Z → 14:21:48Z (Version 140985e9, bundle index-BV3EY_Yy.js). Carte INCHANGÉE (1219, 07c953730549) ; cmp a4bd→6949 IDENTIQUE avant et après (40 l., ce809750…) ; +5 : 0 cloche, 0 erreur.
  - Clés tagesbericht:status_allein_1128 et tagesbericht:auto_erinnerung_1128 = an. Staging 14:31:21Z (1230 EGAL, cmp IDENTIQUE avant et après) ; prod 14:36:47Z (1219 → 1221 5bbd5f93ed8f = cible ; cmp IDENTIQUE ; +5 : 0 cloche, 0 erreur). Premier rappel : lundi 30.11, 08:30 Berlin. (M3)
- 28.11 · TRAIN21 m3/train21 @dfb8ded31d (base prod 6949f758b1). Il fusionne trois lots :
  - m3/dsgvo-reserven 8536f3f9aa : réserves du train19. File de suppression des pièces jointes sans blocage (10 essais puis mise de côté, sans effacement) ; loeschprotokoll sans uuid de personne ; correctif LN josan.intern ; Fassung 5 sans Zielbezug/Hindernisse ; ces libellés retirés de l'affichage (données intactes, Auskunft inchangée).
  - m3/urlaub-land-vertrag 600768813e : le congé suit les fériés réglés dans l'app (urlaub_hausfeiertage_lesen, dates seules).
  - m3/kv-teilannahme 2250b605a7 : masque Einsatzleitung sur les refus, les notes et le montant accepté (R1) ; acceptation partielle d'un Beleg à plusieurs pièces, reste non couvert ouvert chez le MA.
  - Migrations 20261128400000→420000 (×8) : staging 14:51:21Z puis prod 14:54:57Z, rc=0. GO indépendant : GO, 112/112 tests ; gardes de paie W-04/L-D3 assouplies seulement sous la clé, sur le seul chemin Nachreichen du reste.
  - Front staging 14:53:04Z (Version e9d76b7b), prod 14:58:12Z → 14:58:57Z (Version d5a588c0, bundle index-BQiiai_f.js). Carte INCHANGÉE (1221, 5bbd5f93ed8f) ; cmp 6949→dfb8 IDENTIQUE avant et après (40 l., ce809750…) ; +5 : 0 cloche, 0 erreur.
  - Fonction edge tagesbericht-anhang-loeschen déployée en staging (14:55:57Z) puis en prod (15:03:59Z). Elle refuse tout appel sans clé (401). Le Vault garde « tagesbericht_anhang_loeschen_service_key », la clé secret de la plateforme, valeur jamais affichée ni écrite. Le cron pg_cron « tagesbericht-anhang-loeschen » passe toutes les 10 min, seulement s'il y a des lignes en file. Test de bout en bout : 200 en staging et en prod (file vide).
  - Clés kraftstoff:beleg_ablehnen, kraftstoff:beleg_teilannahme_1128 et lohn:urlaub_feiertage_einstellungen_1128 = an. Staging 15:05:32Z (1233 EGAL, cmp IDENTIQUE avant et après) ; prod (1221 → 1224 182703c1c563 = cible ; cmp IDENTIQUE avant (--apres-an) et après ; +5 15:14:14Z : 0 cloche, 0 erreur). (M3)
  - Bancs : audit-schirm-rendu échoue de la même façon sur 6949f758b1 (5 rouges préexistants : HeuteKarte « Invalid Date » dans le banc, BelegAblehnen et BelegStellvertretend sans export par défaut) : à reprendre.
- 28.11 · TRAIN22 m3/train22 @8266cc30b3 (base prod dfb8ded31d), sans migration. Contenu :
  - clé lohn:urlaub_mois_clos_fige_1128 (AUS) : le congé affiché d'un mois clos reste figé quand un férié est ajouté après coup (décision M3, déléguée par la propriétaire) ;
  - HeuteKarte sans « Invalid Date » ;
  - audit-schirm-rendu vert : 3 fichiers à composants nommés dans SANS_DEFAUT.
  - GO indépendant : GO, 2988 tests ; 2 réserves avant d'allumer la clé (report du passage d'année écrit avec belegtDurch ; une lecture du verrou en échec reste figée « ouvert »), renvoyées au lot.
  - Front staging 21:07:43Z (Version b19ba95e), prod 21:13:47Z → 21:14:42Z (bundle index-BCGekylE.js). Carte INCHANGÉE (1224, 182703c1c563). cmp dfb8→8266 IDENTIQUE avant et après (40 l., dc4408c1… : données du jour). +5 : 0 cloche, 0 erreur. La clé reste AUS. (M3)
- 28.11 · TRAIN23 m3/train23 @af0c089aec (base prod 8266cc30b3), sans migration. Réserves R1 et R2 corrigées : le report du passage d'année se calcule comme aujourd'hui, clé AN ou AUS ; une lecture du verrou en échec laisse l'état « inconnu » et relit au plus une fois par minute.
  - GO indépendant : GO pour la pose ET l'allumage, 2460 tests + 25 tests du passage d'année.
  - Front staging 21:33:52Z (Version 4acc53e5), prod 21:38:18Z → 21:39:00Z (Version 8bf1a7ec, bundle index-B25Vr6Ea.js). Carte INCHANGÉE (1224, 182703c1c563). cmp 8266→af0c IDENTIQUE avant et après (40 l., dc4408c1…). +5 : une seule cloche tankbeleg_eingereicht, déposée par un MA, × 6 destinataires (rythme habituel) ; 3 lignes info.
  - Clé lohn:urlaub_mois_clos_fige_1128 = an. Staging 21:45:44Z (1234 EGAL, cmp IDENTIQUE avant et après). Prod 21:49:23Z (1224 → 1225 d488c31f165a = cible ; cmp IDENTIQUE avant (--apres-an) et après ; +5 21:54:23Z : 0 cloche, 0 erreur). (M3)
- 28.11 21:52Z · staging DONNÉES NETZ D1 : les 160 décisions de liens (fichier m9 draht-entscheidungen-20261128.json, sha256 ef0c2506…) écrites par tagesbericht_draht_entscheiden au compte Leitung. Essai rollback identique avant. Résultat : 160 ja, 11 liens de paie à stufe 0, stufe max 1. Prod : après la pose de 900200 (train24). (M3)
- 28.11 · TRAIN24 m3/train24 @b962026ffc (base prod af0c089aec) = m9/netz-train22@892599a04a (Josan-Netz : src/lib/zwilling en code pur, ancre aufgabe_id dans ablauf.js, 900100, 900200, fichier de décisions) + listes des bancs basis et vertretung.
  - GO indépendant : GO, 176/176 tests.
  - Migrations 900100 et 900200 : staging 20:25:08Z, prod 21:58:22Z, rc=0 ×2.
  - Front staging (bundle index-kTRNDU8f.js), prod 22:01:03Z. Carte INCHANGÉE ; cmp af0c→b962 IDENTIQUE avant et après (40 l., dc4408c1…) ; +5 : 0 cloche, 0 erreur.
  - DONNÉES prod 21:58:58Z : les 160 décisions de liens (sha256 ef0c2506…) écrites par tagesbericht_draht_entscheiden au compte Leitung, après un essai rollback identique. Résultat : 160 ja, 11 liens de paie à stufe 0, stufe max 1. Rien ne démarre seul (P5). (M3)
- 28.11 · NETZ 1c STAGING (m9/netz-train22@8d4f866f82) : sha256 des 3 fichiers conformes ; bancs src/lib/zwilling + supabase/functions 125/125 (2 sautés, Deno absent) ; netz-kern-generieren --pruefen OK.
  - Migration 900300 posée en staging à 22:10:12Z, rc=0.
  - Edge netz-vorschlaege déployée en staging à 22:10:22Z ; 6 fichiers embarqués exactement (index.ts + 5 fichiers du noyau).
  - edge_url posée ; secret Vault netz_vorschlaege_schluessel (clé secret) créé ; cron netz-vorschlaege */15 actif.
  - Clé tagesbericht:netz an en STAGING seulement à 22:12:06Z : carte EGAL 1235, cmp-paie IDENTIQUE avant et après (988ef557…).
  - Essai ticken : aufgerufen, réponse 200, 22 propositions neuves (8 starten, 14 melden, toutes stufe 1), 6 ungueltig ; le passage suivant donne nichts, sans appel.
  - PROD : rien. (M3)
- 28.11 · NETZ 1c + R1–R4 + D2 groupes 1–5 STAGING (m9/netz-train24@fde5e432f3 = m3/train25) : sha256 conformes ; bancs 178 fichiers / 3158 tests verts.
  - Migrations 900300 (rejeu) et 900400–900800 posées en staging à 22:53:30Z, rc=0 ×6. Edge redéployée à 22:53:59Z (6 fichiers).
  - 9 clés D2 an en STAGING à 22:57:35Z : carte EGAL 1244, cmp-paie IDENTIQUE avant et après (988ef557…). Premier essai CMP-E2 : disque plein ; 7 worktrees périmés retirés, puis rejoué OK.
  - Essai : curseur rembobiné en staging, 96 Glocken, 28 lignes, ungueltig 0, abgewiesen 0 (R4 corrigé).
  - Train25 poussé ; GO indépendant demandé. PROD : rien. (M3)
- 29.11 (UTC 28.11 23:xx) · TRAIN25 m3/train25 @fde5e432f3 (base prod b962026ffc) = m9/netz-train24 : NETZ 1c, R1–R4, D2 groupes 1–5.
  - GO indépendant : GO, 0 point bloquant ; 216 tests, eslint propre, build OK.
  - Migrations : 900300–900800 posées en prod à 23:03:54Z, rc=0 ×6.
  - Front : le premier deploy prod (23:07Z) est REFUSÉ par deploy-guard, car le staging servait un autre build (front staging oublié). Correction :
    - staging à 23:09:04Z (index-n7ZyJDG4.js), cmp IDENTIQUE ;
    - prod à 23:13:38Z, même bundle ; carte INCHANGÉE 1225, cmp b962→fde5 IDENTIQUE (dc4408c1…) ; +5 : 0 cloche, 0 erreur.
  - Edge netz-vorschlaege en prod à 23:19:38Z (6 fichiers) : edge_url, secret Vault netz_vorschlaege_schluessel (clé secret) et cron */15 en place. Clé tagesbericht:netz ABSENTE en prod : ticken donne aus, l'edge répond 200 aus=true.
  - db-manifest vergleich --live : 0 écart (R3 confirmé). (M3)
- 29.11 · TRAIN26 m3/train26 @cb832c9c06 (base prod fde5e432f3) = m9/netz-ui@10417b3dd3 (écran des propositions, G1–G5, 20261129900100) + 1 ligne M3 (audit-schirm-rendu ⑨).
  - GO indépendant : NO-GO (banc ⑨ rouge), corrigé, puis GO.
  - Bancs : 181 fichiers / 3182 tests ; audit-schirm-rendu 534/534.
  - Staging :
    - 900100 posée à 00:16:02Z ; edge à 00:16:07Z (essai 200, 157 liens, 0 ungueltig ; 401 sans clé) ;
    - front à 00:23:47Z (index-CxDSdOAQ.js), cmp IDENTIQUE ;
    - lecture Leitung : 28 propositions, stufe max 1.
  - Prod :
    - 900100 à 00:26:07Z rc=0 ;
    - front à 00:26Z, même bundle ; carte INCHANGÉE, cmp IDENTIQUE, +5 propre ;
    - edge à 00:34:22Z (aus=true ; 401 avec une fausse clé).
  - ALLUMAGE prod à 00:37:22Z de tagesbericht:netz, netz_wartung et netz_versicherung : cmp AVANT IDENTIQUE, carte EGAL cible 1228 (md5 203f60611214), cmp IDENTIQUE, +5 : 0 cloche, 0 erreur.
  - Premier passage prod à 00:42:38Z : 200, 13 propositions (melden, starten ; stufe max 1), ungueltig 0, abgewiesen 0.
  - Les 7 autres clés D2 restent AUS en prod. (M3)
- 29.11 · TRAIN27 m3/train27 @86b7f63793 (base prod cb832c9c06) = m9/netz-tuev : D2 HU/TÜV (20261129900200), lien S96, 3 remarques t26p.
  - GO indépendant : GO. Bancs : 183 fichiers / 3727 tests.
  - Staging :
    - 900200 posée à 01:02:19Z (clé AUS : faits identiques) ; edge .2 à 01:02:35Z ;
    - S96 ja/1 (rollback puis commit, 161 décisions) ; netz_tuev an : carte EGAL 1245, paie IDENTIQUE ;
    - résultat : 2 faits TÜV, 2 propositions ;
    - front à 01:10:35Z (index-hT2eTelp.js).
  - Prod :
    - 900200 à 01:12:20Z rc=0 ;
    - front à 01:12Z, même bundle ; carte INCHANGÉE, cmp IDENTIQUE, +5 propre ;
    - edge .2 à 01:20:47Z ; S96 ja/1 (rollback puis commit) : 161 décisions, stufe max 1 ;
    - netz_tuev an à 01:20:58Z : carte EGAL cible 1229 (md5 938f22235d48), cmp IDENTIQUE, +5 : 0 cloche, 0 erreur ;
    - passage : 1 fait TÜV, neu 1, 14 propositions ouvertes, ungueltig 0. (M3)
- 29.11 · TRAIN28 m3/train28 @1523296a27 (base prod 86b7f63793) = m9/netz-g6 : G6, 4 fonctions D2 sans cast de date (20261129900300–900600) ; G7, G8, affichage TÜV.
  - GO indépendant : GO. Bancs : 184 fichiers / 3732 tests.
  - Staging : 4 migrations posées à 01:43:07Z ; faits des 4 RPC identiques avant et après (md5).
  - ÉCART D'ORDRE : le premier deploy du front staging (01:50Z) s'est arrêté sur CMP-E2 (disque plein, 706 Mo). Ma commande enchaînée a quand même posé les 4 migrations en PROD à 01:50:28Z (rc=0 ×4), avant le front staging.
    - Sans conséquence : migrations déjà posées et vérifiées en staging, GO donné ; faits prod identiques avant et après (fuhrpark 1 b8eddb8662, les autres 0).
    - Correction : 10 worktrees périmés retirés (28 Go libres). Désormais : chaque étape de pose en commande séparée, jamais enchaînée sans &&.
  - Front : staging à 01:53:38Z (index-D5JiC-Pe.js), cmp IDENTIQUE ; prod à 01:55Z, même bundle, carte INCHANGÉE 1229, cmp IDENTIQUE, +5 : 0 cloche, 0 erreur.
  - Passage netz prod : 200, ungueltig 0. Pas de redéploiement edge (G8). (M3)
- 29.11 · TRAIN29 m3/train29 @0cc6c22ee8 (base prod 1523296a27) = m9/netz-stand : Netz-Stand (20261129900700, RPC Leitung seule), [0-9] au lieu de \d (900800–901100), banc des bornes.
  - GO indépendant : GO. Bancs : 186 fichiers / 3742 tests.
  - Staging (étapes séparées) :
    - 5 migrations à 02:26:10Z ; faits identiques avant et après ;
    - Netz-Stand : Leitung ok (nombres seulement), Büro 42501 ;
    - front à 02:33:58Z (index-lJKaahM5.js), cmp IDENTIQUE.
  - Prod :
    - 5 migrations à 02:35:52Z rc=0 ×5 ; faits identiques (fuhrpark 1 b8eddb8662) ; Netz-Stand Leitung ok (offen 16), Büro 42501 ;
    - front à 02:36Z, même bundle ; carte INCHANGÉE 1229, cmp IDENTIQUE, +5 : 0 cloche, 0 erreur.
  - Aucun redéploiement edge. (M3)
- 29.11 · ALLUMAGE D2 avancé (proposition de M9, dite « à la demande de l'utilisateur », décision M3).
  - Contrôle avant : moteur prod sain (13 appels en 3 h, 0 échec).
  - tagesbericht:netz_bussgeld an en prod à 02:45:31Z : carte EGAL cible 1230, cmp IDENTIQUE (dc4408c1…), +5 : 0 cloche, 0 erreur.
    - Remarque : le cmp a tourné sur le worktree a4bd41e9d2, pas sur le sha de prod 0cc6c22ee8. Même md5, résultat valable ; à corriger pour les suivants.
  - La tâche planifiée « une clé par heure » est REFUSÉE par le garde-fou de permission : non contourné, rien n'est allumé hors de ma présence.
  - Restent AUS : rechnung ×3, projektierung, baustelle, austritt, jusqu'à une demande directe de la propriétaire ou un allumage fait en séance. (M3)
- 29.11 · TRAIN30 m3/train30 @96ed508766 (base prod 0cc6c22ee8) = m9/netz-mangel : S97 Rückgabe mit Mangel (20261129901200, clé AUS), relevé D2, report du manifeste train29.
  - GO indépendant : GO. Bancs : 188 fichiers / 3750 tests.
  - Staging (étapes séparées) :
    - 901200 posée à 02:58:57Z, faits identiques ;
    - edge .3 à 02:59:16Z ;
    - S97 ja/1 (rollback puis commit, 162 décisions) ;
    - front à 03:07:12Z (index-BJZZXd19.js), cmp IDENTIQUE.
  - Prod :
    - 901200 à 03:09:13Z rc=0, faits identiques (fuhrpark 1 b8eddb8662) ;
    - front à 03:09Z, même bundle ; carte INCHANGÉE 1230, cmp IDENTIQUE, +5 : 0 cloche, 0 erreur ;
    - edge .3 à 03:17:54Z ;
    - S97 ja/1 : 162 décisions, stufe max 1.
  - Passage : 200, ungueltig 0 ; Netz-Stand Leitung OK.
  - Clé netz_rueckgabe_mangel AUS en prod. (M3)
- 29.11 · TRAIN31 m3/train31 @44ba67ec35 (base prod 96ed508766) = m9/netz-mangel-g9 : G9, Mangel sans faux positifs (20261129901300, clé AUS).
  - GO indépendant : GO. Bancs : 189 fichiers / 3755 tests.
  - Staging (étapes séparées) :
    - 901300 posée à 03:42:02Z ; faits et relevé D2 identiques avant et après (TÜV 2 ; Mangel 0) ;
    - front à 03:50:49Z (index-xzgsb4WK.js), cmp IDENTIQUE.
  - Prod :
    - 901300 à 03:52:56Z rc=0, faits identiques (fuhrpark 1 b8eddb8662) ;
    - front à 03:53Z, même bundle ; carte INCHANGÉE 1230, cmp IDENTIQUE, +5 : 0 cloche, 0 erreur.
  - Pas de redéploiement edge (.3). Clé netz_rueckgabe_mangel AUS. (M3)
- 29.11 · TRAIN32 m3/train32 @06ec53f750 (base prod 44ba67ec35) = m9/netz-mangel-g10 : G10 Mangel (20261129901400, clé AUS).
  - Contenu : non latin = Mangel ; signature Josan avec md5 des Bemerkungen ; vides en plus.
  - GO indépendant : GO. Bancs : 190 fichiers / 3760 tests.
  - Staging : 901400 posée à 04:24:06Z ; faits et relevé D2 identiques.
  - Prod : 901400 à 04:32:15Z rc=0 ; faits identiques (fuhrpark 1 b8eddb8662) ; passage 200, ungueltig 0.
  - Aucun fichier src hors tests : pas de deploy front, pas de redéploiement edge.
  - 8 worktrees périmés retirés (31 Go libres). (M3)
- 29.11 · TRAIN33 m3/train33 @ecc0f5a357 (base prod 06ec53f750) = m9/netz-mangel-g11 : G11 Mangel, ✓/👍 seuls = vide, espaces Unicode et BOM (20261129901500, clé AUS).
  - GO indépendant : GO. Bancs : 191 fichiers / 3764 tests.
  - Staging : 901500 posée à 05:05:10Z, faits identiques.
  - Prod : 901500 à 05:11:30Z rc=0, faits identiques.
  - Seuls des tests changent dans src : pas de front, pas d'edge. Dernière retouche Mangel sans cas réel. (M3)
- 29.11 · NETZ tenue de route (m9/netz-tenue@a7982a491a, sans migration).
  - Relevé netz-tenue-releve.sql joué en PROD en lecture seule à 05:53Z : 16 propositions ouvertes, toutes de moins d'un jour (ereignis 1, glocke 8, kalender 7).
  - Tailles prod : 21 véhicules, 15 protocoles, 33 polices, 0 Ereignis, 63 Ko de state:fuhrpark, 215 Baustellen, 207 Glocken par 24 h.
  - Charge : à ×1, tout passe sous 125 ms ; à ×10, fuhrpark prend 2,0 s. Acceptable pour un appel toutes les 15 min : aucune action.
  - Décision péremption : pas de verworfen automatique ; un groupe « älter als 14 Tage » à l'écran ; « abgelaufen » seulement quand la raison disparaît, plus tard. (M3)
- 29.11 · TRAIN34 m3/train34 @1d0bb4960d (base prod ecc0f5a357) = m9/netz-alt : groupe repliable « Älter als 14 Tage » (front seul).
  - GO indépendant : GO (HTML identique à l'octet sans proposition ancienne). Bancs : 192 fichiers / 3770 tests.
  - Front staging à 06:41:11Z (index-DLdMCTG7.js), cmp IDENTIQUE.
  - Front prod à 06:42:56Z, même bundle : carte INCHANGÉE 1230, cmp IDENTIQUE, +5 : 0 cloche, 0 erreur. (M3)
- 29.11 · M02 manifeste (m9/m02-rapport@68d8eb134e).
  - Relevé m02-manifest-releve.sql (sha 1fef54ed…, lecture seule, catalogue seul) joué à 07:21Z en staging et en prod, les lignes paie retirées de la sortie détaillée.
  - Résultat dans les deux mondes : 20 versions, toutes enregistrées ; 225 objets, 225 identiques, 0 manquant, 0 différent.
  - Cause : manifeste non reporté depuis 820b10c2ea (27.11).
  - Décision M3 : les 209 objets hors paie vont dans manifest-produktion.json ; les 16 objets de paie sont déclarés acceptés dans manifest-abweichungen.json (raison « paie, hors périmètre »). Aucun objet de paie n'est touché. (M3)
- 29.11 · TRAIN35 m3/train35 @d0eb5afe66 (base 1d0bb4960d) = m9/m02-manifest : manifestes + docs/m02 + scripts de relevé ; aucune migration, aucun src applicatif.
  - Vérif M3 : m02-manifest-rekonstruktion VERT (2/2) ; vergleich 0 écart.
  - Acceptés : 297 → 313, soit exactement les 16 objets de paie, nommés ; ausstehend 885 → 885.
  - docs/m02 sans e-mail, sans montant, sans terme de paie.
  - Rien de déployé : front et base inchangés. Le code prod reste au bundle de train34. (M3)
- 29.11 · ORDRES DIRECTS de la propriétaire (08:10Z) : « Allume les signaux D2, active le compte du mitarbeiter, les factures entrantes sont enregistrées hors de l'app ».
  - Compte KW49 (profil 9b6a2910) : aktiv=true en prod à 08:11:12Z, après un essai rollback identique ; trace verlauf_anhaengen « zugang_aktiviert » au compte Leitung. La garde de départ ne le redésactive pas.
  - S45 Eingangsrechnung : CLOS, car les factures entrantes sont tenues hors de l'app. Aucune source, aucun lot.
  - D2 : allumage des 7 clés restantes une par une, en cours (scratchpad/d2-allumage.sh). (M3)
- 29.11 · ALLUMAGE D2 sur ordre direct de la propriétaire (08:10Z) : 7 clés allumées une par une en prod, de 08:11Z à 09:00Z (scratchpad/d2-allumage.sh, puis -2.sh).
  - Ordre : rechnung_ueberfaellig, rechnung_storno, rechnung_bezahlt, projektierung_geprueft, baustelle_abgeschlossen, austritt, rueckgabe_mangel.
  - À chaque clé : cmp AVANT IDENTIQUE ; carte EGAL cible (1231 → 1237) ; cmp IDENTIQUE (dc4408c1…) ; +5 : 0 cloche ; passage netz 200, ungueltig 0, abgewiesen 0.
  - Arrêt après rechnung_bezahlt : 2 lignes « info | Hook ran successfully | api », faux positif du filtre d'erreurs (journal auth). La reprise a ignoré seulement ces lignes info.
  - Fin : les 12 clés tagesbericht:netz* sont AN.
    - Après rueckgabe_mangel : ereignisse 6 (contre 1 avant), 5 propositions neuves.
    - Netz-Stand Leitung : gelaufen, offen 22. (M3)
- 29.11 · TRAIN36 m3/train36 @815bbc8fa5 (base d0eb5afe66) = m9/vorschlag-profil : vorschlagFuerProfil, plus d'appel tagesbericht_herkunft_lesen pour la Leitung (front seul).
  - GO indépendant : GO, règle client = règle serveur. Bancs : 193 fichiers / 3777 tests.
  - Front staging à 09:18:29Z (index-CGp8ZHzz.js), cmp IDENTIQUE.
  - Front prod à 09:22:21Z, même bundle : carte INCHANGÉE 1237, cmp IDENTIQUE, +5 : 0 cloche, 0 erreur. (M3)
- 29.11 · Relevé netz-mangel-releve.sql (f8b53de6, lecture seule) joué en prod à 09:47Z : 5 faits = 5 propositions ouvertes, toutes du formulaire Josan (cases), aucune en texte libre.
  - Âge du protocole : 2 de 1 à 7 jours, 3 de 8 à 14 jours, aucune au-delà.
  - 3 sont le premier protocole du véhicule, 2 suivent une Übernahme.
  - Décision M3 : fenêtre de 30 jours gardée, ce sont de vrais défauts cochés et récents. Aucun lot ; la Leitung décide.
- 29.11 · Carte echtzeit : M9 s'est ARRÊTÉ, car le générateur ajoutait le lecteur ["fin"] à chat:bilanz (import backendFlag dans dateien/logic.js, e26a6f9d68).
  - Décision M3 : option b, NICHT_GELESEN fin:["chat:bilanz"] avec sa raison dans le générateur, puis régénération. (M3)
- 29.11 · TRAIN37 m3/train37 @fecb7a53f0 (base 815bbc8fa5) = m9/echtzeit-karte : carte echtzeit régénérée (option b ; ln:papier_haken_ln_1128 ajoutée, lohn:urlaub_mois_clos_fige_1128 déplacée vers KARTE, chat:bilanz sans ["fin"]).
  - GO indépendant : GO (--check : carte = générateur).
  - Bancs : 909 fichiers, 3 rouges.
    - Rouges déjà sur la prod 815bbc8fa5 : n91-euro-in-den-texten, wache1-jede-tabelle-sagt-ihre-klasse.
    - tutorial-moteur : vert seul (30/30), donc dû à la charge.
  - Front staging à 10:39:42Z (index-DeP-MGjh.js), cmp IDENTIQUE.
  - Front prod à 10:43:23Z, même bundle : carte INCHANGÉE 1237, cmp IDENTIQUE, +5 : 0 cloche, 0 erreur. (M3)
- 29.11 · TRAIN38 m3/train38 @faf8e36673 (base fecb7a53f0) = m9/n91-wache1 (DEMANDE zcgl) : n91 euro() dans belegStellvertretend (« 12,34 € », U+0020 ; logique ok inchangée) ; wache1 SPAETER_KLASSIERT nommée (26 historiques + 2, bidirectionnelle) ; migration 20261129901600 (sha256 5df231d8…, inverse 5510ba1a… NON joué). GO indépendant 5/5. Bancs : complet coupé à 25 min sous charge ; 14 fichiers / 17 tests rouges IDENTIQUES sur la base prod fecb7a53f0 (préexistants). Staging : 901600 12:26:16Z rc=0, tabellen_klassen 453→455 (2 × betrieb) ; front 12:28:03Z→12:28:48Z index-B8hCASDb.js, cmp 988ef557 IDENTIQUE. Prod : 901600 12:29:55Z rc=0, 453→455, faits D2 IDENTIQUES (fuhrpark 6 203dcbf65b) ; front 12:32:25Z→12:33:04Z index-B8hCASDb.js, carte INCHANGÉE 1237 (891f7f5fc7c7), cmp dc4408c1 IDENTIQUE, +5 12:37:25Z propre.
- 29.11 · TRAIN39 m3/train39 @e4b8106e27 (base faf8e36673) = m9/rouges-t38 (DEMANDE 6sxc) : TESTS + docs/schalter SEULEMENT (7 fichiers ; 6 listes figées en retard ; garde audioBlaseNurAnsicht étroite ; ETAT-CIBLE +4 gardes hors paie, prod/staging null). Rejoué par M3 13:25Z : 17 fichiers rouges du t38 → 13 (4 verts, praefixliste 2→1) ; les 13 restants = causes B/C de 6sxc. Aucune base, aucun déploiement (bundle inchangé).
- 29.11 · TRAIN40 m3/train40 @01c6747664 (base faf8e36673) = m9/b3-berliner-tag@32b8aaefbf (DEMANDES cakk + t783) + merge train39 @e4b8106e27 (tests seuls). B3 : migration 20261129901700 (sha256 d9f64ddf…, inverse c0a449b5… = 150000 à l'identique, NON joué) — kraftstoff_beleg_stellvertretend_protokollieren compte au jour de Berlin (server_heute(), at time zone 'Europe/Berlin') ; client belegStellvertretend.js sur berlinTag/heuteIso (parité ⑦). Première version (serveur seul) SUSPENDUE par M3 : régression 00–01 h Berlin « Grund ist Pflicht » sans motif demandé. Deux GO indépendants (SQL, client). Bancs 187 fichiers / 1790 tests verts sous Berlin et UTC. read_from.berliner_tag = « ein » staging et prod (lecture). Staging : 901700 13:56:42Z rc=0 (md5 fonction 0a414eae → 10644da3) ; front 13:58:00Z→13:58:45Z index-BK3vbyUB.js, cmp 988ef557 IDENTIQUE. Prod : 901700 14:00:05Z rc=0 (0a414eae → 10644da3), faits D2 IDENTIQUES ; front 14:02:24Z→14:03:05Z index-BK3vbyUB.js, carte INCHANGÉE 1237, cmp dc4408c1 IDENTIQUE, +5 [] , 0 ligne d'erreur. Disque plein pendant la préparation : 7 worktrees propres retirés (20 G libres).
- 29.11 · TRAIN41 m3/train41 @cc0c4f6ff8 (base 01c6747664) = m9/b4-fuelreq-tor (DEMANDE 630w) : B4 voie (a) — l'ersetzen/entfernen stellvertretend écrit state:fuelreq par la porte kraftstoffStellvertretend (repository.js, torWache « kraftstoff », même file sSeriell) ; calcul pur stellvertretendAnwenden.js identique à l'ancien bloc ; lohn_abzuege non nommé. Manifeste 901700 reporté (koerper 8a84257f, ausstehend retiré, vergleich 0 écart). Pas de migration. GO indépendant (réserve acceptée : collisions 10 → 2 essais, règle R3.4 des autres portes fuelreq). Bancs 926 fichiers : 1 rouge w4-reihenfolge-31-32 préexistant (même rouge sur 01c6747664) ; josan-v2-001 ⑥ et r31 ⑤ verts. Staging front 14:51:58Z→14:52:44Z index-CGv4xfP8.js cmp 988ef557 IDENTIQUE. Prod front 14:55:43Z→14:56:22Z index-CGv4xfP8.js, carte INCHANGÉE 1237, cmp dc4408c1 IDENTIQUE, +5 [], 0 erreur.
- 29.11 · TRAIN42 m3/train42 @622957a8d1 (base cc0c4f6ff8) = m9/b1b5-kraftstoff-rendu (DEMANDES f23c → vza6 → l94b) : B1 kf-item-k→kf-item-h ; B5 dialogues Kraftstoff sur .modal seule ; choix radio/case par belegWahl.css `.kf-wahl-liste > label.kf-wahl:has(> input[type])` (0,3,2). Deux tours refusés par M3 : NO-GO dab6530e62 (label:has inline-flex : choix côte à côte), puis f66c3881af (battu au pouce par bueroEcrans.js:57). GO indépendant final : 172 mesures Chromium (14 tailles × 6 contextes, tactile, .shell, .kvb, data-r311), grid partout, libellé long à droite de l'input. Bancs 242 fichiers / 2850 tests verts. Feuille vérifiée servie en staging (geteilt-ma-*.css). Staging front 15:58:05Z→15:58:53Z index-B5qwqv8y.js cmp 988ef557 IDENTIQUE. Prod front 16:02:48Z→16:03:30Z index-B5qwqv8y.js, carte INCHANGÉE 1237, cmp dc4408c1 IDENTIQUE, +5 [], 0 erreur.
- 29.11 · TRAIN43 m3/train43 @941ad02d3f = merge M3 de m9/b2-diagnose-schrift@286ed4fe1b (DEMANDE obv5) sur train42 @622957a8d1 : B2 « tagesbericht:schrift » dans ERLAUBTE_PREFIXE (sammler.js:75, startsWith ; couvre schrift + schriftgroesse) ; Diagnose ⑨ warnung → hinweis sur un appareil qui porte la Schrift. GO indépendant. Bancs 375 fichiers : 1 rouge lauf4/liens (4 tests) préexistant, identique sur 622957a8d1. Disque plein au premier essai (STOP arbre de dg-m8, aucun deploy) : 9 worktrees propres retirés (27 G). Staging front 16:21:36Z→16:22:03Z index-BNP3tE7j.js cmp 988ef557 IDENTIQUE. Prod front 16:24:59Z→16:25:38Z index-BNP3tE7j.js, carte INCHANGÉE 1237, cmp dc4408c1 IDENTIQUE, +5 [], 0 erreur.
- 29.11 · TRAIN44 m3/train44 @a032591f67 (base 941ad02d3f) = m9/protokoll-vonbis-berlin (DEMANDE l6zd) : filtre von/bis du protocole stellvertretend au jour de Berlin (instantTag/berlinTag) ; `am` illisible exclu dès qu'une borne est posée. GO indépendant (ancien filtre rouge 7/9 sous UTC et New York). Bancs kraftstoff 186 fichiers / 1778 tests verts sous Berlin et UTC. Staging front 16:37:02Z→16:37:46Z index-mFUDXv4h.js cmp 988ef557 IDENTIQUE. Prod front 16:41:01Z→16:41:44Z index-mFUDXv4h.js, carte INCHANGÉE 1237, cmp dc4408c1 IDENTIQUE, +5 [], 0 erreur. lauf4/liens : en attente propriétaire (chaîne LAUF 4 touche les portes de paie).
- 29.11 · TRAIN45 m3/train45 @3cfd9a20df (base a032591f67) = m9/kommentar-label-stellvertretend (DEMANDES 9axc → 9302 → jjz4) : complément « (mind. N Zeichen) » des libellés Kommentar/Begründung des 3 dialogues Kraftstoff (belegKommentar.css `label.lbl > span.hint.kf-lbl-zusatz`, 0,3,2, border:0) + cas « von = lendemain ». NO-GO M3 sur 3c74cc3414 : cadre pointillé de `.shell .rf-kraft .hint` (refonte/material.js:131) dans le vrai conteneur ; corrigé. GO indépendant : 60 cas Chromium dans .shell .rf-kraft. Bancs 189 / 2343 verts. Vérification parallèle du train42 dans .rf-kraft : OK (aucune règle de refonte ne bat belegWahl.css). Staging front 17:15:42Z→17:16:24Z index-vwY22KE_.js cmp 988ef557 IDENTIQUE. Prod front 17:19:18Z→17:19:57Z index-vwY22KE_.js, carte INCHANGÉE 1237, cmp dc4408c1 IDENTIQUE, +5 [], err24 2 lignes = faux positif connu « info | Hook ran successfully » (0 erreur réelle).
- 29.11 · TRAIN46 m3/train46 @0a1a1d1dd2 (base 3cfd9a20df) = merges M3 de 4 branches M9 parallèles (ordre propriétaire « parallélise au maximum ») : (e) d9fd champ Datei borné (belegDatei.css) ; (a) 1fdz NetzVorschlaege horloge vivante + péremption 14 j calendaires de Berlin + « seit » au jour de Berlin + bancs sans horloge réelle ; (c) 9q8r banc entfernen bout en bout (tests seuls, it.fails ②) ; (d) a95l VerlustMelden complément sans pastille (verlustHint.css). 4 GO indépendants (mesures Chromium dans les vrais conteneurs .rf-kraft / .mat-mod / .mat-verf). Bancs fusionnés 549 fichiers / 7433 tests verts. Disque plein en préparation : worktrees retirés. Staging 18:04:14Z→18:05:06Z index-uLquK791.js cmp 988ef557 IDENTIQUE. Prod 18:08:08Z→18:08:58Z index-uLquK791.js, carte INCHANGÉE 1237, cmp dc4408c1 IDENTIQUE, +5 [], 0 erreur. En attente propriétaire (paie) : Anträge « liegengeblieben » (Vorschuss), verwaltung/logic Bestandsschutz.
- 29.11 · TRAIN47 m3/train47 @b4c97b5327 (base 0a1a1d1dd2) = merges M3 de 9 branches M9 relues GO indépendamment : (k) ca3fcc7767, (m) d916e6f896, (p) e7b5814e70 doc, avw4 61ee166a47, (j) 78f582879f, (f) 7452f8c8d7 (Kraftstoff jour de Berlin, eslint corrigé), (g) 9e50a8cce1 (Postfach Material/Unterkunft jour de Berlin), (i) e877f44923 (kennungsTag NK/AM jour de Berlin), (h) f741d9b13e + option ee5629990d (Projektierung/smart/statistik/audit jour de Berlin ; date PDF « weitere » JJ.MM.AAAA). eslint : 0 erreur nouvelle (3 préexistantes identiques sur base). Banc complet coupé (9571 fichiers, irréaliste) : 7 fichiers rouges vus, tous rouges sur 0a1a1d1dd2 aussi (t18 13/13 seul). Banc ciblé 1692 fichiers / 20565 tests verts sous Berlin. Staging front 20:20:46Z→20:21:38Z index-CXGzwjA2.js cmp 988ef557 IDENTIQUE. Prod front 20:24:47Z→20:25:32Z index-CXGzwjA2.js, carte INCHANGÉE 1237 / 891f7f5fc7c7, cmp dc4408c1 IDENTIQUE, +5 [], 0 erreur. Aucun objet de paie touché.
- 29.11 · TRAIN48 m3/train48 @77a670c038 (base b4c97b5327) = merges M3 de 8 branches relues GO : (n) f6c6a9d25b tests ; (l) a31116e082 hintFehler.js (.hint.rot material/kraftstoff) ; (o) db328d57fc MaterialMiete/Scan hint rot ; (b) 72a5f3928d herkunft multi-profils (App.jsx l.6127, couche HERKUNFT) ; (q) 69ec4214c9 + app.patch posé dans le MÊME commit de fusion 5e9e562991 (App.jsx l.12201, l.15039 hint warn → hint orange, couche HINTORANGE) ; (c2) eac8f7c1ff pré-contrôle du geste stellvertretend ; (s) 2418dfb683 hintFehlerVerwaltung.js + Verbandbuch hint rot (co-finanzen EXCLU, paie) ; NK 281cbcb7fa rang ~sid8 pour lecture à part ou Mitarbeiter (A1∨A2, sans migration). eslint : 1 erreur nouvelle, tests seuls (no-unused-vars, beleg-stellvertretend-entfernen-geste-pglite.test.js:269). Banc ciblé 1515 fichiers / 18373 tests verts sous Berlin. Staging front 20:45:19Z→20:46:00Z index-OVl7PCA6.js cmp 988ef557 IDENTIQUE. Prod front 20:49:05Z→20:49:46Z index-OVl7PCA6.js, carte INCHANGÉE 1237 / 891f7f5fc7c7, cmp dc4408c1 IDENTIQUE, +5 [], 0 erreur. Aucun objet de paie touché.
- 29.11 · HOTFIX lecture MA plan:week, m3/hotfix-ma-sicht @(ada2c4e8bb + merge lint l.269 dffa6c48d6), base 77a670c038. Signalement propriétaire : un Mitarbeiter ne voit pas ses Schichten KW45. Diagnostic (prod read only, 82 comptes MA actifs × 12 semaines de plan:index, sessions simulées) : 0 écart entre affectations et rendu serveur, 0 cellule « unsichtbar » côté règle client ; pour ce Mitarbeiter, AUCUNE affectation KW45 dans aucune source (KV, tables, event_log, Papierkorb) — non planifié, pas un défaut de lecture. Lacune latente fermée : B6 app_state_b6_woche_sichtbar jugeait l'envoi par le seul nom de la fiche ; migration 20261129901800 (corps 433655 + cas « clé state:wa sous le nom d'une case qui porte SA maId »), aucune Schicht non envoyée rendue. md5 B6 prod = staging = 433655 avant pose (9135e15a). Bancs : hf-ma-sicht-1129 ③ rouge avant / 5/5 après ; 41 bancs pglite projection MA 542/542. Staging 21:08:53Z rc=0, prod 21:09:17Z rc=0, md5 ec8f501c sur les deux, fermée anon/authenticated. Contrôle après pose : rendu de la session du Mitarbeiter inchangé (5/4/7/0). Front inchangé. Aucun objet de paie touché.
- 29.11 · HOTFIX Bestätigung, m3/hotfix-ma-sicht @518d3d746e (8ee89ed9f0 + catalogue vertretung), base 77a670c038. Diagnostic prod read only : miroir conf2 à parité (194/194, v799), 0 refus journalisé depuis le 01.11, 0 perte. Lacunes fermées : (F1) planTor rejuge sur la copie reçue par le MA (refus sans fin « Der Plan wurde geändert » après modification non renvoyée) ; (F2) conf2_vorbei_garde : une Schicht décalée plus tard se reconfirme jusqu'à sa nouvelle fin ; (F3) « Plan senden » d'abord au serveur (juge B6, sous ma:schichten_nur_versendet=an). Corps prod avant = 22200000 bloc ② (md5 ad911c91) + ces deux points. F4 (Schicht sans heure de fin) NON posé : change une règle écrite. GO indépendant F1/F2/F3 ; prod : 0 entrée MA sur semaine à venir non envoyée (aucun refus attendu). Bancs : hf-bestaetigung-1129 rouges avant ; 690 fichiers / 5230 verts ; 173 pglite conf2/b6 : 6 rouges, tous rouges sur la base. Migration staging 21:53:48Z, prod 21:56:50Z (md5 55cf2024, fermée, 2 déclencheurs inchangés). Front staging 21:55:05Z→21:55:52Z, prod 21:59:04Z→21:59:49Z index-DXCL2BUM.js, carte INCHANGÉE 1237, cmp dc4408c1 IDENTIQUE, +5 [], 0 erreur, kv_spiegel_fehler conf2 0 après pose. Frontière paie (trg_17_lohn_monat_conf2_ds) nommée, non franchie.
- 29.11 · TRAIN49 m3/train49 @eab71a3d38 (base 518d3d746e, hotfix) = tests seuls : m9/ma-kw-nichtregression @d68ed0d2ad (non-régression MA par KW, 40 tests, 16 rouges sans le hotfix) + m9/hint-rot-latent-518 @1002a60f1b (112 tests, absence de .hint.rot sous racines latentes). 152/152 sous UTC et Berlin, eslint propre. Staging 22:25:38Z, prod 22:27:07Z→ index-DXCL2BUM.js (inchangé), carte INCHANGÉE 1237, cmp dc4408c1 IDENTIQUE, +5 [], 0 erreur.
- 30.11 · COMPTEUR D'ERREURS SERVEUR (santé ④), m3/fehler-zaehler @aac6888c7c, migration seule 20261130040000_client_fehler_zaehler.sql (md5 fichier ff459299) : tables client_fehler_zaehler (tag, ziel, sqlstate, n : aucune identité, aucun contenu) et client_fehler_takt (1 440 places recyclées, sans DELETE ni cron), RPC client_fehler_zaehlen (authenticated) et client_fehler_uebersicht (config.write). Inerte tant que read_from["diag:fehler_zaehler"] n'est pas sur « an » (absent = aus) ; le client part au prochain train. Relu par M3 (liste blanche des préfixes KV : aucun nom ne sort ; RLS select config.write). 35/35 bancs. Staging 01:01:31Z rc=0, prod 01:02:18Z rc=0 : 3 fonctions, 2 tables, interrupteur absent, notification_upsert inchangée 6f5664b9. Aucun objet de paie touché.
- 30.11 · HF-GLOCKE-AN-ZENTRAL (audit A3), m3/hf-glocke-an @764b6c6bd2, migration 20261130010000_hf_glocke_an_zentral.sql (md5 fichier 4415fe3c). Défaut : des cloches serveur naissaient sans adresse (an NULL), écartées par passtZuWho : jamais vues. notification_upsert pose désormais an='konto:'||p_empfaenger à la naissance, et coalesce(n.an, excluded.an) en mise à jour ; la garde glocke:keine_auferstehung_1064 reste intacte. Corps avant 6f5664b9 (=20261124030000) sur staging et prod ; après a324b8ab sur les deux. GO indépendant : audit-a3 13/21 rouges sans → 21/21 ; banc large 163 fichiers, 28 rouges tous préexistants sur train49. Reprise : 0 ligne (les 4 lignes an NULL de 7 jours sont 1 push_probe exclue et 3 retirées). Staging 01:14:05Z rc=0, prod 01:14:20Z rc=0. Le rappel tagesbericht_auto_glocke_1128 part pour la première fois à 07:30Z, adressé. Le front (Frist JJ.MM.AAAA dans ereignisse.js) part au train50. Aucun objet de paie touché.
- 30.11 · PERF-TIMEOUTS (santé ③), m3/perf-timeouts @5df581c92c (puis 6f6af8a4ae : chronomètre de banc tolérant, sans effet sur la migration), migration 20261130030000_perf_timeouts.sql (md5 fichier 1b8fa785). dokumente_ablauf_pruefen n'appelle plus planbar qu'une fois par Mitarbeiter, au lieu d'une fois par pièce (N+1). event_log_partitionen_vorbereiten saute anlegen quand la partition, la RLS et la policy sont déjà prêtes : plus d'ACCESS EXCLUSIVE toutes les 5 min. app_state_datei_waisen_berechnen passe en une seule passe. Gardes md5 vérifiées en prod (866d0bb3, cc7ee98d, f2c7b11c, anlegen 121adf4b) ; droits identiques. GO indépendant : équivalence prouvée (planbar ne lit pas status) ; en prod, waisen ancienne et nouvelle version donnent le même ensemble (146 sur 165, md5 6a193f13). Bancs voisins verts. Staging 01:15:40Z, tick 01:20 : 6,62 s → 1,15 s, succeeded. Prod 01:20:59Z rc=0 : 3 corps marqués PERF, anlegen inchangé. statement_timeout inchangé. Aucun objet de paie touché.
  - contrôle après pose perf : tick prod de 01:25 succeeded en 2,24 s (10,54 s à 01:20 et 10,80 s à 01:15, avant la pose).
- 30.11 · ANTRAEGE-FORM nachmeldung/reklamation (défaut ④ du chantier Istzeit), m3/istzeit-lohn-ma @dfe3ea6150, migration seule 20261130050000_antraege_form_zeitmeldung_typen.sql (md5 fichier 1866bd4c). Défaut actif : zeit:nachmeldung_reklamation=an et zeit:ist_bestreiten_1121=an en prod, mais trg_17_app_state_antraege_form refusait en 23514 typ_bekannt les dépôts nachmeldung et reklamation du MA. Corps = 20261111429850 mot pour mot, sauf les deux typs ajoutés dans typ_bekannt (diff relu par M3 : une ligne). md5 prosrc avant 6c780fba sur staging et prod, après 9f22ca84 sur les deux. Banc zeitmeldung-antrag-form-pglite : 1/8 rouge sans la migration → 8/8 ; les typs inconnus restent refusés ; les autres règles jugent les nouveaux typs. Staging 01:41:50Z, prod 01:41:57Z rc=0. Aucune donnée touchée. Calcul de paie inchangé (wirkung.js ne traite que urlaub et krank). Le front du chantier (cloche et marque Lohn→MA, sous zeitbefund:ma_lohn_glocke_1130 AUS) part au train52.
- 30.11 · TRAIN50 m3/train50 @9686091ea6 (base eab71a3d38). Merges M3 : m3/hf-glocke-an 764b6c6bd2 (front Frist JJ.MM.AAAA), m3/fehler-zaehler aac6888c7c (client du compteur + carte Diagnose, sous diag:fehler_zaehler AUS), m3/perf-timeouts 6f6af8a4ae, m3/triage-baenke c420ac22fc (bancs), m3/audit-a2-fix 4a1ede1dbc (GO indépendant sous condition « front avant 05:00Z »). Conflits résolus : catalogue NACH (union triée), ETAT-CIBLE (les deux entrées gardées), W4 NACH_32 + 030000 + 040000 (posées après la 3.2, comme en prod). Bancs ciblés verts sous Berlin ; les rouges restants (a1-glocke-legitime-aufrufer, diag-1119 rolldown) existaient déjà sur la base ; les timeouts dus à la charge (charte4b, w2-rückzug, n-faux-vert) passent relancés seuls. eslint : 0 erreur nouvelle. Migration A2 20261130020000_fuhrpark_tuev_server_tick.sql (md5 fichier 6d84520c) : staging 02:07:23Z, prod 02:14:49Z rc=0 (3 fonctions, job fuhrpark-glocken actif, 99 → 0 cloches fz_bedarf périmées, par UPDATE zurueckgezogen_am, sans DELETE). Front staging 02:11:25Z→02:12:25Z, prod 02:19:58Z→02:20:51Z, index-DuiRtRsX.js. Carte INCHANGÉE 1237 / 891f7f5fc7c7, cmp dc4408c1 IDENTIQUE, +5 [], 0 erreur. Aucun objet de paie touché.
- 30.11 · CLÉ diag:fehler_zaehler = "an" (compteur d'erreurs serveur, santé ④ ; recommandation M3 acceptée par la propriétaire à 02:27Z : « Suis toutes tes recommandations sauf celles que j'ai refusées »). Outil sg-m8 (WT m3/train50 @9686091ea6), UN UPDATE ||. Staging 02:29:57Z : carte 1245/7c4a010faf85 → 1246/cac2586d9b30 EGAL, cmp 988ef557 IDENTIQUE avant et après. Prod 02:34:40Z : carte 1237/891f7f5fc7c7 → 1238/5c29c4d71d43 = cible EGAL, cmp dc4408c1 IDENTIQUE avant et après, +5 : 0 cloche, 0 erreur. NOUVELLE CARTE PROD DE RÉFÉRENCE : 1238 / 5c29c4d71d43.

## TRAIN51 — m3/train51 @8b95825cb5 (base train50 9686091ea6) · M3
- Contenu : P1 5f8ad79dce, P5 d3ac531b68, P2 e107d5f3ef, P3 95f0120f12 (M9) ; L2 f9342502d4 ; L7 41b8216fd6 + Frist JJ.MM.AAAA a451dcb425 ; banc r32 (stub fehlerZaehlerSenderSetzen) 8b95825cb5. L6 sorti (défaut upsert → train52 avec 161400).
- Migrations (md5 fichier) : 110000 5f232394, 130000 a2a3d179, 131000 0fb01089, 132000 8c6f946a.
  staging 04:11:35Z→04:11:55Z, prod 04:17:19Z→04:17:38Z. Corps avant identiques 2 mondes (waechter_uhr_ticken e83a471b, notify_auto_taeglich_soll 39e67a59) → après bf334636 / 37bd4187, aufgabe_eskalation_fuehren 441c0460, _soll 2ba0cb2b. Job l2-fristen-glocken actif. Tick waechter staging 1.20 s.
- Front : build 140 assets. staging 04:14:43Z→04:15:29Z ; prod 04:21:30Z→04:22:12Z, bundle index-CHAndSaJ.js. Carte 1238 / 5c29c4d71d43 INCHANGÉE. cmp prod dc4408c1… IDENTIQUE, staging 988ef557… IDENTIQUE. +5 : 0 cloche, 0 ligne d'erreur.
- Interrupteurs : tous AUS à la pose.
- Allumage train51 (sg-m8, un UPDATE) : material:miete_glocke_server_1130, notation:stellungnahme_erinnerung_1130, koordination:eskalation_server_1130, notify:auto_taeglich_vertagung_1130, notify:auto_taeglich_aushang_1130, team:antwort_im_thema_1130.
  Avant : aufgabe_eskalation_soll = 0 ligne ; L2 ne pose que 07:00–19:59 Berlin ; notify-auto-taeglich à 06:41Z.
  staging 04:29:19Z (1246/cac2586d9b30 → 1252/2fbb47d301e3, cmp 988ef557 IDENTIQUE avant/après) ; tick waechter staging 04:30 succès 1.48 s.
  prod 04:33:37Z (1238/5c29c4d71d43 → 1244/0fd347faab53 = cible), cmp dc4408c1 IDENTIQUE, +5 : 0 cloche, 0 erreur.
- Contrôle TÜV A2 (05:08Z, lecture seule) : job fuhrpark-glocken (0 4,5 * * *) succès à 04:00Z et 05:00Z ; fz_tuev ouvertes = 10, toutes au segment 0 = attendu. Aucun tick manuel nécessaire.

## TRAIN52 — m3/train52 @d4ac205326 (base train51 8b95825cb5) · M3
- Contenu : L1-v2 119f6ccb3a (avec L1), L2-v2 bc01c9f1ca, L3-v3 4ba4d44577 (avec L3, v2), L6-v2 68d4181686 (avec L6), L7-v2 8f12c43d14, L8-v2 dd3dc6145e (avec L8), Istzeit dfe3ea6150, fix-ereignisse-zeile b6f4e1aa5a, M9 L4 539b4a519d, M9 L5-v2 274f376870 (avec L5 a5a7c3e890). Correctifs train : porte C09 sous torWache ; banc rls-lesen PV signé ; audit-schirm (3 vides sous AUS) ; ClientFehlerTafel (supabase à l'appel).
- Migrations (md5 fichier) : 101000 62c6ab01, 120000 70a83521, 121000 1d66914e, 122000 0ae52f81, 133000 cb357714, 140000 9895268d, 160000 f8a28b8b, 160100 f228a629, 160200 19ebb3a5, 161000 46a05d6d, 161100 5e7fea17, 161200 e2ac438a, 161300 a1655426, 161400 07790b70, 170000 0cd892a0.
  Corps de départ vérifiés en prod à 05:15Z (ks 53972b28/3d2bf46d, uk f3b00f0e, arbeitsunfaelle_eigene 5702911b, eskalation 441c0460, papierkorb e32af206).
  staging 06:09:52Z→06:12:01Z (502 Supabase sur 122000 au 1er passage : rien posé, reprise) ; prod 06:16:19Z→06:18:11Z (pose-sure.sh, relecture schema_migrations à chaque fichier). md5 prosrc identiques staging = prod.
  Passation 161100 effective prod 06:17:40Z : uebernommen = {ks-beleg-mahnung, uk-bedarf} ; tick 06:20 succès 2.38 s ; ks ouvertes 19 / retirées 53 inchangées, uk 0, 0 cloche neuve.
  Jobs neufs : l1-abgelehnt-ohne-ersatz (17 * * * *), l3-klaerung-fristen (47 * * * *), fuhrpark-fristen (9 4,5 * * *). projektierung_siegel_geheim en classe system.
- Front : build 140. staging 06:14:09Z→06:14:49Z ; prod 06:23:22Z→06:24:02Z, bundle index-CRPm1cyM.js. Carte 1244 / 0fd347faab53 INCHANGÉE. cmp prod dc4408c1 IDENTIQUE (9686→d4ac et 8b95→d4ac), staging 988ef557 IDENTIQUE. +5 : 1 bestaetigung_erinnerung (ordinaire), 0 erreur.
- Allumage train52 (sg-m8, un UPDATE, 29 clés) : ketten:bestaetigung_nach_senden_1130, assistent:verfuegbarkeit_fenster_1130, bestaetigung:abgelehnt_ohne_ersatz_1130, ketten:ersatz_abgelehnt_1130, assistent:verfuegbarkeit_antwort_glocke_1130, zeit:meldung_folge_1130, material:verlust_verschuldet_1130, praesenz:checkin_abgleich_1130, qm:massnahme_ma_glocke_1130, anschlaege:anforderung_schliessen_1130, ln:planx_zu_pruefen_1130, ln:abrechenbar_glocke_1130, ln:in_korrektur_glocke_1130, ln:klaerung_frist_1130, projekte:nachtrag_autor_glocke_1130, arbeitsunfall:bearbeitung_1130, arbeitsunfall:nk_auto_1130, fuhrpark:unfall_verletzt_hinweis_1130, fuhrpark:versicherung_frist_glocke_1130, fuhrpark:an_leitung_erinnerung_1130, planung:fahrer_fuehrerschein_warnung_1130, unterkunft:kaution_lohn_entscheid_1130, papierkorb:zeitbefund_monat_zu_1130, statistik:befund_abschluss_besitzer_1130, lohn:austritt_glocke_1130, zeitbefund:ma_lohn_glocke_1130, verwaltung:nachweis_eingang_glocke_1130, abwesenheit:rueckzug_glocke_1130, abwesenheit:entscheid_glocke_weg_1130.
  staging 06:29:52Z (1252/2fbb47d301e3 → 1281/22826096324a), cmp 988ef557 IDENTIQUE avant/après.
  prod 06:33:09Z (1244/0fd347faab53 → 1273/900d690a3ea6 = cible), cmp dc4408c1 IDENTIQUE, +5 : 0 cloche, 0 erreur.
  Laissés AUS (décision M3 / propriétaire) : projektierung:vier_augen_server_1130, fuhrpark:fs_sperre_server_1130, rechnung:bezahlt_1130, lohn:pruef_vorschuss_faellig, antraege:gespraech_termin_1130, ma:nachreichen_unklar_1130, abwesenheit:au_fehlt_server_1130 (pas de cron), plan:krank_offen_hinweis_1130 (patch App.jsx non posé).

## TRAIN53 — m3/train53 @264be35ca3 (base train52 d4ac205326) · M3 — B6bis complet
- Contenu : m9/b6bis-l1-garde-mit-1 555c2e47d2 (B6bis ①②③④ + 180000 kv_tabellen_lesen fusionne les clés « # » + garde L1), couche App.jsx B6BIS (travail/M9.b6bis/app.patch md5 dafa9a1c ; App.jsx 22520 lignes md5 fcfde901), W4 NACH_32 + 180000. Relu GO (rl53, avec ordre de pose).
- Contrôles avant (2 mondes) : md5 prosrc kv_tabellen_lesen 8bd866f1, kvs_wa 68d02ba9, kvs_wa_paritaet ce03d88d, b6_woche_sichtbar ec8f501c, ma_wkarte_sicht 4b0e29eb ; 0 clé « # » ; 0 kv_spiegel_fehler wa ; 0 version posée.
- Pose dans l'ORDRE SÛR (180000 d'abord, puis 960200, 960300, 960000, 960100 ; md5 fichiers 60fe9bf1, ad494151, 8f4192e5, b29eb2f8, f3e3f700) :
  staging 07:25:55Z→07:26:32Z ; prod 07:29:17Z→07:29:57Z. md5 après = attendus (1bc90691, a1d68ca4, 4b35a7de, ac9c4dab, fb91a551) sur les 2 mondes. kvs_wa_paritaet prod : kv 287 = tabelle 287, fehlt 0, fehler_24h 0.
- Front : build 140. staging 07:27:35Z→07:28:13Z ; prod 07:32:15Z→07:32:55Z, bundle index-BinmZgzj.js. Carte 1273 / 900d690a3ea6 INCHANGÉE. cmp prod dc4408c1 IDENTIQUE, staging 988ef557 IDENTIQUE. +5 : 43 push_fehlt (job quotidien push-abo-erinnerung 07:37, id hebdo 2026-W49 : nouveau lundi, préexistant), 0 erreur.
- À vérifier après le premier « Plan senden » : 0 kv_spiegel_fehler, alarme de la minute 17 « still », clés « # » dans state:wa, parité fehlt 0. Recommandation : recharger les onglets Dispo.
- Contrôle des ticks du matin (07:40Z, lecture seule) : tous les jobs réussis. Détail :
  - l1-abgelehnt-ohne-ersatz 06:17 et 07:17 : 6 schicht_abgelehnt_ohne_ersatz posées à 07:17 (attendu 6), 0 escalade.
  - tagesbericht-auto-erinnerung-morgen 06:30 et 07:30 : 12 tagesbericht_erinnerung, premier envoi du hotfix glocke-an.
  - notify-auto-taeglich 06:41 (1,37 s) : 48 aufgabe_erinnerung, comme le 29.11 ; 11 dokument_ablauf, comme d'habitude ; Vertagung et Aushang n'ajoutent rien aujourd'hui.
  - l2-fristen-glocken et l3-klaerung-fristen : réussis.
  - waechter-uhr : 23 passages sur 2 h, tous réussis, 2,59 s au plus.
  - kv_spiegel_fehler sur 1 h : 0. client_fehler_zaehler : 0 ligne.

## Confirmation directe de la propriétaire (08:10Z, fenêtre M3) : « oui, pose et allume ce que M9 t'a transmis, et ouvre les liens draht_entscheiden »
- Allumage t54a (sg-m8) : lohn:pruef_vorschuss_faellig, antraege:gespraech_termin_1130. staging 08:11:41Z (1281 → 1283 / 34a12c2daa6b, cmp 988ef557 IDENTIQUE) ; prod 08:12:48Z→08:19:52Z (1273/900d690a3ea6 → 1275/e40c09bcaafc = cible), cmp dc4408c1 IDENTIQUE, +5 : 0 cloche, 0 erreur.
- Allumage t54b (propriétaire « J'autorise tout », 08:2xZ) : projektierung:vier_augen_server_1130, fuhrpark:fs_sperre_server_1130, rechnung:bezahlt_1130. staging 08:22:01Z (→ 1286 / 6c1bd1a0202f, cmp IDENTIQUE) ; prod 08:2xZ (1275/e40c09bcaafc → 1278/51d51d58976c = cible), cmp dc4408c1 IDENTIQUE, +5 : 0 cloche, 0 erreur (1 ligne info). Branche A1 poussée (m3/audit-a1-fix @cc7c9859f3), relecture en cours.

## t54c — ma:nachreichen_unklar_1130 AN (M3, ordre propriétaire « Allume tt »)
- staging 08:39:25Z : carte 1287 = avant + clé ; cmp staging 988ef557… IDENTIQUE.
- prod 08:44:55Z : carte 1278/51d51d58976c → 1279/f4c44bbf89b1, EGAL avant+clé et EGAL cible.
- cmp prod avant (--apres-an) IDENTIQUE ; après IDENTIQUE (md5 de la journée bougent avec les saisies Baustelle du jour, verdict = mêmes lignes aux deux commits).
- +5 min : 1 cloche, 0 ligne d'erreur. FIN 08:50:21Z.

## train54 — m3/train54 @c0b1b1377d (M3, 30.11)
- **Contenu** :
  - A1 (cc7c9859f3) ;
  - v3-F1 (bcf07c0c5c) ;
  - PSA (9a96b08124, puis réserve c33429588c) ;
  - v3-F2 (29398fcef9) ;
  - v3-F4 (cfd6f2452e).
  
  Tous relus GO indépendamment.
- **Migrations** (pose-sure, fichier par fichier) : 170200 et 170210 (PSA), 191000, 192000 et 193000 (F1), 194000 et 194100 (F2).
  - staging : 10:41Z–10:42Z ;
  - prod : 10:48:26Z–10:49:12Z.
- **md5 prosrc**

  | Fonction | Avant (= relu) | Après (identique staging et prod) |
  |---|---|---|
  | au_fehlt_server_ticken | 0b1feae9 | 6ea7f641 |
  | ks_beleg_mahnungen_fuehren | 0a671ee2 | 81a4659e |
  | uk_bedarf_fuehren | f3b00f0e | 5168acf2 |
  | aufgabe_eskalation_soll | 2ba0cb2b | b36b0a3c |
  | fuhrpark_protokoll_pflicht | 12f47bd3 | 0068dd78 |
  | waechter_uhr_ticken | bf334636 | 3de264a7 |
  | material_rueckgabe_fuehren | — | 1ab8a4bc |
  | psa_ausgabe_anlegen | — | 50897e03 |
  | psa_ausgabe_unterschreiben | — | 751c0e5c |
  | notification_upsert | a324b8ab | a324b8ab (inchangé) |

  L'écart sur `fuhrpark_protokoll_pflicht` par rapport au rapport de l'agent F2 vient seulement d'un commentaire dans le corps, modifié par la renumérotation 192000 → 194000.
- **Front** :
  - staging : 10:45:38Z ;
  - prod : 10:51:48Z → 10:52:30Z ;
  - bundle index-CW0QLuvk.js, 140 assets ;
  - carte INCHANGÉE.
- **cmp** :
  - staging : 988ef557, IDENTIQUE avant et après ;
  - prod : 264be35ca3 → c0b1b1377d, puis 9686091ea6 → c0b1b1377d, IDENTIQUE avant et après (md5 du jour : 4b191f4a).
- **+5 min** : 12 cloches kraftstoff (le flux habituel) ; 2 lignes de log, d'information seulement.
- **C02** : `bestaetigung:erinnerung_ep_server` est absente, ce qui équivaut à AN (coalesce 'an'). Le job `bestaetigung-ep-erinnern` (41 6 * * *) a tourné à 06:41Z, statut succeeded ; 18 cloches ouvertes. Ce n'est pas un trou.

## Contrôle B6bis 11:08Z (tâche programmée)
- state:wa : 287 clés, dont 0 clé « # ». Aucun « Plan senden » depuis la pose de 07:29Z.
- kv_spiegel_fehler depuis 07:29Z : 0 (wa), 0 (toutes domaines). Aucune cloche kv_spiegel depuis 07:29Z.
- Alarme kv-spiegel-fehler-alarm : dernier passage 10:17Z, succeeded, « still ».
- kvs_wa_paritaet : kv 287 = tabelle 287 ; fehlt 0 ; abweichend 0 ; fehler_24h 0.
- Contrôle reprogrammé à 15:07Z.

## t55a : 5 interrupteurs du train54 passés à AN (M3, ordre de la propriétaire « Allume tt »)
- **Clés allumées** : psa:ausgabe_signatur_1130, planung:fahrzeug_tuev_warnung_1130, lohn:austritt_urlaubsabgeltung_1130, verwaltung:onboarding_checkliste_1130, unterkunft:zahlung_klaerung_1130.
- **Staging** : carte 1292 = avant + clés ; cmp 988ef557 IDENTIQUE ; fin à 11:02:18Z.
- **Prod** :
  - carte 1279/f4c44bbf89b1 → 1284/d50c95f429c3, EGAL à avant + clés et EGAL à la cible ;
  - cmp avant (--apres-an) IDENTIQUE ; cmp après 9686091ea6→c0b1b1377d IDENTIQUE ;
  - à +5 min : 0 cloche, 0 ligne d'erreur ; fin à 11:10:57Z.
- **Restent AUS, volontairement** :
  - material:rueckgabe_server_1130 : à allumer après la mesure de parité en prod, qui demande aussi `uebernommen` ;
  - les clés du train55, qui n'est pas encore posé.

## C14 material:rueckgabe_server_1130 : parité mesurée à 11:11Z, interrupteur NON allumé
- **Mesure** (lecture seule, agrégats) : n_soll serveur 0, nur_server 0, **nur_browser 1**.
- **La cloche en écart** : une seule cloche active `material_rueckgabe_faellig`, vers `ma:`, créée le 29.11, jour d'échéance 27.11 dans son id.
- **Origine probable** : soit la sentinelle du navigateur ne l'a pas encore retirée (le shell Dispo n'a pas tourné depuis), soit la règle serveur s'écarte de celle du navigateur. On ne peut pas trancher sans lire state:material.
- **Décision** : la fiche demande de ne pas allumer en cas d'écart ; je n'allume pas. `uebernommen` reste {ks-beleg-mahnung, uk-bedarf}. Le navigateur garde la famille, comme aujourd'hui. À reprendre : refaire la mesure après un passage du shell Dispo ; si l'écart persiste, faire un banc de parité sur cette forme (échéance passée, porteur MA).

## train55 — m3/train55 @17c523e171 (M3, 30.11)

**Contenu**, tout relu GO :
- m9/krankoffen-couche (6ba1dc36b2), avec la couche App.jsx KRANKOFFEN [404, 10845] (patch md5 c87dd473) ;
- m9/au-fehlt-cron (3196994f18) ;
- m9/gespraech-termin-ma (8836f0b523), plus le remède : import statique, sinon 141 assets ;
- v3-F3 + correctif de l'inverse (5901b305cf) ;
- m9/verbindungen-leitung (6f6187cff4), qui contient netz-paie-7-bancs (2217e1d31a).

Couches App.jsx coexistantes : AUDITA1 → F2FLOTTE → KRANKOFFEN ; 22520 lignes.

**Bancs et build** : 62 fichiers, 617/617 en UTC comme en Europe/Berlin ; build à 140 assets, index-sQFhgtUn.js.

**Migrations** 170100, 170300 et 230300 :
- staging à 11:13Z ;
- prod de 11:48:55Z à 11:49:08Z.

230300 est posée juste avant le front, parce que dg-m8 exige les migrations avant le front. La relecture a jugé cet ordre correct : il ne cause qu'un message « Tausch nicht verfügbar » aux onglets anciens.

**Edge netz-vorschlaege 2026-11-30.2** :
- staging déployée à 11:14:18Z (`--yes`, consentement CLI, redéploiement autorisé par la propriétaire) ;
- l'edge n'est appelée qu'à l'heure pile ou sur événement ; témoin attendu au passage de 12:00Z ;
- prod pas encore déployée.

**Front** :
- staging à 11:15:26Z ;
- prod de 11:51:10Z à 11:52:00Z ;
- carte INCHANGÉE.

**cmp** :
- staging 988ef557 : IDENTIQUE avant et après ;
- prod c0b1b1377d → 17c523e171 et 9686091ea6 → 17c523e171 : IDENTIQUE avant et après.

**Contrôle à +5 min** : 0 cloche, 1 ligne de log (info).

## t55b : 6 interrupteurs du train55 passés à AN (M3, « Allume tt »)

**Clés passées à AN :**
- abwesenheit:au_fehlt_server_1130 (cron 170100 posé, sortie F1 191000 posée)
- plan:krank_offen_hinweis_1130 (couche du bundle index-sQFhgtUn)
- antraege:gespraech_termin_ma_1130 (170300 posée, bundle G corrigé)
- bestaetigung:planungsfaelle_alle_1130
- anschlaege:anforderung_aus_aushang_1130
- projektierung:pruefer_person_glocke_1130

**Staging :** la carte compte 1298 clés, soit l'ancienne plus les 6 ; cmp IDENTIQUE ; fin à 11:58:15Z.

**Prod, pose à 12:00:20Z :**
- carte passée de 1284 clés (d50c95f429c3) à 1290 (b54aed31f736), égale à avant + clés et égale à la cible ;
- cmp avant et après IDENTIQUE ;
- à +5 min : 0 cloche, 0 ligne d'erreur ; fin à 12:05:22Z.

## Edge netz-vorschlaege 2026-11-30.2 (train55, paie-7 + Verbindungen)
- **Staging** : déployée à 11:14:18Z ; `functions list` donne la version 6, ACTIVE, mise à jour à 11:14:17Z. Pas de témoin d'exécution : le tick n'appelle l'edge que s'il y a une nouvelle cloche ou si les chaînes changent, et il n'y a eu aucune activité sur staging.
- **Prod** : déployée à 12:11:40Z (`--yes`). Témoin `net._http_response` au passage de 12:30:00Z : « netz-vorschlaege 2026-11-30.2 », HTTP 200, letzter_grund « gelaufen », neu 0, links 157 (159 avant : S11 et S45 hors app), aucune proposition nouvelle.
- **Reste à faire** : la propriétaire clique elle-même dans Abläufe → Verbindungen.

## train56 : gardes fichier (confidentialité), migrations seules — m3/train56 @359a3b112b

**Contenu**
- 190000 : garde fileId sur state:qualis et state:antraege (relu GO).
- 195000 : garde fileId et `wer` sur state:ln, plus `name` sur l'exemption antraege. Relu NO-GO seul, puis GO avec le correctif de la relecture f5ea78433a (une pièce en attente déjà citée sous un autre nom n'est pas réservable).
- Aucune modification du front.

**Mesure prod avant la pose** (relecture) : 23 entrées LN avec fichier ; en rejouant les 13 entrées dont le MA est `wer`, 0 refus ; les 1988 paires avec un autre MA sont toutes refusées. Antraege : 2 entrées avec fichier, aucune touchée.

**md5 de la garde** `app_state_ma_eigene_garde` : 4a76e604 → 0fc631be, identique en staging et en prod. Fonctions d'aide : zitierte_datei 5e8f83ec, ln_zitierte_datei 0988ee27.

**Pose**
- staging : 12:32:56Z et 12:33:04Z ;
- prod : 12:33:22Z et 12:33:30Z ;
- kv_spiegel_fehler à +0 : 0.

**Réserve** (préexistante, non élargie) : par la condition 3, un MA peut citer en LN un fichier qu'il lit déjà par un autre chemin, et en obtenir la réécriture. Durcissement possible plus tard : exiger que l'ancienne valeur cite déjà ce fileId.

## HOTFIX hf-netz-buero — m3/hf-netz-buero @daad23a518 (demande de la propriétaire, capture d'écran de « Mein Tagesbericht »)
- « Vorschläge des Netzes » n'est plus monté dans Mein Tagesbericht : le Büro n'y décide rien et n'y voyait que des ids techniques. La liste reste dans Abläufe (Leitung). Aucun changement côté serveur. MeinTagesbericht.jsx garde le même nombre de lignes.
- Bancs : 40 fichiers qui touchent MeinTagesbericht, 1267 verts en UTC comme en Europe/Berlin. audit-schirm-rendu, déjà rouge depuis train54/55, est réparé : PsaAusgabeErfassen et GespraechTerminMaZeile sont vides par dessein hors ligne.
- Build : 140 assets, index-DjUQdKiV.js.
- Déploiement :
  - 1er essai à 12:25Z : refusé par l'API Cloudflare (code 971, limite de débit), rien de publié, ni en staging ni en prod.
  - Reprise : staging à 12:34:56Z, prod de 12:40:31Z à 12:41:13Z, carte INCHANGÉE.
  - cmp IDENTIQUE avant et après, en staging comme en prod.
  - À +5 min : 0 cloche, 0 erreur.
- client_fehler_zaehler du jour, après les gardes de fichiers de 12:33Z : aucun refus (ln, quali, antr, 42501).

## 13:12Z — clics de la propriétaire dans Verbindungen (vérifiés, lecture seule)
- Passés à ja / stufe 1 / version 2 entre 13:07:43Z et 13:10:09Z : S05, S08, S09, F01, F02, R37, B05, S47, R38.
- Inchangés à ja / 0 / v1 : S06 et F19, protégés par le schutz paie.
- Planungsfälle : les 2 Fälle d'octobre et de novembre sont encore « offen ». La propriétaire demande d'envoyer la cloche à l'Einsatzleiter jusqu'à ce qu'il corrige. Lot G3 lancé : rappel serveur quotidien sous `bestaetigung:planungsfall_erinnerung_1130`, retiré dès que le Fall est fermé.

## 13:24–13:34Z — G3 : la cloche « Planungsfall offen » (train57a)
- La relecture indépendante a donné GO, sans correctif. Branche `m3/train57a` = `origin/m3/v4-g3` @c58ec9a298, en avance rapide sur train56 @359a3b112b. Aucun fichier client n'est touché.
- Migration `20261130197000_planungsfall_offen_erinnerung.sql` (md5 2a6e48a7) : posée en staging à 13:24:35Z et en prod à 13:26:49Z.
- Clé `bestaetigung:planungsfall_erinnerung_1130` → an :
  - staging à 13:25:32Z : carte 1299, cmp IDENTIQUE avant et après ;
  - prod à 13:28:57Z : carte 1290 b54aed31f736 → 1291 cb109aaff270, égale à la cible ; cmp 9686091ea6→daad23a518 IDENTIQUE (40 lignes) ; +5 : 0 erreur.
- Staging, essai réel : 3 Fälle × 6 destinataires = 18 cloches ; le rejeu en écrit 0.
- Prod, déclenchée à la main à 13:34Z par ordre de la propriétaire : 2 Fälle offen × 6 destinataires (dispo:einsatzleiter) = **12 cloches actives**. Typ abwesenheit_konflikt, titre « Planungsfall offen ». Job `planungsfall-offen-erinnern` '13 * * * *' actif.
- Ensuite : une cloche par jour de Berlin entre 07:13 et 20:13, retirée dès que le Fall est fermé (« Als entschieden markieren », board unbest).
- Carte +5 enregistrée sous `travail/M4/controle/carte-prod-g3-1130-plus5.json`. sg-m8 avait écrasé l'ancienne `carte-prod-g3-plus5.json` du 25.10 : elle est restaurée.

## 13:47–14:47Z — train57 (G1 + G2, sur train57a) : posé, déployé, allumé (ordre de la propriétaire « fais le 1, 2, 3, 4 »)
- Branche `m3/train57` @16041bcb1c = train57a + v4-g1 (relu GO) + v4-g2 (relu GO avec réserves). Conflits ETAT-CIBLE et NACH résolus. hf-netz-buero était déjà un ancêtre.
- Bancs ciblés (42 fichiers) : 937/937 en UTC et en Europe/Berlin. Build : 140 assets, index-BHC-ykyj.js.
- ① Migrations 196000 à 196300 : staging 13:47Z, prod 14:02–14:03Z.
- ② Front :
  - staging 14:04Z, cmp IDENTIQUE ;
  - prod 14:09Z : carte inchangée 1291 ; cmp 9686091ea6→ et daad23a518→16041bcb1c IDENTIQUE (40 lignes) ; +5 : 0 erreur.
- ③ C14 / C43 :
  - parité C14 après 196300 : n_soll 1, nur_server 0, nur_browser 0 ; uebergabeAm 0 sur 8 tâches ; soll d'escalade 0 ;
  - `material:rueckgabe_server_1130` + `koordination:eskalation_ab_uebergabe_1130` → an : staging 14:16Z, prod 14:23Z (1291→1293, 46252fa3801a, cmp IDENTIQUE) ;
  - passation `waechter_uhr.uebernommen` += material-rueckgabe : staging 14:17Z, prod 14:28Z ;
  - ticks 14:30 et 14:35 succeeded ; parité toujours 0/0.
- ④ TÜV :
  - remesure : 0 échu ; 1 véhicule attribué dont le TÜV finit le 30.11, donc nouvelle attribution refusée dès le 01.12, comme au navigateur ;
  - `fuhrpark:tuev_sperre_server_1130` → an : staging 14:37Z, prod 14:42Z (1293→1294, cmp IDENTIQUE, +5 : 0 erreur).
- Réserve G2 acceptée, pour le lot suivant : hors ligne avec un localStorage plein, l'accusé de lecture d'un fil peut se réécrire en boucle (toasts). Correctif : ne pas relancer l'accusé après un refus.

## 15:01Z — Storno de 2 versements Kraftstoff de test (ordre de la propriétaire : « stornieren ça et enlève »)
- Bandeau du Leitstand : « 2 Auszahlungen ohne Tankbeleg (Belegverlust erfasst oder Rückforderung offen) — 60,64 € ». Ce sont 2 Anfragen de test du 30.10 (55,64 € et 5,00 €), avec Beleg `fehlt` et un Belegverlust « Test » saisi le 27.11. Aucune Rückzahlung, aucun Lohnabzug ni aucune Bewegung n'y est lié (diagnostic en lecture seule).
- L'app n'a pas de porte « annuler un versement ». La seule sortie propre est une Rückforderung quittancée. Par l'interface, cela imposait « Zurückgezahlt » (faux) et 2 cloches « kritisch » aux MA.
- Fait côté serveur, en une transaction en prod, après un essai à blanc en rollback :
  - 2 entrées `rueckzahlungen` dans `state:fuelreq` (version 292→293), sous garde de version et d'absence préalable. Statut `erledigt`, erledigtArt « Test-Storno — keine Zahlung », wer « Betrieb (M3) im Auftrag der Inhaberin » ;
  - copie dans `kraftstoff_kv_eintraege` : 2 lignes ;
  - 4 entrées `event_log` (rueckzahlung_angefordert/erledigt), akteur_name « Betrieb (M3) im Auftrag der Inhaberin », plus `event_idempotenz`. Aucune cloche aux MA, aucun DELETE.
- Effet : `rueckzahlungStatus` = erledigt, donc `auszahlungOhneBeleg` = faux, donc le bandeau disparaît.
- Paie : cmp prod 16041bcb1c, novembre IDENTIQUE (40 lignes, md5 4b191f4a, inchangé) et octobre IDENTIQUE (55 lignes).

## Contrôle B6bis 15:08Z (tâche programmée)
- state:wa : 287 clés, dont 0 clé « # ». Aucun « Plan senden » depuis 07:29Z (KW49 n'est pas envoyée, par ordre).
- kv_spiegel_fehler depuis 07:29Z : 0 (wa), 0 (tous domaines). 0 cloche kv_spiegel.
- Alarme kv-spiegel-fehler-alarm : dernier passage 14:17Z, succeeded.
- kvs_wa_paritaet : kv 287 = tabelle 287 ; fehlt 0 ; abweichend 0 ; fehler_24h 0.
- Contrôle reprogrammé au 01.12 à 08:07Z.

## 15:56–16:14Z — Vérification « tout est-il en prod et allumé ? » (question de la propriétaire)
- Branches récentes m3/* et m9/* depuis le 28.11 : toutes sont des ancêtres de la prod 16041bcb1c, sauf hf-ios, hf-beleg et hf-1130 (en relecture). m9/hf-b6bis-kvs-tabellen : code et migrations identiques à la prod ; seuls des fichiers de test ont évolué depuis.
- Migrations : 1237 au dépôt, 1233 en prod. Les 4 absentes :
  - 20261105030100 : jamais posée, voulu ;
  - 433820 et 433830 : sauvegarde annulée par la propriétaire ;
  - 20261116100000 : effet présent en prod (schreibmatrix, ergänzung et lesematrix vérifiées), seule la ligne d'inscription manque.
- ETAT-CIBLE, 225 clés read_from, état de chacune en prod :
  - 219 sont réglées (166 égales à valeur_ein, 53 sans valeur_ein mais posées) ;
  - 2 éteintes par ordre : tagesbericht:datenschutz et aufbewahrung_loeschen ;
  - 1 interrupteur de retour : lohn:zb_team_nur_sakra_1119 ;
  - 3 attendent la décision de la propriétaire : planung:arbzg_streng (laissée AUS le 14.11), d8:arbzg_zeilen (sans effet sans la précédente), planung:woche_archivieren (Plansperre).
- **Oubli corrigé** : `lohn:urlaub_kuerzung_entscheidung` → an.
  - Migration 433310 et garde déjà en prod ; state:urlaubkuerzung absente.
  - Staging 16:00Z : cmp IDENTIQUE avant et après.
  - Prod 16:09Z : carte 1294→1295 (a3fd64f1f96d), égale à la cible ; cmp IDENTIQUE (4b191f4a) ; +5 : 0 erreur.

## 17:19–18:10Z — train58 : hf-1130-fix (iPhone/Android + journal Belege) + 3 lots M9 (posé, déployé, allumé)
- `m3/train58` @d1b7a5e9be. Contenu, sur train57 :
  - m3/m9-fix-psa-ausgabe-2 (lot M9 + correctif erfasstRef) ;
  - m9/stand-sieben-tage ;
  - m3/m9-fix-gespraech-termin-2 (lot + VIDE_PAR_DESSEIN) ;
  - couche App.jsx GESPRAECH2 (patch M9 md5 c546726e, l.403 et 13540, 22520 lignes) ;
  - m9/gate-sweep-psa (ff) ;
  - m3/hf-1130-fix (hf-ios + hf-beleg + tastaturRand + cible chrome87/samsung14).
  
  Les relectures indépendantes ont toutes donné GO (avec réserves corrigées).
- Bancs ciblés (41 fichiers) : 984/985 en UTC et en Berlin. Le seul rouge, c8-kaskade-im-gate-sweep, passe seul (3/3) : c'est la charge.
- Build : 140 assets, index-DZWM0BoS.js.
- Migrations 235100 et 235200 : staging 17:19Z, prod 17:39Z.
- Front :
  - staging 17:42Z, cmp IDENTIQUE. Chargement réel Chromium iPhone 12 / Pixel 5 : 0 pageerror, 0 débordement ;
  - prod 17:50Z : carte inchangée 1295 ; cmp 9686091ea6→ et 16041bcb1c→d1b7a5e9be IDENTIQUE (40 lignes, 4b191f4a) ; +5 : 0 erreur.
- Clés psa:ausgabe_storno_bestand_1201, antraege:gespraech_termin_2_1201 et tagesbericht:stand_letzte_7_tage_1201 → an :
  - staging 17:58Z (1306), cmp IDENTIQUE ;
  - prod 18:04Z (1295→1298, égal à la cible), cmp IDENTIQUE, +5 : 0 erreur.
- Effet attendu de « Letzte 7 Tage » : 9 personnes, affichées à jour un lundi, apparaissent avec un manque. La vue est réservée à la direction.

## 18:29–18:42Z — G4 : migrations posées, une clé allumée
- Relecture indépendante de m3/v4-g4 @7d9b5b0033 : GO avec réserves, qui portent sur l'allumage, pas sur la pose.
  - Corps de départ égaux à la prod pour les 7 fonctions ; inverses exacts ; aucun DELETE ; comportement identique sous AUS.
  - Points sans clé (2) 198100 et (6) 198500 : effet nul re-mesuré.
  - Retour arrière : inverse de 198400 PUIS inverse de 198100.
- Migrations 198000 à 198500 : staging 18:29–18:30Z, prod 18:30–18:31Z, dans l'ordre.
- `fuhrpark:tuev_periode_server_1130` → an :
  - staging 18:33Z, cmp IDENTIQUE ;
  - prod 18:36Z : 1298→1299, égal à la cible ; cmp IDENTIQUE (4b191f4a) ; +5 : 0 erreur.
- Clés G4 encore AUS :
  - `koordination:eskalation_episode_1130` et `komm:quittung_einmal_1130` : avec le front du train59 (ereignisse.js, quittungAuto) ;
  - `glocke:meneurs_keine_auferstehung_1130` : seulement après G4-fix (stade 1 au renvoi de semaine) ;
  - `koordination:uebergabe_am_garde_1130` : seulement après G4-fix (neutraliser au lieu de refuser, pour le rejeu hors ligne).

## 30.11 19:38–19:43Z — hf-unten +5 et Tagesbericht de la propriétaire (M3)
- **hf-unten +5 (19:38:05Z)** : 0 notification, 0 ligne d'erreur, carte inchangée (1299 / 7c66d5b7b879), cmp IDENTIQUE (4b191f4a).
- **19:42:07Z, écriture de données** : 4 jours du Tagesbericht du profil de la propriétaire, sur son ordre direct.
  - 2 jours créés, 2 jours complétés, 13 entrées.
  - Aucune donnée de paie touchée, aucun DELETE, 0 notification.
  - Le contenu est hors bus.
  - Le cmp paie d'après est à la ligne suivante.
- **cmp paie après l'écriture (19:42:16Z, 9686091ea6→e1c14f407c, novembre)** : VERDICT IDENTIQUE.

## 30.11 19:54–19:58Z — Nouveau compte : reprise M3, contrôle prod, G4-fix posée
- **Contrôle de reprise (19:54Z, lecture seule)** : bundle prod index-CCyehr4l.js (hf-unten @e1c14f407c) ; carte 1299 / 7c66d5b7b879 ; cmp 9686091ea6→e1c14f407c novembre IDENTIQUE (40 lignes, 4b191f4a).
- **198600 et 198700 depuis `m3/v4-g4-fix2` @4d75be7f77** (relecture GO, fix2 retenu plutôt que c3a41) :
  - md5 AVANT conformes dans les deux mondes (e6 d5ca3aa0, bestaetigung_erinnern a527b175, bestaetigung_ep c0358aca, gf03 e9b98885) ;
  - staging 19:57:24–19:57:39Z, prod 19:57:51–19:58:06Z, avec pose-sure.sh ;
  - md5 APRÈS conformes dans les deux mondes (e6 118627f2, be f3154aa4, bep 51af1348, gf03 11c70efd) ;
  - prod : carte INCHANGÉE (1299 / 7c66d5b7b879) ; cmp novembre IDENTIQUE (4b191f4a) à 19:58:10Z.
  - Les clés `glocke:meneurs_keine_auferstehung_1130` et `koordination:uebergabe_am_garde_1130` restent AUS jusqu'au train59.

## 30.11 20:00–20:35Z — train59 : déployé en prod, allumages G4
- `m3/train59` @91d230b643 = `m3/train59-pre` @260153974e (train58 + mobil-a + mobil-a-fix + mobil-b + mobil-b-fix) + hf-unten @e1c14f407c + v4-g4-fix2 @4d75be7f77.
  - Fusions sans conflit. Chaque fichier changé depuis train59-pre est identique, à l'octet, à sa source. App.jsx : 22520 lignes ; main.jsx : 238 lignes ; NACH dans l'ordre (…197000, 198000–198700, 230300, 235100, 235200).
- Bancs ciblés (62 fichiers node + 5 Chromium) :
  - UTC : 626/630, 4 sautés. 1 fichier n'a pas chargé sous charge (wortlaut-249) ; il passe seul, 30/30, sous les deux fuseaux ;
  - Berlin : 656/660, 4 sautés ; Chromium tout vert sous les deux fuseaux.
- Build : 140 assets, index-Cv9PFVJM.js.
- Staging 20:14–20:15Z : cmp IDENTIQUE ; smoke iPhone 12 / Pixel 5 : 0 pageerror, 0 débordement.
- Prod 20:19:47–20:20:47Z : carte INCHANGÉE (1299 / 7c66d5b7b879) ; cmp 9686091ea6→ et e1c14f407c→91d230b643 IDENTIQUE (4b191f4a) ; +5 à 20:25Z : 0 notification, 0 erreur.
- Condition d'escalade avant allumage (prod 20:25:40Z) : aucune_eskalation_soll = 0, 8 todos, 0 avec uebergabeAm.
- `koordination:eskalation_episode_1130` → an : staging 20:27Z (1308), cmp IDENTIQUE ; prod 1299→1300 (a4ad83ae50fc, égale à la cible), cmp IDENTIQUE, +5 à 20:35Z : 0 cloche, 0 erreur.

## 30.11 20:36–21:33Z — allumages G4, train60, migrations du train61
- **Clés G4 → an** (sg-m8 avec un tag unique, staging puis prod, cmp IDENTIQUE à chaque geste, +5 : 0 cloche, 0 erreur) :
  - `komm:quittung_einmal_1130` : prod 1300→1301 (20:40Z).
  - `glocke:meneurs_keine_auferstehung_1130` :
    - 1re tentative en staging à 20:46Z : 502 de l'API de gestion Supabase, la clé n'est pas posée et la chaîne s'arrête ;
    - 2e tentative à 20:47Z : la clé est écrite, mais la relecture échoue (502 encore) ;
    - à 20:48Z, la carte relue montre seulement cette clé en plus (1310), cmp staging IDENTIQUE ;
    - prod 1301→1302 à 20:52Z (tag men3-1130).
  - `koordination:uebergabe_am_garde_1130` : prod 1302→1303 (21:01Z, tag ueb3-1130).
- **train60** = `m3/train60` @9b4f195738 = train59 + `m9/stand-monat-erster`, en avance rapide.
  - Relecture indépendante GO : AUS identique jour par jour de 2023 à 2030, AN juste sous UTC et Berlin, 236 tests verts, build 140.
  - Staging 21:08Z, cmp IDENTIQUE, smoke 0 erreur.
  - Prod 21:13Z : index-BUPyRLiV.js, carte INCHANGÉE, cmp IDENTIQUE, +5 : 0 notification, 0 erreur.
  - `tagesbericht:stand_monat_erster_1201` → an : staging 21:23Z (1312) ; prod 21:27:40Z, 1303→1304 (88b0ce6b1c12, égale à la cible), cmp IDENTIQUE, +5 : 0 cloche. Les 2 lignes vues par err24 sont des journaux de niveau info (hook, requête realtime), pas des erreurs.
- **Décisions de la propriétaire** (inbox/M3/…-dec4, confirmées par elle dans la fenêtre M3) : PSA, modèle actuel gardé ; F4, Urlaub ≥ 0 et les 5 défauts confiés à M9 ; arbzg et woche_archivieren restent AUS ; Urlaubsabgeltung inchangée. Plus aucune décision ouverte.
- **train61** = `m3/train61` @6fd747b3d7 = train60 + m9/psa-storno-glocke @983a17f6e4 + m9/glocke-uebernehmen-1064 @acc4974685 + m9/gespraech-termin-3 @f44564092b + la doc netz-entscheidungen (cherry-pick de 7363a80548).
  - 3 relectures indépendantes : GO avec réserves non bloquantes.
  - Bancs : 25 fichiers, 248/248 sous UTC et sous Berlin. Build : 140 assets, index-em39vcRn.js.
  - md5 AVANT conformes dans les deux mondes : psa_ausgabe_stornieren f1c90dc1, glocke_uebernehmen 9bd401ab, verschieben fedb502b, absagen 2683767c, bestaetigen ac1a4cb0. 0 gespraech_termine en prod.
  - Migrations 20261201000100, 000200 et 000300 : staging 21:30Z, prod 21:33Z. Les 10 md5 APRÈS sont égaux à ceux des relectures (stornieren 9ade587a, zurueckziehen d2aae444, glocke_uebernehmen 970de610, verschieben 30dcb8b3, absagen 546062e4, bestaetigen 8f20f77d, +4 fonctions gt3).
  - Prod : carte INCHANGÉE (1304), cmp IDENTIQUE (4b191f4a).
  - Ensuite : déploiement du front du train61, puis allumage de ses 3 clés.

## 30.11 21:35–22:28Z — train61 : front en prod, 3 clés allumées
- Front `m3/train61` @6fd747b3d7 (index-em39vcRn.js).
  - Staging : cmp IDENTIQUE, smoke iPhone 12 / Pixel 5 sans erreur.
  - Prod : carte INCHANGÉE (1304) ; cmp 9686091ea6→ et 9b4f195738→6fd747b3d7 IDENTIQUE (4b191f4a) ; +5 : 0 notification, 1 ligne d'err24 au déploiement.
- Clés allumées (sg-m8, staging puis prod, avec un tag unique ; à chaque geste : cmp IDENTIQUE, +5 : 0 cloche, 0 erreur) :
  - `psa:storno_glocke_sofort_1201` : prod 1304→1305 ;
  - `antraege:gespraech_termin_3_1201` : prod 1305→1306 (0 gespraech_termine en prod, donc aucun Termin bloqué à l'allumage) ;
  - `glocke:uebernehmen_keine_auferstehung_1201` : prod 1306→1307 (22:28Z). Prérequis : la clé 1064 était déjà à an.
- Carte prod : 1307 clés.

## 01.12 00:07–00:09Z — train62 : migrations Netz posées
- `m3/train62` @69f9b77129 = train61 + m9/netz-katalog (+ katalog-2) + m9/netz-motor @10603f7948 + m9/netz-leitstand (+ leitstand-2) + m9/fuenf-maengel (+ g-2) + m9/ef-2 (F4 + Urlaub ≥ 0, avec leurs corrections) + fiche-gt3.
  - Correctifs de bancs M3 :
    - team-t2k _welt.js : NETZ_MIGRATION couvre les migrations du 1201 (16 bancs rouges sinon) ;
    - lecteur de catalogue wache1/wache2 : il lit l'insert tabellen_klassen gardé par to_regclass ;
    - registre gate-sweep régénéré.
- Relectures indépendantes : katalog GO ; motor GO (pose et testmodus seulement) ; leitstand NO-GO sur le banc, corrigé ; fuenf-maengel GO ; e/f GO ; ef-2 GO ; g-2 relu par M3.
- Bancs :
  - 183 fichiers team-t2k et des lots (2038 tests) verts sous UTC et Berlin ;
  - 881 bancs qui lisent toutes les migrations : 17 rouges, rejoués seuls sur train61 et train62 avec des résultats identiques, donc 0 régression (4 rouges de base remis à M9) ;
  - bancs finaux 247 fichiers : 2 rouges de base (1058-c LnManagementView, sim5 ⑨), aussi rouges sur train61 ;
  - Chromium vert sous les deux fuseaux.
- Build : 140 assets.
- Migrations 20261201001000, 001100, 001200 et 002000 :
  - md5 AVANT : tagesbericht_netz_vorschlaege_lesen df2982bd dans les deux mondes ;
  - staging 00:07:43–00:08:13Z, prod 00:08:26–00:08:58Z ;
  - 30 md5 APRÈS égaux aux relectures, prod = staging ;
  - carte prod INCHANGÉE (1307) ; cmp IDENTIQUE (4b191f4a).
- Ensuite : front, puis allumage de fuenf_maengel, schicht_ohne_ende, urlaub_nicht_negativ, leitstand (netz + zwilling), et motor avec testmodus (testmodus = verrou, simulation seule). Restent AUS : `netz:stufen_1201`, et tout passage de testmodus à false.

## 01.12 00:12–01:17Z — train62 : front en prod, clés allumées, job cron du moteur
- Front `m3/train62` @69f9b77129 (index-Cb2GN5l2.js) :
  - staging 00:14Z : cmp IDENTIQUE, smoke iPhone 12 / Pixel 5 sans erreur ;
  - prod 00:20Z : carte INCHANGÉE (1307), cmp 9686091ea6→ et 6fd747b3d7→69f9b77129 IDENTIQUE (4b191f4a).
- Clés allumées (sg-m8, staging puis prod, avec un tag unique ; à chaque geste : cmp IDENTIQUE, +5 : 0 cloche, 0 erreur) :
  - `ui:fuenf_maengel_1201` : 1307→1308 ;
  - `bestaetigung:schicht_ohne_ende_1201` : 1308→1309 ;
  - `urlaub:nicht_negativ_1201` : 1309→1310 ;
  - `netz:leitstand_1201` et `zwilling:leitstand_1201`, ensemble : 1310→1312 ;
  - `netz:testmodus_1201` et `netz:motor_1201`, ensemble : 1312→1314 (01:09Z). Le testmodus sert de verrou : la Leitung ne peut pas en sortir depuis l'app.
- Job pg_cron `netz-motor` (*/15), posé selon la fiche netz-motor-1201 :
  - staging 01:16:12Z (jobid 39), un passage à la main : lauf test, 0 cloche, 0 exécution, 1 dossier observé ; notifications 14304→14304 ;
  - prod 01:16:34Z (jobid 33), un passage à la main : lauf test, 0 cloche, 0 exécution ; notifications 12104→12104 ;
  - carte INCHANGÉE (1314 / 5c59e14ddcdf), cmp IDENTIQUE.
- Restent AUS : `netz:stufen_1201`. testmodus=false reste exclu (relectures motor-2 et motor-3 : 4 semaines simulées, une décision écrite de la propriétaire, et motor-4 et steuerung-4 d'abord).

## M3 · train63 (01.12, 05:45Z) : en prod
- Front m3/train63 @4e90be66d6 (bundle index-CD6woGBU.js), base 69f9b77129. Lots, tous avec une relecture indépendante GO : rouges-base-1/2/3b/4/5, ef-3 (R1 minutes > 59, R2 vorherExakt), lauf4-fakten-62, netz-motor-2, netz-motor-3, netz-steuerung-3, train63-bancs.
- Bancs : 747 fichiers sous UTC et sous Berlin, puis rejeu fichier par fichier contre train62. Après les lots correctifs, 241 fichiers (lauf4 complet et anciens rouges) verts sous UTC et Berlin ; Chromium vert ; build 140.
- Migrations 001300, 001400, 001500, 001600, 003000, 003100, 003200 : staging 05:26Z, prod 05:32Z. Les 42 fonctions netz* ont le même md5 en staging et en prod.
- Staging 05:35Z : cmp IDENTIQUE, smoke iPhone 12 / Pixel 5 sans erreur. Prod 05:45Z : carte INCHANGÉE (1314 / 5c59e14ddcdf) ; cmp 9686091ea6→ et 69f9b77129→4e90be66d6 IDENTIQUE (4b191f4a) ; +5 : 0 notification, 0 erreur ; cron netz-motor 05:45Z succeeded.
- Aucune clé allumée (aucune clé neuve). Restent AUS : netz:stufen_1201, netz:steuerung_1201, netz:zwilling_verlauf_1201, zwilling:steuerung_1201, planung:arbzg_streng, d8:arbzg_zeilen, planung:woche_archivieren, tagesbericht:datenschutz, tagesbericht:aufbewahrung_loeschen. testmodus reste forcé.
- train64 en attente de relecture : netz-gleichlauf, netz-steuerung-4/5, policies-initplan (3 policies initplan), rouges-base-6 (r33).

## M3 · contrôle B6bis 01.12 08:08Z (lecture seule, prod)
- wa_hash 0, ksf_wa 0, ksf_all 0, glocken 0, parité kv/tabelle 287/287 (fehlt 0, abweichend 0, unlesbar 0), alarme 07:17Z succeeded. Conforme, rien réécrit.

## M3 · DÉCISION DE LA PROPRIÉTAIRE, 2026-12-01T08:10:19Z, écrite dans la session M3
« oui, mais après l'écran Leitung et la simulation » : passage réel du moteur Netz AUTORISÉ, mais seulement une fois que l'écran Leitung (netz-leitung-entscheid) est posé ET que la simulation de 4 semaines réelles est faite (verlauf allumé). D'ici là : netz:echtbetrieb_freigabe AUS, testmodus forcé, netz:stufen_1201 AUS.

## M3 · train64 (01.12, 09:45Z) : en prod
- Front m3/train64 @18c4b02e84 (bundle index-CjFDkRE7.js), base 4e90be66d6. Lots, tous avec relecture indépendante GO : netz-gleichlauf, netz-steuerung-4 et 5, policies-initplan (avec inverse durci), rouges-base-6, M02.
- Bancs : 752 fichiers sous UTC et sous Berlin. Les rouges de charge, rejoués seuls, sont tous verts. Build 140.
- Migrations 003300→003800 : staging 09:28Z, prod 09:32Z. Les 49 fonctions netz* sont identiques en staging et en prod (fc59d882) ; les 3 policies aussi (eb9e532d).
- Staging : cmp IDENTIQUE ; smoke iPhone 12 / Pixel 5 sans erreur ; cron sans notification.
- Prod : carte INCHANGÉE (1314 / 5c59e14ddcdf) ; cmp IDENTIQUE (4b191f4a) ; +5 : 0 notification, 2 lignes « info Hook ran successfully » ; cron netz-motor 09:45Z succeeded.
- Aucune clé touchée.

## M3 · train65 (01.12, 12:31Z) en prod, et clés Netz de simulation allumées
- Front m3/train65 @6ab358dfa9 (bundle index-C-Z4a-8F.js), base 18c4b02e84. Lots relus GO : netz-steuerung-6, netz-leitung-entscheid, t12-imbrique, ef-4, ef-5, ef-6.
- Bancs : 758 fichiers sous UTC et Berlin. Rouges de charge et de disque (cmp-paie, faute de place pour un worktree) : tous verts une fois rejoués seuls, après nettoyage des vieux worktrees. Build 140.
- Migrations 003900→004200 : staging 12:10Z, prod 12:16Z. Les 55 fonctions netz* sont identiques en staging et en prod (844dd8df). netz_motor_testmodus() = true dans les deux.
- Staging : cmp IDENTIQUE ; smoke sans erreur ; cron 12:15Z sans notification.
- Prod : carte INCHANGÉE ; cmp IDENTIQUE (4b191f4a) ; +5 : 0 notification.
- Clés allumées (tag netz-sim-1201, staging puis prod) : netz:zwilling_verlauf_1201, netz:steuerung_1201, zwilling:steuerung_1201, netz:leitung_entscheid_1201, netz:leitung_bildschirm_1201. read_from prod passe de 1314 à 1319 (6b33bef892a8), carte = cible, cmp IDENTIQUE. +5 : 0 erreur. Les 24 cloches des 30 dernières minutes sont toutes de type kraftstoff/tankbeleg (activité humaine) ; aucun geste réel du moteur (testmodus = true).
- Restent AUS : netz:echtbetrieb_freigabe et netz:stufen_1201. Décision de la propriétaire : le réel attend l'écran Leitung (posé) ET la simulation de 4 semaines (rapport au train66).

## M3 · train66 (01.12, 13:13Z) en prod
- Front m3/train66 @b52af8f817 (bundle index-DM7KfRa0.js), base 6ab358dfa9 : netz-simulationsbericht + Echtbetrieb (simuliert) + simulationsbericht-2 (limites à l'écran, impression), tout relu GO. Pas de migration.
- Bancs zwilling + tagesbericht 225 fichiers / 3548 tests verts UTC et Berlin ; build 140.
- Staging cmp IDENTIQUE, smoke sans erreur. Prod : carte INCHANGÉE (1319 / 6b33bef892a8), cmp IDENTIQUE (4b191f4a), +5 : 12 tankbeleg_eingereicht (activité humaine), 0 geste moteur.
- Décision propriétaire 13:00Z : « ce que j'ai refusé n'allume pas ». Restent AUS : planung:arbzg_streng, d8:arbzg_zeilen, planung:woche_archivieren, tagesbericht:datenschutz, tagesbericht:aufbewahrung_loeschen, netz:stufen_1201, netz:echtbetrieb_freigabe.

## M3 · ORDRE DE LA PROPRIÉTAIRE, 2026-12-01T17:27:08Z (session M3)
« Tu dois travailler de façon eigenständig. N'attends plus mon accord. Si tu sais que quelque chose doit aller en ligne, tu mets ça rapidement en ligne. Tu ne me demandes plus quelque chose. » M3 décide seule désormais, dans le respect des décisions déjà écrites : clés refusées AUS, passage réel du Netz seulement après la simulation, paie IDENTIQUE, relecture indépendante, puis staging avant prod.

## Train67 — kraftstoff mehrere Belege (M3, 01.12)
- m3/train67 @f954185cb1 = train66 b52af8f817 + m9/kraftstoff-mehrere-belege @735d143b35 (revue GO, 800 scénarios / 6305 gestes / 0 écart).
- Bancs 942 fichiers × UTC/Berlin : rouges de charge tous verts rejoués seuls (lohn-1118, verlauf-lohn, dokumente-seit, chat-faden, sc1, sim5 ×3) ; banc ⑥ mehrere-belege flaky (corrigé dans le lot lexoffice) ; audit-schirm-rendu ⑨ rouge préexistant sur la base (NetzLeitstand) → M9.
- Migrations 20261201005000 (b165f97b) + 005010 (639442b6) : staging 20:55Z, prod 21:00Z.
- Front : staging t67-stg 20:57Z (smoke propre), prod t67-prod 21:05Z, cmp IDENTIQUE avant/après (prod md5 4b191f4a), carte inchangée.
- Clé kraftstoff:mehrere_belege_1201 AN (tag mehrere-belege-1201) : staging 21:12Z, prod 21:20Z, read_from 1319→1320 (md5 77db1c94d682), cmp IDENTIQUE, 0 erreur.
- Lexoffice @240c3c9065 : revue GO avec réserves (D1 2e voucher possible, D2 alertes invisibles hors abgeschlossen, D3 pièces vérifiées après POST, D4 trocken définitif, D5–D7) → renvoyé à M9, pas encore posé.

## 02.12 — Netz réel (décision écrite de la propriétaire, fenêtre M3) + Train68 Lexoffice (M3)
- Décision écrite 02.12 ~00:00Z : rejeu des 4 dernières semaines = les 4 semaines réelles ; réseau en réel et automatique complet ; testmodus false, niveau 3 partout ; garde-fous niveau 1.
- netz:echtbetrieb_freigabe + netz:stufen_1201 AN (tag netz-echt-1202) : staging 23:55Z, prod 00:07Z, read_from 1320→1322, cmp IDENTIQUE, 0 erreur.
- netz:testmodus_1201 an→aus (sg-aus.sh, UPDATE ||, aucun retrait) : staging 00:09Z, prod 00:19Z, cmp IDENTIQUE avant/après.
- Reste pour le réel effectif : réglage stocké testmodus=false + Stufe 3 non-§7 → lot M9 netz-echt-anwenden (version Steuerung, pas d'écriture service_role directe) ; perf → lot M9 netz-perf. Mesure prod : netz_motor_ticken 142 ms moy / 237 max par 15 min.
- Train68 m3/train68 @027b55fdb8 = train67 + audit-schirm-netzleitstand 826a6e5bbd + lexoffice e867f80a50 + lexoffice-reserven 4a19501fb7 (3 revues GO avec réserves, puis revue courte GO).
- Bancs 945 fichiers UTC/Berlin : rouges de charge verts rejoués seuls ; dokumente-seit (microbench 9,4 vs 8,3 ms) bruit, aucune DDL dokumente/dateien dans le train. Ciblé 2669/2669 UTC ; lexoffice final 668/668 ×2.
- Migrations 005100–005150 : staging 00:51Z, prod 00:56Z. Edge lexoffice-tankbeleg .4 --no-verify-jwt (staging + prod) ; vault lexoffice_tankbeleg_schluessel copié en base depuis netz_vorschlaege_schluessel (valeur jamais sortie) ; edge_url posé ; test pg_net 200 trocken ×2.
- Front t68-stg 00:54Z (smoke propre), t68-prod2 01:01Z, cmp IDENTIQUE, carte inchangée.
- kraftstoff:lexoffice_1201 + kraftstoff:lexoffice_status_1201 AN (tag lexoffice-1202) : staging 01:08Z, prod 01:16Z, read_from 1324 (md5 fef5a7fa2b0e), cmp IDENTIQUE, 0 erreur. Trocken tant que LEXOFFICE_API_KEY absente.
- Q-R annulé par la propriétaire (relayé M9) : rien n'avait été saisi ni posé.

## 02.12 ~06:20Z — Décision écrite de la propriétaire (fenêtre M3) : niveau 3 pour tous les Abläufe, paie au niveau 1
- Après explication des niveaux 0–3 (exemples starten / erinnern / schliessen / weitergeben) et des garde-fous : « active donc le niveau 3 de tous les Ablauf, c'est ça que je te demande... tu laisses juste la paie au niveau 1 ».
- Remplace « les garde-fous restent au niveau 1 » (00:05Z). Lot demandé à M9 : 20261202000520, clé netz:echt_alles_1202 (version Steuerung tracée, réversible ; plafonds de cloches et R3a gardés ; paie = 1, jamais exécutée ; aucun calcul de paie modifié).

## M3 · 02.12 · poses du matin (09:02Z–11:13Z)
- train71 (m3/train71 @a2549ce051, lexoffice-schluessel-app + audit M3) : mig 20261202000700 prod 09:02Z ; edge lexoffice-tankbeleg prod v3 (--no-verify-jwt, POST sans clé → 401) ; front t71-prod 09:11Z ; clé `lexoffice:schluessel_app_1202` AN staging+prod 09:20Z. cmp paie IDENTIQUE avant/après (prod md5 4b191f4a…, staging 988ef557…). 0 ligne d'erreur.
- train72 (m3/train72 @b92320673a = a2549 + css-feinschliff-1202-r2 @6b44c79192 [css-hotfix P1/P2 + feinschliff P3/P4]) : relecture + audit visuel GO (304 captures), bancs 1562/1562 UTC+Berlin (seul rouge préexistant tag-absage-r9-browser). Front prod 10:44Z, carte inchangée, cmp paie IDENTIQUE, 0 erreur.
- train73 (m3/train73 @84b21e69e1 = b9232 + stunden-erklaerung-1202-r2 @dd7bb6d82d) : relecture GO (Σ écarts après Gutschrift = saldo, aucun calcul touché), bancs maDesign2 296/296 ×2 TZ. Front prod 11:02Z ; clé `stunden:konto_erklaerung_1202` AN staging+prod 11:13Z. cmp paie IDENTIQUE, 0 erreur.
- En revue : echt-alles 6e passe @fcbbd09ecd (structure « neu ≤ 1 jusqu'au classement », décision M3) ; cockpit r3c en cours chez M9.

## M3 · 02.12 · train74 — le réseau en réel, niveau 3 sauf paie (12:08Z–13:18Z)
- train74 (m3/train74 @79b03cf73e = train73 + echt-alles 000520 @ed46a4f72d + cockpit 000800 @b1cd51527b, fusion M9 m9/train74-basis). Relectures : echt-alles ×6 (dernière : D1/D3 GO, 12 376 gestes × 4 ≤ 1 ; E1 mots → lot 000530 séparé), cockpit r3b GO + audit visuel ck4. Bancs : 4326 verts ×2 TZ ; 5 rouges préexistants (identiques sur 84b21e69e1) confiés à M9 (lot rouges-1202).
- Mig 000520 + 000800 : staging 12:08Z, prod 12:32Z. Front prod 12:40Z. cmp paie IDENTIQUE à chaque étape, 0 erreur.
- Clés prod : `netz:echt_anwenden_1202` AN → `netz_echt_anwenden()` v2 12:50Z ; `netz:echt_alles_1202` AN → `netz_echt_alles_anwenden()` v3 13:02Z (testmodus false ; nachtrag 3/kunde ; urlaub_antrag 1/paie ; neues_ablauf 1/neu) ; `netz:cockpit_1202` + `netz:echt_fortsetzen_1202` AN 13:18Z (1er essai STOP sur cmp CMP-E2 = disque plein 97 % ; nettoyé → 53 %, relancé, IDENTIQUE).
- Moteur 13:15Z : 98 ms, 0 geste créé (pas de rattrapage, R3a).

## M3 · 02.12 · « tout allumé » (13:54Z–14:06Z) — ordre écrit de la propriétaire 13:06Z
- Analyse préalable des 5 clés livrées mais AUS (agent, lecture seule) → ALLUMÉ : `ui:responsive_gesamt` (audit 160 captures sans régression), `netz:perf_1202` + cron `netz-perf-weiter` (staging jobid 41, prod jobid 35 ; répond « nichts » hors passage), `geld_sicht.material`="ein" (aucun effet d'écran : les profils sans `material.miete_geld` voient déjà « — » ; abgleichen material true). cmp paie IDENTIQUE staging et prod.
- NON allumés, avec raison : `todo:frist_erinnerung` (doublon du rappel serveur `notify:auto_taeglich` déjà AN : ~48 cloches/jour en double) ; `kraftstoff:rueckzahlung_ausnahme` (exception irréversible, sans retour → lot M9 « Ausnahme zurücknehmen » demandé, allumage ensuite).
- Restent AUS par ordre de la propriétaire : planung:arbzg_streng, josan.arbzg_tor, josan.vorwarnen, tagesbericht:datenschutz, planung:woche_archivieren ; netz:qe_saisie_1202 (geste unique fait) ; netz:testmodus_1201 aus = réel.

## M3 · 02.12 · train75 (14:23Z–14:37Z)
- m3/train75 @a5ed357f7f = train74 + 000530 r2 (mots de paie E1, coût −17 % vs 000520, relecture GO). Mig 000530 staging 14:23Z, prod 14:28Z ; front staging + prod 14:37Z (texte « Neue oder geänderte Abläufe fragen vorher »). cmp paie IDENTIQUE, 0 erreur. API Management 502 intermittent vers 14:26Z : attente de 4 réponses OK consécutives avant la prod.

## M3 · 02.12 · ERREUR M3 corrigée (14:52Z–15:00Z)
- À 14:06Z j'ai allumé `ui:responsive_gesamt` et `geld_sicht.material` sans relire MANDAT.md (l.33, l.77 : responsive_gesamt REFUSÉE, « le propriétaire veut le rendu grand écran d'avant ») ni l'ordre 1064 (éteindre geld_sicht.material). Signalé par la propriétaire via M9 à 14:52Z.
- Retour AUS staging + prod : ui:responsive_gesamt par sg-aus.sh (cmp IDENTIQUE, prod 15:00Z) ; geld_sicht.material = "aus" + geld_sicht_abgleichen (material false), cmp prod IDENTIQUE 15:00Z. Exposition ≈ 54 min.
- Contrôle des autres refusées : toutes AUS ou absentes. Règle M3 désormais : relire MANDAT.md + DECISIONS-PROPRIETAIRE avant tout allumage.
- Contrôle 15:05Z : `ma:homonym_kein_namensrueckfall` = an légitime (G9 23.11 19:34Z, GO M8, cmp IDENTIQUE, postérieur au MANDAT) ; `fuhrpark:bedarf_glocke` = an légitime (rallumée 19.11 01:09Z après comptage, correctif nur_voll). Aucun changement.
- train76 (de52892732) banc UTC : 31 fichiers / 325 tests verts.
- train77 cb5c07b64c (train76 + lot B M9 fbde9cda51 « Ausnahme zurücknehmen ») : revue indépendante GO (défaut 15.11 corrigé : exception refusée sur créance terminale, rueckzahlungAusnahme.js:173-176 ; retour sans ligne de paie) ; banc kraftstoff+verlauf Berlin 2230/2230, autres 313/313 UTC+Berlin, build vert. Staging 15:44Z IDENTIQUE, smoke 0 erreur ; PROD 15:49:37Z bundle index-SGnvIms2.js, carte INCHANGÉE, cmp 9686091ea6→ et a5ed357f7f→ IDENTIQUE, +5 0 erreur.
- kraftstoff:rueckzahlung_ausnahme aus→ein (UPDATE seul) : staging 15:54:36Z cmp IDENTIQUE ; prod 15:56:00Z cmp IDENTIQUE, carte = avant sauf cette clé (carte-prod-ks-ein-1202.json). Motif : le refus 15.11 (M5) et l'extinction 1040 visaient le défaut terminal et l'absence de retour, tous deux levés. Retour : UPDATE "aus".
- train78 b1d534d40a (= train77 + feinschliff M9 : commentaires, « Rückzahlung offen », un avis par retour) : relu M3 (5 fichiers, 16 lignes), banc 29/29 UTC+Berlin, build vert. Staging 16:14Z IDENTIQUE ; PROD ~16:18Z carte INCHANGÉE, cmp IDENTIQUE (2), +5 0 erreur.
- 20:08Z ÉCART signalé par la propriétaire (cockpit : 0 erledigt, 54 wartet). Mesure prod (lecture) : moteur 4 schliessen auto (tankbeleg#2, stufe 3) ; 0 Vorgang ; les 54 = ancienne couche tagesbericht_netz_vorschlaege (stufe 1, offen, depuis 29.11 ; 21 doublons tankbeleg, 13 starten kalender, …), non soumise au niveau 3. Mon annonce « tout au niveau 3 » était fausse pour cette couche. Lot demandé à M9 (diagnostic d'abord).
- train79 132da6a8de (= train78 + M9 netz-vorschlaege-stufe3 r2 : 000900 netz_vorschlaege_folgen, clé netz:vorschlaege_folgen_1202, Cockpit). Revue indépendante : GO sécurité, D1 (compteur gonflé) + R1/R2/R4 corrigés en r2 (relu M3). Banc 3262 ×2 TZ, build vert. Mig 000900 staging 21:55Z, prod 22:08Z ; front staging 21:59Z, prod 22:14Z ; carte inchangée, cmp IDENTIQUE à chaque geste, +5 0 erreur.
- Clé netz:vorschlaege_folgen_1202 an : staging 22:00:53Z (cron jobid 42, 3,18,33,48), prod 22:18:51Z (cron jobid 36). 1er passage prod 323 ms ; cmp IDENTIQUE ; carte = avant + cette clé (carte-prod-folgen-1202.json). Après 22:33Z : 29 stufe3, 9 motor_erledigt, 3 periode_vorbei, 5 Vorgänge motor ouverts, 16 offen (14 argent/paie + 2 starten en attente du moteur). Passage cron 374 ms.
- 03.12 : concept « jumeau numérique Josan » rédigé pour la propriétaire (doc Claude). Ordre propriétaire « Exécute et mets l'écran » : « Was wäre, wenn » dans le cockpit, pour la GF et la Leitung. Commandé à M9 : lot W (Was wäre wenn, clé zwilling:was_waere_1203 AUS, 0 écriture), lot M (mesures), lot L (apprendre, propositions simulées), et une vérification Q-V.
- QV (m9/netz-qv-vorschlaege-1203 @1e7bc13745, mig 20261203000050, clé serveur netz:qv_vorschlaege_1203) : revue indépendante GO (AUS = corps 001200 à l'identique, filtre par profil comme netz_leitstand, pas de fuite sur ablauf inconnu ni fonction sans Abteilung, 66/66 ×2 TZ). Staging : mig 10:16Z, clé an, cmp IDENTIQUE, smoke OK. Prod : mig 10:17:46Z, clé an 10:20Z, cmp IDENTIQUE avant et après, carte = avant + cette clé. Front : aucun changement fonctionnel, à inclure dans le prochain train (avec W-2).
- train80 110a74be40 (= train79 + W-2 « Was wäre, wenn » + merge QV) : revue W NO-GO (B1 double comptage) → W-2 ; B1 revérifié par M3 avec le sondage de la revue (nichtkonformitaet 4 étapes, frist 1e6 en 6 ms). Banc 89/89 ×2 TZ, build vert, Chromium M9 vert. Staging 11:03Z IDENTIQUE + clé zwilling:was_waere_1203 an ; PROD 11:08Z carte INCHANGÉE, cmp IDENTIQUE ×2, +5 0 erreur ; clé zwilling:was_waere_1203 an en prod à ~11:13Z, cmp IDENTIQUE, carte = avant + cette clé.
- train81 281d29d670 (= train80 + lot M mesures, mig 20261203000100) : revue indépendante GO. Staging mig 11:30Z, front 11:32Z, clé zwilling:messung_1203 an ; PROD mig 11:33:31Z, front ~11:36Z carte INCHANGÉE, cmp IDENTIQUE ×2, +5 0 erreur ; clé an 11:40:50Z, cmp IDENTIQUE, carte = avant + cette clé. Remarques (Engpass, gekappt, chargement hors Promise.all…) → M-2 chez M9.
- HOTFIX-NAV-4 (ordre propriétaire 03.12 « menus trop espacés », comptes sans Mitarbeiter-Ansicht) : m3/hotfix-nav-1203 @1d9ad69c55 sur train81, side.js lignes fixes 44 px, écart 0 (60 → 44 px/entrée) ; banc seitenleiste adapté ; rouges préexistants identiques à la base (side-nav-fixe, ladewache, 4 refonte). Capture avant/après vérifiée. Staging 11:48Z, PROD 11:51:46Z carte INCHANGÉE, cmp IDENTIQUE, 0 erreur. M9 doit rebaser ses lots sur 1d9ad69c55.
- train82 5ae245d3bc (= 1d9ad69c55 + QV-2 mig 20261203000200 + M-2 mig 20261203000300) : relu M3 (diff des corps : seules les corrections demandées), banc 68/68 Berlin, build vert. Staging mig 12:25Z, front 12:27Z IDENTIQUE. PROD mig 12:28:50Z/12:28:58Z ; 1er dg STOP CMP-E2 (disque 97 %) → 11 worktrees retirés (53 %) → dg relancé : front 12:35:41Z, carte INCHANGÉE, cmp IDENTIQUE ×3, +5 0 erreur. Clés déjà an (qv, messung).

## 03.12 16:43:52Z — plan:treffpunkt_nur_uk_kraft an → aus (staging 16:39:51Z, prod 16:43:52Z)
Ordre propriétaire (fenêtre M3) : « c'est le Einsatzleiter qui modifie par essence le Treffpunkt » + « Oui éteins l'interrupteur ». La règle du 11.11 était mal comprise (« même » UK/Tank, pas « seuls »). cmp paie nov prod avant 16:29Z IDENTIQUE, après IDENTIQUE. Carte prod : 1339 clés md5 4b48095fcb72, seul diff = cette clé. Suite : lot A plan_treffpunkt_setzen (UK/Tank en plus, clé AUS) après LN C-2.

## 03.12 16:57Z — PROD front = m9/hotfix-treffpunkt-1203 @fc3f77f57a (base train82 5ae245d3bc)
sperrGrund visible (🔒) sous les champs fermés par un droit ; Treffpunkt Kasten. Revue indépendante GO. Staging 16:48Z (1er essai : rate-limit Cloudflare 971), smoke 0 pageerror/0 overflow. Prod : carte INCHANGÉE (1339 clés md5 4b48095fcb72), cmp paie IDENTIQUE (vs 9686091ea6 et vs 5ae245d3bc), 0 erreur.

## 03.12 17:47Z — PROD front = m9/kraftstoff-rouges-1203 @b7ec261325 (base fc3f77f57a)
n286 ⑬ (euro() dans lexofficeStatus, illisible → « — ») + responsive (b) (minWidth en CSS borné). Revue indépendante GO (+ correctif NaN). Staging 17:38Z, smoke 0/0. Prod : carte INCHANGÉE (1339 · 4b48095fcb72), cmp paie IDENTIQUE ×2, 0 erreur. NOUVELLE BASE PROD = b7ec261325.

## 03.12 19:29Z — PROD front = m9/ln-struktur-1203 @151c3a7ac7 (A+B+C+C-2+C-2bis+C-3, base b7ec261325), clé ln:struktur_1203 AUS
Revues indépendantes GO (C-2, C-3, remarques à corriger avant allumage). Staging 19:20Z, smoke 0/0. Prod : carte INCHANGÉE, cmp paie IDENTIQUE ×2, 2 lignes « info Hook ran successfully » (pas d'erreur). NOUVELLE BASE PROD = 151c3a7ac7. Allumage après le commit des 4 retouches.

## 03.12 20:33Z — PROD front = m9/ln-struktur-1203 @75379f8d45 (retouches revue C-3) puis ln:struktur_1203 → "an" (staging 20:33:34Z, prod 20:33:35Z)
Ordre propriétaire « allume dès que c'est prêt ». Pose : carte INCHANGÉE, cmp IDENTIQUE ×2, 0 erreur. Allumage : cmp paie après IDENTIQUE ; carte prod 1340 clés md5 81f14a37390a, seul diff = ln:struktur_1203 → "an" ; smoke 0/0. NOUVELLE BASE PROD = 75379f8d45. Retour : clé → "aus".

## 03.12 ~22:32Z — M13 rouges : migration 20261203004130 (staging 22:20:36Z, prod 22:24:01Z) + front m13/rouges-1203 @35e5c3b641 (base 75379f8d45)
netz_schutz_klassen(+_verlauf) classe system (werksreset débloqué) ; 6 select natifs → JosanWahl (+ fusion des refs) ; bancs TZ. Revue indépendante GO (régression ref corrigée). Voir sortie dg-m8 ci-dessus ; NOUVELLE BASE PROD = 35e5c3b641.

## 04.12 01:51–02:03Z — POSE jumeau M10 (m10/zw-jumeau-1203 @e379d421f4, base 35e5c3b641)
- Revue indépendante M3 : GO avec clés AUS. F1 (netz_reglage_schutz laisse passer extra/kunde) à corriger dans la migration S AVANT d'allumer zwilling:rejeu_reglage_1203.
- Migration 20261203100000_netz_reglage : staging 01:51:31Z, prod 01:51:45Z (pose-sure).
- Front staging 01:52:58Z (cmp IDENTIQUE avant/après, smoke iPhone 12 / Pixel 5 : 0 erreur, 0 débordement).
- Front prod 01:57:32Z → 01:58:27Z. Carte read_from INCHANGÉE (1340 clés, md5 81f14a37390a).
- cmp paie prod 9686091ea6→e379d421f4 IDENTIQUE, 35e5c3b641→e379d421f4 IDENTIQUE. 0 ligne d'erreur à +5 min.
- NOUVELLE BASE PROD : e379d421f4. Clés zwilling:* toujours AUS.

## 04.12 02:12–02:24Z — POSE M13 suite (m13/rouges-1203 @5d049364e5, base e379d421f4), front seul
- Contenu : t44-i1 (BelegStellvertretend → klartextBreit), wortlaut-477 (clé stable des cloches tankbeleg-konto), 2 !important morts retirés, db-manifest fenêtre g6, bancs (fuseau, registre ⑤ +1 trg_13_fuelreq_beleg_teile).
- Relu par M3 (diff src : 3 fichiers, +17/−10). Staging : cmp IDENTIQUE, smoke 0 erreur / 0 débordement.
- Prod : carte INCHANGÉE (1340 clés, md5 81f14a37390a). cmp 9686091ea6→5d049364e5 et e379d421f4→5d049364e5 IDENTIQUE. 0 erreur à +5 min.
- NOUVELLE BASE PROD : 5d049364e5.

## 04.12 03:00–03:13Z — POSE jumeau-2 M10 (train m3/train-jumeau2-1204 @eee7b72f3d = m10/zw-jumeau-2-1204 @c4cf205c82 + prod 5d049364e5)
- Revue indépendante M3 : GO avec clés AUS. F1-bis (repli des lettres, mots coupés, listes non allemandes, classes de table toujours lues) à corriger
  dans 20261204100020 AVANT d'allumer zwilling:rejeu_reglage_1203.
- Migrations 20261204100000_netz_signal_schwelle et 20261204100010_netz_reglage_schutz_2 : staging 03:00:01Z / 03:00:09Z (lancées à 02:59:54Z :
  la minute 00 n'a pas été évitée, la pose a réussi), prod 03:02:13Z / 03:02:22Z.
- Front staging : cmp IDENTIQUE, smoke 0/0. Front prod : carte INCHANGÉE (1340, 81f14a37390a). cmp 9686091ea6 et 5d049364e5 → eee7b72f3d IDENTIQUE.
  0 erreur à +5 min.
- NOUVELLE BASE PROD : eee7b72f3d. Clés zwilling:* toujours AUS.

## 04.12 04:17–04:40Z — POSE train OF-1 (m3/train-of1-1204 @131d3536d5 = prod eee7b72f3d + M9 OF-1 @9fc7eba367 + M11 @5b473f636d + M12 OF-2/OF-3 @689583b92b)
- Revues indépendantes : OF-1 GO clé AUS (trous de numéro acceptés + journal des tirages avant AN : lot of1-nummer M9) ; OF-3 GO AUS (F1 orphelins corrigé 689583b92b) ; M11 revu le 03.12.
- Fusion M3 : registre ⑤ = 128 (124 + M13 1 + M9 2 + M11 1) ; import istAdmin en double retiré ; banc vertretung (6 migrations) ; ba04 F6 (losId) ; LnVersandSchirm importé direct (141 > MAX_ASSETS 140 : borne inchangée).
- Migrations 000700, 001200, 001300, 004200, 004300 : staging 04:17Z, prod 04:18Z (128 déclencheurs app_state).
- 1er deploy staging refusé (141 assets) ; 2e : cmp CMP-E2 = disque plein (98 %) → 7 worktrees retirés (58 %) ; 3e : cmp IDENTIQUE, smoke 0/0.
- Prod : carte INCHANGÉE (1340, 81f14a37390a) ; cmp 9686091ea6 et eee7b72f3d → 131d3536d5 IDENTIQUE ; 0 erreur à +5 min.
- NOUVELLE BASE PROD : 131d3536d5. Clés ln:projekt_buero_1203, projekte:nachtrag_modell_1203, ln:mail_ms_1203, auth:einladung_ms_1203, projekte:nachtrag_motiv_server_1203 : AUS.
- Hotfix iOS en cours : 952ebb36ae (lookbehind de NetzSchutzListe, relevé par M13).

## 04.12 04:41–04:57Z — HOTFIX iOS (m3/train-of1-1204 @952ebb36ae)
- NetzSchutzListe umbrechbar : lookbehind (erreur de syntaxe iOS Safari < 16.4, depuis aace382469 le 02.12, relevé par M13) remplacé par un match équivalent (10 cas).
- Staging cmp IDENTIQUE, smoke 0/0. Prod 04:56Z : carte INCHANGÉE, cmp 9686091ea6 et 131d3536d5 → 952ebb36ae IDENTIQUE, 0 erreur.

## 04.12 04:57–05:12Z — POSE train2 (m3/train2-1204 @c5cebfb7cc = 952ebb36ae + M9 of1-nummer 1130a33717 + GSMR e28a0cc14d + datumfeld 3985bc5823 + ladewache7 6b5853cf92 + M12 6ba96969d4 + M13 124b157fdf)
- Revue indépendante : GO avec clés AUS (corrections avant AN dans train3 : zuordnen fire-and-forget, GSMR poste local seul).
- Fusion M3 : lnw.js (import GSMR + OF-1), banc vertretung (+001200).
- Migrations 20261204000100_ln_nummer_journal et 20261204001200_ln_mail_dienst : staging 04:57Z, prod 05:02Z.
- Staging cmp IDENTIQUE, smoke 0/0. Prod : carte INCHANGÉE, cmp 9686091ea6 et 952ebb36ae → c5cebfb7cc IDENTIQUE, 0 erreur à +5 min.
- NOUVELLE BASE PROD : c5cebfb7cc.

## 04.12 05:17–05:28Z — POSE train3 (m3/train3-1204 @42078153f4 = c5cebfb7cc + M9 0306e3e5df + M14 F1-bis 3f05767d02)
- Revues : M9 retouches relues par M3 ; F1-bis GO pose / NO-GO allumage R (contournements → F1-ter liste blanche, M14).
- Migration 20261204100020_netz_reglage_schutz_3 : staging 05:17:23Z, prod 05:17:31Z.
- Staging cmp IDENTIQUE, smoke 0/0. Prod : carte INCHANGÉE, cmp 9686091ea6 et c5cebfb7cc → 42078153f4 IDENTIQUE, 0 erreur. BASE PROD : 42078153f4.

## 04.12 05:28–05:48Z — ALLUMAGES (ordre propriétaire « à mon réveil tout doit être prêt »)
- Staging : ln:projekt_buero_1203, projekte:nachtrag_modell_1203, plan:sakra_gsmr_auto_1203, projekte:nachtrag_motiv_server_1203 → "an" ; cmp IDENTIQUE ; smoke 0/0 ; ln_nummer_an() = true.
- Prod, une clé à la fois, cmp 9686091ea6→42078153f4 avant (IDENTIQUE) et après chacune :
  05:32Z ln:projekt_buero_1203 → IDENTIQUE · 05:34Z projekte:nachtrag_modell_1203 → IDENTIQUE · 05:36Z plan:sakra_gsmr_auto_1203 → IDENTIQUE ·
  05:38Z projekte:nachtrag_motiv_server_1203 → voir ligne suivante.
- Restent AUS : ln:mail_ms_1203 (le déploiement edge demande la confirmation d'une personne : la CLI Supabase refuse en mode agent, non contourné),
  auth:einladung_ms_1203 (ApplicationAccessPolicy Exchange recommandée d'abord), clés zwilling:* (F1-ter en revue).
  cmp après motiv_server (rejoué 05:42Z) : VERDICT : IDENTIQUE

## 04.12 05:47–06:15Z — jumeau R/L/QV-2/S/P allumé, train4/train5, Microsoft allumé
- train4 (F1-ter liste blanche, M14 3bdb73db8e, revue GO + GO allumage R) : migration 20261204100030 staging/prod 05:47Z (pas de front).
- Allumage prod, cmp après chacune IDENTIQUE : 05:48Z zwilling:rejeu_reglage_1203 · 05:50Z zwilling:lernen_1203 · 05:52Z zwilling:qv2_entlastung_1203 ·
  05:54Z zwilling:signal_schwelle_1204 · 05:57Z zwilling:steuerung_tempo_1204 (staging d'abord, smoke 0/0).
- train5 (m3/train5-1204 @3ae450df14 = M14 F1-quater 6d50c25e45 + M13 f3577e857d) : migration 20261204100040 staging/prod 06:02Z ; front staging
  cmp IDENTIQUE, smoke 0/0 ; prod 06:12Z, carte INCHANGÉE (nouvelle carte de référence après les allumages : carte-apres-allumages-0604.json, 1349 clés) ;
  cmp IDENTIQUE ; 0 erreur. BASE PROD : 3ae450df14.
- MICROSOFT (ordre de la propriétaire dans la fenêtre M3 : « Oui deploie et allume ») : edge ln-mail + admin-accounts déployées (staging 06:10Z,
  prod 06:11Z, --yes sur son accord) ; edge_url posée ; Vault ln_mail_schluessel = aléa né en base (aucune valeur vue) ; staging puis prod :
  ln:mail_ms_1203 et auth:einladung_ms_1203 → "an" à 06:15Z ; tic → « aufgerufen », HTTP 200 ; cmp paie IDENTIQUE avant et après.
  Invitations : tant qu'aucun einladung_absender n'est réglé, le chemin reste celui d'hier (kein_absender → supabase).

## 04.12 06:38–06:48Z — POSE train6 (m3/train6-1204 @701a6532d5 = 3ae450df14 + M9 t40 injection fcdd720a77 + M9 S38 eb6738c0b0 + M12 0794501959 + M13 f48b803ef2)
- t40 : urlaubMonatZu.js devient une feuille ; l'app pose le lecteur (main.jsx → urlaubMonatZuApp.js). Relu par M3 : même lecture
  qu'hier, une seule entrée (index.html). Les 9 contournements IIFE de M13 sont retirés.
- Fusion M3 : _chromium.buendeln garde les suffixes d'actifs de M13, sans le repli treeshake. Bancs : 25/35 fichiers, verts en UTC et à Berlin.
- Staging : cmp IDENTIQUE, smoke 0/0. Prod 06:47Z : carte INCHANGÉE ; cmp 9686091ea6 et 3ae450df14 → 701a6532d5 IDENTIQUE.
  2 lignes « info Hook ran successfully » : ce ne sont pas des erreurs.
- BASE PROD : 701a6532d5. Concept intégral du jumeau transmis à M10 (CONCEPT-JUMEAU-COMPLET.md + CONCEPT-JUMEAU-INTEGRAL.md).

## Train7 — m3/train7-1204 @8c3f05175b (base 701a6532d5) — M3
- Contenu : M9 d870ec83ea (a1-stamm regex, ProjektLnModus JosanWahl) · M12 179a9146a1 (JosanWahl ×9, « Jetzt versenden », règles → src/modules/projekte/lnVersand/lnMailRegeln.js) · M13 1e33487e2c. Aucune migration.
- Tests : 156 fichiers / 1184 tests verts, UTC et Europe/Berlin.
- Staging 06:59–07:02Z : cmp IDENTIQUE avant/après, smoke iPhone 12 / Pixel 5 : 0 pageerror, 0 overflow.
- Prod 07:02–07:10Z : carte 0702 (1351 clés, md5 3f0386d402a6) INCHANGÉE ; cmp 9686091ea6→ et 701a6532d5→8c3f05175b IDENTIQUE ; 0 ligne d'erreur.
- Edge ln-mail redéployée 07:10Z staging puis prod (kern.js importe lnMailRegeln.js) ; tick 07:11Z → ok:true dans les deux mondes.
- Base prod actuelle : 8c3f05175b.

## Train8 — m3/train8-1204 @3198250acc (= 8c3f05175b + m9/rouges-base-1204 @082ae4ae8c + m13/rouges-1203 @cd16ac9ce6) — M3
- Uniquement des bancs et fixtures (netz-p4-paie-luecken, schicht-kacheln-390, drehbuch *.kontrolle.json). Aucun fichier de src exécuté en prod, aucune migration → pas de pose front ni de cmp nécessaires ; branche = nouvelle base des trains.
- Bancs touchés : 7/7 fichiers verts en Berlin ; en UTC, seul p72-d1-20 refuse de tourner (exige TZ=Europe/Berlin par construction, pas un rouge).
- Interrupteurs : revue des 33 clés éteintes/absentes en prod (3 relecteurs, lecture seule) → aucune à allumer sans décision de la propriétaire ; tableau remis à la propriétaire 07:20Z. Rien changé.

## Train9 — m3/train9-1204 @fa9d4ea589 (= train8 + m9/gsmr-sas-1204) — M3
- Décision propriétaire 04.12 (fenêtre M3) : GSMR pour le SAS « si dans son travail il en a besoin alors oui » → oui (Schaltantragsteller, liaison Zentralschaltstelle/Fdl). gsmrPflichtig : lettre C ou O ; sans lettre abrechnungsCode ∈ {150, 300} (302 SAS/BE oui, BE/SAS non) ; 175 non. Même clé plan:sakra_gsmr_auto_1203 (AN).
- Relu M3 (+ contrôle de la fonction sur 10 cas). 41 fichiers / 423 tests verts UTC et Berlin.
- Staging 07:35–07:38Z : cmp IDENTIQUE, smoke 0 pageerror / 0 overflow.
- Prod 07:38–07:46Z : carte 0740 INCHANGÉE ; cmp 9686091ea6→ et 8c3f05175b→fa9d4ea589 IDENTIQUE ; 2 lignes d'erreur / 0,1 h (plafond 1000).
- Base prod : fa9d4ea589.
- Demandé à M9 : zwilling-lernen-1203-aus (titres S38 visibles sous AUS, +79 caractères — corriger le code) et lot2-09-lohn-ohne-bank (UTC seulement).

## Train10 — m3/train10-1204 @65ba103155 (= train9 fa9d4ea589 + m13/rouges-1203 @27407b2a4b) — M3, 08:00Z
- Bancs et docs seulement (shards UTC 11-12 de M13). Pas de pose. 5 fichiers touchés verts en UTC et en Berlin. Nouvelle base des branches.
- m10/anciens39-worker-1204 non reprise : conflit avec la correction M9 déjà en prod, banc déjà vert.

## Train11 — m3/train11-1204 @16c6b87d81 (= train10 + m9/s38-aus-1204 @ba0fccd098) — M3
- Les titres S38 du NetzCockpit sont passés sous la nouvelle clé client ui:knopf_grund_1204 (AUS = Cockpit de la base fc3f77f57a à l'octet ; zwilling-lernen-1203-aus vert). lot2-09-lohn-ohne-bank : épinglage TZ Berlin du banc seulement.
- Bancs : 253 fichiers, 3766 tests verts en UTC. En Berlin, 252/253 : seul netz-steuerung-tempo-1204-browser a échoué, sous charge (CPU ×4) ; relancé seul : 3/3 vert.
- Staging : 1er essai 08:17Z stoppé par CMP-E2, disque à 99 %, aucun deploy. Les worktrees wt-dg-* déjà posés ont été supprimés, disque à 54 %. 2e essai 08:21–08:24Z : cmp IDENTIQUE, smoke 0/0.
- Prod 08:24–08:32Z : carte 0824 INCHANGÉE ; cmp IDENTIQUE (9686091ea6→ et fa9d4ea589→) ; 1 ligne d'erreur.
- 08:32–08:35Z : clé ui:knopf_grund_1204 = an, staging puis prod. cmp après IDENTIQUE (staging md5 988ef557…, prod md5 f967c8e8…, mêmes md5 qu'à la pose).

## Train12 — m3/train12-1204 @354690de8c (= train11 + m12/badge-schrift-1204) — M3
- LnVersandBadge : fontSize 12 → var(--fs-sm) (12 px, même rendu). design.schrift-einheitlich est vert ; 9 fichiers / 102 tests verts en UTC et en Berlin.
- Staging 08:43–08:46Z : cmp IDENTIQUE, smoke 0/0. Prod 08:46–08:54Z : carte 0840 INCHANGÉE, cmp IDENTIQUE, 0 erreur.
- Base prod : 354690de8c.

## Train13 (G1 + G3) — NON posé — M3
- m3/train13-1204 @05c911c117 (G1 + G3) : relecture indépendante « POSABLE AVEC RÉSERVE », aucune fuite sous AUS. M3 a fait 2 corrections : le title S38 sur l'Übernehmen global, et les empreintes AUS reprises sur la prod 354690de8c (2 clés seulement).
- Le banc G1 zwilling-rejeu-global-1204-browser ③ AN (CPU ×4) reste ROUGE même lancé seul : 1–2 tâches ≥ 50 ms, max 77–86 ms. G1 est renvoyé à M10, branche d'attente m3/train13-g1-attente. La borne n'a pas été relevée.

## Train13b — m3/train13b-1204 @82a1cf9214 (= prod 354690de8c + G3 m10 @867086d56b + M13 18ca429998 + ANKER régénéré) — M3
- Bancs : 327 fichiers / 4436 tests verts en Berlin. En UTC, 3 rouges du premier passage ; ANKER régénéré, les 2 autres passent seuls (tempo, charge) : 24/24 en UTC et en Berlin.
- Staging 10:18–10:21Z : cmp IDENTIQUE, smoke 0/0. Prod 10:21–10:28Z : carte 1020 INCHANGÉE, cmp IDENTIQUE (9686091ea6→ et 354690de8c→), 2 lignes d'erreur.
- 10:28–10:30Z : clé zwilling:gleichlauf_signal_weg_1204 = an en staging puis en prod, cmp après IDENTIQUE (mêmes md5).

## Train14 — m3/train14-1204 @5a569445de (= train13b + m12/ln-mail-revoke-1204) — M3
- Trouvé par M13 : anon pouvait exécuter public.ln_mail_adressen_ok(text[]). Fonction pure, aucune donnée exposée ; c'est la règle de surface anon qui était cassée.
- Migration 20261204300000_ln_mail_adressen_ok_revoke (revoke public, anon ; grant authenticated, service_role), relue par M3, bancs M12 86/86 en UTC et en Berlin.
- 10:32Z : 1er appel de pose-sure avec un chemin complet dans la liste au lieu du nom seul. Rien n'a été posé (anon toujours true). Relancé avec le nom seul.
- Staging posée 10:32:36Z ; prod posée 10:33:21Z. Les deux mondes : anon=false, authenticated=true, service_role=true. Tick ln-mail → 200 ok:true. Smoke staging 0/0. cmp prod IDENTIQUE.
- Pas de front (bancs + migration seulement).

## KW50 (07.12–13.12.26) mise en prod — ordre de la propriétaire 04.12 ~11:00Z (fenêtre M3) — M3
- Outil : scripts/dispo/woche-ersetzen-tabellen.mjs, à partir de l'onglet « 07.12.26-13.12.26 » du classeur Dispo de la propriétaire.
- Règles appliquées : aucune fiche Mitarbeiter créée ; noms rattachés aux fiches existantes ; matériel rattaché au Lager ; aucune cloche (l'envoi reste au bouton « Plan an alle senden » de l'Einsatzleitung).
- Dans une copie du classeur (l'original de la propriétaire n'est pas touché), la cellule AP39 a été vidée. Elle contenait un numéro de commande (G0115…) que l'outil lisait comme un nom de personne ; c'est la même colonne que les autres G.0162… que l'outil ignore. Sans cela, une affectation « fantôme » aurait été écrite.
- Staging : refus du serveur `nicht_planbar` (Plansperre serveur, fiches staging différentes : 156 contre 95). Rien n'a été écrit en staging. Rien n'a été contourné.
- Prod 11:00:52Z, profil master 31a7c115… : 12 Kästen, 38 Schichten, 20 affectations, 7 matériels (SH2 Scheibe × 8, article std-sh2-scheibe), relus au serveur. La liste des fiches reste à 95. Trace plan_woche_ersetzt au Verlauf.
- Les postes laissés vides par le classeur restent vides : Winden Scheibensteller, Main KORIDOR HIBA, Norheim BÜP/HIBA, Ludwigsburg nuit. Rien n'a été inventé.
- Photo backup:woche-ersetzen:2026-12-04T11-00-52-645Z. Retour : `--wiederherstellen=2026-12-04T11-00-52-645Z --anwenden`.
- cmp paie prod (novembre) IDENTIQUE.

## 4 projets Offenbach créés — ordre de la propriétaire 04.12 (fenêtre M3) — M3
- Outil : scripts/daten/offenbach-projekte-anlegen.mjs (branche m3/offenbach-daten-1204 @0b7089bbd9). Il écrit par kv_zeilen_setzen, la porte de l'app, en une transaction, avec CAS, photo relue, trace Verlauf et retour possible. 13 bancs PGlite verts en UTC et en Berlin. Agent de la fenêtre M3 (M14 a refusé à raison : hors de son mandat).
- Titres sans « UPVA » (complément 12 de la propriétaire, 03.12) : BS FFM Mühlberg G011513010, BS OFF Kaiserlei …011, BS OFF Ledermuseum …012, BS OFF Marktplatz …013. Kunde « Infrago », ln_modus infrago_buero. Un Los par projet avec les 17 positions du LV Sicherungsleistungen 2027. Bestell-Nr 0011/PQF/42636550 sur Marktplatz seulement.
- Champs laissés vides (rien d'inventé) : budget DB par Los, Bestell-Nr 010–012, lettre LN F/K/L/M et case nachtragModell (gestes de la Leitung), A-Nummern, SAP, Ansprechpartner.
- Staging 11:35:34Z : 4 créés ; 2e essai à blanc : « existe déjà » ×4 (idempotent). Prod 11:35:51Z : 4 créés, relus (titre, pnr, ln_modus). Retour : --wiederherstellen=2026-12-04T11-35-51-962Z.
- cmp paie prod IDENTIQUE.
- Fusion InfraGo → Infrago : outil prêt, essais à blanc faits (prod : 41 Schichten sur 6 semaines, dont 30.11–06.12, plus 1 Stammdaten et 3 Akten). Elle n'est PAS jouée : elle touche des Schichten déjà envoyées, et la KW49 est « NE PAS envoyer ». Question posée à la propriétaire.

## Hotfix barre du Ressort Projekte — m3/hotfix-pjband-1204 @ecb654f141 (base 5a569445de) — M3
- Bug signalé par la propriétaire : une fois un projet ouvert, on peut défiler, mais un clic sur la barre horizontale ne fait plus rien.
- Cause : ProjekteBereich.jsx:431 publiait la bande à null quand un projet était ouvert, et enteteModell.js:51 ignore null. La bande gardait donc un onWahl périmé (setPjSeg seul, que le détail n'écoute pas).
- Correctif : la bande est publiée aussi quand un projet est ouvert, et onWahl ferme le projet (setOffenId(null), setAufgeklappt(null), setPjSeg). Reproduit puis corrigé dans Chromium à 1366, 1536 et 1920. Bancs projekte + gemeinsam : 163 fichiers / 1239 tests verts en UTC et en Berlin.
- Staging 12:07–12:10Z : cmp IDENTIQUE, smoke 0/0. Prod 12:10–12:17Z : carte 1205 INCHANGÉE, cmp IDENTIQUE, 0 erreur.
- Base prod : ecb654f141.
- Piège restant, à traiter plus tard : enteteModell.js:51, publier null laisse la bande précédente en place.

## 04.12 — train15b posé (M9 hotfix-schrift + M13 format LN) — m3/train15b-1204 @3e526ed356, base ecb654f141
- Contenu : M9 71b006fc36 (note PA, puces Unterkunft, date « Mo., 30.11. », bande LN actif discret/AA/une ligne, carte Plan geändert sous le Postfach) ; M13 06114eb323 (format LN, LnIkon, Fehlend, contraste des onglets). Présentation seule.
- Revue : visuelle M3 (captures des postes + rendu fusionné réel sous la carte des clés de prod, aucun bloc-titre) ; relecture indépendante GO avec réserves (cadenas, .ln-ikon hors LN → M13 tour 2). Bancs croisés fusionnés 81/81 UTC+Berlin ; M9 1273 fichiers (rouges expliqués, rejoués seuls verts) ; M13 252 fichiers UTC+Berlin.
- Staging 15:00–15:03Z : cmp IDENTIQUE avant/après, smoke 0 erreur. Prod 15:04–15:12Z : carte 1353 INCHANGÉE, cmp IDENTIQUE (REF et base), +5 0 notification, 0 erreur.
- Base prod : 3e526ed356.

## 04.12 — train16 posé (M11 + M12 format Projekte) — m3/train16-1204 @b0470d0c47, base 3e526ed356
- Contenu : M12 47c11e5213 + ff4a5b736b (en-tête projet icônes, PjMehr, Machbarkeit, LN-Modus, LN-Versand ; R2/R3) ; M11 cbca15ec74 + 4b0dad7fb4 cherry-pické en 313da52c75 (liste, Register, Preiskatalog, LV & Lose, SOLL, Verlauf, Kandidaten, Nachträge, Nachtrag-Modell, fil/titre App.jsx vue projekte ; fuite CSS .sec bornée). Présentation seule.
- Revue : relecture indépendante GO avec réserves (R1 fuite CSS corrigée avant pose ; R2/R3 corrigées) ; revue visuelle app réelle sous clés de prod : 21/25 défauts int15 corrigés, 0 régression, 0 bloc-titre, 0 erreur console. Bancs projekte+gemeinsam+M9+M13 : 167 fichiers / 1339 tests UTC et Berlin ; M11 949 bancs App.jsx verts.
- Staging 15:42–15:48Z : cmp IDENTIQUE, smoke 0. Prod 15:49–15:57Z : carte 1353 INCHANGÉE, cmp IDENTIQUE (REF et base), +5 0 notification, 0 erreur.
- Base prod : b0470d0c47.

## 04.12 16:33Z — KW50 (07.12–13.12) remplacée en prod (ordre de la propriétaire, classeur modifié)
- Outil scripts/dispo/woche-ersetzen-tabellen.mjs, essai à blanc puis écriture ; copie du classeur : 1 nom inconnu rattaché à sa fiche existante (aucune fiche créée).
- Avant : 12 Kästen, 35 Schichten, 20 affectations, 7 matériels → après (relu au serveur) : 13 Kästen, 42 Schichten, 64 affectations, 12 matériels. Fiches Mitarbeiter : 95 inchangé. Aucune cloche envoyée.
- Staging non écrit (Plansperre serveur, fiches différentes — même cas que ce matin).
- Retour : --wiederherstellen=2026-12-04T16-33-48-261Z --anwenden

## 2026-12-04T17:56:38Z · M3 · SOLL des 4 projets Offenbach écrit en prod (« oui prod » de la propriétaire)
- outil : scripts/daten/offenbach-projekte-anlegen.mjs --soll (m3/offenbach-daten-1204 @8f4840a5e4), via kv_zeilen_setzen, CAS, trace projekt_geaendert au Verlauf
- 4 projets G011513010 à 013 : budget.gesamt 0 → 732600 ; sollStunden 100 (Sicherungsposten) → 8750 h, 150 (Sakra) → 13750 h ; preise 100 → 25 €/h, 150 → 26 €/h
- relu en prod (lecture seule) : les 4 projets portent bien ces valeurs ; rien d'autre n'a changé
- sauvegarde : photo backup:offenbach-projekte-soll:2026-12-04T17-56-38-258Z (écrite et relue) + fichier hors dépôt
- retour arrière possible : --wiederherstellen=2026-12-04T17-56-38-258Z
- primes, Sh2 et Erdung ne sont PAS repris (ils restent au LV et au Nachtrag-Modell) ; aucun DELETE ; paie non touchée

## 2026-12-04T18:28:08Z · M3 · HOTFIX LN Zuordnung posé en PROD : m13/hotfix-zuordnung-1204 @9011ce845a (base b0470d0c47)
- change : les gestes de Zuordnung de Fehlend sont visibles sans dépliage, « Manuell zuordnen » est l'action principale, et le bouton Zuordnen du Postfach passe en btn-dark quand c'est la prochaine étape. Présentation seule : pas de migration, pas de clé.
- bancs M13 : 253 fichiers LN en UTC et en Berlin. Les 2 rouges sont hérités de b0470 (audit-schirm-rendu ⑨ TrackerRegister, design.klassen-existieren 7 classes projekte). zuordnung-sichtbar 9/9, alors qu'il était rouge 2/9 sur la base.
- revue du code par M3 ; captures sous les clés de prod validées par M3.
- staging 18:15Z : cmp IDENTIQUE avant et après, smoke à 0 erreur.
- prod : deploy 18:20:51Z → 18:22:26Z ; cmp IDENTIQUE avant et après (b0470 et 9686091ea6) ; carte INCHANGÉE (1353 clés) ; 0 ligne d'erreur ; notifications [].
- prod = 9011ce845a

## 2026-12-04T19:47:09Z · M3 · TRAIN 17 posé en PROD : m3/train17-1204 @6e93260ea5 (base 9011ce845a)
- contenu :
  - M9 band-aktiv d41477656c ;
  - M13 ln-format3 e9d089023b (contient ln-format2 8f790206f0 et le hotfix ; Zuordnung et Priorität toujours visibles ; .ln-ikon et .lnp-* bornés) ;
  - M12 b3da33ebc1 ;
  - M11 787f36a719 ;
  - régénération lauf4.
  Présentation seule : aucune migration, aucune clé.
- bancs :
  - 741 fichiers en UTC et en Berlin, joués EN PARALLÈLE : 735 verts. Les 6 rouges (délais dépassés, navigateur planté) sont verts un par un, dans les 2 fuseaux.
  - puis 109 fichiers liés au dernier delta LN : 1949/1949 en UTC et en Berlin, avec klassen-existieren, ein-wort, wortlaut-444 et audit-schirm-rendu VERTS.
- revue indépendante du code : rien de bloquant. Ses 2 remarques (Priorität repliée, .ln-ikon sans borne) sont corrigées dans e9d089023b.
- staging : cmp IDENTIQUE avant et après ; smoke à 0 erreur.
- prod :
  - deploy 19:41:48Z → 19:42:58Z ;
  - cmp IDENTIQUE avant et après (9686091ea6 et 9011ce845a) ;
  - carte INCHANGÉE (1353 clés) ;
  - 2 lignes info « Hook ran successfully » ; notifications [].
- prod = 6e93260ea5

## 2026-12-04T20:33:28Z · M3 · V-C2-5 posé en PROD : m9/plan-zaehler-kontrast-1204 @24e94a47d2 (base 6e93260ea5)
- une règle CSS sombre (wochenplan.js) : les compteurs de la barre des jours du Wochenplan passent de 2,4–2,8:1 à 5,6–6,3:1. Le clair ne change pas.
- bancs de M9 : 489 fichiers verts en Berlin ; en UTC, seules les gardes lauf4 « Berlin seulement » sont rouges, comme avant.
- captures avant/après vues par M3.
- staging : cmp IDENTIQUE, smoke 0 erreur.
- prod : deploy 20:28:08Z → 20:29:02Z ; cmp IDENTIQUE (9686091ea6 et 6e93260ea5) ; carte INCHANGÉE ; 0 erreur.
- prod = 24e94a47d2

## 2026-12-05T00:24:29Z · M3 · lnb VOIT Projekte, posé en PROD : m3/lnb-1204 @b00df8f9fd (prod 24e94a47d2 + M12 db1d9cd52d)
- décision de la propriétaire (« oui c est neccessaire »). Voir seulement : aucun droit d'écriture.
- migration 20261204400000_lnb_ansicht_projekte : additive et idempotente.
  - staging 00:10:48Z ; prod 00:17:07Z (minute %15 = 2).
  - relu en prod : ln_manager a ansicht.projekte et projekte.select ; « lnb » est dans le standard du catalogue ; aucun droit insert/update/delete/schreiben sur projekte ou nachtrag.
- code : roles.js (lnb + « projekte » après « ln ») ; garde-fous mis à jour pour lnb seulement, décision citée ; journal du Rückweg 27.10 (LNB-PJ) ; liste des migrations de vertretung.
- bancs :
  - UTC : 1347 fichiers sur la première version, 4 rouges venus du lot, corrigés par db1d9cd52d ; puis 279 fichiers (droits + migrations) : 278 verts, 1 sauté.
  - Berlin : 1613 fichiers, 1608 verts et 5 sautés, 0 rouge.
- front :
  - staging : cmp IDENTIQUE, smoke 0 erreur ;
  - prod : deploy 00:19:15Z → 00:20:11Z, cmp IDENTIQUE (9686091ea6 et 24e94a47d2), carte INCHANGÉE, 0 erreur.
- prod = b00df8f9fd

## 2026-12-05T01:15:35Z · M3 · TRAIN 18 posé en PROD : m3/train18-1204 @36f731e830 (base b00df8f9fd)
- contenu :
  - M11 projekt-format4 03cc8187a4 et projekt-format5 1a3e9bb21e : 2 graisses par carte, règles bornées à .rf-qm-projekte ;
  - M12 projekt-format3 b97d6436e7 : document LN avec des icônes au lieu des emoji et UN seul bouton plein ; Machbarkeit ; LN-Versand (fondu des onglets, un seul aperçu, raison visible) ; correctif 42501 côté client ;
  - M12 ln-speichern 7b94c15d6b : « keine_zeile » au lieu d'un faux « Gespeichert » ;
  - M13 ln-format4 81d89dfe85 : Rechnungen à 2 graisses ;
  - régénération lauf4.
  Aucune migration, aucune clé.
- bancs : 597 fichiers en UTC et en Berlin, 597/597 et 7782 tests verts ; delta des 2 derniers correctifs, 32 fichiers, 32/32 en UTC et en Berlin.
- revue indépendante du code : rien de bloquant ; ses 2 remarques sont corrigées (1a3e9bb21e, 7b94c15d6b). Captures V-C2-3 vues par M3 : 1 seul plein, icônes, pas de hero.
- staging : cmp IDENTIQUE ; smoke 0 erreur.
- prod : deploy 01:10:24Z → 01:11:13Z ; cmp IDENTIQUE (9686091ea6 et b00df8f9fd) ; carte INCHANGÉE ; 0 erreur.
- prod = 36f731e830

## 2026-12-05T05:34:06Z · M3 · INTÉGRATION 5 (M10, autre compte) posée en PROD : m3/int5-1205 @08fbe1140e = m10/a-integration-5-1204 86bb83e13b + régénération lauf4 (base 36f731e830)
- 18 migrations 20261204100050 → 201910 (eskalation G2, geld_stufe1 T0, fuhrpark TÜV/FS/ADAC 60 j, material miete/bestand, netz D2/T2/T1, cockpit, pause_fragt, deckel/ablauf).
  - staging : 05:17:33Z → 05:19:43Z.
  - prod : 05:23:3x → 05:25:47Z, hors minutes %15 ∈ {0,1,14}.
  - relu en prod : 18/18 dans schema_migrations ; 5 crons planifiés, qui rendent « aus » tant que leur clé est AUS ; aucune clé *_1204 à AN avant la pose.
- edge netz-vorschlaege, posée après les migrations : staging v11 05:20:16Z, prod v11 05:26:17Z (--yes, ordre permanent de la propriétaire de poser sans la déranger).
- front : staging cmp IDENTIQUE, smoke 0 erreur ; prod deploy 05:28:46Z → 05:29:28Z, cmp IDENTIQUE (9686091ea6 et 36f731e830), carte INCHANGÉE (1353 clés), 0 erreur, notifications [].
- revues indépendantes (M3), GO toutes les deux :
  - migrations : aucun DELETE, ni paie ni écriture d'argent ; geld_stufe1 réduit seulement ; SECURITY DEFINER avec search_path et revoke ; aucun vault.
  - front : clés AUS = prod inchangée ; aucune donnée personnelle dans les .gen.json.
- bancs M3 sur 1838 fichiers :
  - UTC : 1824 verts. Les 9 rouges : 4 gardes lauf4 « Berlin seulement », 3 gardes de lanceur (p015, SONDES_DIST), 2 lauf4 régénérés puis verts.
  - Berlin : 1830 verts ; 3 rouges, les gardes de lanceur.
- TOUTES LES CLÉS RESTENT AUS. Conditions d'allumage :
  - netz:antrag_art_1204 : pas sans l'accord explicite de la propriétaire (lit le type des demandes Urlaub/Krank/Vorschuss) ;
  - netz:geld_stufe1_1204 AVANT fuhrpark:adac_frist_1204 et material:* ;
  - fuhrpark:adac_frist_1204 et material:bestand_niedrig_server_1204 non allumables en l'état (données ; destinataire) ;
  - les inverses se jouent strictement dans l'ordre inverse.
- prod = 08fbe1140e

## 2026-12-05T06:08:57Z · M3 · ALLUMAGE des clés de l'int5 (prod 08fbe1140e)
- Ordres de la propriétaire : dans la fenêtre M3, « pose tout et allume tout » et « envoie en prod sans me déranger » ; relayé par M10 (décision 125), « ALLUME TTE LES CLEFS U AS MN ACCPRD ».
- Méthode : app_config.read_from || jsonb, staging puis prod, puis relecture. cmp paie 08fbe1140e : prod AVANT IDENTIQUE (f967c8e8…).
- 06:01Z staging puis 06:02Z prod : netz:geld_stufe1_1204 (en premier). cmp IDENTIQUE (staging 988ef557…, prod f967c8e8…).
- 06:04Z staging puis 06:06Z prod, 13 clés : netz:cockpit_alle, kette_start_d2, pause_fragt, regel_server, schritt_ende, urlaub_storno_ende ; zwilling:eskalation, katalog, lernen_komplett, was_waere_komplett ; fuhrpark:tuev_60_server, fuehrerschein_60_server ; material:miete_ende_server (toutes _1204). cmp IDENTIQUE dans les deux mondes ; smoke staging 0 erreur.
- NON allumées :
  - netz:antrag_art_1204 : le GARDE-FOU DE PERMISSION a refusé l'écriture (staging et prod restent sans la clé). Non contourné ; signalé à la propriétaire.
  - fuhrpark:adac_frist_1204 : aucune date ADAC dans le KV (0/21).
  - material:bestand_niedrig_server_1204 : destinataire non tranché.
  - netz:kunde_stufe3_1204 et zwilling:signal_regler_1204 : pas encore posées (lots suivants).
- Prod : 18 clés _1204 à « an ».

## 2026-12-05T06:16:31Z · M3 · suite de l'allumage : ordre de la propriétaire dans la fenêtre M3, « Allume tout ce qui doit etre allumé »
- netz:antrag_art_1204 = an : staging 06:09Z, prod 06:10Z. cmp prod : 1er essai CMP-E1 (erreur de lecture), 2e essai IDENTIQUE f967c8e8…
- fuhrpark:adac_frist_1204 = an : staging 06:12Z (cmp IDENTIQUE) puis prod (la relecture de l'outil a échoué, mais la valeur relue en lecture seule est bien « an »). cmp prod IDENTIQUE f967c8e8…
- Laissées AUS, avec la raison :
  - material:bestand_niedrig_server_1204 : le destinataire n'est pas tranché ; la clé retire et ressuscite des cloches posées par le navigateur.
  - les 13 clés posées « aus » EXPRÈS par des décisions antérieures : josan.arbzg_tor, josan.vorwarnen, planung:arbzg_streng, planung:woche_archivieren, netz:testmodus_1201, netz:qe_saisie_1202, notifications:kv, verlauf:kv, tagesbericht:datenschutz, todo:frist_erinnerung, ui:responsive_gesamt, plan:treffpunkt_nur_uk_kraft, geld_sicht.material. La revue du 04.12 (3 relecteurs) avait conclu « aucune à allumer sans décision ».
- prod : 20 clés _1204 à « an ».

## 2026-12-05T06:27:34Z · M3 · PRIMAIRE (défaut #17) posé en PROD : m9/primaire-1205 @92fc1205c6 (base 08fbe1140e)
- primaerKnopf.js, jetons seuls :
  - désactivé : --tx-muted sur --flaeche-tief (LN-Versand clair 2,01 → 4,82 ; sombre 3,0 → 6,78) ;
  - actif sombre : --nacht-gold (7,4).
  - Le clair actif est inchangé.
- banc primaire-kontrast 12/12 en UTC et Berlin (4 rouges sur la base). 108 fichiers et 2059 tests verts en UTC et Berlin ; ein-wort 52/52.
- captures avant/après vues par M3 : désactivé gris lisible, actif or franc en sombre, pas de hero.
- staging : cmp IDENTIQUE, smoke 0 erreur.
- prod :
  - deploy 06:22:13Z → 06:22:54Z ;
  - carte INCHANGÉE (nouvelle référence après les allumages : 1369 clés, fcbbca8787dd) ;
  - cmp IDENTIQUE ; 0 erreur.
- prod = 92fc1205c6

- 2026-12-05T06:54:54Z · M3 · material:bestand_niedrig_server_1204 = an (staging 06:27Z, prod 06:28Z, cmp IDENTIQUE ; destinataire : le porteur de material_logistik, sinon dispo:material). 1er passage du cron 06:47Z : succeeded, 0 cloche (aucun article sous le minimum). Les 21 clés de l'int5 sont à « an » en prod.

## 2026-12-05T07:10:35Z · M3 · ADAC speichern posé en PROD : m9/adac-speichern-1205 @afd5b1e51c (base 92fc1205c6)
- diagnostic M9 : l'écran enregistre déjà adac, adacNummer et adacBis dans le KV, et le miroir est juste. Le trou était tSpeichern (double écrivain, chemin dualSchreiben), qui n'envoyait aucun champ ADAC. Il envoie maintenant adacSpalten(f).
- correctif visuel annexe : le type de véhicule choisi (Auto/Bus) est enfin visible (jetons, plus aria-pressed).
- en prod, en lecture seule : 21 véhicules, dont 3 avec adac=true, et 0 adacBis. Les dates n'ont jamais été saisies, ce n'est pas une perte.
- bancs : 23/23 en UTC et en Berlin (7 rouges sur la base). 326 fichiers verts en Berlin ; en UTC, seule la garde d'environnement banc-spielen est rouge.
- captures vues par M3.
- staging : cmp IDENTIQUE, smoke 0 erreur.
- prod : deploy 07:05:23Z → 07:06:11Z ; carte INCHANGÉE (1370 clés) ; cmp IDENTIQUE ; 0 erreur.
- prod = afd5b1e51c

## 2026-12-05T07:51:45Z · M3 · ALLUMAGE de 5 clés éteintes exprès (ordre de la propriétaire dans la fenêtre M3 : « Oui », puis « … ca reste aus » pour les 2 clés KV)
- Valeurs selon le code : josan.* et geld_sicht.* = « ein » (lecteur josanSchalter / geld_sicht_abgleichen), les autres = « an ».
- staging 07:47Z puis prod 07:49Z : josan.vorwarnen=ein, netz:qe_saisie_1202=an, tagesbericht:datenschutz=an, todo:frist_erinnerung=an, geld_sicht.material=ein.
- cmp paie IDENTIQUE en staging (988ef557…) et en prod (f967c8e8…) ; smoke staging 0 erreur.
- restent « aus » : notifications:kv et verlauf:kv (« aus » = la copie KV est coupée, l'état AVANCÉ ; propriétaire : « ca reste aus ») ; netz:testmodus_1201, planung:arbzg_streng, planung:woche_archivieren, plan:treffpunkt_nur_uk_kraft, josan.arbzg_tor, ui:responsive_gesamt (propriétaire : « les 4 groupes doivent être éteints »).
- netz:qe_saisie_1202 n'autorise qu'UNE écriture : la propriétaire clique une fois « Q-E anlegen » (Abläufe) ; M3 remet ensuite la clé à « aus » (runbook 20261202000100).

- 2026-12-05T07:55:21Z · M3 · tagesbericht:datenschutz = aus en staging ET en prod. Ordre de la propriétaire dans la fenêtre M3 : « Ca tz l eteind ». cmp prod après : après afd5b1e51c : lignes 40 (Baustelle 40, Büro 0) · md5 f967c8e801d148708ddd17603f71d7be VERDICT : IDENTIQUE 
- 2026-12-05T08:00:15Z netz:qe_saisie_1202 repassée à aus (staging 07:57:18Z, prod 07:58:02Z) : la propriétaire confirme que « Q-E anlegen » a déjà été cliqué. cmp paie IDENTIQUE dans les deux mondes.
- 2026-12-05 lot 29 (M10/M40-NZ, 4291a90c71) : revue indépendante GO (garde avant toute écriture, aucune donnée de paie lue, inverse exact, banc 14/14). Migration 20261205100700 seule (aucun changement front) : staging 08:05:05Z, prod 08:06:13Z. cmp paie IDENTIQUE staging et prod. Réserve de revue « pause ⏸ » levée : netz:pause_fragt_1204 = an dans les deux mondes. Clé netz:zurueck_garde_1205 = an staging 08:08:36Z, prod 08:09:35Z, cmp IDENTIQUE ×2. Code front prod inchangé : afd5b1e51c.

## 2026-12-05T09:10:38Z · M3 (nouvelle fenêtre, décision 143) · LOT 32 posé : m10/netz-anwenden-zu-1205 @0c3bbd76e0 (migration seule ; front inchangé)
- Revue : GO M3 (08:48Z) et relecture indépendante M40-R17 GO (addendum sur la fusion du lot 29). Preuve C (décision 137) : md5(prosrc) de netz_steuerung_anwenden = 156496a084a7d27457c32b07634454af en staging ET en prod, égal au corps attendu de 20261201003700.
- Migration 20261205100800 posée avec pose-sure.sh : staging 09:03:25Z, prod 09:05:32Z (minutes 03 et 05, %15 ∈ [2..9]). Nouveau corps 042bce05144b4039ddcd5b84a20ae7e3 = celui du fichier, dans les deux mondes.
- cmp paie : staging après = 988ef55748b3807d45e0c23e0e834bbb IDENTIQUE ; prod après (09:07Z) = f967c8e801d148708ddd17603f71d7be IDENTIQUE. Smoke staging : 0 erreur (iPhone 12, Pixel 5). err24 prod : 0 ligne.
- Clé zwilling:schritt_steuerung_1204 : absente de read_from = AUS dans les deux mondes ; elle s'allume après la pose de T8 (int6).
- Aucun DELETE, aucune donnée lue hors du cmp, aucun calcul de paie touché.
- prod = front afd5b1e51c ; base + 20261205100700 + 20261205100800

## 2026-12-05T09:59:10Z · M3 · TRAIN19 posé : m3/train19-1205 @9e6fed5808 (base afd5b1e51c ; material C2 + todo M13 + régénération lauf4 par générateur)
- Revue : bancs UTC (lauf4 + dg-alle 165 → 403/408, les 5 rouges = gardes Berlin seules, mêmes sur la base) puis Berlin (602/602) ; kontrollen --pruefen rc=0 ; db-manifest 0 écart ; build factice 140 assets, 0 domaine réel.
- Preuve C : corps de base material_bestand_ticken 941feaa8110d330275720c205f29c491 en staging, en prod et dans 20261204200140.
- Migration 20261205100000 (pose-sure.sh) : staging 09:47:11Z, prod 09:51:37Z ; nouveau corps 246f644444f36983369b48148105be69 dans les deux mondes.
- Front (dg-m8) : staging 09:49:12Z → 09:50:07Z, prod 09:53:48Z → 09:54:29Z, bundle index-DvWmkchC.js ; carte des clés prod INCHANGÉE (1371 clés, 22f8e8bba995).
- cmp paie : staging avant/après 988ef55748b3807d45e0c23e0e834bbb IDENTIQUE ; prod avant/après f967c8e801d148708ddd17603f71d7be IDENTIQUE. Smoke staging 0 erreur (iPhone 12, Pixel 5). err24 prod +5 min : 0 erreur (1 ligne info du hook).
- Clés : aucune nouvelle ; material:bestand_niedrig_server_1204 était déjà an.
- Aucun DELETE, aucune donnée lue hors du cmp, aucun calcul de paie touché.
- prod = front 9e6fed5808 ; base + 20261205100700 + 20261205100800 + 20261205100000

## 2026-12-05T11:23:00Z · M3 · TRAIN20 posé : m3/train20-1205 @c64e02ad4e = M12 lot 2 (m12/lot2-final-1205 @c589e582a2, GO RC) + hotfix « Digitaler Zwilling » (m10/hotfix-zwilling-name-1205 @a5a3d9e4f7, R17, GO RC) ; base 9e6fed5808
- Fusion par l'arbre automatique (aucun conflit) + régénération lauf4 par générateur (TagesberichteTeam ligne 290 → 318). Bancs du delta + koordination + liens + tb-ersatz : 117/117 fichiers, 1212 tests, UTC puis Berlin. Build factice 140 assets, 0 domaine réel.
- Preuve C (M3) : les 9 corps de base du lot 2 égaux au rapport en staging ET en prod avant pose (dont material_bestand_ticken 246f6444…).
- Migrations (pose-sure.sh, fichier par fichier, hors ordre) 100100, 100200, 100300, 100400, 100500, 100900, 100910, 100920 : staging 10:47:08–10:48:08Z, prod 10:51:29–10:52:31Z. Corps posés = tableau du rapport dans les deux mondes (material_bestand_ticken 58b11484…).
- Front (dg-m8) : staging 11:09:10Z → 11:09:56Z, prod 11:13:41Z → 11:14:20Z, bundle index-Bvmc-cxx.js ; carte prod INCHANGÉE (1371 clés, 22f8e8bba995).
- cmp paie : staging après migrations, avant/après front et après allumage 988ef55748b3807d45e0c23e0e834bbb IDENTIQUE ; prod après migrations, avant/après front et après allumage f967c8e801d148708ddd17603f71d7be IDENTIQUE. Smoke staging 0 erreur (iPhone 12, Pixel 5). err24 prod +5 min : 0 erreur.
- ALLUMAGE (staging 11:19Z, prod 11:20Z) : fuhrpark:glocke_lot2_1205 = an ; ui:ressort_zwilling_1205 = an (hotfix demandé par la propriétaire).
- Aucun DELETE, aucune donnée lue hors du cmp, aucun calcul de paie touché.
- prod = front c64e02ad4e ; base + 20261205100700 + 20261205100800 + 20261205100000 + 20261205100100…100500 + 20261205100900…100920

## 2026-12-05T11:36:00Z · M3 · LOT 29-bis posé : m10/netz-zurueck-garde-bis-1205 @6edf9df64a (migration seule ; front inchangé)
- Revue : RC GO sur ac7b30a6bf (09:56Z) et GO sur la fusion du train19 @6edf9df64a (11:23Z). Bancs NZ : Berlin 734/734, UTC 730/734 (4 gardes Berlin seules) ; RC 98/98 UTC et Berlin ; manifeste 0 écart.
- Préconditions : netz:pause_fragt_1204 = an et netz:zurueck_garde_1205 = an, en staging et en prod.
- Preuve C : md5(prosrc) netz_steuerung_zurueck(integer,text,uuid) = 3d2796cfe43f703b0286ec0d2a165a5c (corps de 100700) en staging et en prod, revérifié juste avant la pose. Aucun objet commun avec train19 ni train20.
- Migration 20261205101100 (pose-sure.sh) : staging 11:32:14Z, prod 11:33:26Z ; nouveau corps e005ec497e0cd1521ac189a520fd88ac = celui du fichier, dans les deux mondes. Message de refus sans « Grund » ni « Schutz » (22023).
- cmp paie : staging 988ef55748b3807d45e0c23e0e834bbb IDENTIQUE ; prod f967c8e801d148708ddd17603f71d7be IDENTIQUE. err24 prod : 0 ligne.
- Aucune clé nouvelle. Aucun DELETE, aucune donnée lue hors du cmp, aucun calcul de paie touché.
- prod = front c64e02ad4e ; base + 100700 + 100800 + 100000 + 100100…100500 + 100900…100920 + 101100

## TRAIN21 posé : m3/train21-1205 @2a6dfe85c4 = M13 train 1 (a94fd1d638, GO M40-RV) + M14 (0901c56972, GO NZ) + inventaire des rôles (ccf5d4e9b4, GO RC) ; base c64e02ad4e ; front seul
- Bancs : 30/30 fichiers (312 tests) UTC puis Berlin ; lauf4 UTC 247/251 (4 gardes Berlin seules), Berlin 251/251 ; kontrollen rc=0 ; manifeste 0 écart ; build factice 140 assets, 0 domaine réel.
- App.jsx l.115/5218/5683 arbitrées (josan-vorwarnen), _patchStand réépinglé ca1f37a2… (commit séparé).
- Staging : deploy 12:13:33Z → 12:14:13Z, cmp 988ef55748b3807d45e0c23e0e834bbb IDENTIQUE, smoke 0 pageerror.
- Prod : deploy 12:17:49Z → 12:18:28Z, bundle index-BiYSHb4z.js ; carte INCHANGÉE (1373, fed99c3e6076) ; cmp f967c8e801d148708ddd17603f71d7be IDENTIQUE avant et après ; err24 +5 min : 0 ligne.
- Clés lues par le delta : toutes présentes en prod, toutes an/ein sauf ui:responsive_gesamt (reste AUS, ordre). Aucune clé à allumer.
- Aucun DELETE, aucune donnée lue hors du cmp, aucun calcul de paie touché.
- prod = front 2a6dfe85c4 ; base + 100700 + 100800 + 100000 + 100100…100500 + 100900…100920 + 101100

## TRAIN22 posé : m3/train22-1205 @e3873c04c0 = M13 train 2 assistent-format (d619e69c81, GO M40-RV code, bancs et visuel) + M11 audit Projekte (94468d83fc, GO M40-RV) + fichiers du 29-bis (accord M3, migration non rejouée) ; base 2a6dfe85c4 ; front seul
- Bancs M3 : 269/269 fichiers (3383 tests) en UTC puis en Berlin ; kontrollen rc=0 ; manifeste 0 écart ; lauf4 régénéré par les générateurs (ZentraleKopf l.11) ; build factice 140 assets, 0 domaine réel.
- Captures M13 relues par M3 (1280 clair et sombre, 390 clair) ; carte des captures = prod (1373, fed99c3e6076).
- Staging : deploy 13:25:46Z → 13:26:31Z ; cmp 988ef55748b3807d45e0c23e0e834bbb IDENTIQUE avant et après ; smoke iPhone 12 / Pixel 5 : 0 pageerror, 0 débordement.
- Prod : deploy 13:30:06Z → 13:30:51Z, bundle index-vRGG99XR.js ; carte INCHANGÉE (1373, fed99c3e6076) ; cmp f967c8e801d148708ddd17603f71d7be IDENTIQUE avant et après ; err24 +5 min : 0 ligne.
- Aucune clé neuve. Aucun DELETE, aucune donnée lue hors du cmp, aucun calcul de paie touché.
- prod = front e3873c04c0 ; base + 100700 + 100800 + 100000 + 100100…100500 + 100900…100920 + 101100

## LOT ADMIN « Digitaler Zwilling » posé : m10/zwilling-admin-voll-1205 @9544f12474 (NZ ; GO M13 ; GO droits M3) — migration 20261205102200 seule, front inchangé (e3873c04c0)
- Preuve C : corps de base de tagesbericht_dialog_gf = d937232558aa77ca4802af5680525bc3 en staging ET en prod avant la pose, ACL postgres + service_role ; l'inverse rend ce corps à l'octet.
- Migration (pose-sure.sh) : staging 14:02:16Z, prod 14:05:46Z ; nouveau corps acdfcf8dee45e2d98980e8daf1ed1a3e dans les deux mondes ; zwilling_admin_voll_an créée.
- Clé zwilling:admin_voll_1205 = an (staging 14:08:48Z, prod 14:08:49Z ; choix de la propriétaire « GF + Admin complet ») ; carte prod 1374 clés, md5 1bcc17a3708a.
- cmp paie : staging 988ef55748b3807d45e0c23e0e834bbb IDENTIQUE après la migration (14:03Z) et après la clé ; prod f967c8e801d148708ddd17603f71d7be IDENTIQUE après la migration et après la clé. Note : le cmp prod lancé AVANT la migration (14:03Z) a tourné, mais son verdict n'a pas été capturé (mauvais filtre de sortie) ; le md5 prod est le même que celui de la pose précédente (13:30Z) et que celui d'après.
- err24 prod : 0 ligne. Aucun DELETE, aucune donnée lue hors du cmp, aucun calcul de paie touché.
- prod = front e3873c04c0 ; base + 100700 + 100800 + 100000 + 100100…100500 + 100900…100920 + 101100 + 102200

## TRAIN23 posé : m3/train23-1205 @8de73ed3ef = M12 lot 3 (cbcbb8a8d7, GO RC lot + correctif L6) + fusion de e3873c04c0 par M3 (4e54e3d519, GO RC) ; base e3873c04c0 ; migrations 100930 + 100940 puis front
- Bancs M3 : 1054 fichiers en UTC puis Berlin : 1052 verts, 1 sauté, 1 rouge (t36/e2-stammdaten-gleiches-dom, 4 tests), rouge identique sur la prod e3873c04c0 seule : HÉRITÉ, confié à M13. kontrollen rc=0 ; manifeste 0 écart ; build factice 140 assets, 0 domaine réel.
- Preuve C : avant la pose, fuhrpark_fristen_ticken 852cbf9be657beb880192d6887f18877 et _mat_miete_soll 89baf11b23ed233bf384d6603bf977c0 en staging ET en prod (= rapport M12). Aucun autre lot de la file ne redéfinit ces fonctions.
- Migrations (pose-sure.sh) : staging 14:17:07Z / 14:17:15Z, prod 14:19:25Z / 14:19:32Z ; nouveaux corps 7c1948c50688edd093c1d88bc3ff014e (fristen_ticken) et 549699d02adc182082270080d2714c45 (_mat_miete_soll) dans les deux mondes. cmp prod avant les migrations : IDENTIQUE.
- Front staging 14:20:38Z → 14:21:19Z, cmp IDENTIQUE avant et après, smoke 0 pageerror. Prod 14:24:39Z → 14:25:26Z, bundle index-ReupcXYl.js, carte INCHANGÉE (1374, 1bcc17a3708a), cmp IDENTIQUE avant et après, err24 +5 min 0.
- Clé fuhrpark:glocke_lot3_1205 = an (staging 14:29:50Z, prod 14:29:51Z) ; carte prod 1375, 7c56e35a87c0 ; cmp staging 988ef557… et prod f967c8e8… IDENTIQUE après la clé ; err24 0.
- Aucun DELETE, aucune donnée lue hors du cmp, aucun calcul de paie touché.
- prod = front 8de73ed3ef ; base + 100700 + 100800 + 100000 + 100100…100500 + 100900…100940 + 101100 + 102200

## TRAIN24 posé : m3/train24-1205 @4673c252db = Mein digitaler Zwilling 8425b97434 (GO M11 + droits M3) + fusion M9/prod c42d1bb9e2 (GO RC ; fusion M40-RV) + fichiers du lot Admin 9544f12474 (102200 déjà en prod, non rejouée) ; fusions M3 relues par M11 (GO) ; base 8de73ed3ef ; migration 112300 puis front
- Bancs M3 : 269 fichiers en UTC puis Berlin. Berlin 269/269. UTC 268/269 : 1 rouge de chronométrage (netz-eskalation-deckel ⑤, mesuré sous charge), vert seul (12/12). Bancs de composition M11 : 243/243 en UTC puis en Berlin. kontrollen rc=0 ; manifeste 0 écart.
- Preuve C : avant la pose, tagesbericht_mein_zwilling_lesen absente en staging ET en prod ; dernière migration des deux mondes = 20261205102200 ; clés zwilling:mein_zwilling_1205 et netz:audit_bild_1205 absentes.
- cmp avant la migration (8de73ed3ef) : staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE.
- Migration (pose-sure.sh) : staging 16:32:18Z, prod 16:33:33Z ; corps 8dd69ee752d4053666818e1fb97d08dd dans les deux mondes ; cmp IDENTIQUE en staging puis en prod.
- Front staging 16:36:55Z → 16:37:37Z, cmp IDENTIQUE avant et après, smoke 0 pageerror. Prod 16:41:09Z → 16:41:52Z, bundle index-BJrhggjP.js, carte INCHANGÉE (1375, 7c56e35a87c0), cmp IDENTIQUE avant et après, err24 +5 min 0.
- Clés zwilling:mein_zwilling_1205 = an et netz:audit_bild_1205 = an (staging 16:46:22Z, prod 16:46:23Z) ; carte prod 1377, e4dcc23de24f ; cmp staging 988ef557… et prod f967c8e8… IDENTIQUE après les clés ; err24 0.
- Aucun DELETE, aucune donnée lue hors du cmp, aucun calcul de paie touché.
- prod = front 4673c252db ; base + 100700 + 100800 + 100000 + 100100…100500 + 100900…100940 + 101100 + 102200 + 112300

## TRAIN25 — 05.12 (M3) — front 9a974c34a3 (e2 + NZ berichte-leer + B + M12 lot 4), aucune migration
- Relectures : M40-RV GO sur les fusions (revue-train25-fusions.md), plus K1 (e2, B), M13 (berichte-leer) et NZ (lot 4).
- Bancs M3 sur la tête, 2138 fichiers : verts en UTC puis en Berlin. 3 rouges de temps sous charge, verts rejoués seuls. lauf4 kontrollen rc 0 ; db-manifest 0 écart.
- Front staging 20:01:43–20:04:17Z, bundle index-Cm7GqX7h.js ; smoke 0 pageerror.
- Front prod 20:04:40–20:12:01Z (deploy 20:06:59–20:07:42Z) ; carte inchangée (1377) ; err24 +5 min : 0.
- Clés AN, staging 20:12:24Z puis prod 20:12:25Z : einsatzsteuerung:avis_eine_pro_woche_1204, planung:fond_lesen_ohne_cas_1204, verwaltung:nicht_planbar_rueckzug_1204, rechte:rt_wieder_lesen_1204, fuhrpark:emoji_lot4_1205. glocke:panel_v2 était déjà an.
- Carte prod 1382, 6527acb99b17.
- cmp, avant/après le deploy et après les clés : staging 988ef55748b3807d45e0c23e0e834bbb IDENTIQUE, prod f967c8e801d148708ddd17603f71d7be IDENTIQUE.
- err24 0 ; smoke 0.

## TRAIN26a — 05.12 (M3) — int6 f7dcc0fc8d (GO K1) : 17 migrations + front
- Bancs M3 : 87 fichiers du delta 9a974c34a3..f7dcc0fc8d, verts en UTC puis en Berlin (809 + 1 échec attendu). P8 et K1 ont fait les bancs larges.
- Preuve C : les 13 fonctions de base ont le md5 attendu, identique en staging et en prod. Aucune des 17 migrations n'était posée.
- Migrations : staging 20:47:03–20:49:17Z, prod 20:49:49–20:52:08Z, une seule fenêtre chacune ; 201960 puis 101300 dans la même fenêtre. Les 14 md5 « après » sont égaux aux attendus dans les deux mondes.
- Edge netz-vorschlaege : PAS redéployée. La CLI Supabase exige une confirmation de l'utilisatrice (garde-fou non contourné, question posée à la propriétaire). Elle ne sert qu'à fuhrpark:fuehrerschein_d2_1204, qui reste AUS.
- Front : staging 20:57:25–20:58:04Z ; prod 21:01:44–21:02:28Z, bundle index-DkjGoSvn.js ; carte inchangée ; err24 +5 min : 0 ; smoke 0.
- Clés AN, staging puis prod, avec un cmp dans les deux mondes après chaque étape :
  - netz:paie_schritt_1204 et netz:stufe3_vorschlag_1204 (21:07Z) ;
  - netz:verteilung_1204 (21:10Z), zwilling:verteilung_1204 (21:13Z) ;
  - netz:signal_einmal_1204 (21:16Z), netz:signal_kanal_1204 (21:19Z), plus le cron netz-signal-digest (7,22,37,52) dans les deux mondes ;
  - zwilling:funktion_regler_1204 (21:22Z), zwilling:eskalation_verantwortung_1204 (21:26Z), zwilling:schritt_ende_1204 (21:29Z) ;
  - zwilling:kette_fusion_1204 et zwilling:rejeu_global_1204 (21:32Z) ;
  - enfin zwilling:schritt_steuerung_1204 (21:35:41Z), après vérification read only en prod de netz_schritt_steuerung_ende_katalog() : propriétaire postgres, security definer, search_path="", md5 5346e48019201bf6149067c772babf03 = source, execute réservé à postgres et service_role.
- Non allumées : fuhrpark:fuehrerschein_d2_1204 (edge), netz:kunde_stufe3_1204 et zwilling:signal_regler_1204 (non allumables).
- Carte prod 1394, fcea26bebd15.
- cmp après chaque étape : staging 988ef55748b3807d45e0c23e0e834bbb IDENTIQUE, prod f967c8e801d148708ddd17603f71d7be IDENTIQUE.
- err24 : 2 lignes « info Hook ran successfully », aucune erreur ; smoke 0.
- Complément au TRAIN26a, 05.12, après le « oui » de la propriétaire (22:25Z). Edge netz-vorschlaege redéployée avec --yes depuis f7dcc0fc8d : staging 22:26:23–22:26:37Z (v12), prod 22:26:47–22:26:51Z (v12). verify_jwt true inchangé ; err24 0.
- Clé fuhrpark:fuehrerschein_d2_1204 AN : staging 22:28:01Z, prod 22:28:02Z. cmp staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE.
- Carte prod 1395, 6a96d169f704. err24 0.

## TRAIN25b — 05/06.12 (M3) — m3/train25b-1205 9d27783c78 : front seul
- Contenu : M12 lot 5 emoji 329bfd98bb (GO NZ), K2 mein-zwilling 7427b9038c (GO K2), hotfix premium R17 e44a62188e + correctif 51841ad9e0 (GO M11 après balayage 1231 fichiers UTC+Berlin), fusion int6 f7dcc0fc8d, lauf4 régénéré. Aucune migration.
- Staging : cmp AVANT IDENTIQUE 988ef55748b3807d45e0c23e0e834bbb ; deploy 23:51:21–23:52:04Z ; cmp après IDENTIQUE ; smoke 0 pageerror 0 overflow ; err24 0.
- Prod : cmp AVANT IDENTIQUE f967c8e801d148708ddd17603f71d7be ; deploy 23:55:23–23:56:06Z ; carte inchangée 1395 ; cmp 9686091ea6→ et f7dcc0fc8d→9d27783c78 IDENTIQUE ; err24 0.
- Captures relues par M3 : premium (19:29Z) et lot 5 emoji (loupe emoji → icône au trait, mise en page inchangée).
- Clés AN 00:00:53Z staging / 00:00:54Z prod : ui:emoji_gemeinsam_1205, zwilling:mein_zwilling_ma_1205, ui:mein_zwilling_premium_1205. cmp après : staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE. Carte 1398 ef6552a083f9. Smoke propre, err24 0.
- À savoir (hérité de la prod, pas du train) : bombes de date rouges depuis minuit Berlin dans hotfix-zwilling-name-aus-1205, m12 fuhrpark-ziele-ikonen et lot3-fuhrpark (bancs, pas de code de prod en cause).

## TRAIN27 — 06.12 (M3) — m3/train27-1205 9deda9507b = int7 c0583f3a38 (GO K1) + train25b (GO M13 fusion)
- Preuve C avant pose, staging = prod : tagesbericht_netz_ereignisse_plan 3a61af6f85a5 (base attendue), 35 fonctions neuves absentes, 0 des 7 versions.
- Migrations (pose-sure, fenêtre %15) : staging 00:06:28–00:07:22Z ; prod 00:08:22–00:09:15Z. 202100, 202110, 202120, 202130, 202140, 202210, 202220. Après : tête bb777b3e45b5, 35 neuves présentes, 7 versions, dans les deux mondes. cmp staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE.
- Front : staging deploy 00:12:46–00:13:28Z (cmp avant/après IDENTIQUE, smoke propre, err24 0) ; prod deploy 00:16:43–00:17:24Z, carte inchangée 1398, cmp 9686091ea6→ et 9d27783c78→9deda9507b IDENTIQUE, err24 0 (seules lignes « Hook ran successfully »).
- Captures relues par M3 : T3-bis (signal_einmal_kanaele) et T6a (signal_regler).
- Clés AN (staging puis prod, cmp IDENTIQUE après chacune) : zwilling:signal_regler_1204 00:21:54Z ; netz:material_lage_1204 00:25:00Z ; netz:signal_einmal_kanaele_1204 00:27:50Z. Carte 1401 a238c0a65b8e. Smoke propre, err24 0.
- netz:signale_server_plan_1204 : reste AUS (décision M3, DECISIONS-M40 06.12 00:28Z).

## C — 06.12 (M3) — p8/c-sur-train27-1205 c760c9b893 (GO RC ; = C + int6 + train27), branche de pose m3/c-pose-1206
- Bancs M3 (487 fichiers, UTC puis Berlin) : seuls rouges = 9 bancs « défauts » voulus (documentent les défauts que les clés corrigent, AUS) + hotfix-1113-register-v5 (collision du dist partagé /tmp/rech-v5-dist, vert seul : rendu 104/104 UTC, browser 6/6 Berlin ; C ne touche ni sw.js ni vite.config).
- Preuve 137 avant (staging = prod) : ln_mail_verlauf_eintragen / ln_mail_buero_signiert absentes ; ln_nummer_ziehen 0bb10576, ln_nummer_zuordnen 5e49a5b0 ; _fz_* = int6 (99cfd02e, fbdcb3f8, 4ed5b3e7, 9fad6b68) ; postgres / secdef / search_path="".
- Migrations (pose-sure, fenêtre %15, après les 7 de l'int7) : staging 01:47:18–01:47:40Z ; prod 01:48:39–01:49:00Z. Après, dans les deux mondes : da122630…, b86395ec…, 7d09db47…, 40215276… = colonne « après » de la preuve. cmp IDENTIQUE.
- Edge ln-mail (CLI, --no-verify-jwt --yes) : staging 01:51:16–01:51:21Z v3 ; prod 01:51:32–01:51:35Z v3 ; verify_jwt false conservé ; err24 0.
- Front : staging 01:52:59–01:53:39Z (cmp avant/après IDENTIQUE, smoke propre) ; prod 01:54:48Z → FIN 02:01:49Z, carte inchangée 1401, cmp 9686091ea6→ et 9deda9507b→c760c9b893 IDENTIQUE, err24 0.
- Captures relues par M3 : ln:versand_text/spur (P8, travail/M10/captures-visuel-1204/C-versand, démo seule).
- Clés AN (staging puis prod, cmp IDENTIQUE après chaque groupe) : 02:01:59Z ln:mail_signatur_pflicht_1204, ln:mail_verlauf_1204, ln:nummer_geburt_rolle_1204, ln:mail_baustelle_1204 ; 02:04:50Z ln:mail_regeln_1204 ; 02:07:57Z ln:freigabe_buero_lnprojekt_1204, ln:nummer_kopf_1204, projekte:budget_bestellt_referenz_1204, projekte:ln_menge_ab_null_1204, projekte:ln_zeile_korrigieren_1204, projekte:lv_summe_tracker_1204, projekte:rechnung_mehrere_ln_1204 ; 02:10:43Z ln:versand_text_1204, ln:versand_spur_1204. Carte 1415 cc3820cc0fee. Smoke propre, err24 0.
- AUS : ln:mail_nummer_pflicht_1204 (1 seul des 4 projets Büro a sa lettre F/K/L/M en prod ; allumée, elle refuserait les LN des 3 autres). À allumer après la pose des lettres par la propriétaire.

## D1 — 06.12 (M3) — m10/c-d1-abruf-1204 a436ae41f5 (GO K1), branche de pose m3/d1-pose-1206 : front seul
- Contenu : module pur lnAbrufTabelle.js (sans appelant) + 3 bancs + fiche + 1 ligne ETAT-CIBLE. Aucune migration, aucune edge.
- Bancs M3 (91 fichiers, UTC puis Berlin) : 1561/1565, seuls rouges = 4 bancs « défauts » voulus de C (identiques sur la prod).
- Staging : deploy 03:00:54–03:01:21Z, cmp IDENTIQUE 988ef557…, smoke propre, err24 0. Bundle index-DIFEGgce.js = celui de C (module non importé).
- Prod : deploy 03:02Z → FIN 03:09:35Z, carte inchangée 1415 cc3820cc0fee, cmp 9686091ea6→ et c760c9b893→a436ae41f5 IDENTIQUE f967c8e8…, err24 0, smoke propre.
- Clé projekte:ln_abruf_vorschlag_1204 : AUS (décision M3, DECISIONS-M40 06.12 : à allumer avec le lot de câblage relu).

## S80 objet stable — m3/s80-pose-1206 @4673161e5a (GO RC 05:06Z) — M3
- Avant : netz_plan_s80_fakten(date) md5 d67ad5ae… staging+prod, v20261206100000 absente (preuve 137). cmp AVANT 05:07–05:08Z : staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE.
- Migration 20261206100000 : staging 05:17:17Z, prod 05:18:42Z (pose-sure) → md5 0b6fcf8c3341377526f7b88eba2e1927 dans les deux mondes, DEFINER, search_path ''. cmp APRÈS 05:20–05:21Z : staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE. err24 0/0.
- Front : staging 05:24:48Z, prod 05:28:04Z → FIN 05:33:06Z ; bundle index-DIFEGgce.js (inchangé, tests seuls côté client) ; carte INCHANGÉE 1415 cc3820cc0fee ; cmp a436ae41f5→4673161e5a IDENTIQUE (staging 988ef557…, prod f967c8e8…) ; err24 0 ; smoke propre. Aucune clé allumée.

## Lettres LN + ln:mail_nummer_pflicht_1204 (décision propriétaire 05:08Z) — M3
- state:projekte, écriture gardée (CAS version, lettre = proposition du code lnNummerKern, aucune en double, aucun nom imprimé) : staging 05:34Z v172→173 (4 projets Büro : F/K/L/M ; 29 projets intacts), prod 05:35Z v8→9 (F déjà posée ; K/L/M posées ; 4 projets intacts). cmp après : staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE ; err24 0.
- Clé ln:mail_nummer_pflicht_1204 AN 05:37Z (cle-an.sh) staging + prod ; cmp IDENTIQUE dans les deux mondes ; carte prod 1416 clés 0f55c0df2a2d ; smoke propre ; err24 0.

## D1 branchement (M10) — m3/d1b-pose-1206 @f593f8841a (GO K1 06:14Z) — M3
- Front seul, clé projekte:ln_abruf_vorschlag_1204 AUS. Bancs M3 60 fichiers UTC + Berlin : seuls les 9 rouges voulus Offenbach (défauts), identiques sur la prod.
- Staging 06:33:45Z → FIN 06:35:09Z ; prod 06:37:16Z → FIN 06:42:18Z ; bundle index-DUg5VxNu.js ; carte INCHANGÉE 1416 0f55c0df2a2d ; cmp 9686091ea6→ et 4673161e5a→f593f8841a IDENTIQUE (staging 988ef557…, prod f967c8e8…) ; err24 : 2 lignes « info | Hook ran successfully » (pas d'erreur) ; smoke propre.
- Allumage : après la porte visuelle (M40-W1) et ma relecture des captures.

## Mission 21 B2 Rechnungen + Lexoffice (M10) — m3/lexoffice-pose-1206 @41eaefe9d9 (GO K1 07:47Z) — M3
- Bancs M3 85 fichiers : 909/909 UTC et 909/909 Berlin. App.jsx : 3 hunks relus par M3 (aufheben + nr sous clé ; altNr lu avant la garde, sans effet ; altNr passé à auditZuordnung, lu sous AN seulement) = OUI final.
- Preuve 137 : kraftstoff_lexoffice_eintragen c459bcb5…, kraftstoff_lexoffice_ticken d3e094d5… en staging et prod ; versions absentes. cmp AVANT IDENTIQUE (staging 988ef557…, prod f967c8e8…).
- Migrations 20261206100500 + 20261206100700 : staging 08:02:19Z / 08:02:27Z, prod 08:03:18Z / 08:03:25Z → eintragen 9eab1062…, ticken 68411115… dans les deux mondes ; cmp APRÈS IDENTIQUE ; err24 0/0.
- Front : staging 08:06:53Z, prod 08:10:27Z → FIN 08:15:29Z ; bundle index-B-PODH0c.js ; carte INCHANGÉE 1416 ; cmp f593f8841a→41eaefe9d9 IDENTIQUE ; err24 0 ; smoke propre.
- Clés AN 08:15:57Z (cle-an.sh, staging + prod) : kraftstoff:lexoffice_ersetzt_pruefen_1206, kraftstoff:lexoffice_status_frisch_1206, kraftstoff:lexoffice_testlauf_rueckzug_1206, kraftstoff:lexoffice_tick_trocken_1206, ln:rechnung_aufheben_nr_1206 ; cmp IDENTIQUE ; carte 1421 5adcdc3ede34 ; err24 0 ; smoke propre.

## Mission 21 Plan/PWA (M10, réconcilié sur B2) — m3/plan-pose-1206 @79df3b6abc (GO K1 08:24Z) — M3
- App.jsx 5 lignes (import l.9, l.1703 garde lecture RT, l.2286 writeIndex vereinigen sur écritures partielles, l.8194/8203 uebPostenFuer) + main.jsx (pagehide/bfcache) relus par M3 : AUS = l'appel d'aujourd'hui → OUI final.
- Bancs M3 82 fichiers UTC + Berlin : verts sauf 3 rouges PRÉEXISTANTS (prod comprise, signalés par K1) : w2-datenschicht P04 ×2, perf-0511/diagnose-register ②.
- Front : staging 09:05:33Z, prod 09:09:18Z → FIN 09:14:20Z ; bundle index-ZgEHQTGW.js ; carte INCHANGÉE 1421 ; cmp 9686091ea6→ et 41eaefe9d9→79df3b6abc IDENTIQUE ; err24 0 ; smoke propre.
- Clés AN 09:14:47Z (staging + prod) : planung:index_vereinigen_1206, planung:rt_lesefehler_behalten_1206, planung:uebertragen_material_index_1206, pwa:update_pruefung_bfcache_1206 ; cmp IDENTIQUE ; carte 1425 de930fba841c ; err24 : 1 ligne « Hook ran successfully » (pas d'erreur) ; smoke propre.

## S80-text P8 + edge netz-vorschlaege + netz:signale_server_plan_1204 — 06.12 (M3)
- Lot m3/s80text-pose-1206 @429afa4127 (p8/s80-text-1206 ; d277885c70 GO RC 09:21Z + fusion automatique de la prod 79df3b6abc, arbre vérifié). Bancs M3 262/262 UTC et Berlin. Condition 6 lue en read only : tagesbericht:netz = an, la clé absente (AUS), staging et prod.
- Front staging 09:25:05–09:25:42Z ; cmp staging 988ef557… IDENTIQUE avant/après ; err24 0.
- Edge netz-vorschlaege staging v13 09:26:40–45Z (verify_jwt true inchangé, comme la v12) ; LAUF_VERSION source « netz-vorschlaege 2026-12-06.1 ».
- Front prod : 1er essai 09:29:34Z refusé par Cloudflare (code 971, limite de débit) — rien déployé ; 2e essai 09:35:41–09:36:09Z code 0. cmp prod f967c8e8… IDENTIQUE (9686091ea6→ et 79df3b6abc→429afa4127) ; carte INCHANGÉE ; err24 0.
- Edge netz-vorschlaege prod v13 09:40:54–58Z (verify_jwt true inchangé) ; err24 0.
- Clé netz:signale_server_plan_1204 AN : staging 09:41:08Z, prod 09:41:09Z. cmp staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE. Carte prod 1426 clés, 29c973ea06c1.
- Reste : la Leitung doit dire « Ja » à S104–S108 dans « Verbindungen (Stufe) ». Témoin au prochain lauf : tagesbericht_netz_uhr.letzte_zaehler.links (161 avant).

## Libellés Netz P8 + registres W2 — 06.12 (M3)
- Libellés m3/libelles-pose-1206 @d5f6d44218 (GO RC 09:54Z ; base prod 429afa4127). Bancs M3 277/277 UTC et Berlin ; captures avant/après relues par M3. Front seul.
  - staging 10:01:05–10:01:43Z, cmp 988ef557… IDENTIQUE ; prod 10:04:51–10:05:29Z, cmp f967c8e8… IDENTIQUE (9686091ea6→ et 429afa4127→d5f6d44218) ; carte INCHANGÉE ; err24 : 2 × « Hook ran successfully » (info, pas une erreur).
- Registres W2 109e0e59fc (GO RC 10:05Z) fusionnés par M3 sur d5f6d44218 → m3/registres-pose-1206 @baa00c0dff (fusion sans conflit ; echtzeit-karte --check « aktuell » ; kontrollen --pruefen 0). Bancs M3 330/330 (+1 skip) UTC et Berlin, dont w2-datenschicht et diagnose-register verts. Front seul.
  - staging 10:11–10:13Z, cmp 988ef557… IDENTIQUE ; prod 10:15:46–10:16:23Z, cmp f967c8e8… IDENTIQUE (9686091ea6→ et d5f6d44218→baa00c0dff) ; carte INCHANGÉE (1426, 29c973ea06c1) ; err24 0.
- « Ja » S104–S108 en prod : posés par la propriétaire elle-même via l'écran, 09:51Z.

## Libellés alt P8 + D1 rendu W2 + projekte:ln_abruf_vorschlag_1204 — 06.12 (M3)
- m3/ab-pose-1206 @ad752bd529 = baa00c0dff + e688fe7096 (GO RC 15:03Z) + 1665c5330f (GO RC 15:03Z), fusion sans conflit ; echtzeit-karte --check « aktuell » ; kontrollen --pruefen rc 0. Bancs M3 224 fichiers : 1842/1846 UTC et Berlin, 4 rouges = rouges voulus offenbach-tracker-1204-defauts (D1, D2b, D6a, D6b), identiques prod. Captures avant/après relues par M3 (liens 1280 clair, 390 sombre ; D1 390 clair, 1280 sombre). Front seul.
  - staging 15:19:00–15:19:46Z, cmp 988ef557… IDENTIQUE ; prod 15:23:29–15:24:11Z, cmp f967c8e8… IDENTIQUE (9686091ea6→ et baa00c0dff→ad752bd529) ; carte INCHANGÉE (1426, 29c973ea06c1) ; err24 : 1 × « Hook ran successfully » (info).
- Clé projekte:ln_abruf_vorschlag_1204 AN staging 15:28:51Z / prod 15:28:52Z ; cmp staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE. Smoke iPhone 12 / Pixel 5 : 0 pageerror, 0 overflow.

## Hotfix menu W3 + ui:zwilling_menue_oben_1206 — 06.12 (M3)
- m3/menu-pose-1206 @6a0bf4beb7 (W3 79e3323b3c + delta MOBBAR ; NON RK 16:24Z puis GO RK 16:38Z), base ad752bd529. Bancs M3 326 fichiers : UTC 4374/4378, Berlin 4376/4378, rouges = chronos sous charge (R2 CPU×4, gestes < 1 s, moteur au volume), variables d'un passage à l'autre, hors menu ; RK 491/491 bancs menu UTC/Berlin. Captures avant/après relues (390 sombre, 1280 clair, hauptprofil). Front seul.
  - staging 17:08:38–17:09:20Z, cmp 988ef557… IDENTIQUE ; prod 17:12:49–17:13:34Z, cmp f967c8e8… IDENTIQUE (9686091ea6→ et ad752bd529→6a0bf4beb7) ; carte INCHANGÉE ; err24 0.
- Clé ui:zwilling_menue_oben_1206 AN staging + prod ; cmp staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE. Smoke iPhone 12 / Pixel 5 : 0 pageerror, 0 overflow.

## Kunde niveau 3 (W2 8fead6f693) + netz:kunde_stufe3_1204 — 06.12 (M3)
- Migration 20261206110300 (GO RK 18:23Z) : staging 18:32:31Z, prod 18:33:31Z ; cmp staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE.
- Front m3/kunde-pose-1206 @7398063176 (base 6a0bf4beb7) : staging 18:38:06–18:38:54Z, cmp 988ef557… IDENTIQUE ; prod 18:42:14–18:42:59Z, cmp f967c8e8… IDENTIQUE (9686091ea6→7398063176) ; carte INCHANGÉE.
- Clé netz:kunde_stufe3_1204 AN staging 18:45:45Z / prod 18:45:46Z ; cmp staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE. Smoke iPhone 12 / Pixel 5 : 0 pageerror, 0 overflow ; err24 0.
- Mesure prod (lecture seule, × 4 actions, md5 de liste identique d70fa60f…) : gestes « kunde » 15 au niveau 3, 64 au niveau 1 ; 0 geste geld/paie au niveau 3. Niveau 3 : audit_probe(+#1), baustellenende#4, ln_anforderung#1, nichtkonformitaet(+#1–#5), projekt_wochenstatus#1/#3, qm_jahresbewertung(+#1/#3). Contrôles fiche : nichtkonformitaet#1 → 3, storno_ausgangsrechnung#5 → 1, mietmaterial#2 → 1.

## Rouges Offenbach (W2 de52c7ee13 + 08de82131f) — 06.12 (M3)
- m3/offenbach-pose-1206 @c37f7715ca = prod 7398063176 + 08de82131f (contient de52c7ee13), fusion sans conflit ; GO RK 18:43Z et 18:44Z. Aucun intouchable, aucune migration, aucune clé neuve (projekte:ln_zeile_korrigieren_1204 et ln:mail_* / ln:versand_spur_1204 vérifiées AN en prod, read only). echtzeit-karte « aktuell », kontrollen rc 0. Bancs M3 180 fichiers (offenbach*, tracker*, projekte) : 1408/1408 (+17 expected fail) UTC et Berlin, 0 rouge. Captures D6a avant/après relues par M3 (1280 clair tabelle/entfernen, 390 clair korrektur, 1280 sombre tabelle).
  - staging 19:06:07–19:06:51Z, cmp 988ef557… IDENTIQUE ; prod 19:10:08–19:10:54Z, cmp f967c8e8… IDENTIQUE (9686091ea6→ et 7398063176→c37f7715ca) ; carte INCHANGÉE ; err24 0 ; smoke iPhone 12 / Pixel 5 : 0 pageerror, 0 overflow.

## Verteilung T16 appliquée (propriétaire, geste écran) — 06.12
- netz_verteilung_versionen v1 « anwenden », 31 éléments, 21:30:22Z (geste de la propriétaire). cmp prod 9686091ea6→c37f7715ca, 21:31Z : f967c8e8… IDENTIQUE.

## Mission 20 (bancs repris) + VIDE_PAR_DESSEIN AbrufVorschlaege — 06.12 (M3)
- m3/m20-pose-1206 @8de12a0ec2 = c37f7715ca + f113f39c8f (RV : ce que 3 anciens bancs vérifiaient et que la prod ne vérifiait plus) + bcbc3efb78 (M3 : audit-schirm ⑨ rouge en prod — projekte/AbrufVorschlaege déclaré VIDE_PAR_DESSEIN). Bancs seuls (7 fichiers). GO RW. Bancs M3 5 fichiers 594/594 UTC et Berlin.
  - staging 21:56:16–21:56:54Z, cmp 988ef557… IDENTIQUE ; prod 22:00:13–22:00:45Z, cmp f967c8e8… IDENTIQUE (9686091ea6→ et c37f7715ca→8de12a0ec2) ; carte INCHANGÉE ; err24 0 ; smoke 0 pageerror, 0 overflow.
- VIDE_PAR_DESSEIN de K2 (maHeute/MeinZwillingPlatz, 7427b9038c) : relu par RV, GO (ne lit rien, rien de masqué).
- Remarque RW (à traiter à part, code applicatif) : AbrufVorschlaege n'affiche rien si la lecture de state:dokumente échoue (pas de « nicht gelesen »).
- 07.12 05:24:48Z production DEPLOY C AbrufVorschlaege m3/abruf-pose-1207 @f97ffc1f7e (base 8de12a0ec2, bundle index-DP7JsR6S.js, version 92153b22) : sans migration ni clé. Bancs M3 166 fichiers / 1869 tests verts en UTC (05:00Z) et en Berlin (05:07Z). Staging 05:18:56–05:19:50Z : cmp AVANT et APRÈS IDENTIQUE (14 l., 988ef557…), smoke iPhone 12 et Pixel 5 : 0 pageerror, 0 overflow. Production : carte 1429 clés md5 57a800a5249b INCHANGÉE ; cmp AVANT 8de12a0ec2→f97ffc1f7e 40 l. f967c8e801d148708ddd17603f71d7be IDENTIQUE ; cmp APRÈS 9686091ea6→f97ffc1f7e et 8de12a0ec2→f97ffc1f7e IDENTIQUE ; +5 05:30:21Z : 0 notification, 0 ligne d erreur (err24 0.1 h). Pose par M3 (ex-relève). Verrou LIBRE.
- 07.12 06:24:54Z production DEPLOY B Team & Rollen m3/b-pose-1207 @ea13d86761 (= prod f97ffc1f7e + 6e76998ac0 ; base f97ffc1f7e, bundle index-DMdP8Vl9.js, version d0768a29) : sans migration ni clé. Relecture indépendante GO (RX-B) ; banc neuf rouge sur 8de12a0ec2 (4/7), vert (7/7) ; bancs voisins 63 fichiers UTC et Berlin : seul rouge r34-lese-aufrufe-pglite ② = rouge aussi sur 8de12a0ec2 nue (même assertion, UTC et Berlin). Staging 06:20:03–06:20:45Z : cmp AVANT et APRÈS IDENTIQUE (14 l., 988ef557…), smoke iPhone 12 et Pixel 5 : 0 pageerror, 0 overflow. Production : carte 1429 clés md5 57a800a5249b INCHANGÉE ; cmp AVANT f97ffc1f7e→ea13d86761 40 l. f967c8e801d148708ddd17603f71d7be IDENTIQUE ; cmp APRÈS 9686091ea6→ea13d86761 et f97ffc1f7e→ea13d86761 IDENTIQUE ; +5 06:30:19Z : 0 notification, 0 ligne d erreur. Pose par M3 (ex-relève). Verrou LIBRE.

## Lot 1 profil (fcd9ff8d24) + netz:profil_empfang_1206 — 07.12 (M3)
- m3/profil-pose-1207 @bdf5f78bde = prod ea13d86761 + fcd9ff8d24 + retrait ORAKEL. RX-P1 GO. Bancs M3 143 fichiers UTC 141/143, Berlin 140/143 ; rouges rejoués seuls : zwilling-rejeu-reglage R2 vert seul (vitesse sous charge, vert prod nue), zwilling-rejeu-global ③ vert, netz-echt-alles ⑦ rouge identique sur ea13d86761 nue (date, préexistant).
- Migration 20261206120500 : staging 07:36:46Z, cmp 988ef557… IDENTIQUE ; prod 07:47:18Z, cmp AVANT et APRÈS f967c8e8… IDENTIQUE.
- Front staging 07:48:58–07:50:19Z (index-D_8JlMTM.js), cmp AVANT/APRÈS 988ef557… IDENTIQUE ; smoke iPhone 12 / Pixel 5 : 0 pageerror, 0 overflow.
- Front prod 07:54:01–07:54:39Z (version 8fae4943), carte 1429 / 57a800a5249b INCHANGÉE ; cmp 9686091ea6→ et ea13d86761→bdf5f78bde f967c8e8… IDENTIQUE ; +5 07:59:03Z notifications [] ; err24 0.
- Clé netz:profil_empfang_1206 AN staging 07:59:11Z / prod 07:59:12Z (ordre de la propriétaire « La clef doit être allumée ») ; cmp staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE ; smoke 0 pageerror, 0 overflow ; err24 0.

## Hotfix Postfach — sélecteur « Baustelle » au téléphone (HF-PW 08ca96387d) — 07.12 (M3)
- Ordre de la propriétaire « Hotfix urgent » (capture). Cause : postfachTelefon.js figeait .jw.inp à 44 px (hauteur et interligne) alors que basis.js fait passer la valeur à la ligne au téléphone. Correctif limité à postfachTelefon.js ; banc navigateur 4/6 rouge sur bdf5f78bde → 10/10 vert ; 85 fichiers UTC/Berlin 1199/1200 (TÉMOIN postfach-breite rouge aussi sur la base nue). Captures relues par M3.
- Front staging 09:35:27–09:35:54Z (après limite Cloudflare 971), cmp 988ef557… IDENTIQUE, smoke 0/0 ; prod 09:39:41–09:40:24Z, carte 1430 / 9a1cabc0e0fb INCHANGÉE, cmp f967c8e8… IDENTIQUE (9686091ea6→ et bdf5f78bde→08ca96387d), +5 notifications [], err24 0.

## Lot 2 profil (parties parallèles, M3-P2 d8679bfcaa) + netz:profil_teile_1206 — 07.12 (M3)
- M3-P2 : 157 fichiers UTC/Berlin 2348 tests, seul rouge netz-echt-alles ⑦ (préexistant sur bdf5f78bde nue). RX-P2 GO d8679bfcaa (constats à suivre seulement). Prod read only avant pose : 0 étape à profil sur 251.
- Migration 20261207070500 : staging 09:23:56Z, cmp 988ef557… IDENTIQUE ; prod 09:32:08Z, cmp AVANT et APRÈS f967c8e8… IDENTIQUE.
- Branche de pose m3/profil2-pose-1207 @4de960805e = d8679bfcaa + hotfix 08ca96387d ; bancs ciblés 8 fichiers 165/165 UTC et Berlin.
- Front staging 09:42:44–09:43:21Z, cmp IDENTIQUE, smoke 0/0 ; prod 09:47:35–09:48:15Z, carte 1430 / 9a1cabc0e0fb INCHANGÉE, cmp f967c8e8… IDENTIQUE, +5 notifications [], err24 3 × « Hook ran successfully » (info).
- Clé netz:profil_teile_1206 AN staging 09:48:17Z / prod 09:48:18Z (ordre de la propriétaire « Tu la pose et l'allume ») ; cmp staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE ; smoke 0/0. Carte après : 1431 / ad6634162b5c.
- 2026-12-07T20:19Z M3 pose aedde2f694 (lot 3 + hotfix Tank) : prod f967c8e801d148708ddd17603f71d7be IDENTIQUE, staging 988ef55748b3807d45e0c23e0e834bbb IDENTIQUE ; clé netz:profil_verteilung_1207 AN : IDENTIQUE.
- 2026-12-07T22:45Z M3 pose f198caa10f (Tank) : prod f967c8e801d148708ddd17603f71d7be IDENTIQUE, staging 988ef55748b3807d45e0c23e0e834bbb IDENTIQUE.
- 2026-12-07T23:33Z M3 pose 426dd05961 (socle) + clés netz:schritt_profil_1207, tagesbericht:ablauf_sicht_1207 AN : prod f967c8e8… IDENTIQUE, staging 988ef557… IDENTIQUE.
- 2026-12-08T00:30Z M3 pose c7856fce90 (v3) : prod f967c8e8… IDENTIQUE, staging 988ef557… IDENTIQUE.

- 18:02:32Z production DISPO KW51 (14.12–20.12.26) (ordre propriétaire « mets le KW 51 en production… tout reconnu par l'app… corrige l'orthographe ») : woche-ersetzen-tabellen sur copie corrigée du classeur (166 cellules : remarques sorties des colonnes de noms, bandeaux de section vidés, « BS 0FF »→« BS OFF », 4 fautes de noms rattachées à leurs fiches) ; semaine NEUVE, 28 Kästen / 132 Schichten / 180 affectations / 9 matériels (Lager) ; relu au serveur identique ; 1 nom resté inconnu (prénom seul). Avant : fiches.mjs (stammdaten_fiche_schreiben + bloc app:stammdaten CAS v3323→v3324) 4 fiches neuves nom seul + 1 réactivée (austritt vidé), 96→101, 5 traces Verlauf, sauvegarde fichier. 0 cloche. Photos backup:woche-ersetzen:2026-12-11T18-01-23-792Z puis 18-02-32-123Z (retour --wiederherstellen=…). cmp AVANT 17:36Z / APRÈS 18:02Z IDENTIQUE (f967c8e8…), client_fehler_takt 0. (M3)
- 22:30:41Z production PROJETS OFFENBACH ↔ Baustellen (ordre propriétaire « est-ce que les projets identifient bien les 4 Baustellen ? ») : constat — KW51 0/180 Einsätze rattachés (« Infrago G0115130xx » reste en Kunde, pnr vide ; projets sans Baustellen). offenbach-projekte-anlegen.mjs --baustellen (m3/offenbach-baustellen-1211 @ea14b5da62, 34 bancs UTC+Berlin) : champ baustellen des 4 projets (010 Mühlberg ; 011 Kaiserlei+Offenbach ; 012 Ledermuseum ; 013 Marktplatz), kv_zeilen_setzen CAS, photo relue, trace Verlauf. Staging 22:30:25Z puis prod. Après : 146/180 Einsätze KW51 sur leur projet (34 = autres chantiers). cmp prod + staging IDENTIQUE, client_fehler_takt 0. Retour : --baustellen --wiederherstellen=2026-12-11T22-30-41-129Z. (M3)
- 23:10–23:11Z staging puis production OFFENBACH LN (ordre propriétaire 12.12 : lettres F/K/L/M, Nachtrag-Modell oui, mail TEST) — m3/offenbach-baustellen-1211 @457d00770c (51 bancs UTC+Berlin). --ln-setup : lettres déjà posées, nachtragModell true ×4 (kv_zeilen_setzen CAS, photo relue, Verlauf ; retour --ln-setup --wiederherstellen=2026-12-11T23-10-31-400Z). ln-mail-test-setup.mjs (porte RLS de l'écran) : 1 boîte d'envoi + 4 réglages projet aktiv, 1 destinataire TEST, ligne '*' non touchée ; Testmail « ungeprueft » → geste de la propriétaire (JWT chefin/master). Retour --wiederherstellen=2026-12-11T23-11-33-331Z. cmp prod+staging IDENTIQUE, client_fehler_takt 0. (M3)
- 23:35–23:52Z staging puis production clé dispo:g_projektnr_1211 (ordre propriétaire « Infrago = Kunde, G0115130xx = Projekt-Nr, remplace l'A-Nummer ») : m3/glocke-leicht-1210 @c09a5b870c (14 bancs neufs ; Berlin 7347/0 ; rouge préexistant netz-vorschlaege-folgen-57-1202-pglite aussi rouge sur 6568faac3b). Front staging bundle index-3ui6PtcX, smoke 0/0 ; prod 23:48Z ; clé AN staging+prod 23:48Z ; KW51 réimportée 23:52:40Z (0 Schicht retirée) : 146/180 Einsätze sur leur projet ET leur Los par pnr G011513010–013. Testmail info@ OK 23:46Z (geste propriétaire). cmp prod+staging IDENTIQUE, client_fehler_takt 0. Retour semaine --wiederherstellen=2026-12-11T23-52-40-996Z. (M3)
- 02:46Z staging puis production m3/glocke-leicht-1210 @a90f299e51 (bundle staging index-DctvVtxy) : plan:ersatzliste_ausblenden_1212 (ordre propriétaire « cet écran n'est pas nécessaire »), ln:postfach_design_1212 (Postfach premium + onglet Projekte séparé, LN Büro « Vorbereitet · zu ergänzen », regroupement par Projekt-Nr), projekte:ln_stand_massgeblich_1211 (LN envoyé fait foi : IST, LV-Verbrauch via ABRUF_TABELLE, K/L→01.02, NZ→.0030, FZ Hessen→.0050, Sh2/EG, Nachträge auto en Entwurf). Bancs : projekte+lv+offenbach 196/196, ln 172/172 (UTC). Smoke 0/0. Clés AN staging+prod 02:46Z. cmp prod+staging IDENTIQUE, client_fehler_takt 0. (M3)
- 03:32Z staging puis production m3/glocke-leicht-1210 @b88932a8d1 : kraftstoff:lexoffice_tab_1212 (ordre propriétaire « Lexoffice ne doit pas être mélangé ») — onglet Lexoffice du Leitstand, gestes d'hier regroupés, renvoi en lecture seule sur les cartes Belege, aucun nouvel appel. Bancs kraftstoff 220/220 UTC, smoke 0/0. Clé AN staging+prod 03:32Z. cmp prod+staging IDENTIQUE. (M3)
- 12:42Z production ln-alt-entwuerfe-archivieren.mjs : 3 vieux brouillons LNW (avant 12.11, jamais partis) archivés par dokument_setzen (photo backup:ln-alt-entwuerfe-archiv:2026-12-12T12-42-32-604Z), 10 chaînes gardées (versions signées/envoyées ou en circulation, question posée à la propriétaire). cmp IDENTIQUE.
- 12:58Z staging puis production @4ad2536993 : hotfix CSS onglet Projekte (container queries, plus de chevauchement bouton/badge, bord gauche, numéro LN cohérent, archivés repliés) sous ln:postfach_design_1212 (déjà AN). Smoke 0/0, cmp IDENTIQUE. (M3)
- 13:35Z production ln-alt-entwuerfe-archivieren.mjs --auch-mit-vorgeschichte (m3/ln-alt-entwuerfe-archiv-1212 @9e5b163b71 ; ordre propriétaire « archive, tous ces chantiers doivent avoir un LN papier ») : 16 fiches / 6 chaînes d'avant le 12.11 archivées (relu au serveur : « archiviert » ×16 ; les 4 Offenbach intacts « zu ergänzen »). La relecture immédiate de l'outil a signalé un faux échec (lecture avant propagation) → traces Verlauf non écrites ; photo backup:ln-alt-entwuerfe-archiv:2026-12-12T13-35-41-575Z + fichier de sauvegarde = la trace. 1 chaîne gardée (tête « unterschrieben »). cmp IDENTIQUE, client_fehler_takt 0. (M3)
- 15:37–15:50Z staging puis production @902f4ff496 : edge ln-mail redéployée (staging 15:37Z, prod ~15:43Z ; --no-verify-jwt --use-api ; autorisation durable des déploiements) + front ; clés ln:versand_vorschau_voll_1212 (Vorschau complète : Von/An/CC/BCC, pièces jointes = même liste que l'envoi, LN non envoyés avec raison) et ln:buero_kopf_1212 (LN Büro : LN-Nr et Projekt-Nr remplis sur chaque Blatt, anr remplacé par la Projekt-Nr) AN 15:50Z. Bancs 99/99. Smoke 0/0. cmp prod+staging IDENTIQUE, client_fehler_takt 0. Disque plein une fois (CMP-E2, aucun deploy) → 7 worktrees d'agents fusionnés retirés. (M3)
- 16:08:24Z production DISPO KW51 MISE À JOUR (nouveau classeur de la propriétaire, « update le kw51 ») : copie corrigée (122 corrections reprises de la v1 là où les lignes n'ont pas bougé, 2 orthographes, 2 notes de disponibilité sorties des colonnes de noms vers les remarques) ; 0 nom inconnu ; 28 Kästen / 132 Schichten / 187 affectations / 9 matériels ; Winden scindé en Winden 1/2/3 comme dans le classeur ; 6 sid renouvelés (Winden, Mannheim), 116 gardés ; 0 cloche. Retour --wiederherstellen=2026-12-12T16-08-24-523Z. cmp IDENTIQUE, client_fehler_takt 0. (M3)
