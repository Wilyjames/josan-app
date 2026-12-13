# STATUT LIVE de M3 — pour la relève (tenu à jour par M3 actif)
- 03:33Z prod b88932a8d1 : onglet Lexoffice Kraftstoff, clé AN, cmp IDENTIQUE.
- 02:47Z prod a90f299e51 : Ersatzliste masquée, Postfach LN premium + onglet Projekte, LN envoyé fait foi — 3 clés AN, cmp IDENTIQUE.
- 23:53Z dispo:g_projektnr_1211 AN prod (c09a5b870c) ; KW51 réimportée, pnr G0115130xx sur les 4 projets ; Testmail LN OK.
- 22:31Z Projets Offenbach reliés à leurs Baustellen (prod), KW51 146/180 Einsätze sur projet, cmp IDENTIQUE.
- 18:03Z KW51 posée en prod (28 Kästen/132 Schichten, 5 fiches), cmp IDENTIQUE, 0 erreur client.

Dernière mise à jour : 20261207T063045Z (M3, ex-relève).
Rôle : M3 = ex-relève (nouveau compte) pose et allume depuis le signal « Reprend » de la propriétaire (04:49Z). L ancien compte est prié de couper son contrôle et de basculer.
Référence complète : travail/M3/PASSATION-1207.md (règles, outils, détails A–D). Kit de la relève : travail/M3/RELEVE/00-LIRE-EN-PREMIER.md. Au signal, M3 actif écrit inbox/RELEVE/<date>-M3-BASCULE.md.

## Prod
- Front **ea13d86761** (B posé 06:25Z, C 05:25Z) · dernière migration **20261206110300** · verrou **LIBRE** · jumeau v5, testmodus false (lu 04:48Z) · cmp paie IDENTIQUE.
- cmp paie attendu : prod f967c8e8…, staging 988ef557….

## Décisions récentes (07.12)
- Oui de la propriétaire : chantier profil lots 1 et 2 (ne pas redemander) ; Team & Rollen ; AbrufVorschlaege. Argent ≤ 1.
- 4 points profil répondus (inbox/PROFIL/20261207T033301Z-M3-reponses-proprietaire.md).

## Travaux en cours
| # | Travail | État | Prochaine étape | Qui |
|---|---------|------|-----------------|-----|
| A | Profil lot 1 (profil/lot1-1206, clé netz:profil_empfang_1206, mig 20261206120500) | code fini fcd9ff8d24 ; suite UTC 2/6 tranches faites (rouges préexistants selon PROFIL), 3/6 en cours, Berlin à faire (inbox/M3/20261207T035659Z-PROFIL-STATUT-EXACT-lots-1-2.md) | « prêt pour M3 » → revue locale → bancs → staging → prod → clé | PROFIL-DEV puis M3 |
| A2 | Profil lot 2 (parties parallèles ; Urlaub TL, Rechnung schreiben LN+PM) | plan écrit, code pas commencé | après lot 1 | PROFIL-DEV |
| B | Team & Rollen « Lädt … » | **EN PROD 06:25Z** (ea13d86761, RX-B GO, cmp IDENTIQUE, +5 propre) | tickets : phrase d erreur de l ancien profil sous liste vide (setKontenFehler("") quand la liste sort du cache) ; garde de clé à la réception de loadKonten | M3 |
| C | AbrufVorschlaege sans « nicht gelesen » | **EN PROD 05:25Z** (f97ffc1f7e, cmp IDENTIQUE, +5 propre) | rien | M3 |
| D | Contrôle 3 h | actif (trig ancien compte, 59 */3) | — | M3 |

## Journal court (le plus récent en bas)
- 03:33Z réponses de la propriétaire enregistrées, transmises à PROFIL.
- 03:45Z oui de la propriétaire pour lots profil 1 et 2.
- 03:50Z l'autre compte s'est annoncé (REPRISE-M3) ; 03:5xZ ordre de la propriétaire : il observe seulement → M3 reste actif, contrôle réactivé.
- 0356Z B et C lancés en local (W-B, W-C) ; PROFIL-DEV informé que M3 reste actif.
- 0359Z contrôle 3 h : prod 8de12a0ec2, verrou LIBRE, jumeau v5 testmodus false.
- 0414Z C fini (a6802e915c, poussé) ; relecture RX-C lancée. PASSE-COMPLET-1207.md livré à la relève (inbox/RELEVE/).
- 0419Z RX-C : GO sur a6802e915c ; M3 retient 2 remarques (miroir, Erneut laden) → 2e commit W-C. Kit relève écrit (travail/M3/RELEVE/).
- 0422Z lot 1 profil : relecture locale RX-P1 lancée sur fcd9ff8d24 sans attendre la fin de la suite (décision M3, DECISIONS-M40) ; pose dès GO.
- 0437Z C : 2e commit f97ffc1f7e poussé, relecture RX-C2 lancée. Prompt de la relève mis à jour (travail/M3/RELEVE/PROMPT-RELEVE.md).
- 0440Z C : RX-C2 GO sur f97ffc1f7e → prêt ; pose avec W-B.
- 04:49Z REPRISE par M3 (ex-relève) : verrou LIBRE, prod 8de12a0ec2, mig 20261206110300, jumeau v5 testmodus false (lu 04:48Z). Branches vérifiées : m3/abruf-pose-1207 f97ffc1f7e, profil/lot1-1206 fcd9ff8d24 ; kontoview non poussée.
- 05:30Z C POSÉ en prod (f97ffc1f7e) par M3 (ex-relève) : cmp IDENTIQUE staging et prod, carte 1429 inchangée, +5 propre. Verrou LIBRE. Restent : B (Team & Rollen, agent Opus en cours), A (lot 1 profil, relecture Opus en cours).
- 06:30Z B POSÉ en prod (ea13d86761) : RX-B GO, cmp IDENTIQUE staging et prod, carte 1429 inchangée, +5 propre. Verrou LIBRE. Lot 1 profil : RX-P1 GO (non bloquants : garde Lohn positionnelle, repli profil vide client/serveur, ORAKEL à retirer) ; pose clé AUS à préparer sur une branche qui contient ea13d86761 ; PROFIL-DEV prévenu (inbox/PROFIL, lot 2 go).
- 06:50Z contrôle 3 h M3 : prod ea13d86761 (B 06:25Z, C 05:25Z), verrou LIBRE, jumeau v5 testmodus false (lu read only), dernière migration 20261206110300 ; aucun message neuf de PROFIL-DEV ni de l ancien M3 ; bancs du lot 1 profil (m3/profil-pose-1207 bdf5f78bde) en cours, pose clé AUS ensuite.
- 07:30Z REPRISE M3 (prompt 0730, ce compte) : état vérifié conforme (verrou LIBRE, prod ea13d86761, mig 20261206110300, jumeau v5 testmodus false). Suite : lot 1 profil bdf5f78bde (rejeu des 3 rouges, puis pose clé AUS).
- 07:36Z lot 1 profil : 3 rouges rejoués seuls — R2 vert seul (vitesse sous charge), ③ vert, ⑦ rouge identique sur prod nue (préexistant). VERROU PRIS.
- 07:40Z lot 1 : migration staging 07:36:46Z, cmp staging IDENTIQUE 988ef557… ; cmp prod AVANT IDENTIQUE f967c8e8… ; migration prod au créneau 07:47Z (en fond). Lot 2 : fenêtre M3-P2 lancée (m3/profil-lot2-1207, constats (a)(b) inclus).
- 07:42Z contre-ordre de la propriétaire « fais tout ici » : fenêtre cloud M3-P2 arrêtée et archivée (rien poussé) ; lot 2 confié à une développeuse LOCALE Opus dans la session M3, worktree /home/user/wt-p2, branche m3/profil-lot2-1207 (même brief, (a) et (b) inclus).
- 08:02Z LOT 1 PROFIL EN PROD : migration 07:47Z, front bdf5f78bde 07:54Z, clé netz:profil_empfang_1206 AN 07:59Z ; cmp IDENTIQUE partout, carte inchangée, smoke 0/0, err24 0. Verrou LIBRE. Lot 2 : M3-P2 locale en cours.
- 08:24Z prompt de reprise tenu à jour : travail/M3/PROMPT-REPRISE-M3.md (remplace PROMPT-REPRISE-M3-1207-0730).
- 08:56Z HOTFIX urgent (propriétaire) : sélecteur Baustelle du Baustellen-Postfach qui déborde au téléphone ; correctrice locale HF-PW sur m3/hotfix-postfach-wahl-1207 (base bdf5f78bde). Lot 2 : bancs et relecture en cours.
- 09:07Z contrôle 3 h M3 : prod bdf5f78bde (lot 1 profil, clé netz:profil_empfang_1206 AN), verrou LIBRE, jumeau v5 testmodus false, dernière migration 20261206120500 (read only) ; aucun message neuf. Lot 2 : m3/profil-lot2-1207 d8679bfcaa poussée, bancs + relecture RX-P2 en cours. Hotfix Postfach : HF-PW en cours (wt-hf, pas encore de commit).
- 09:23Z HOTFIX Postfach PRÊT 5d670fb1a2 (captures relues M3 OK ; dernier point : hauteur ≥ 44 px à une ligne, mesure en cours). Lot 2 PRÊT d8679bfcaa (157 fichiers UTC/Berlin, seul rouge ⑦ préexistant) ; relecture RX-P2 en cours.
- 09:23Z RX-P2 GO d8679bfcaa (constats à suivre seulement) ; prod read only : 0 étape à profil sur 251. VERROU PRIS (hotfix + lot 2).
- 09:34Z lot 2 : migration 20261207070500 staging 09:23:56Z / prod 09:32:08Z, cmp IDENTIQUE ; HF OK 08ca96387d ; pose m3/profil2-pose-1207 4de960805e (lot 2 + hotfix) 165/165 UTC/Berlin ; front hotfix staging en cours.
- 09:45Z HOTFIX Postfach EN PROD (08ca96387d, 09:40Z, cmp IDENTIQUE, +5 propre). Lot 2 : migration posée, front staging OK, front prod en cours.
- 09:53Z LOT 2 PROFIL EN PROD (4de960805e = lot 2 + hotfix) et clé netz:profil_teile_1206 AN 09:48Z ; cmp IDENTIQUE partout, carte 1431 / ad6634162b5c, smoke 0/0, +5 propre. Verrou LIBRE.
- 09:56Z lot 3 Profil-Verteilung v2 lancé (M3-P3 locale, m3/profil-verteilung-1207 depuis 4de960805e) : proposition appliquée en un geste par la propriétaire, clé netz:profil_verteilung_1207.
- 10:19Z lot 3 : m3/profil-verteilung-1207 bda1661b56 poussée (proposition, migration 20261207120700, carte, fiche, bancs) ; bancs en cours ; relecture RX-P3 lancée.
- 10:56Z lot 3 : tête 9bdfc74958 (listes de migrations des bancs voisins) ; bancs M3-P3 et relecture RX-P3 en cours ; verrou LIBRE.
- 10:57Z lot 3 : P3 PRÊT 9bdfc74958 (243 applicables, 9 nicht anwendbar, Berlin 205/205, UTC rouges expliqués) ; captures relues M3 OK ; RX-P3 en cours.
- 10:57Z lot 3 : RX-P3 NON (B1 reprise en chaîne impossible) ; correctif demandé à M3-P3, puis relecture du delta.
- 11:03Z HOTFIX Tank (adresse de la Baustelle) : HF-TA locale sur m3/hotfix-tank-adresse-1207 (base 4de960805e). Lot 3 : correctif B1 en cours chez M3-P3.
- 19:39Z REPRISE TOTALE par ce compte (ordre de la propriétaire : l'autre compte ne travaille plus). Lot 3 : RX-P3 delta B1 GO sur ebfa8211d7 ; bancs UTC/Berlin en cours (wt-p3). Hotfix Tank : correctif ce compte (wt-tank, adressPruefung.js : seule la dernière vérification d'adresse compte + le bouton Baustelle revérifie), banc rouge 4/4 sur prod, bancs + relecture Opus en cours. Diagnostics lecture seule lancés : Tankbelege upload, mail/LN Offenbach/invitations, Unterkunft←Einsatztabelle. Verrou LIBRE.
- 20:19Z LOT 3 + HOTFIX TANK ADRESSE EN PROD : aedde2f694 (front 20:08Z), migration 20261207120700 (19:52Z), clé netz:profil_verteilung_1207 AN 20:13Z ; cmp IDENTIQUE staging/prod, carte 1432 fd26ec888ad1, smoke 0/0, +5 propre, err 0. Verrou LIBRE. En cours : correctrices Tankbelege (ui, datei) et choix de Schicht.
- 20:40Z Übernehmen fait par la propriétaire : version 1 (243 éléments, stand e8c7b139…). Prod : 53 Abläufe / 252 étapes — 214 à un profil, 29 partagées (teile), 9 sans attribution (nicht anwendbar). cmp paie prod IDENTIQUE f967c8e8… après le geste. Audit des 53 circuits lancé (6 agents Opus, lecture seule, par domaine).
- 22:45Z KRAFTSTOFF EN PROD f198caa10f (22:37Z) : choix de Schicht (impasse Schicht passée, boucle ①→⑤→①, Gilt bis), Tankbelege écran (envoi pendant préparation, fichier refusé, réseau faible), Tankbelege fichiers (sha sans retéléchargement, DateiLink nicht lesbar, file hors ligne). cmp IDENTIQUE, carte inchangée, +5 propre. Verrou LIBRE. Prêt à poser ensuite : socle serveur m3/netz-schritt-profil-1207 27308a39eb (migration 20261207210500, clé netz:schritt_profil_1207, RX GO) avec le socle écran (en cours).
- 23:33Z SOCLE DU JUMEAU EN PROD 426dd05961 et clés AN (23:30Z) : membres du profil voient/closent les étapes du Netz (teile par partie, relais à la dernière), profil secondaire voit et relaie ses étapes (aussi dans Meine Aufgaben), Anlass + « Wo? » dans la tâche. cmp IDENTIQUE, carte 1434 d9607986a453. Ticket : tb-ersatz ⑪ rouge préexistant (App.jsx de la pose B). En cours : Profil-Verteilung v3 (m3/profil-verteilung-v3-1208).
- 00:30Z PROFIL-VERTEILUNG v3 EN PROD c7856fce90 (00:25Z) : 20 éléments, 19 applicables au geste, material_verlust#4 gesperrt (garde Lohn). cmp IDENTIQUE. Verrou LIBRE. Attente du geste de la propriétaire.
- 01:48Z Übernehmen v3 fait par la propriétaire : version 2 (19). Prod : 252 étapes, 216 à profil, 29 teile, 7 sans attribution (Sicherungsplan 4 yeux + Lohn gardés). cmp IDENTIQUE. Vague suivante lancée (5 agents Opus, clés AUS) : iPhone 17 Pro Max (m3/ui-iphone17-1208), LN Offenbach signaux + registre RE pour lnb (m3/ln-offenbach-signal-1208), Unterkunft D1/D2/D3/D5/S1 (m3/unterkunft-plan-1208), faits de fin + relances teile (m3/netz-ende-fakten-1208), Nachtrag terrain (m3/nachtrag-terrain-1208).
- 02:01Z Audits rendus : LN (25 constats ; en prod toutes les clés LN AN → C1 numéro jamais repris et C7 facture refusée pour LN numérique/Büro LIVE ; ln_mail_versand = 0 envoi malgré clés AN + cron), Fuhrpark/Material/Kraftstoff (3 bloquants dont retenue Bußgeld non relue, 19 gênants), MA (Reklamation avec pièce perdue, Tausch semaine courante seule, submit sans verdict). Correctrices Opus lancées (clés AUS pour le visible) : m3/ln-audit-fix-1208, m3/fuhrpark-audit-fix-1208, m3/ma-audit-fix-1208 (arbitrage App.jsx : submit, décision Abwesenheit, MaAntraege, QR, Vorlage). Agente LN Offenbach chargée de la mise en service ln-mail (lecture seule). wt-b-pose retiré (propre, poussé).
- 02:11Z Ordre de la propriétaire : « ne me pose plus de question, tranche selon ton Vorschlag ». DÉCISIONS M3 :
  - material_verlust#4 → verwaltung (Lohn garde la décision sur la retenue).
  - ma:plan_pastille_n1_1121 → à allumer au prochain lot de clés (cmp avant/après).
  - Austritt (G8 Verwaltung) : accès conservé jusqu'à la fin du jour de sortie + lecture de la dernière Lohnabrechnung. À coder dans un lot ultérieur, sous clé.
  - LN « abgeleitet » (C8) : neutralisé par ln:vorbereitet_nur_auf_wunsch AN, aucun changement.
  - Plafond Brutto des retenues (Lohn n°17) : écrêter au disponible. Lot séparé sous clé, cmp obligatoire.
  - Lohn n°8/14/19/20 (touchent le calcul) : lot séparé, cmp avant/après, jamais mélangé.
  Correctrices lancées : dispo-verw-fix, verwaltung-konto-fix, lohn-audit-fix, zwilling-ma-erweitert, ln-digital-weg (bouton « digital » MA + données). Worktrees sparse sans docs/ (≈300 Mo chacun ; disque 6 Go libres).
- 05:22Z EN PROD : Unterkunft ↔ Einsatztabelle (m3/unterkunft-plan-1208 @de68a37eea). Migration 20261208010200 posée staging 04:50Z / prod 05:02Z ; front staging (smoke 0 erreur) puis prod 05:07Z ; revue Opus GO (points 2/3/4/5/7 corrigés). Comptage à blanc en prod (lecture seule, export effacé) : 1 dossier de suite, 0 cloche D5. Clé unterkunft:plan_kreis_1208 AN 05:15Z. cmp IDENTIQUE partout (prod f967c8e8…, staging 988ef557…). Reste D4 (compteur du menu, App.jsx). Note : l'i18n est allemand seulement depuis le 26.10 (décision propriétaire). MAX_ASSETS = 140, la borne est atteinte : à traiter au train suivant.

- 2026-12-08T06:55:26Z PROD train-1208b b27562e58a (B+C+UK) : staging+smoke OK, carte inchangée, cmp prod IDENTIQUE f967c8e8…, 0 erreur 0.1 h. En cours : dédoublonnage Vorgänge + Frist mindest 14 j (m3/fuhrpark-dedup-frist-1208), contrôle profil par profil.

- 2026-12-08T07:03:45Z FILE D'ATTENTE (20 agents max atteints) :
  1. Correctif ln-digital après revue : (b) abgeleitet sous une 2e clé ln:abgeleitet_zaehlt_nicht_1208 ; migration renumérotée 20261208025500 ; app_state_ma_json ; neuZuordnen ; puce/Wahl LNView ; pose : ln_ma_digital=aus AVANT la migration, hors heures.
  2. Revue indépendante m3/zwilling-ma-erweitert-1208 (66fd618c47) : AUS=base, droits, faux positifs « Ablauf nicht hinterlegt », build ≤140, CSS sombre.
  Revue ln-digital : pose AUS GO sous conditions C1-C3 ; AN NON avant séparation de (b).

- 2026-12-08T08:36:09Z ORDRE PROPRIÉTAIRE : rien livré éteint, tout allumé avec vérifications (bancs AN UTC+Berlin, CSS AN, comptage à blanc, cmp paie AN identique). Les refusées restent AUS. Règle : scratchpad/regle-allumage.md. EF : md5 prod ticken/ausfuehren = 070500 (vérifié).

- 2026-12-08T08:42:09Z ORDRE PROPRIÉTAIRE : revue indépendante SUPPRIMÉE (gaspillage). Pose dès que les portes automatiques passent : build ≤140, bancs AN UTC+Berlin, CSS, cmp paie AN identique, staging+smoke. Revues en cours arrêtées (zwma, dispo, modA). Machine saturée (4 cœurs, charge 23, 62 bancs en file) : moins d'agents en parallèle.

- 2026-12-08T08:53:15Z ALLUMÉ staging+prod : netz:lese_reprise_einmal_1123, perf:sichtbar_ruhe, perf:smart_ruhe_lesen_1119, perf:ma_katalog_marke_sofort. cmp staging 988ef557… IDENTIQUE, prod f967c8e8… IDENTIQUE. modA P1 corrigé par M3 (7048c97925, id trace « - »).

## 08.12 09:46Z — train-1208c2 EN PROD (4068f9bf5b)
- migrations 013200, 026000, 026100, 120000 : staging 09:24Z, prod 09:32Z.
- front staging 09:36Z, prod 09:45Z ; carte INCHANGÉE ; smoke 0 erreur ; cmp paie IDENTIQUE (staging 988ef557…, prod f967c8e8…).
- clés AN (staging+prod, cmp IDENTIQUE) : pflichten:audit_fix_modA_1208, netz:audit_fix_1208, doku:fix_gros2_1208, fuhrpark:audit_fix_1208, app:fix_tranche1/3/4_1208, projekte:fix_gros3_1208, glocke:noetig_1208 (cloche GF/TL/admin : badge max 1251→2, 165→2, 106→3 au comptage à blanc).
- EN ATTENTE : edges admin-accounts + ln-mail (déploiement refusé par le garde-fou de permission → propriétaire) ; donc verwaltung:konto_fix_1208 et ln:audit_fix_1208 restent AUS.
- train-1208d assemblé (f9dc165daf) : bancs en cours.

## 08.12 10:06Z — edges admin-accounts + ln-mail déployées (accord explicite de la propriétaire), staging puis prod ; clés verwaltung:konto_fix_1208 et ln:audit_fix_1208 AN ; cmp paie IDENTIQUE ; smoke 0 erreur. Train-1208c : 11/11 clés AN.

## 08.12 10:45Z — train-1208d EN PROD (ed20d1cc75)
- migrations prod 10:32Z : 010500, 011700, 014700, 020500, 021000, 021500, 022000, 023000, 025500 (après ln_ma_digital="aus" 10:19Z ; FOR UPDATE + version), 030000 (push glocke).
- front prod 10:41Z, carte INCHANGÉE, smoke 0, cmp IDENTIQUE.
- clés AN (cmp IDENTIQUE) : lohn:audit_fix_1208 (seule d'abord), ma:audit_fix_1208, stamm:fix_gros1_1208, ln:digital_ohne_dokument_zaehlt_nicht_1208, netz:ende_fakten/vorgang_eindeutig/frist_mindest/dossier_profil_aktuell/vorschlag_eindeutig_1208, zwilling:mein_profil_schritte/ma_erweitert_1208, projekte:nachtrag_terrain_1208, ui:iphone17_1208, glocke:push_noetig_1208 (GF 214→146 pushes/7 j), perf:stamm_ma_zeilen (A5).
- train-1208e (rognage Tankbeleg, aa6e8f8918) en cours ; edge lexoffice-tankbeleg : attend l'accord de la propriétaire.

## 08.12 11:00Z — train-1208e EN PROD (aa6e8f8918) : rognage Tankbeleg avant Lexoffice ; edge lexoffice-tankbeleg (--no-verify-jwt) staging+prod 10:54Z, accord de la propriétaire ; clé kraftstoff:beleg_zuschneiden_1208 AN ; cmp IDENTIQUE ; smoke 0.

## 08.12 12:14Z — EN PROD : projlv 78d753d8b2 (clé projekte:lv_db_1208 AN) puis train-1208f 494e532fb8 (rognage libre 8 poignées + 4 Ecken, une seule passe, statut Lexoffice frais ; clé kraftstoff:lexoffice_status_frisch_1208 AN). cmp IDENTIQUE, smoke 0. Disque plein 11:57Z → nettoyage worktrees fusionnés. Import des 4 LV en prod : SQL prêt (scratchpad/lv-db-prod), refusé par le garde-fou → accord de la propriétaire attendu.

## 08.12 12:44Z — lexda 4e584ef31b EN PROD : migration 032000 (staging+prod 12:32Z), edge lexoffice-tankbeleg (--no-verify-jwt) staging+prod, front prod 12:43Z, clé kraftstoff:lexoffice_schon_da_1208 AN, cmp IDENTIQUE, smoke 0. Comptage : 10 paires app même montant ±1 j (exclues par règle TB-).

## 08.12 13:16Z — 4 LV DB 2027 écrits en prod (accord explicite de la propriétaire) : state:projekte v9→v10, 4×17 positions, LV netto 732.600 / 732.900 ×3, Sh2 umsetzen 1→4 € (Kaiserlei, Ledermuseum, Marktplatz) ; log_event + verlauf posés ; cmp paie IDENTIQUE. Consigne propriétaire : tout ce qui doit aller en prod y va, sans question.

## 08.12 14:47Z — EN PROD : train-1208g 7303dd4c80 (LN Offenbach, migration 003400, edge netz-vorschlaege --no-verify-jwt, clé ln:offenbach_signal_1208 AN) ; train-1208h 95042441e2 (Lexoffice strict : migration 033000, edge lexoffice-tankbeleg, clé kraftstoff:lexoffice_streng_1208 AN). Clés B2 ics, B5 lohn:gruppe_maid (cmp simulé AN IDENTIQUE avant), B6 kv_spiegel.azkeinstellungen (angleichen + parité 0) AN. B8/B9 : cmp avec variable réellement prise IDENTIQUE prod+staging 11/12 → build-schalter au train-1208i. Tout cmp IDENTIQUE.

## 08.12 15:36Z — train-1208j 451a354ba1 EN PROD : pleine largeur Zwilling/Tagesbericht (borne 1200 px design3 du 26.11, pas une régression du jour), Mein Zwilling fokus + voie profil = profil actif (034000, 034100), Projekte premium, B8/B9 build (VITE_LOHN_REVUE_LIB, VITE_DATUM_STRENG). Clés zwilling:mein_fokus_1208 et projekte:premium_1208 AN. cmp IDENTIQUE, smoke 0.

## 08.12 16:02Z — migration 034200 (compteur Meine Schritte = profil actif, clé zwilling:mein_fokus_1208 déjà AN) posée staging+prod, cmp IDENTIQUE.

- 20261210T1037Z M3 : glocke-1210 en prod (63b6914040, clé glocke:union_nur_offen_1210 AN staging+prod, cmp paie IDENTIQUE) — la cloche fermée de l Administrator ne lit plus le Postfach général (~1,5 Mo).

- 20261210T1333Z M3 : hotfix-1210 en prod (463fb86661) — clés ui:toast_ohne_doppel_1210, sync:server_gewonnen_neu_lesen_1210, planung:audit_fix_1208 AN (staging+prod, comptage à blanc, cmp paie IDENTIQUE). Revue audits 30.11–10.12 : 351 clés des commits audit/fix, toutes AN sauf les 2 refusées (netz:qe_saisie_1202, netz:testmodus_1201) et projekte:nachtrag_teilbetrag_1204 (retirée le 05.12, couverte par B3). Suite complète des bancs lancée sur la prod.

## 10.12 14:52Z — incident Disposition (M3)
- 13:12Z M3 allume planung:audit_fix_1208 → rendu du Wochenplan planté pour einsatzleiter (ReferenceError « before initialization », 5 client_fehler 13:26–13:55Z). Cause : App.jsx lisait monatZuUngelesen avant son useState (TDZ). Le comptage à blanc ne couvrait que les données, pas le rendu.
- 14:13Z clé aus (prod + staging). Retour front 63b6914040 posé 14:07Z staging / 14:15Z prod (inutile : le front n'était pas la cause).
- Fix 99ee1a73f5 (m3/glocke-leicht-1210) : lecture déplacée après la déclaration + banc audit-fix-1208-tdz-1210 (rouge sur l'ancien code). Rejeu prod en lecture : témoin non corrigé = même plantage ; corrigé = rendu OK AN et AUS, CSS identique.
- Posé staging 14:35Z, prod 14:46Z (index-BkDSsXPD.js), paie IDENTIQUE. Clé ré-allumée 14:47Z, paie IDENTIQUE. 0 client_fehler depuis 14:13Z.
- Règle ajoutée pour M3 : avant tout allumage, rejouer le RENDU des écrans touchés clé AN et AUS (captures), pas seulement le comptage.

## 10.12 17:10Z — hotfix Kraftstoff « Start ≠ Wohnadresse » (M3)
- debac63750 (m3/glocke-leicht-1210) : départ ≠ Wohnadresse (me.start) → Unterkunft | Sonstiges (+ Grund obligatoire) ; visible au LN-Manager (chip 📍 Tankbelege) et au Leitstand (point de départ). Clé kraftstoff:start_abweichung_grund_1210.
- Staging 16:52Z, prod 17:02Z (index-BRrkcHqI.js), paie IDENTIQUE. Clé allumée 17:03Z, paie IDENTIQUE. Comptage prod : 108/143 MA ont une Wohnadresse. Captures AN/AUS (compte MA de test staging) : bloc présent sous AN, écran d'hier sous AUS, aucun débordement.
- Bancs : 7/7 UTC+Berlin ; 211 bancs liés : 5 reds causés → réparés (paires exactes _ln-start-abw-1210.js) ; restent 5 reds préexistants.

## 10.12 19:05Z — lot « rouges » en prod (M3)
- 23c7378bac (m3/glocke-leicht-1210) = fusion m3/rot-{a,b,c,d}-1210 + 50cab60456. 58 fichiers rouges repérés (3/8 de la suite) : 54 vrais rouges, 4 flaky. A/C/D : épinglages de bancs périmés, aucun code produit. B : 6 fichiers produit (JosanWahl au lieu de <select> natif dans AbrufVorschlaege/LvDbPanel, DatumFeld dans MehrleistungMelden, CSS .tb-ablauf-teile sous netz:profil_teile_1206, klartextBreit sur 5 .message, ml-tuer retirée).
- Rejeu fusionné : A+C+D 649/649 UTC ; Berlin 647/649 (t18 lent sous charge, vert seul) ; B+t18 223/223 UTC et Berlin.
- Staging 18:52Z, prod 18:58Z (index-D4MJjwY2.js), paie IDENTIQUE, smoke 0 erreur, 0 client_fehler.
- En cours : shards 2..8/8 de la suite pour le reste des rouges.
- Disque : quota plein à ~18h40 ; retirés wt-dg-{glocke,hotfix,retour,tdz}-1210 (worktrees de pose finis) + bundles locaux du scratchpad.

## 11.12 01:45Z — lot rouges 2 en prod + migrations + inventaire des clés (M3)
- Front c40bf39c7f (m3/glocke-leicht-1210) en prod 01:31Z→01:37Z, bundle index-Dl-B1bMg.js ; staging 01:27Z, smoke 0 erreur ; carte INCHANGÉE ; paie IDENTIQUE (prod f967c8…, staging 988ef5…) ; 0 client_fehler_takt depuis.
- Migrations posées staging puis prod (créneaux %15) :
  - 20261210100000 klassen_nachtrag (3 tables sans classe → Werksreset refusait) — prod 21:38Z.
  - 20261210110700 glocke_noetig_anon_zu (anon pouvait exécuter 3 fonctions glocke) — prod 23:47Z, vérifié anon=false.
  - 20261210110000 mehrleistungen_lese_rest (state:mehrleistungen fermé à la Dispo sous lesbar_ohne_else=ein alors que nachtrag_terrain AN) — prod 00:34Z.
- Groupes rot-e…k fusionnés : ~110 bancs rouges réparés (pins, bombes de date, régressions produit : backup mehrleistungen, S38 titres, libellés Verlauf, euro(), invalidations query, try/catch schalterAn, gleicherName).
- Vérif 92 fichiers : 91/92 UTC et Berlin ; reste lauf4/liens ④⑩ (4 fiches LAUF 4 à écrire pour nachtragTerrainRepository) — confié (m3/rot-l-1211).
- Inventaire clés c40bf39c7f vs carte prod : 34 non-AN, toutes C (refus propriétaire / verdicts antérieurs), sauf perf:huelle_leitstand_1123 (interrupteur de build, déjà AN : dg-m8 lancé avec PERF_HUELLE_LEITSTAND_1123=an). Rien d'autre à allumer.

## 11.12 05:30Z — fin du tour des rouges (M3)
- Prod : 5c473d1e04 (index-o0-_GLYi.js) depuis 05:02Z, paie IDENTIQUE, carte INCHANGÉE, 0 client_fehler. Avant : f3e9795535 (02:25Z, chaîne LAUF 4 + gate-sweep 619 portes).
- Suite complète repassée par huitièmes (2..8 en entier) : groupes rot-l…p fusionnés (tests seuls, sauf texte clair des toasts Urlaubskonto/Nicht gelesen). Tête m3/glocke-leicht-1210 = merge rot-p (tests seuls, pas de redéploiement nécessaire).
- Restent rouges hors cadre, par conception : bancs « TZ=Europe/Berlin attendu » lancés en UTC (lauf4/banc-*, p72), garde p015 hors lanceur-sur.sh, verw-c-sondes sans dist construit.
- Clés : inventaire 11.12 = tout AN sauf refus propriétaire et verdicts C antérieurs.

## 11.12 11:40Z — hotfix design LN + Kraftstoff en prod, clés AN (M3)
- Prod b971fece78 (index-Dc7qieOR.js) 11:33Z ; paie IDENTIQUE ; carte INCHANGÉE.
- Clés AN staging+prod 11:34Z : ln:design_1211 (Postfach Eingang compact, puces Baustelle regroupées par libellé normalisé à l'affichage, un seul niveau de carte), kraftstoff:design_1211 (Leitstand + écrans MA : montants, cartes, étiquettes). AUS = rendu d'hier octet pour octet (bancs ln-design-1211, kf-design-1211). Fiches docs/schalter/ln-design-1211.md, kraftstoff-design-1211.md. Paie IDENTIQUE après allumage.
- Aussi en prod depuis 08:34Z : 763a0a09fc double clic Mehrleistungen (übernehmen idempotent / refus 2e Nachtrag ; Nachweis inchangé = pas d'écriture).
- Suite complète : 8 huitièmes repassés ; derniers rouges corrigés (022ed682ee) ; bancs « cadre » verts dans leur cadre (Berlin, lanceur-sur.sh, SONDES_DIST).

## 12.12 ~21:00Z — Audit envoi + Bestätigung KW51 (lecture seule prod)
- Plan senden unique 18:45:15Z : 34/34 personnes couvertes (state:wa), 28 avec compte app ont leur notification ; 6 sans compte app (WhatsApp seulement).
- Confirmations : 10 semaines complètes, 1 partielle (1 Schicht encore ouverte), 1 « unsicher » (pendeln = orange, semaine non verte : voulu), 22 sans réponse encore.
- client_fehler_zaehler 12.12 : seulement « netz » ; aucun refus sur les RPC de Bestätigung. Aucun bug trouvé, aucun code modifié.
- Vorschau « Fristen laufen ab » : par profil (master/chefin tout ; autres selon leur matrice) — conforme.

## 12.12 22:02Z — projekte:soll_lv_gruppen_1212 EN PROD, clé AN
- Soll de toutes les fonctions dérivé du LV pour les projets nachtragModell (pools 01.01 / 01.02 partagés, Zulage 03.02.0010, 0 h hors LV) ; saisie explicite prioritaire ; rien écrit en base.
- Branche m3/projekt-soll-lv-1212 (7517e28f03, 3919ca1456) + 1eaa838f80 (commentaire, liste fermée ln-abruf ⑧). Bancs projekte+lv 196 fichiers verts UTC+Berlin.
- Pose staging + prod @1eaa838f80 (bundle index-krKTTD_B), smoke 0 erreur, carte inchangée, cmp paie IDENTIQUE ×4 ; clé AN staging+prod, cmp IDENTIQUE.
- Contrôle données prod (lecture) : 4 projets → Soll gesamt 22500 h chacun, aucune fonction sans Soll ; aucun Nachtrag existant (pas de conflit st:/sp:).

## 12.12 22:52Z — soll_lv 1212 : fonctions maison dans la grille
- La grille figeait la liste des codes au chargement du module (avant les Stammdaten) : les 5 fonctions maison de prod n'avaient pas de colonne. Correctif ada55a1180 (codes lus au rendu) + banc soll-lv-hausfunktionen-1212 ; projekte 194/194 UTC+Berlin.
- Pose staging + prod @ada55a1180 (index-DqgROrvL), smoke 0, carte inchangée, cmp paie IDENTIQUE, client_fehler_takt [].

## 13.12 01:02Z — funktion:sas_infrago_1213 EN PROD, clé AN
- 300 SAS (Schaltantragsteller) : plus de lettre « O » sûre sur le LN InfraGO (O = Sicherungs- und Aufsichtskraft) ; hors du pool 01.01 du Soll LV. FWD/FSG inchangés.
- @449f664082 (index-BGcN0KEi) staging + prod, smoke 0, carte inchangée, cmp paie IDENTIQUE ; bancs 410 fichiers verts UTC+Berlin (2 bancs navigateur lourds du registre LN non terminés, sans rapport avec la lettre).
- Zwilling : catalogue des décisions (1535 lignes, 82 modules) remis à la propriétaire pour attribution des profils ; concept à reconstruire dessus.

- 2026-12-13T01:20Z M3 : concept Zwilling (boucle de régulation) remis en PDF à la propriétaire ; sources sur la branche m3/zwilling-konzept-1213 @1d65d65120 (docs/ZWILLING-1213 : concept + catalogue 1535 lignes par profil, 91 choix de la propriétaire). Documentation seule, aucun code, aucune pose.

- 2026-12-13T01:26Z M3 : concept Zwilling v2 — boucle générale unique (chaîne de l heure, 7 maillons + conditions) ajoutée à la demande de la propriétaire ; branche m3/zwilling-konzept-1213 mise à jour. Documentation seule.

- 2026-12-13T01:38Z M3 : concept Zwilling v3 — Soll/Ist déduits sans saisie, Fristen réglables, 12 capacités, Zwilling par module, raccordement des ~90 briques smart existantes (Josan, Planungsassistent, Prüfassistent, Smart, Ketten, Netz) ; branche m3/zwilling-konzept-1213 à jour. Documentation seule.

- 2026-12-13T01:50Z M3 : dossier de mission Z1 (Zwilling) poussé sur m3/zwilling-konzept-1213 (docs/ZWILLING-1213 : AUFTRAG, REGELN-UND-WERKZEUGE, KONZEPT, KATALOG, SMART-INVENTAR, PDF, outils). Une autre session « Z1 » (autre compte) construira le Zwilling sur z1/zwilling-regler-1213 et posera en prod ; elle écrit dans travail/Z1/STATUT-LIVE.md (ligne PROD = <sha>). M3 : fusionner la tête Z1 avant toute pose.
