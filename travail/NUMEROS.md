# Numéros de migration attribués par A (préfixe du jour, uniques ; à demander à A, jamais à inventer)
| numéro | porteur | objet |
|---|---|---|
| 20261112402100 | A.chef-lib (T21) | archivage d'une semaine de plan (déjà rendu) |
| 20261112418401 | M1.ba-05 | H-MAT-VERLUST (express) |
| 20261112418410 | M1.ba-12 | T04 Kraftstoff MA (règle state:fuelreq.anfragen sous AUS) | — RETIRÉ 04:10Z (jamais posé) → 20261113432230
| 20261112418420 | M1.ba-01 | T03 Unterkunft signalement | (RENUMÉROTÉ par A.mig 03:40Z → 20261113431450 puis 20261113432200 (03:50Z) pour le 37 ; 418420 libéré, jamais posé)
| 20261112418430 | M1.ba-02 | conf2 (garde fine sous AUS AD-5) |
| 20261112418440 → 418490 | M1 | réserve M1 (à prendre dans l'ordre, et à écrire ici) |
| 20261112401800 | A.chef-lib (T18, A.t18) | sauvegardes : cron quotidien, export, rétention (attribué 07:44Z avant la réserve ; unique) |
| 20261112402110 → 402190 | A.chef-lib | réserve A.chef-lib : 402110 T37 · 402120 T20 · 402130 T44 · 402140 T40 · 402150 T41 · 402160 T23 · 402170 T24 · 402180 T37b · 402190 T26 (un par ligne ; la suite dans l'ordre) | — 402170 (T24) RETIRÉ 04:25Z → 20261113432310
| 20261112431100 → 431190 | M2 | réserve M2 (hors SMART, qui a déjà les siens) |
| 20261112432100 → 432190 | M3 | réserve M3 |
| 20261112432100 | M3.ln-ordre | Teilrechte de state:dokumente (empfang, dokument-senden, dokument_archivieren, qm_freigabe), derrière un interrupteur AUS — train 36 ; attribué par A.mig 21:05Z |
| 20261112432110 | M3.ln-ordre | W6 voie 1 : parts dateien/dateien_umlauf bornées + part ln — APRÈS 432100 — train 36 ; attribué par A.mig 21:05Z |
| 20261112420100 | M2.smart-f2 (SMART CH3) | smart_konto_ablage — OUI A.mig |
| 20261112420200 | M2.smart-f2 (SMART CH6) | audit_probe_ablage — OUI A.mig |
| 20261112420300 | M2.smart-f2 (SMART CH4) | attribué par A 08:45Z |
| 20261112420400 | M2.smart-f4 (SMART CH12) | attribué par A 08:45Z ; porteur corrigé par M2 (CH12 porté par smart-f4) |
| 20261112420500 → 420990 | M2 SMART | réserve SMART (à prendre dans l'ordre et à inscrire ici) |
| 20261112420500 | M2.smart-f2 (JA8) | josan.lernen — inscrit par M2 |
| 20261112420600 | M2.smart-f3 → reprise par une fenêtre neuve (M2 20:50Z, train 36) | smart_ki_schalter : droit sonder.josan_ki + RPC smart_ki_setzen (AUS smart.ki_knopf) — m2/smart-f3-1112 — train 36 ; attribué par A.mig 17:50Z |
| 20261112420700 | fenêtre neuve M2 (Q6) | rechte_je_konto : table + 2 RPC + greffe authorize/hat_recht_fuer (AUS rechte.je_konto) — train 36 ; attribué par A.mig 20:51Z ; relecture A.mig |
| 20261112420800 | RETIRÉ (M1 10:55Z, m1/a3-lib-ki-1113 @e7a04744df ; remplacé par 432560) — ex M2.smart-ki | PT409 : 2e migration du bouton KI, smart_konto_schreiben — APRÈS 420600 — train 36 ; attribué par A.mig 21:13Z ; relecture A.mig |
| 20261112431100 | M2.fautes-serveur (T38 R9) | db:pflichten RE ohne LN — inscrit par M2 |
| 20261112431110 | M2.fautes-serveur (T38 R10) | audit_kette append-only — inscrit par M2 |
| 20261112431120 | M2.fautes-serveur (T38 R16) | pruefer_zugang — inscrit par M2 |
| 20261112431130 | M2.t-urgent (T14) | plan_monat_zu_server (remplace le provisoire 429980) — inscrit par M2 |
| 20261112431140 | M2.reste-partiel (p046 serveur) | pruefung_nach_aenderung — inscrit par M2 |
| 20261112431150 | M2.reste-non-fait (523 ①) | kraftstoff wochenarchiv (remplace le provisoire 421500) — inscrit par M2 |
| 20261112431160 | RETIRÉ → 432580 (12:41Z) — ex M2.t-serveur (b1 ⑥) | index des cellules de plan (remplace le provisoire 429980) — inscrit par M2 |
| 20261112431170 | M2.chef-serveur-2 (extension 402100) | plan_woche_schreiben refuse une semaine archivée — proposé à A.chef-lib, inscrit par M2 |
| 20261112431180 | M2.reste-partiel (komm:antraege_ansicht eigene) | 8 profils sans antr : leurs propres Anträge seulement (décision propriétaire …bo4s) — inscrit par M2 |
| 20261112431190 | M2.fautes-serveur (app_state 412, rouges de charge) | réservé si la cause est une lenteur serveur — inscrit par M2 ; dernier numéro de la réserve 4311xx |
| 20261112431200 → 431290 | M2 | NOUVELLE réserve M2 hors SMART (posée par le coordinateur en chef, 12.11 10:30Z) |
| 20261112431200 | M2.t-serveur (W1 vitesse, reprise M3) | verlauf_seite rend aussi le domaine brut — inscrit par M2 | **CORRECTION M1 13.11 05:10Z : NON POSÉE (schema_migrations prod lu vide). W1-37 @b25cca7dfd porte 431200 au train 37.**
| 20261112418440 | M1.ba-12 | T11 garde chat après la fin |
| 20261112418450 | M1.ba-02 | T06 Urlaub accordé : raccourcir/annuler (garde trg_15v, AUS abwesenheit:aenderung_nach_genehmigung) | — RETIRÉ 04:43Z (jamais posé) → 20261113432320
| 20261112418460 | M1.ba-04 | T01 Arbeitsunfall (remplace 20261111418300, jamais attribué) | — RETIRÉ 04:10Z (jamais posé) → 20261113432240
| 20261112418500 | M1.ba-14 | T49 retirer un message envoyé (AUS komm:zuruecknehmen) | (renuméroté par A 09:07Z : 418470 = T48)
| 20261112418480 | M1.ba-05 | T02 dégâts : écriture directe fermée (AUS fuhrpark:schaden_nur_eigenes_fahrzeug) — réservé | — RETIRÉ 04:43Z (jamais posé) → 20261113432330
| 20261112418490 | M1.ba-11 | T47 FZ coupure de minuit — réservé |
| 20261112418450 | M1.ba-02 | T06 Urlaub accordé : raccourcir/annuler | — RETIRÉ 04:43Z (jamais posé) → 20261113432320
| 20261112418460 | M1 | T01 Arbeitsunfall (renuméroté depuis 418300, qui n'était pas dans la réserve) | — RETIRÉ 04:10Z (jamais posé) → 20261113432240
| 20261112418470 | M1.ba-15 | T48 Bautagebuch (418440 était déjà à T11 : collision évitée) | — RETIRÉ 04:10Z (jamais posé) → 20261113432260

| 20261112418510 → 418590 | M1 | NOUVELLE réserve M1 (A, 09:07Z) — à prendre dans l'ordre, à inscrire ici |
| 20261112418510 | M1.ba-13 | T08 protocole véhicule daté après coup (remplace le provisoire 990000) |
| 20261112418520 | M1.ba-12 | reprise propre komm-1111 : renommage MA et retours en attente (remplace 20261111418800, jamais attribué) |
| 20261112418530 | M1.ba-16 | H-MAT volet MA : config de forme verlustMeldungenMa (liste, nur_neu, kein_weg, eigen name:gemeldetVon), sous material:verlust_nachtraeglich |
| 20261112418540 | M1.ba-02 | it.fails dat-04 ×2 : juge kv_dateien_foto_urteil, interrupteur chantier:foto_eigen AUS (droit à confirmer par A.mig) |
| 20261112418550 | M1.ba-02 | it.fails ln-04 : clé d'idempotence des 6 RPC ln_* porte le LN (greffe), sans ln-02 |
| 20261112418560 | M1.ba-02 | it.fails ln-07 : policy ln_anfragen_select (destinataire), interrupteur AUS — RÉSERVÉ, attend la décision du propriétaire |
| 20261112418570 | M1.ba-04 | it.fails ln-13 : policies ln_* en forme InitPlan, même visibilité |
| 20261112418580 | M1.ba-04 | it.fails uk-02 + pd-03A : gardes app_state (version_halten, doku_linie_einmal), AUS |
| 20261112418590 | M1.ba-04 | it.fails r1 : kvs_ist |

| 20261112418600 → 418690 | M1 | 2e réserve M1 (M2, 13:40Z ; vérifiée libre sur toutes les branches) — à prendre dans l ordre, à inscrire ici |
| 20261112418600 | M1.ba-02 | it.fails dat-05 : segments datei_vorkommen en lignes (« = any(segmente) » croît avec le blob), relecture A.mig |
| 20261112418610 | M1.ba-02 | ln-02 : la GF juge les LN, interrupteur AUS chantier:ln_gf_pruefen (décision propriétaire 13:48Z), relecture A.mig |
| 20261112418620 | M1.ba-04 | pd-05 : garde serveur, pas de suppression d un projet avec avenants sans schreiben.nachtrag, interrupteur AUS projekte:loeschen-nur-mit-nachtrag, relecture A.mig |
| 20261112418630 | M1.ba-15 | G20, seconde Meldung = Ergänzung — m1/ba-15-g20-1112 @c8ee3dae5e, v4 option (a), md5 ee513c6809178a0e7d89a03cc19e9e91 confirmé, OUI A.mig + OUI fautes-serveur — ÉTAT : 36 (sortie du 35) | — RETIRÉ 04:10Z (jamais posé) → 20261113432270
| 20261112418640 | M1.ba-04 | FAUTE-ARBEITSUNFALL-01 : le juge des fichiers lit arbeitsunfaelle.foto_datei (file:unfall-* = lesen.verbandbuch ∪ auteur), sans réécrire 418460 — m1/fix-arbeitsunfall-01-1112, relecture A.mig avant pose — ÉTAT : réservé | — RETIRÉ 04:10Z (jamais posé) → 20261113432250
| 20261112418650 | M1 (SICHT-02, 8 types d'Antrag) | RÉSERVÉ par A.mig 21:19Z (M2), seulement si la tête de SICHT-02 contient une migration — train 36 |
| 20261112431240 | M2.fautes-serveur | cloche Kraftstoff-Geld bureau (glocke:kraftstoff_geld_buero, AUS) — numéro définitif A.mig 14:31Z, OUI aaa1c83c |
| 20261112401810 | M2.t-serveur | T18 voie C : rôle sicherung_robot — numéro définitif A.mig 14:31Z, OUI 33d42fe4, après 401800 v3 |
| 20261112431250 | M2.u-app3-a | fzteam, catalogue ansicht.fzteam (AUS fuhrpark:team_sicht) — branche a/u-app3-fzteam-1112 @d1466c91fc, OUI A.mig 0cd4993c — ÉTAT : 36 (sortie du 35 par chef-train) ; la RPC team_fahrzeuge_lesen aura son propre numéro |
| 20261112431300 | M2.chef-lib-a | T25 lot 1, deleted_at générée — a/t25-1112 @a789292b53, OUI A.mig 15314344 — ÉTAT : DANS LE 35, posée AVEC 431310 |
| 20261112431310 | M2.chef-lib-a | T25 v3, restauration en tours + confirmation — a/t25-1112 @a789292b53, OUI A.mig 7c9cd169 (5f6dc796 = NON) — ÉTAT : DANS LE 35 |
| 20261112431320 | M2.smart-f2 | G8 josan_gedaechtnis (AUS josan.gedaechtnis) — m2/josan-g8-1112 @a942a57c6b, OUI A.mig c1cc5905 — ÉTAT : DANS LE 35 |
| 20261112431330 | M2.fautes-serveur | gs0-d1, motif obligatoire (AUS kraftstoff:motiv_pflicht) — m2/motiv-pflicht-1112 @ee383af7ce, OUI A.mig 0048b964 — ÉTAT : DANS LE 35 |
| 20261112401820 | M2.t-serveur | T18, export par table (sicherung_export_plan/scheibe) — m2/t18-worker-1112 @60ca6b2679, OUI A.mig 1b46223b — ÉTAT : hors 35 (T18, après 401800 v3 + 401810), mesurer la durée en staging |
| 20261112431340 | M2.fautes-serveur | ketten-500 : dokumente_ketten_der_ids filtre avant dokumente_ma_wurzeln (AUS dokumente:ketten_filter_vorher) — m2/ketten-500-1112 @b068147008, OUI A.mig 10ea6f61 — ÉTAT : EXPRESS après le 35 (décision M2 17:26Z) |
| 20261112431350 | M2.smart-f4 | verlauf-lohn-verdeckt : event_log_select + 4 RPC verlauf (AUS verlauf:lohn_verdeckt) — m2/verlauf-lohn-verdeckt-1112, @79026ca38a, md5 984850e4 — ÉTAT : OUI A.mig 17:41Z ; EXPRESS après 431340 ; sonde express v2 a/mig-1111 @9e1cc8920a |
| 20261112431360 | A.chef-uniques | T38 tabellen_klassen : audit_kette = system, pruefer_zugang = betrieb (insert on conflict, aucun objet de schéma) — modèle a/chef-uniques-t38-klassen-1112 @2b557e28f1 (était numérotée 431340 par erreur, md5 à recalculer) — train 36, avec T38 R10/R16 ; attribué par A.mig 19:30Z | — RETIRÉ 05:06Z (jamais posé) → 20261113432340
| 20261112431370 | A.chef-uniques-a (w460) | idempotence de wocheArchivieren — RENDU 21:55Z : pas de migration (correctif client @e5ce9728b7, le serveur 431150 dédoublonne déjà) — NUMÉRO LIBÉRÉ, ne pas réutiliser |
| 20261112431380 | RETIRÉ 13.11 06:41Z → 20261113432390 (M3.team37) | koepfe P1 : dokumente_kopf_zeile.beteiligt (GENERATED STORED) + dokumente_kopf_beteiligt_schluessel(jsonb) — m2/koepfe-schluessel-1112 @1558fb8f69, md5 af6f5f93 — train 36, pose CONDITIONNELLE (M2), AVANT 431390 ; attribué par A.mig 18:30Z |
| 20261112431390 | RETIRÉ 13.11 06:41Z → 20261113432400 (M3.team37) | koepfe P1 : interrupteur dokumente:ma_beteiligt_schluessel (AUS), dokumente_ma_wurzeln_schluessel + corps koepfe_lesen (171000) et ketten_der_ids (431340) — même branche, md5 d1e30d60 — APRÈS 431340 et 431380 ; attribué par A.mig 18:30Z |
| 20261112431500 | M2.chef-serveur-2 | permis TL/EL : classe et validité sans numéro ni coûts (AUS fuhrpark:fuehrerschein_tl_el, bascule = interrupteur + fuhrpark_fs_anwenden()) — m2/fuehrerschein-tl-el-1112 @6a8573109e, OUI A.mig f166500f (v3, 17:54Z ; remplace f0f8a4c5) (l'étage 1 fefebc6e de m2/fuehrerschein-maske-1112 est REMPLACÉ, jamais posé) — ÉTAT : 36, après le GO du propriétaire | — 03:50Z A.mig : v3 ABANDONNÉE (droit par nom de rôle, refus M2), jamais posée ; numéro RETIRÉ, ne pas réutiliser ; la v4 prend 20261113432210 |
| 20261111429910 | M2.chef-serveur-2 | G10, masque du Fixgehalt dans le Verlauf — m2/zero-g10-verlauf-maske-1111 @02e5d83bde — ÉTAT : NON POSÉE ; archivée si 431350 AN couvre le Fixgehalt, sinon réécrite sur 431350 au 36 (décision M2 17:07Z) |
| (pas de numéro propre) | M2.fautes-serveur | m2/ketten-einmal-1112 @83c1d65613, fichier …_wurzeln_einmal.sql, ÉGALEMENT numéroté 20261112431340 (md5 3c1d8c4a) — ÉTAT : MISE DE CÔTÉ, NE JAMAIS POSER (le 431340 valide est le filtre 10ea6f61 de m2/ketten-500-1112) ; si elle revient, nouveau numéro à demander (PAS 431350, pris) |
| 20261112431400 | M2.s-paie | FAUTE-lohn-05 : déclencheur BEFORE INSERT/UPDATE sur app_state (key state:zeitbefunde), refus 42501 des korrekturen art=abrechnung sans droit de décompte (AUS lohn:abrechnung_nur_lohn) — m2/fix-lohn-05-1112 (provisoire 432999 @8adc497241, À RENOMMER) — train 36 ; attribué par A.mig 21:55Z ; relecture A.mig |
| 20261112431410 | M2.smart-f4 (auteur de 431350) | verlauf:lohn_verdeckt v2 : verlauf_lohn_maske_anwenden() lit la fin de ligne du corps en place (la prod a event_log_partition_anlegen en CRLF, l'allumage de 431350 lèverait P0001) — proposition A.mig travail/a-mig/…431410…PROPOSITION.sql md5 dde45bb1 — train 36 si prête avant 23:45Z, sinon 37 ; ALLUMAGE de verlauf:lohn_verdeckt INTERDIT avant sa pose ; attribué par A.mig 23:20Z |
| 20261112431420 | M2.chef-serveur-2 | ketten une fois : dokumente_ketten_der_ids sous dokumente:ketten_filter_vorher=ein appelle dokumente_ma_wurzeln UNE fois (AUS = corps 431340 mot pour mot) — m2/ketten-einmal-vorher-1112 @729bd30a60 (fichier provisoire 431345 md5 e2f3056c, À RENOMMER) — APRÈS 431340 ; train 36 ; OUI A.mig 23:22Z ; koepfe 431390 devra repartir de ce corps |
| 20261113431430 | M2.s-wagons37b | T40 voie (B) étape 6 : pg_cron 30 min + pg_net vers edge ks-schaetz-waechter, HMAC (secret en vault), seulement si read_from kraftstoff:alarm_server = an (AUS) — train 37 ; attribué par A.mig 03:34Z ; relecture A.mig avant fusion |
| 20261113431440 | M2.s-lib37 | file:* sans référence → auteur + Admin/GF : app_state_datei_waise_urteil + greffe app_state_lese_rest_urteil/app_state_lesbar, AUS read_from app_state.datei_waise_eng — train 37 ; attribué par A.mig 03:34Z ; relecture A.mig |
| 20261113431450 | — | RETIRÉ 03:50Z avant tout fichier (t03 passe à 20261113432200, au-dessus des poses du 36) |
| 20261113432200 | RETIRÉ 15:09Z (A.mig, …7ux2) : jamais posé ; sous les poses du 37 → t03 v2 passe à 20261113432590 — M1.ba-18 (porteur t03) | T03 state:unterkunft_probleme, clé NEUVE : corps de 418420 sans changement + UN bloc final app_state_lesematrix (state:unterkunft_probleme → schreiben.unterkunft, scharf) ; droits nés avec la clé (b) ; manifeste : clé ausstehend 20261112418420 renommée 20261113432200 — train 37 ; attribué par A.mig 03:50Z ; relecture A.mig |
| 20261113432210 | RETIRÉ 15:15Z (sous les poses du 37 ; OUI chef-38 …gbpj) → 20261113432600 — M2.s-wagons37a | 431500 v4 permis TL/EL : 13 lignes role_permissions par insert simple on conflict do nothing, fuhrpark_fs_rechte_ergaenzen() supprimée, fuhrpark_fs_anwenden() sans recalcul de droit (AUS fuhrpark:fuehrerschein_tl_el) — train 37 ; attribué par A.mig 03:50Z ; relecture A.mig |
| 20261113432220 | M2.a2-plan | FAUTE-A2-plan-02/04 : create or replace arbzg_tag_befund(uuid,date) (durée = brut − pause légale ; pas de repos entre deux services du même jour), derrière planung:arbzg_streng (AUS) — m2/a2-plan-fix-1113 — train 37 ; attribué par A.mig 03:50Z ; relecture A.mig |
| 20261113432230 | M1.ba-12 | T04 Kraftstoff MA (ex 20261112418410, corps inchangé, git mv) — m1/ba-12-t04-t37-1112 — train 37 ; attribué par A.mig 04:10Z ; relecture A.mig |
| 20261113432240 | M1.ba-19 | T01 Arbeitsunfall v2 (ex 20261112418460, corps inchangé) — m1/ba-19-arbeitsunfall-v2-1113 — train 37 ; AVANT 432250 ; attribué par A.mig 04:10Z ; relecture A.mig |
| 20261113432250 | M1.ba-19 | FAUTE-ARBEITSUNFALL-01 (ex 20261112418640, corps inchangé) — APRÈS 432240 — train 37 ; attribué par A.mig 04:10Z ; relecture A.mig |
| 20261113432260 | M1.ba-20 | T48 Bautagebuch v2 (ex 20261112418470, corps inchangé) — m1/ba-20-t48-v2-1113 — train 37 ; attribué par A.mig 04:10Z ; relecture A.mig |
| 20261113432270 | M1.ba-20 | G20 seconde Meldung (ex 20261112418630, corps inchangé) — m1/ba-15-g20-1112 — train 37 ; attribué par A.mig 04:10Z ; relecture A.mig |
| 20261113432280 | M2.a2-sql | M-1 FAUTE-A2-sql-03/04 Büro ancien mois : buero_monat_offen/buero_freigabe_frei + aide buero_alter_monat_sperre_an (AUS buero:alter_monat_sperre) — m2/a2-sql-fix-1113 — train 37 (433100 proposé, non retenu) ; attribué par A.mig 04:10Z ; relecture A.mig |
| 20261113432290 | M2.a2-sql | M-2 FAUTE-A2-sql-05 smart_relais profils secondaires : smart_relais_beantworten/lage + aide smart_relais_meine_profile (AUS smart.staffelstab_lage) — train 37 (433110 proposé, non retenu) ; attribué par A.mig 04:10Z ; relecture A.mig |
| 20261113432300 | M2.a2-partiels | FAUTE-A2-partiels-06 : part state:dokumente kontrolle_vorbereiten (recht sonder.kontrolle_vorbereiten), sous l interrupteur de règle comme 432110 — APRÈS 432110 — train 37 ; attribué par A.mig 04:10Z ; relecture A.mig |
| 20261113432310 | M2.s-secu37 | T24 notification_upsert_gruppe (ex 20261112402170, jamais posée, sortie du 35 par ec0f28b05c ; corps inchangé md5 2f45ca63, git mv) — m2/t24-37-1113 — train 37 ; attribué par A.mig 04:25Z ; relecture A.mig |
| 20261113432320 | M1.ba-13 (reprise ba-02) | t06 Urlaub accordé raccourcir/annuler (ex 20261112418450, OUI A.mig garde AVANT 9a35e59a / APRÈS 4d87fd43 ; corps md5 8c131fc3 inchangé, git mv) — m1/ba-02-train37-1113 @7f38fdf8fc — train 37 ; attribué par A.mig 04:43Z ; relecture A.mig |
| 20261113432330 | M1.ba-13 (reprise ba-16) | T02 Schaden sur tout véhicule (ex 20261112418480, corps md5 86c67376 inchangé, git mv) — m1/t02-1112 @03f8b15442 — train 37 ; attribué par A.mig 04:43Z ; relecture A.mig (T02 = porte neuve sans chaîne Gate Sweep : point du propriétaire, ne pas trancher) |
| 20261113432340 | M1.ba-19 | T38/R16 option (a) (décision M1 05:05Z) : tabellen_klassen audit_kette + pruefer_zugang = system ; restauration T25 (431310, create or replace, sans réécrire 431310) + maillon « reprise » dans audit_kette — m1/ba-19-t38r16-1113 — ex réserve 431360 ; attribué par A.mig 05:06Z ; relecture A.mig avant pose |
| 20261113432350 | M1.ba-24 | state:fileindex filtré pour les Dispo (AUS neuf), APRÈS 431440, sans redéfinir app_state_lesbar — m1/ba-24-fileindex-dispo-37-1113 — train 37 ; attribué par A.mig 05:45Z ; relecture A.mig |
| 20261113432360 | M2.a2-droits | stundenlohn de mitarbeiter_entfernt masqué au serveur (verlauf_details_maske + verlauf_direkt_verdeckt, depuis 304000/304200) — train 37 ; attribué par A.mig 05:45Z ; relecture A.mig |
| 20261113432370 | M1.ba-22 | T07 Bußgeld : app_state_schreibmatrix state:lohnabzug_fuhrpark → lohn (clé neuve, OUI M1 05:52Z) — m1/ba-22-T07-37-1113 — train 37 ; attribué par A.mig 05:58Z ; relecture A.mig |
| 20261113432380 | M1.ba-19 | T38 R2 sceau « purge » : s2_aufbewahrung_purgen (create or replace) + maillon audit_kette art 'purge' — après 432340 — train 37 ou 38 selon M1 ; attribué par A.mig 06:30Z ; relecture A.mig avant pose (fonction neuve éventuelle : REVOKE public, anon + banc anon 42501) |
| 20261113432390 | M3.team37 | koepfe P1 : ex 20261112431380 (RETIRÉ), colonne générée dokumente_kopf_zeile.beteiligt + dokumente_kopf_beteiligt_schluessel(jsonb), corps md5 af6f5f93 INCHANGÉ (git mv) — m3/koepfe-p1-37-1113 — train 37, pose CONDITIONNELLE (koepfe_lesen > 150 ms, mesure M1), AVANT 432400 ; attribué par A.mig 06:41Z ; relecture A.mig |
| 20261113432400 | M3.team37 | koepfe P1 v2 : ex 20261112431390 (RETIRÉ) / provisoire 432990 ; interrupteur dokumente:ma_beteiligt_schluessel (AUS), dokumente_ma_wurzeln_schluessel, koepfe_lesen sur 171000, ketten_der_ids sur le corps 431420 mot pour mot sous AUS — APRÈS 432390 — train 37, CONDITIONNELLE ; attribué par A.mig 06:41Z ; relecture A.mig |
| 20261113432410 | M1.a3-sql | A3-a3-sql-01 : fahrzeuge.notiz/daten sous interrupteur fuhrpark:fahrzeug_notiz_eng (AUS), déclencheur sur app_config, 2 fonctions DEFINER sans grant — m1/a3-sql-fix-1113 — train 37 ou 38 selon M1 ; attribué par A.mig 06:41Z ; relecture A.mig avant OUI |
| 20261113432420 | M2.a2-sql | mineures audit SQL 1/11 : a2m_buero_tag_storniert (11) — m2/a2-sql-mineurs-1113 (part de m2/a2-sql-fix-1113 @0bba6453ff) — ordre de pose = ordre des numéros ; attribué par A.mig 06:41Z ; relecture A.mig |
| 20261113432430 | M2.a2-sql | mineures audit SQL 2/11 : a2m_smart_mineurs (12-14) — m2/a2-sql-mineurs-1113 (part de m2/a2-sql-fix-1113 @0bba6453ff) — ordre de pose = ordre des numéros ; attribué par A.mig 06:41Z ; relecture A.mig |
| 20261113432440 | M2.a2-sql | mineures audit SQL 3/11 : a2m_josan_zweitprofile (15) — m2/a2-sql-mineurs-1113 (part de m2/a2-sql-fix-1113 @0bba6453ff) — ordre de pose = ordre des numéros ; attribué par A.mig 06:41Z ; relecture A.mig |
| 20261113432450 | M2.a2-sql | mineures audit SQL 4/11 : a2m_notification_upsert (16-17) — m2/a2-sql-mineurs-1113 (part de m2/a2-sql-fix-1113 @0bba6453ff) — ordre de pose = ordre des numéros ; attribué par A.mig 06:41Z ; relecture A.mig |
| 20261113432460 | M2.a2-sql | mineures audit SQL 5/11 : a2m_uk_glocke_ma (18) — m2/a2-sql-mineurs-1113 (part de m2/a2-sql-fix-1113 @0bba6453ff) — ordre de pose = ordre des numéros ; attribué par A.mig 06:41Z ; relecture A.mig |
| 20261113432470 | M2.a2-sql | mineures audit SQL 6/11 : a2m_reprise_mineurs (19-22, 09, 10) — m2/a2-sql-mineurs-1113 (part de m2/a2-sql-fix-1113 @0bba6453ff) — ordre de pose = ordre des numéros ; attribué par A.mig 06:41Z ; relecture A.mig |
| 20261113432480 | M2.a2-sql | mineures audit SQL 7/11 : a2m_rechnung_zuordnen (06) — m2/a2-sql-mineurs-1113 (part de m2/a2-sql-fix-1113 @0bba6453ff) — ordre de pose = ordre des numéros ; attribué par A.mig 06:41Z ; relecture A.mig |
| 20261113432490 | M2.a2-sql | mineures audit SQL 8/11 : a2m_uebernahme_rueckgabe (07-08) — m2/a2-sql-mineurs-1113 (part de m2/a2-sql-fix-1113 @0bba6453ff) — ordre de pose = ordre des numéros ; attribué par A.mig 06:41Z ; relecture A.mig |
| 20261113432500 | M2.a2-sql | mineures audit SQL 9/11 : a2m_kvs_mineurs (23-26, 28) — m2/a2-sql-mineurs-1113 (part de m2/a2-sql-fix-1113 @0bba6453ff) — ordre de pose = ordre des numéros ; attribué par A.mig 06:41Z ; relecture A.mig |
| 20261113432510 | NON UTILISÉ (F4 déjà fermé en prod, …po60) — M2.a2-sql | mineures audit SQL 10/11 : a2m_ausgangsdokumente_lesen (27, sous interrupteur AUS neuf) — m2/a2-sql-mineurs-1113 (part de m2/a2-sql-fix-1113 @0bba6453ff) — ordre de pose = ordre des numéros ; attribué par A.mig 06:41Z ; relecture A.mig |
| 20261113432520 | M2.a2-sql | mineures audit SQL 11/11 : a2m_plan_woche_archiv_garde (29) — m2/a2-sql-mineurs-1113 (part de m2/a2-sql-fix-1113 @0bba6453ff) — ordre de pose = ordre des numéros ; attribué par A.mig 06:41Z ; relecture A.mig |
| 20261113432530 | M2.s-maplan37 | TRAIN 38 : torWache/MA, greffe app_state_schreibbar sous AUS ma_schreiben_nur_regel — OUI A.mig 09:48Z sur md5 592c14a6 @c35045cfbb (4 bis : NOTICE au lieu d EXCEPTION hors S1) ; relecture A.mig |
| 20261113432540 | M2.s-droits37 | TRAIN 38 : FAUTE-A2-droits-03 partie 2 — texte seul de rechte_katalog sonder.verdienst_eigen (« ohne Wirkung »), nom : 20261113432540_m2_verdienst_eigen_ohne_wirkung.sql — m2/s-droits03b-38-1113 ; attribué par A.mig 09:31Z ; relecture A.mig : OUI final 09:38Z, md5 edb334ce @124cebf467 |
| 20261113432560 | M1.a3-sql | TRAIN 37 (après le GEL, décision M1 10:33Z) : 20261113432560_pt409_konto_gedaechtnis.sql — create or replace smart_konto_schreiben + josan_gedaechtnis_schreiben, collision 40001 → PT409 ; après 431320 ; 420800 (38) donne le même corps 706a199b ; OUI A.mig 10:33Z md5 44a27667 @f5ee3d7c8b ; FILE-37 v9 |
| 20261113432570 | M3.gf38 | TRAIN 38 : 20261113432570_gf38_leitlinien_schreibmatrix.sql — clé state:gfleitlinien (bereich leitlinien) dans app_state_schreibmatrix + droit schreiben.leitlinien standard [master, chefin] ; aucun droit retiré, aucune table neuve (accord M1 …pr6g) ; attribué par A.mig 11:21Z ; OUI migration A.mig 11:37Z md5 cc69f36d @fac4b88736 (bancs d inventaire : décision M1) |
| 20261113432580 | M1.ba-22 (b1 ⑥) | TRAIN 38 : 20261113432580_m2_ma_zellen_index.sql (ex 431160, jamais posée ; git mv + 2 classes system) ; OUI A.mig 12:41Z md5 f8aec8da @52baf46a16 |
| 20261113432590 | M1.ba-18 | TRAIN 38 : t03 v2, ex 20261113432200 (jamais posée), corps md5 7834f9f3 INCHANGÉ (git mv), clé du manifeste renommée, vergleich 0 ; AVANT 432210 v4 (greffe app_state_ma_projektion, motif « else null end; ») ; attribué par A.mig 15:09Z ; OUI A.mig 15:15Z md5 7834f9f3 @5beb0fe3f2 (manifeste : clé seule, vergleich 0) |
| 20261113432600 | M2.s-wagons37a | TRAIN 38 : 431500 v4 permis TL/EL, ex 20261113432210 (jamais posée), corps INCHANGÉ (git mv) ; posée APRÈS 432590 t03 (greffe app_state_ma_projektion, motif « else null end; ») ; décision chef-38 …gbpj ; attribué par A.mig 15:15Z ; OUI A.mig 15:59Z md5 31dbb23f (= OUI …ztrj) @09a60ecfa3, tête @8e52233705 (manifeste : clé seule) |
| 20261113432610 | M2.s-wagons37b | HOTFIX express ArbZG GF (après la prod du 37, ordre M4 …ld01) : 2 fonctions NEUVES arbzg_ausnahme_setzen_ref(text,date,text,text) et arbzg_ausnahmen_tage(date,date), security definer, REVOKE public, anon + banc anon 42501, banc PGlite ; rien réécrit ; attribué par A.mig 16:25Z (…kvga) ; OUI FINAL A.mig 16:33Z md5 d91d829a @636abf1f21 (condition …ld2n faite) ; sondes a/mig-1111 @65ea9b6714 |
| 20261113432620 | M3.gf38 | TRAIN 38 : ligne app_state_lese_rest (state:gfleitlinien, '*') pour AUS-06 (décision ba-24 …v29v) ; une instruction, rejouable, garde to_regclass, on conflict (muster) do nothing, aucun DELETE ; APRÈS 432570 ; attribué par A.mig 16:36Z (…51qk) ; OUI sur le contenu, OUI final sur md5 |
