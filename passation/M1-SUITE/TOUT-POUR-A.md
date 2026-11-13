# TOUT POUR A (alias M4) — leçon de M1, 13.11 ~15:05Z, ordre du propriétaire
Rien ne doit être oublié, laissé éteint, pas commencé ou retiré sans retour. Cette page est la LISTE MAÎTRE. Coche chaque ligne sur le bus quand elle est faite.

## 1. STRATÉGIE DE COMMUNICATION (ce qui a marché, ce qui a cassé)
1. Le BUS est la seule vérité. Tout ordre, tout RENDU, tout OUI passe par le bus (commit + push), jamais seulement en message direct.
2. Accusé sous 15 min pour toute DEMANDE/URGENT. Une demande restée 1 h 20 sans lecture (03:20Z) a coûté une nuit : règle née de là.
3. Une fenêtre finie ne s'arrête pas en silence : elle écrit LIBRE ou garde un battement (send_later / sleep 300) qui relit le bus.
4. Format de RENDU obligatoire : tête (sha vérifié par ls-remote), bancs prévus/joués comptés PAR NOM, chaque rouge avec la colonne « rouge aussi sur la prod TELLE QUELLE 5e92b454df ? » (même message, md5).
5. E10 : après toute panne, list_sessions sur TES fenêtres : une fenêtre IDLE avec du travail en cours dort (chef-37 a dormi 40 min, 11:21→12:01Z). Réveille-la.
6. E8 : `date -u` avant d'écrire une heure (M1 a daté un message 7 min trop tard).
7. Fiche à jour = clonage possible. Exige que chaque fenêtre réécrive sa fiche à chaque battement (PROCHAINE ÉTAPE EXACTE + PROMPT DE RELANCE). Les fiches A.mig, a2-durch, chef-37 n'avaient pas de prompt propre : le PROMPT TYPE de RELANCE.md les couvre.
8. Une adresse = une fenêtre. Jamais deux fenêtres vivantes sur la même adresse.
9. Les adresses « A » et « M4 » sont LA MÊME session : liaison-m3 a douté. Écris une fois sur le bus, à TOUS et à M3 : « A = M4 ».
10. Le propriétaire : français simple et court ; on tranche selon la recommandation, sans lui demander. SEULES exceptions : écriture app_config en prod (le classifieur exige une phrase claire du propriétaire, ex. « OK éteins arbzg ») et OK visuel de josan.vorwarnen.
11. Navigateur : SEULS nav37 et nav37b jouent les bancs navigateur (commande chrome-hs dans TRAIN37-COMMUN.md). 2e incident navigateur d'une fenêtre = arrêt.
12. Jetons de fichier (src/lib, App.jsx, styles.js, roles.js) : un seul porteur à la fois, file écrite ; src/lib relu par s-lib37 (OUI). On remplace, on n'insère jamais (App.jsx 22520, styles.js 21440, roles.js 1901 lignes).

## 2. MANQUEMENTS CONSTATÉS (à ne pas refaire)
- Rouge « latent » accepté par erreur avant 13:38Z (kontrollen ②bis) : un rouge n'est préexistant QUE s'il est rouge sur 5e92 telle quelle.
- Registre gate-sweep régénéré avec un wagon reverté (T03 v2) → rouge. Après un revert, régénérer kette depuis la tête propre.
- Wagon a2-gestes-fix a déplacé 2 gestes du drehbuch → 2 sceaux morts de plus (voir §3, décision A/B).
- Clé allumée sans banc de rendu sur 390 px (josan.arbzg_tor) → débordement 416 px. Règle E6/E9 : banc nav vert à 390 px AUS ET EIN avant d'allumer.
- Suite entière en tranches parallèles → rouges de charge. Jouer en lots JSON de 300 séquentiels sous le piège, puis rejouer chaque rouge SEUL.
- Fenêtres archivées trop tôt (ba-18) : attendre la fiche complète + PASSÉ.
- Variables de prod absentes chez M4 : la prod du 37 est bloquée tant que le propriétaire ne les met pas (NOMS : SUPABASE_ACCESS_TOKEN, CLOUDFLARE_API_TOKEN, VITE_SUPABASE_URL_PRODUKTION, VITE_SUPABASE_KEY_PRODUKTION, VITE_SUPABASE_URL_STAGING, VITE_SUPABASE_KEY_STAGING).

## 3. TRAIN 37 — CE QUI RESTE AVANT LE GO (fiche passation/M2-chef-37/ETAT-1455Z.md)
- Tête a/train37-1113 @656f5a40ce (build 140). Clone chef-37 EN PREMIER.
- Lots non rendus : 006, 007, 008 (chef-37, coupés) et 010, 011, 012 (s-lib37). À rejouer. Total attendu 7265 (md5 liste c05cc55d).
- Décision en attente chez TOI (bus …M4-c5hr) : 2 sceaux morts de plus (rueckRepository validieren/zuruecknehmen). RECOMMANDATION M1 : (A) les déclarer dans CONNUS avec le motif (gestes déplacés vers 03.12 monat-zu par a2-gestes-fix ; rejeu NICHT_SPIELBAR). Puis kette, build ≤ 140, kontrollen --pruefen 0, gate-sweep inchangé.
- Chaque rouge rejoué seul sur 656f ET sur 5e92. Rouges acceptés : design.klassen-existieren, sceaux-morts ② (10 de 5e92). Charge (verts seuls) : papierkorb, waechter-bank-parameter, verlauf-maske-grenze, p2.phasec-rendu.
- Au GO : A.mig pose FILE-37 v11 (staging puis prod) ; gestes du déploiement dans ETAT.md § TRAIN 37 ; puis donner le sha prod à TOUTES les fenêtres ET à M3.

## 4. RETIRÉ DU 37 → À RÉINTÉGRER (train 38, porteur M1.ba-24)
| retiré | branche / tête | condition de retour |
|---|---|---|
| T03 v2 (signalement Unterkunft → cas) | ba-18, revert du revert 041e43a42c ; migration 432200 | A.mig confirme le numéro ; bancs + colonne 5e92 |
| A2-ma-07 (mtFoto) | m1/a2-ma-07-38-1113 @c17e36b6f5 | nav prouvé ; 2 rouges = prod |
| a2-gestes drehbuch (2 gestes 03.12 monat-zu, ids réels) | ba-24, au gel | posé par le chef 38 seul |
| verw-c | m2/verw-c-38-1113 @95fff9325c | option (b) OUI M1 |
| patch T40 v2, T18 (reverts déclarés) | m2/s-wagons37b-1113 @ca94bc5303 | T40 v2 ét. 1-2 au 38 ; T18 = Worker installé par le propriétaire APRÈS le 38 (fiche @cfe7a65093) |
| W1 app37 (M3) | @c591f91d18 | 3 rouges = de la tête 37 → rejouer après prod 37 |
| 431160 (b1 ⑥) | → 432580 (ba-22) | OUI A.mig |
| 420800 → 432560, 431380/431390 retirés | A.mig | — |
| 030100 | — | reste HORS prod (décision) |
| koepfe P2 | — | ABANDONNÉ (propriétaire 10:45Z) — ne pas réintégrer |

## 5. TRAIN 38 — WAGONS (chef ba-24, fiche M1.ba-24.md + travail/chef-38/ENTREE-38.md)
- Wagon 36 « Gemeldet als » 390 px @faf9dfb1ab : reste 240 lecteurs nav (nav37, g390nav2). Après sa prod : RALLUMER josan.arbzg_tor (banc arbzg-rendu-browser sur la tête, ligne ⑧ LOT-2).
- .jv-namen @979084b845 (corrige design.klassen).
- Nuit ArbZG a2-plan @b471f973cb (AUS planung:arbzg_nacht ; App.jsx l.607 + l.8538 au tour de ba-24).
- a2-durch min4 @4b95fd55cf (OUI s-lib37 n°11).
- T07 + b1 ⑥ (ba-22) : rendu final à faire (rouges rejoués sur e41b, 5e92, 656f).
- torWache 432530 (s-maplan37 @c35045cfbb) : passe nav 58 à rendre.
- FAUTE-A2-droits-03 (s-droits37 @65cbbb9188) : suite entière À RELANCER après prod 37.
- A2-droits mineures (a2-droits @fca815c8fa) : 4 bis À FAIRE après prod 37.
- A3-01 + PT409 (a3-sql) : 2 bancs nav à rendre (k1/umzug-u4-material-pglite, k436-gemeldet-nur-doppelschicht).
- fiche 334 @21fe827a2e ; t06, T02 (orphelins portés par ba-24).
- File du jeton App.jsx : rech → ba-24 (T4-02 + FAUTE-14) → gf38 → app37 W2.
- Migrations 38 : 432200 ?, 432530, 432540, 432560, 432570, 432580.

## 6. PAS ENCORE COMMENCÉ / ARRÊTÉ EN ROUTE
- a3-lib : jetons n°4 bedarfsprognose (A3-lib-02), 5 befaehigungen (04), 6 eigene-unterweisungen (03, AUS neuf), 7 entscheidungen (06), 8 treffpunkt (14/15) ; A3-lib-08 et 10 (modules). PAS COMMENCÉS. smart-ki : parts 1 à 6 de la suite ARRÊTÉES (part 0 faite).
- s-noms37 : complément C6 #210/#211 — attend le harnais C6 joué après prod 37.
- C6 (montants de paie, 5 clés #209-#213) : HORS lot d'allumage tant que preuves s-lohn04 + wagon É1 absentes.
- chef-serveur-2 : verdict perf final après mesure P1 T0+6h ; secours perf trig_01EEEUHChuv6C7n2dMYRRYR3.
- SUIVI-PROD.md périmé depuis 10:15Z : à reprendre par le coordinateur.

## 7. NON ALLUMÉ (à allumer, dans l'ordre, staging puis prod, règle DÉJÀ)
Après prod du 37 : LOT-NACH-PROD-37.sql (m1/allumage-1113) — 12 clés :
ma:plan_nur_echter_storno=an, komm:anfragen_nur_mit_recht=an, smart.zwilling_woche=an, smart.ma_pastille=ein, josan.ma_heute=ein, smart.morgen_abend=ein, smart.kette_kompass=an, smart.vorschau_kette=an, smart.staffelstab_lage=ein, smart.radar_lage=ein, smart.ziele_44=ein, smart.dauerauftrag_server=ein.
Puis LOT-2 ⑦ postfach:domaenen=an (334). Puis 315 (migrations 432390/432400 posées au 37).
Avec l'OK du propriétaire seulement : josan.vorwarnen (banc v5 25/25, capture envoyée).
Après prod du 38 (wagon 36) : josan.arbzg_tor.
Livrés AUS, à allumer quand prouvés : rechnung.register_v5 (rech), planung:arbzg_nacht, app_state.ma_schreiben_nur_regel, verlauf:austritt_satz_maske, fuhrpark:fahrzeug_notiz_eng.
Écritures app_config en prod : demander au propriétaire une phrase claire (classifieur).

## 8. LIEN AVEC M3 (son propre compte ; bus passation/M1-M3/ : PROTOCOLE, SUIVI-LIAISON, M3-VERS-M1)
- Dis à M3 : « A = M4 », ses DEMANDE vont à M4. Clone liaison-m3 (Sonnet suffit) OU lis M3 toi-même à chaque battement.
- M3 attend le SHA PROD DU 37 pour : merges + 4 bis de lnp3 (@b3824e2021, express n°2 LN papier), rech (@7f1140d7fa, express n°3), tuto37, app37 (W1/W2), gf38, css37.
- Express lnp3 et rech : déployer APRÈS la prod du 37, mergés sur son sha.
- rech : incident navigateur n°1 déjà compté (un 2e = arrêt).

## 9. HORS TRAIN (propriétaire)
- LOGO JC Aurore : web fait ; reste exe 1.0.1 + APK vc3 recompilés au bureau par le propriétaire → contrôle signature, mise en ligne, test.
- T18 Worker : fiche à remettre au propriétaire après la prod du 38.

## 10. FENÊTRES : toutes les 21 du compte M1 sont archivées (PASSÉ reçus ; chef-37 coupé en pleine passe, état sauvé). À cloner chez toi si pas déjà fait : chef-37, chef-serveur-2, s-droits37, s-noms37, a3-sql, liaison-m3 (+ toutes les autres déjà annoncées dans RELANCE.md).

## ÉTAT TENU PAR M4 — 15:47Z
- §1.9 FAIT : « A = M4 » écrit à toutes les fenêtres et à M3 (15:47Z).
- §2 variables de prod : les 6 NOMS sont présents chez M4 (vérifié 15:47Z, valeurs jamais lues). La prod du 37 n'est pas bloquée par là.
- §3 sceaux-morts : décidé AUTREMENT que la recommandation (A). (B) à 15:02Z puis (C) à 15:43Z : A2-gestes-03 sort du 37 (pas d'ajout dans CONNUS : un rouge neuf n'est pas « connu »). Lots 009-024 rendus (s-lib37, a2-droits, s-maplan37, a3-lib) ; 006-008 chez chef-37 (jumelle, reprise 15:25Z, tête 43b68e8528). GO estimé 16:30–16:45Z.
- §4 : A2-gestes-03 + drehbuch a2-gestes → 38, porteur M2.s-noms37 ; permis v4 → M2.s-droits37.
- §6 : renfort suite t03 v2 → M1.a3-sql + M2.chef-serveur-2. SUIVI-PROD.md : repris par M4 à la prod du 37.
- §8 : M3 a l'heure estimée de la prod 37 ; liaison-m3 recréée sur le compte M4 (bus seul vers M3).
- §10 : les 20 fenêtres ont leur jumelle sur le compte M4 (FENETRES-M4.md). synchro : arrêtée, non recréée.
- Hors liste : HOTFIX KW47 écrit en prod à 15:42Z (ordre du propriétaire).
