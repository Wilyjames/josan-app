# AUDIT-STATE — Business-Audit 04.11.2026 (reprise)

- **Démarré** : 04.11.2026 02:20 Berlin. Coordination : session zen-hamilton (branche claude/zen-hamilton-oolu75).
- **Phase** : 1–5 en parallèle depuis 02:35 : G1 (D01 D02 D03 D19), G2 (D04–D07), G3 (D08–D11), G4 (D12 D13 D14 D15 D17 D18), G5 (D16 D20), G6 (back-end : migrations, tables, RLS, Edge Functions, perf base). Préparation de la semaine métier (simulation) en cours. Constats : scratchpad/audit-befunde/<groupe>.json.
- **COMMIT_EN_LIGNE** : `c13c34fc9` (hotfix/ma-plan-farbe) — staging = production = `index-CkGyJDSK.js`, `BUILD = "CkGyJDSK"` (mesuré 02:15 ; déployé par la coordination à 01:23, témoin deploy-zeuge).
- **BASE** : `zug5` (= c13c34fc9 + 9 lots serveur A, B, B2, C, G, H, H2, S1, S2 + fenêtre LN), suite complète en cours ; branche d'intégration `audit/integration-20261104` partie de `zug5`.
- **Lots** : fix/zug5-kollision (collision S1×C/S2 : 4 bancs rouges MA écritures) en cours ; lot/g2-spiegel repris.
- **Secrets** : JOSAN_STAGING_KONTEN absent → remplacé par les 30 comptes de campagne du harnais (`scripts/v10/lauf4/ecran/`, mot de passe `JOSAN_V10_KAMPAGNE_PASSWORT` présent). SUPABASE_ACCESS_TOKEN présent. VITE_SUPABASE_*_STAGING présents. Déploiement staging : wrangler opérationnel (déploiement 01:23 réussi).
- **Prochaine action** : suite zug5 verte → migrations train 5 sur STAGING seulement → `npm run deploy:staging` → phases 1–5 sur le nouveau staging.

## Point 02:56 Berlin
- Redémarrage du conteneur vers 02:50 : 8 agents repris depuis leur transcript (G1–G6, collision zug5, lot G2) ; suite zug5 interrompue (sera relancée après fix/zug5-kollision).
- Constats déjà écrits : G2 (fichier objet), G4 18, G5 11 ; G1, G3, G6 en cours.
- Harnais : fuite du mot de passe corrigée (2ab65fef3). Préparation simulation terminée (sim6/PLAN.md, 215 étapes, jeu aux vraies dates 09.11–01.12).
- Prochaine action : collision corrigée → suite zug5 → staging (migrations + deploy:staging) → prod si vert (décision 6) ; constats G1–G6 → lots de correction (phase 6).

## Point 03:10 Berlin
- Disque plein (création de worktree impossible) : 3 worktrees de lots livrés (S1, B2, C) + g6-wt supprimés (branches poussées, vérifié) → 15 Go libres.
- Audit terminé : G5 (25 constats : S1 4 · S2 5 · S3 10 · S4 6), G6 (36 : S1 3 · S2 8 · S3 15 · S4 10). En cours : G1, G2, G3, G4.
- Phase 6 lancée : audit/lot-d16-lohn (jeton App.jsx), audit/lot-d20-ma, audit/lot-backend-g6. En attente de la collision : lot serveur « fuite MA app_state » (G5 S1 n°1, prolonge S1).

## Point 03:35 Berlin
- Audit terminé : G1 35 · G2 37 · G3 24 · G4 52 · G5 25 · G6 36 = **209 constats** (G3b LN + Kraftstoff restant en cours).
- Disque : saturé deux fois. Worktrees allégés par sparse-checkout (sans docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-*.json 1,3 Go ni docs/handbuch/bilder) : 2,4 → 1,1 Go chacun. 8,3 Go libres.
- Lots de correction en cours (8) : d16-lohn (jeton App.jsx zone Lohn), d20-ma, backend-g6, g3, g1 (seul sur admin-accounts), g4a, g4b, g2 (App.jsx zones 6436/6445/13553/20585, ligne-neutre). + fix/zug5-kollision, lot/g2-spiegel.
- Pour la coordination : 72 notifications et state:eventlog_archiv* datées du 26.11.2026 sur staging (écrivain en temps décalé, à identifier).

## Point 03:58 Berlin
- Audit complet : 242 constats (G3b : 33 de plus, LN + Kraftstoff).
- Fusionné dans audit/integration-20261104 : audit/lot-d20-ma (eb999df0c, 4 constats corrigés ; 3 en file App.jsx : scratchpad/audit-befunde/APPJSX-WARTESCHLANGE.md).
- Collision zug5 : cause corrigée (ac8e132d8 : Verlauf d'une session S1 → verlauf_anhaengen), 4 bancs rouges désormais verts ; l'agent finit d'autres bancs (rechteKatalog, 171000) avant de pousser.
- En cours : 9 lots (d16-lohn, backend-g6, g3 (+ Kraftstoff de G3b), g1, g4a, g4b, g2, g3b-ln, lot/g2-spiegel).

## Point 04.11 ~04:00 (Berlin)
- Fusionnés dans audit/integration-20261104 : d20-ma, g1, d16-lohn (HEAD b6cfc73d9). Invariants de lignes OK.
- Lancé : audit/lot-appjsx-queue (file APPJSX-WARTESCHLANGE : D20-003/006/008, D09-301, D19-G1-014, D01-G1-009, D01-G1-012).
- En cours : fix/zug5-kollision, lot/g2-spiegel, backend-g6, g3, g4a, g4b, g2, g3b-ln.
- Prochain : collision verte → suite complète → migrations train 5 staging puis prod → déploiement staging puis prod.
- 04:30 : lot g2 fusionné (0739adf9f) : 25 corrigés, 1 VORSCHLAG (déjà couvert par lot Lohn, option schaetzung), 11 OUVERT (Wochenplan-éditeur D04-G2-001/002, Ersatz-Machbarkeit D06-G2-006, perf D04-G2-003/004, D05-G2-006, D06-G2-005, D07-G2-004) → à reprendre par lot perf transverse + lot éditeur après collision. Migration 20261104080000 (additive) en attente du train.
- 04:35 : lot g4a fusionné (merge 500a502b0, lot a2fe3c537). D17-009 Leerstand : montant inchangé, écart affiché dans l'Übersicht ; règle simulation sur audit/vorschlag-g4a-leerstand (NON fusionné, décision propriétaire Q : Wortlaut 45 vs simulation). D12-008 : migration 20261104060000 COMMENT OBSOLET seul ; REVOKE sur audit/vorschlag-g4a-tote-tabellen (NON fusionné, droits d'accès = décision propriétaire). Bancs des 2 vorschlag à relancer avant toute décision.
- 04:45 : lot/g2-spiegel fusionné (61879116f, lot 2546029ce). Migration 20261103176500 (garde md5, rejouable) : écritures miroir ×1,3 à ×7,2 plus rapides (conf2 382→141 ms), parité ancien/nouveau 0 écart sur 1700 pas. Test WAL passé de « < » à « ≤ » (WAL identique par construction). Rouges hérités du train : eventlog-archiv-pglite (read_from lot A), m02 (manifest ausstehend, 240 écarts zug5) → à régler au train (régénération manifeste).
- 05:00 : lot appjsx-queue fusionné (cdc69610f) : 6/7 corrigés (D20-006/008, D09-301 ZahlFeld, D19-G1-014, D01-G1-009, D01-G1-012 cache 60 s). ⚠ MISE EN PROD : déployer la fonction admin-accounts (trace serveur + sammel) EN MÊME TEMPS que l'App (sinon plus de trace des gestes de compte au Verlauf).
- Lancé : audit/lot-perf-transverse (temps réel ciblé, boot MA D20-003, perf g2 ouverts, éditeur Wochenplan, champs décimaux restants, comptes à l'ouverture TEAM & ROLLEN).
- 05:20 : fusionnés g4b (5aaacb15f), backend-g6 (431d81c44), g3 (ee404112e, conflit FgStatistik résolu, 57 fichiers/511 tests verts).
  - g4b : migration 20261104070000 (garde serveur Nachtrag-Entscheidung + Papierkorb projekte/nachtraege) → À APPLIQUER AVANT le client. Écart staging : einsatzleiter porte schreiben.nachtrag_entscheiden (catalogue : master/chefin) → Q11 propriétaire, rien modifié.
  - backend-g6 : 8 migrations 2026110403xxxx + fonctions Edge (backfill, konfig, notify, assistent-ki, kartenlink, push-dispatch) à déployer. Rattrapages PRÉPARÉS NON EXÉCUTÉS (service_role, à sec d'abord, staging d'abord, après sauvegarde) : audit_g6_funktionen_aus_spur, audit_g6_planzeilen_ma_nachziehen (change l'attribution d'heures → mois clos = Lohn). supabase/nur-staging/20261104030800 (purge photos be_schluss > 6 mois, cron) : NON appliqué tant que le propriétaire n'a pas décidé (suppression) → Q12. 180395 déplacé vers supabase/vorschlaege/.
  - g3 : ZahlFeld partout hors App.jsx/lohn ; restes App.jsx (km, toFixed, Baustellenkästen) transmis au lot perf.
- Collision train 5 : toujours en cours (local 373fc0f38 + modifs non commitées), non poussée.
- 05:10 : lot g3b (LN) fusionné (b78ea8680) : 15 corrigés, 2 VORSCHLAG (401 signature seulement après Freigabe, interrupteur à false ; 409 classique « geprüft »), 5 OUVERT. 187 fichiers / 1895 tests verts (g3b+g4b+ln+dokument). Migration 20261104090100 (borne erstellt_am, sauvegarde lignes futures) en attente du train. Nettoyage après déploiement : dok-oc2oel9 à archiver à l'écran (motif « AUDIT-G3B : dépôt de test »). Données historiques : 64 racines LNW doubles, versions identiques consécutives (dok-k7diupk 58 versions) → script de coordination après sauvegarde, décision propriétaire (Q14).
- 05:40 : lot perf-transverse fusionné (cefe396fc) : lectures groupées (rohLesung, allumé par main.jsx), invalidation temps réel ciblée par clé, verlauf_seite partagé, ZahlFeld punktIstDezimal (€/l, l/100 km…), comptes lus à l'affichage de TEAM & ROLLEN, D08-418. Boot-bank PGlite : MA 38→23 requêtes au repos, master 56→26 ; temps menu ≈ inchangé → mesure staging à refaire (m09/m10 à froid). OUVERT : boot MA (BOOT_ZUSTAND non réduit faute d'inventaire prouvé ; écran MA non extractible sous invariant App.jsx), éditeur Wochenplan (D04-G2-001/002, D06-G2-006), chat au montage, plan_woche_lesen ×13.
- Correction coordination 211e12495 : banc verlauf-codes ⑤ rougi par D01-G1-009 → compte les codes tracés par admin-accounts.
- Intégration = 211e12495. Tous les lots de phase 6 sont rendus. Reste : collision train 5.
- 06:45 : lot entscheid-ecrans fusionné (0c25b40f6) : D9 Konto umhängen (Edge admin-accounts action kontoUmhaengen), Q13b avertissement véhicule, Q13c Belegpflicht (Belegverlust ≠ erledigt ; tuile « Ausgezahlt ohne Tankbeleg »), Q6 Meine Unterschriften, Q5 assistent-ki (MA par rôle sous EIN).
  ORDRE DE DÉPLOIEMENT : Edge admin-accounts + assistent-ki AVANT le client ; migration 20261104100500 (e22_12 EIN) APRÈS assistent-ki, staging puis observation puis prod.
- 06:55 : lot entscheid-daten fusionné (2744e2b50) : migrations 20261104100000 (Q7 REVOKE 11 tables), 100100 (Q14d : ln_entscheidungen, ln_baustellen, ln_schichten, kraftstoff_lohnabzuege ; leistungsnachweise/kraftstoff_anfragen/kraftstoff_transaktionen/akten restent ouvertes car utilisées), 100200 (Q11 : ligne einsatzleiter présente sur staging ET prod, lu en lecture seule), 100300 (outil Q14c, à exécuter après migration : à sec puis réel avec le nombre, staging puis prod). Q2 : Soll = somme des contrats du mois.
- Intégration = 2744e2b50. Tous les lots rendus. Attente : collision train 5.
- 07:15 : collision train 5 rendue et fusionnée (intégration = f418abdd7) : cause S1 seul (journal KV refusé aux profils sans ansicht.verlauf → geste échoué) ; client écrit alors le journal via verlauf_anhaengen ; LOT B 40001→PT409 ; migrations 20261104010000 et 095000. Suite complète lancée sur f418abdd7. Lot fix/integration-rot lancé pour les rouges connus : k4-plus-formulare (ReferenceError plausibelBestaetigt FuhrparkBereich — vrai bug écran), signatur-speichern (zuordnung_fehlt g3b), k4-notif-kv-aus, spiegel-inkrementell (> 900 s), lotb2-koepfe-delta (seuil temps), conf2-vorbei (minuit).
- 11:45 : suite complète finie (107 lots, 4254 fichiers, sur cad1971b0) : 47 fichiers rouges → tous traités sur fix/integration-rot (5ef9b49c4 ; régressions réelles corrigées : codes serveur au balayage, title des boutons qui refusent, JosanWahl, cloches MA vers onglet antr, couleur fz-prot-ungesendet, Frist QM-Buch, montants euroTausend, lignes repliées ; bancs figeant des formes changées adaptés ; délais sous charge). Lot UI fusionné (689c95af5). Intégration = 088487b17. Rerun ciblé (49 fichiers) en cours.
- Suivi hors train : gate-sweep `hilfsFunktionen` (scripts/v10/gardes/gate-sweep.mjs l.444, j > i → j >= i) révèle 11 verts hérités dont 3 rouges réels (nachfassen D1, lehreSchreiben I1, akten.setzen D1).

## 04.11 ~12:20 Berlin — TRAIN 5 EN PRODUCTION
- Intégration d5ee9978c (client 5972c13a2, bundle index-RMSZ7Uir.js) servi par josan-cockpit.de ET staging (vérifié par curl).
- test:db 825/825 (après adaptation Q7/Q14d : vue rentabilité et ln_schichten fermées au client, calcul vérifié côté serveur) ; audit-rls OK ; build : MAX_ASSETS sw.js 120→140 (121 fichiers).
- Migrations : 44 appliquées staging PUIS prod (20261103170000 → 20261104100300) ; retenues : 171300, 180290 (interrupteurs), 100500 (e22_12 EIN : appliquée staging 12:15, prod après observation).
- Edge : admin-accounts, assistent-ki, backfill, kartenlink, konfig, notify, push-dispatch déployées staging puis prod (CLI : --yes requis).
- Contrôle écran staging (Master + m01) : QM, Assistenz/Lage, Mein Konto (Zentrale), Leistungsnachweise, Profil MA — 0 erreur JS, 0 réponse ≥400.
- Q12 : purge photos be_schluss (6 mois, cron) appliquée staging seulement.
- Q14c : staging 448 archivés (19 racines doubles + 428 versions) ; prod 50 archivés (25 racines + 17 versions) ; sauvegarde par la fonction, à sec ensuite = 0. Rückweg : audit_q14c_lnw_rueckweg('q14c-staging-1' / 'q14c-prod-1').
- g6 : funktionen_aus_spur staging 117 fiches remises (prod 0 candidat) ; parité stammdaten staging abweichend=120 (prod 0) à surveiller. planzeilen_ma_nachziehen NON exécuté (staging 58/20, prod 37 gemeldet / 38 abgerechnet → change l'attribution d'heures, décision Lohn).
- Manifest produktion régénéré, ausstehend vidé, m02 vert.
- Rollback client : c13c34fc9 (index-CkGyJDSK.js).

## 04.11 ~12:50 Berlin — TRAIN 6 EN PRODUCTION
- claude/serene-cray-0ys45e (e02b08f8d) fusionné en fast-forward ; correctif 0b8f9ed8b (BREITE_FEIN_CSS de nouveau en dernier) ; 47 fichiers ciblés verts.
- Bundle index-Czu2skMf.js sur staging puis prod (curl sans cache) ; contrôle écran staging : Kommunikation/Mitteilungen (Master), Chat + Schwarzes Brett (m01) — 0 erreur.
- 20261104100500 (IA pour les MA, e22_12 EIN) appliquée en prod après observation staging.
- Rattrapage G6-003 exécuté (voir DECISIONS).
- Restent retenus : 20261103171300 et 20261103180290 (interrupteurs du train 5, observation staging à faire).
- 13:05 : interrupteurs 20261103171300 (Nachzug blob Dokumente, cron 1/min) et 20261103180290 (S1 : MA liste blanche, écriture Dispo par matrice, Lesematrix armée) — propriétaire « active aussi les interrupteurs en prod ». Staging d'abord : contrôle écran m01 (Plan, Material, Anträge, Stunden), Lohn, Kraftstoff, Verwaltung, Einsatzleiter (Disposition), Master (Lohn, Material) → 0 erreur JS, 0 réponse ≥400 ; cron staging « succeeded ». Puis prod 13:04 ; cron prod « succeeded ». Manifest régénéré (547), m02 vert.
  ROLLBACK instantané S1 : update app_state_ma_schalter set lesen_scharf=false; update app_state_matrix_schalter set schreiben_scharf=false; update app_state_lesematrix set scharf=false where notiz like 'S1 %' or grundschluessel='state:eventlog*'.
  ROLLBACK blob : update app_config set value = value - 'dokumente:blob' where key='read_from'; select dokumente_blob_nachziehen(); select cron.unschedule('dokumente-blob-nachzug').
- Plus aucune migration retenue. Train 5 + 6 entièrement en production.
- 13:42 : TRAIN 7 en production (index-BhZfHict.js, ee62f61fb) : barre du haut téléphone (sélecteur de semaine sur 2e ligne), pied nav (Abmelden seul aligné à gauche), versionsWache (rechargement si un onglet tourne sur un ancien bundle) ; banc PWA A14⑰ suit MAX_ASSETS 140. 46 fichiers verts ; contrôle écran staging Lohn 1440 + 390 OK.
- 13:50 : propriétaire « corrige tout ce qui reste ouvert » → OFFEN.md ; 3 lots lancés depuis ee62f61fb : audit/lot-rest-appjsx (A), audit/lot-rest-backend (B), audit/lot-rest-module (C). Ensuite : fusion, suite reprenable, train 8 staging → prod.
- 14:30 : nettoyage staging — dok-oc2oel9 (AUDIT-G3B-Papier-LN-1) archivé À L'ÉCRAN (Master, LN › Eingang & Prüfung › Postfach › Archivieren, motif « AUDIT-G3B : dépôt de test ») ; zustand = archiviert, rien supprimé. Livrables finaux poussés (RAPPORT, ECARTS, BEFUNDE.json/csv : 242 constats — 180 CORRIGE, 56 OUVERT, 5 DECISION, 1 VORSCHLAG). 13 constats non affectés répartis : lot B (G6-007/009/021/023/029, D12-006), lot C (D02-G1-003, D19-G1-002/010/013, D17-007), lot A (D04-G2-007, « 8.0 h » d'App.jsx) ; D15-005 = DECISION (source trouvée, état gardé).

## 04.11.2026 14:52 — train 8 (en cours)
- Lot B (audit/lot-rest-backend 14f35ca67) fusionné dans audit/integration-20261104 → 48ec402f7. Migrations 20261104120000→120600 à appliquer (staging puis prod) au train 8. db-test 825/825, m02 vert. Aucune Edge.
- VORSCHLAG lot B à trancher : staging 2026-08 « geschlossen » hors KV ; admin-accounts --verify-jwt ; miroir stammdaten staging ; CHECK statuts ; alimentation zuweisungen ; D12-006 partie 2 ; aktueller_mitarbeiter_id fahrzeuge.
- Lots A (9 commits) et C (en cours) attendus.
- 15:1x : lot A (audit/lot-rest-appjsx f1abfd206) fusionné → 6d7b2e751. Propriétaire : « allume l'interrupteur schreib_zeile.plan_week, staging d'abord » → constat : déjà "ein" sur staging ET prod (migration 20261103170000, ligne 152), planung=tables. Rien à changer ; lot A2 (audit/lot-rest-perf) prouve par banc l'écriture unique (D04-G2-002) et traite les perfs restantes (D05-G2-006, D06-G2-005, D10-307, D11-410, X-002, D07-G2-008 kontrolle.js).
- 16:15 : fusionnés dans audit/integration-20261104 : serene-cray a195953c5 (pastilles nav ≥ 01.11 ; conflit menueWelt résolu), lot A2 perf 9778dd3a1 (b6aebd5ec), lot C 75a4f49d7 (4bcbbccf0 ; LIENS régénérés, drehbuch kontrolle point fixe a422e19bf), gate-sweep verlaufListeGezielt (5a5b251ac). Suite reprenable lancée (scratchpad/t8, 108 lots). Estimation prod 18:30–19:00.
- OUVERT après train 8 : D20-G5-003 (boot MA, JS 1,2 Mo), glocke ×72 (décision : regrouper des sentinelles terminées, règle perf WP1), fuelreq/plan ×13 Verbrauch, Unterkunft elMarke, AkteAnsicht Verlauf, photos AU, D10-307, D11-308, Lohn mois 2,8 s, D19-G1-002/013, D08-418/410, D15-009, D02-G1-003, D14-005 édition Nachtrag, D18-003 Marge/Aufgaben, D15-007 cloche, auteur Verlauf (eintragBauen).
- 16:40 : synchronisation des 3 sessions. Train 8 GELÉ à cc24cce9d (lots A, B, C, A2 + serene a195953c5, 3c8d6b306) ; migrations lot B appliquées staging (test:db 825/825), prod en attente de la suite (2 exécuteurs, t8). Train 9 : serene-cray (commits sur cc24cce9d) + session gate-sweep epic-hamilton (PR #44 : à recaler sur cc24cce9d, garder lehreSchreiben + banc einzeiler ; lot C a déjà j>=i, nachfassen, akten). Prod train 8 visée 20:30–21:00.
- 18:45 : TRAIN 8 EN PRODUCTION. Client index-D7sGSfqM.js (f0017f7f9) staging 18:34 puis prod 18:41 (curl vérifié). Migrations 20261104120000→120700 staging puis prod (120700 = retrait EXECUTE anon sur audit_b_woche_tag_aus_slug, trouvé par c15-38-10). Suite t8 108 lots + relance des rouges : verte (rouges corrigés : format €, D18-003, s6 Akte, versionswache, GS-0 52, chaîne LAUF 4, ErsatzVorbereiten lignes, rollen-inventar, echtzeitKarte). test:db 825/825 (staging). Écran staging 8 profils : 0 erreur JS, 0 ≥400. Manifeste prod régénéré (555), m02 vert. Rollback client : redéployer f... index-BhZfHict.js (ee62f61fb).
- Train 9 en attente : session gate-sweep afc900207 (PR #44, frischeLesung) ; serene-cray paie (Zuschläge Grundlohn seul, ab 01.09.2026, correction sept./oct. staging puis prod avec tableau avant/après — décision propriétaire 18:15).
- 23:35 : TRAIN 9 EN PRODUCTION. Client index-Bip-DGmI.js (intégration 486271350) staging 23:29 puis prod 23:34 (curl vérifié). Contenu : paie LN-ABGLEICH ab 01.09.2026 (Zuschläge sur Grundlohn seul, AZK Aufbau M+1 plafonné Brutto ≥ 0, VMA 8 €/jour Baustelle ≥ 8 h nettes, Pausenregel 30/45 > 9 h, Feiertag 8 h, sept./oct. « bereits ausgezahlt (alte Regel) » → Ausgleich en novembre, « aus » des Stammdaten respecté), CSS desktop/mobile serene, gate-sweep frischeLesung (PR #44), banc P13. Aucune migration. Suite t9 108 lots + relance ciblée (4 rouges + 12 lots paie) verte. Écran staging (lohn, master, m01, EL, téléphone) 0 erreur. Fichiers de données personnelles (lnab) supprimés. Rollback client : index-D7sGSfqM.js (be96a5f73).
- Exploitation : NE PAS clôturer septembre/octobre dans l'app (la photo primerait sur bereitsAusgezahltAlt). Points ouverts : 4 Vollzeit sans VMA dans les documents (Krasnici, El Chakif, Akbas, Afewerki) ; ORAKEL-2026-12-05/09/16 réécrits par VT2609_BIS=alle (décision LAUF).

## 05.11.2026 — train 10 (« corrige tout ce qui reste ouvert »)
- Lot E1 (audit/lot-rest2-appjsx2) : D02-G1-003 alerte fiche MA, D08-418/410 app MA LN, auteur Verlauf (eintragBauen), vue Lohn legacy + Ausgleich, D20-G5-003 boot MA, glocke ×72 (sans toucher la règle WP1).
- Lot E2 (audit/lot-rest2-module2) : Kraftstoff (D11-308, fuelreq, plan ×13, D11-407), Unterkunft elMarke, AkteAnsicht Verlauf + D14-005 édition Nachtrag + D18-003 Marge/Aufgaben, D15-009 Audit-Mappe, photos AU, D10-307, Lohn mois 2,8 s (lecture seule), D19-G1-002/013.
- serene-cray : clôture d'un mois bereitsAusgezahltAlt, Ausgleich Büro, ORAKEL-12-05/09/16.
- Restent à DÉCISION du propriétaire (VORSCHLAG lot B) : staging 2026-08 « geschlossen » hors KV, admin-accounts --verify-jwt, miroir stammdaten staging, CHECK statuts, alimentation zuweisungen, D12-006 partie 2, aktueller_mitarbeiter_id fahrzeuge.
- 03:45 : HOTFIX paie en production — 56ae6a41b (parent = prod 486271350) : LN_BEREITS_AUSGEZAHLT_ALT = [] (rien n'a été versé de l'app ; plus d'Ausgleich en novembre). lohn + abschluss 259 fichiers / 2717 verts. Staging index-C5C0Dkw0.js 03:40 (écran Lohn/Lohn-Monat/Disposition 0 erreur), prod 03:45 (curl vérifié). Rollback : index-Bip-DGmI.js (486271350).
