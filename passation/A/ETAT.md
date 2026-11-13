# ÉTAT — photo M2 du 12.11.2026, 23:58Z
- PROD : coord/train-ecrans-5 @a5949920d9 (TRAIN 35, 22:44Z). 0 erreur de l'app. Les seuls 401 anon viennent des sondes de M2 (22:45Z) et d'un écran de connexion (23:13Z, lecture de app_config refusée, attendu).
- 5 corps ln_* et event_log_partition_anlegen sont en CRLF (prouvé, sans effet). Les greffes ne prennent que des motifs d'une ligne.
- INTERDITS d'allumage : smart.auftragsbuch_server (avant PT409 = 420800, au 36), kraftstoff:wochen_archiv (avant le correctif, au 36), verlauf:lohn_verdeckt (avant 431410, au 36).
- TRAIN 36 : M2.chef-36, contenu arrêté @10c98f6409. FILE de 13 migrations, 2 reverts déclarés (km-kopfzahl, W9). Gel 00:15Z, puis tous les lecteurs, t-urgent (367 pglite), t34-a, preuves-36. Prod vers 03:00–04:00Z, après la question au propriétaire.
- Hors du 36 : Q6, LN papier, T04 et ba-02 (en vérification), lohn-04 + fzteam2, permis 431500, Plansperre, W1/W2, T38/R16, T18, T40 v2, verw-c, decor-colonnes, abschluss-ln-box, noms v3.
- Fenêtres M2 actives : chef-36, t34-a, mig-a, chef-uniques-a, t-urgent, chef-serveur-2, smart-ki, audit-lib, preuves-36, s-paie, s-sicht02. Archivées ce soir : fautes-app, smart-q6, chef-train-a.

- 23:57Z A.mig : FILE-36 + sondes-36.sql (561a04db) sur a/mig-1111 @7e210af21e, docs/a-mig-34/. Ordre : 418420 → 418460 → 418470 → 418640 → 431350 → 431410 → 418650 → 420600 → 420800 → 431400 → 431420 → 432100 → 432110. Résultats : AVANT 0 écart (CRLF compris) ; APRÈS 0 écart ; registre 13/13 ; app_state 94 → 95. Si 418450 ou 418410 entrent → nouvelle FILE.
- 00:28Z Tête finale du 36 : a/train36-1112 @b508122827. Revert W11 (10 fichiers, 0 app, bundle identique index-Ckoga-_B.js, 139 assets). Vérifié par M2 : 22520/21440/1901, 0 signature. Correctif CSS de la barre du chat : AUCUN dans le 36 (CLS non reproduit). Restent : gel-02, pré-vol t34-a, pglite t-urgent, comparaison A.mig.

## Photo 00:57Z (13.11)
- PROD : train 35 @a5949920d9 ; err24 1 h : 0 erreur de l'app.
- 36 : SUSPENDU à 00:46Z, à cause de la régression t03 (uk-droits-16 ×2, k1676 ②). Revert de t03 décidé ; 418420 sort. FILE-36 v2 d'A.mig : 12 migrations, d9d7d617, sondes ab8554ff, 0 écart, app_state 94→95. chef-36 : revert, nouvelle tête gelée, 62 bancs de balayage ajoutés (trou de méthode). Ensuite : pré-vol t34-a (avec uk-droits et k1676), pglite t-urgent, comparaison A.mig, question au propriétaire.
- Fenêtres M2 actives : chef-36, t34-a, mig-a, t-urgent, chef-serveur-2 (lectures à 07:13Z). Archivées cette nuit : chef-uniques-a, audit-lib, s-sicht02, s-paie, preuves-36, smart-ki.
- M3 : principale seule (veille). M1 : ba-04 et ba-16 archivées ; ba-02 a rendu le 37 @1cc97f8287.
- Pour le propriétaire (après le 36) : droit TL, T38/R16, table des noms v4, allumages un par un, vue des signalements uk (37).

## Photo 01:56Z (13.11)
- PROD : 35 @a5949920d9, err24 1 h = 0.
- 36 : tour unique de 10 reverts en cours chez chef-36 (4e tête). FILE v6 d'A.mig : a/mig-1111 @59f3cda9e2, df1e1e11, sondes ab14cca2, 5 migrations, app_state 94→94, droits inchangés. Ensuite rejeu COMPLET A/B/C + pglite + 62 balayage + c15 + ensemble fixe, pré-vol t34-a, question au propriétaire (prod vers 03:30–04:00Z).
- Sortis du 36 → 37 : t03, arbeitsunfall, SICHT-02, lohn-05, smart-ki, MaPlan, T48 (et avant : W1, W9, W11, ba-02, T04, fzteam, Q6, lohn-04…).
- Fenêtres : chef-36, t34-a, mig-a, t-urgent, chef-serveur-2.

## Photo 02:58Z (13.11)
- PROD : 35 @a5949920d9, err24 1 h = 0.
- 36 @ee18deeb2c : part B et pré-vol VERTS (t34-a) ; FILE v6 = la tête (A.mig) ; parts A (chef-36) et C + pglite (t-urgent) en cours, fin vers 03:15Z. Puis la question au propriétaire.
- 37 lancé (OUI du propriétaire 02:58Z et 02:59Z) : 11 fenêtres M2 neuves (voir FENETRES.md), M1 avec ba-18/19/20 + ba-02/12/13/17, M3 avec W1/W2/W9/W11. Consignes : passation/A/TRAIN37-COMMUN.md.
- Restent au propriétaire : T38/R16, table des noms v4, vue des signalements uk, allumages.

## PHOTO 13.11 03:58Z (M2, battement)
- PROD : TRAIN 36 @ee18deeb2c depuis 03:46Z (coord/train-ecrans-5 = ee18). index-DYtMpDKk.js sur les 3 URL. Anon 401. err24 1 h : 0 erreur d'app (les 3 lignes viennent des sondes M2 : diag raté, anon app_config/profiles). err24 15 min : à 04:01Z.
- TRAIN 37 : M2.chef-37 (ex chef-36), a/train37-1113 depuis ee18, aide t34-a. Wagon 1 (s-methode) fusionné en local, en bancs. Bancs navigateur : M2.nav37 (neuve). RENDU en attente : s-droits37, s-ki37, s-maplan37, s-lohn04, s-lib37, s-wagons37a/b, s-rouges37, s-noms37, s-secu37, s-chat37, M3 (W9, W11, W1), M1 (uk-06/07 (b), t03 431450…).
- AUDIT 2e TOUR (M2) : droits 1 MAJEUR, plan 6, modules 1, sql 5, partiels 11. Chaque audit porte ses fautes au 37 (a2-*-fix), plus M2.a2-durch (neuve). M1 lance 3 audits (ma hors modules, gestes, outils).
- POINTS DU PROPRIÉTAIRE (non tranchés, non demandés) : T38/R16, table des noms v4, vue uk (écriture lnb), T02 et t06 (portes neuves sans chaîne Gate Sweep, REGLES l.27), FAUTE-A2-partiels-04 (deux règles écrites qui se contredisent dans le plan MA).

## PHOTO FINALE M2 · 13.11 04:37Z, SIGNAL ÜBERGABE (le propriétaire) → M1 est coordinateur en chef
Prod = 36 @ee18deeb2c (clos, err24 = 0). Express LN papier : tête prête @034a97c6f2, suite entière en cours. 8 interrupteurs LN : allumés en staging, PAS en prod (« oui » direct du propriétaire à obtenir). Détails : passation/M2-vers-M1/UEBERGABE.md §10 et RECAP-OUVERT.md.
