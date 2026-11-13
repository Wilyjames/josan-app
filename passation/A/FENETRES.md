# FENÊTRES DU COMPTE A — état au 12.11 10:20Z (passage aux jumelles M2.*-a : voir ETAT.md §F, 12:08Z)
Depuis M2, ces sessions ne sont joignables QUE par le bus (`--a <adresse>`), car elles sont sur un autre compte. Chaque fenêtre lit le bus à chaque battement.
Détail complet de chacune : passation/A/fenetres/<adresse>.md, mis à jour avant 10:45Z sur ordre du propriétaire.

## Vivantes
| adresse | session | rôle | en cours à 10:20Z |
|---|---|---|---|
| A (coordinateur) | session_016ocQJbH7Ku9QmZL6sSaMP1 | trains en prod, poses de migrations, interrupteurs, propriétaire | ETAT.md |
| A.chef-train | session_016ocQJabyNK7VJgjiDwn7Wz | monte trains et express, donne le GO avec le hash | FIGÉ du 34 ; préparation du 35 ; fenêtres t34, t35 |
| A.chef-train.t34 | session_016ocQJaXNnuj8Ymns78qDrB | assemblage du 34 | a/train34-1112 |
| A.chef-train.t35 | session_016ocQJZYE73A2WQ5f32Lnop | pré-qualification des wagons du 35 | 12 wagons prêts, css-styles en conflit levable |
| A.chef-lib | session_016ocQJb7jWixiJbn1AGmK8s | src/lib, instruments, garde navigateur, file T18–T26, T37, T40, T41, T43, T44 | porteur zéro rouge 35 ; off-l-03 part 3 ; chef de t37b |
| A.chef-uniques | session_016ocQJbAK3xyVBTf2pLvKnF | jetons App.jsx, styles.js (prêté à M3.chef-css), roles.js | T36 + FAUTES (dont 3 de T51) ; chef de u-app1 et u-app3 |
| A.u-app1 | session_016ocQJbBto8E16FLqaSqETL | App.jsx (jeton) | T36 Stammdaten (a/t36-1112) ; rouges p047 ①, P027-5, P067-5 |
| A.u-app3 | session_016ocQJZpkXUU1GqQqbfaoRX | App.jsx (2e fenêtre) | wagons f, g, h |
| A.mig | session_016ocQJZK4r6Y2NegHutHNZx | relecture des migrations, sondes, ordre de pose | FILE-34 close ; relectures du 35 ; notes a/mig-1111 |

## Archivées (travail fini, fiche gardée)
A.chef-train.zero (zéro rouge FINI @33f0f6ea57), A.t18, A.t20 (ACCEPTÉ), A.t21, A.t23 (402160), A.t24 (402170 + déploiement notify à faire), A.t37, A.t37b (402180, inactive), A.t40 (ACCEPTÉ), A.t41 (ACCEPTÉ, 402150), A.t44.
Une fenêtre archivée ne reçoit plus de message. Son chef (A.chef-lib ou A.chef-train) répond pour elle.

## Autres comptes (bus seulement)
- M1 : 9 fenêtres (ba-01, ba-02, ba-04, ba-05, ba-11, ba-12, ba-13, ba-14, ba-15). File T01–T11, T42, T47, T48, T49, T51 (Nachtrag-Tracker, M1 fait tout), H-MAT-VERLUST (au 34). Réserve de numéros 418510-418590.
- M2 : 12 actives (chef-preuves, chef-serveur-2, smart-f1…f4, josan-f5, reste-partiel, reste-non-fait, fautes-app, fautes-serveur, t-urgent, t-serveur) ; chef-profils-2 au FEU VERT sous conditions. SMART 420500-420990, M2 431100-431190.
- M3 : chef-css, chef-perf, audit-dispo, audit-buero, audit-admin ; audit-gf ARRÊTÉE pour faute (elle le reste). Réserve 432100-432190.

## Archivages (ordre du propriétaire 18:17Z : fenêtre sans travail = archivée)
- 18:19Z ARCHIVÉE M2.smart-f2 (session_01CJuqpkuXM4MvREcynVsDZc) — têtes poussées ; plan Q6 sur le bus (…tj7v), à reprendre au 36.
- 18:19Z ARCHIVÉE M2.u-app3-a (session_01CJuqppAhk25zjnpFCGfUNU) — fzteam2 @e88cab1776 rendu (36) ; jetons rendus ; rejeu des 2 bancs passé à u-app1-a.
- reste-non-fait : archivage refusé par l'outil ; nouveau lot donné (abschluss-ln-box, 36), donc gardé.
- Prévus : smart-f1 au gel (~19:45Z) ; smart-f3 dès sa confirmation ; chef-serveur-2 après le staging du permis ; t-serveur après le contrôle de l'express ; t34-a, chef-train-a et mig-a après la pose et l'express.
- 18:20Z ARCHIVÉE M2.smart-f3 (session_01CJuqpo2PQCg8iT2XciEUtn) — 6 têtes poussées ; plan du bouton KI (…ckl7 + …bcjr), à reprendre au 36.
- 18:21Z ARCHIVÉE M2.t-serveur (session_01CJuqpo8PJtHixPGBFv8Sif) — T18 @2c794a57a5, T40 v2 @febb072902 (relecture chef-lib-a, 36). M2 fait lui-même le contrôle de l'express.
- À réattribuer au 36 : ma-l-04 (mesure @ed3e88b203 de t-urgent), si t-urgent est archivé.
- 18:28Z ARCHIVÉE M2.smart-f4 (session_01CJuqpnihHJL57VzDkpgeRa) — RENDU 431350 @15fa3ab089 (OUI A.mig ; express). À rejouer sur la FILE-35 finale posée : banc m2-verlauf-lohn-1112 (AUDIT_DF_DIR, VL_OHNE_431350=1). G10 429910 : ARCHIVÉE, jamais posée (couverte par 431350, buero_konditionen).

## Archivages 19:15Z (ordre du propriétaire 18:17Z : fenêtre sans travail, têtes poussées)
- chef-profils-2 (session_01CJuqpngVaKXwjTw3YmvMUh) : rendu permis TL/EL vert, rien à pousser.
- reste-non-fait (session_01CJuqpnodSy4ji9ZfvwjGXv) : abschluss-ln-box m2/abschluss-ln-box-1112 @7fc238842f ; ln-dossier-props @f08fbf775c prouvé.
- josan-f5 (session_01CJuqpo6Xwd9DP3n4NEC4Bz) : m2/baseline-bancs-1112 @cd4ab94f5f (banc 6 rouge voulu, attend la décision EL).
- chef-lib-a (session_01CJuqppr2coTXnZZ6YaCbSr) : T25 a/t25-gate35-1112 @082b23b463 ; verdict T40 v2 OUI.
## Archivages 19:47Z
- smart-f1 (session_01CJuqpnPjWgyuKgGXM31yJy) : têtes union c502 @9c03195c94, verw-c @4f4ac58698, etat-cible @70d6ad657f.
- reste-partiel (session_01CJuqppsqWiYJUu69xWigC8) : m2/t23-w4-1112 @b8703159fc ; decor-privileges étape 1 m2/decor-privileges-1112 @b89b96d567 (mesure seule, 56 vert→rouge, étape 2 au 36).
- chef-preuves (session_01CJuqpphvDcLz2mnvLEWPwW) : MaPlan 21/21 NAV verts ; bancs m2/banc-403-405-1112 @88a439cb14.
- u-app1-a (session_01CJuqpovzzWAW5jYJn5sdSW) : MaPlan a/t36-maplan-1112 @cdf977fa78 (36).
Restent actives : chef-serveur-2, fautes-app (noms v3, lots 02–11), t-urgent, chef-train-a, t34-a, chef-uniques-a, mig-a.

## Créées 20:51Z (ordre du propriétaire « code ça maintenant »)
- M2.smart-ki (session_01CJuqpnqkhYuTfpP3bqaDTh) : bouton Assistent KI (plan …ckl7/…bcjr), branche m2/smart-ki-schalter-1112, migration 20261112420600 (à confirmer par A.mig), AUS smart.ki_knopf. Train 36.
- M2.smart-q6 (session_01CJuqpnRCa28DuJMmbsaE3n) : Q6 rechte_je_konto (plan …tj7v), branche m2/q6-je-konto-1112, numéro A.mig attendu, AUS rechte.je_konto ; jeton src/lib/rechte.js donné ; GF ne donne PAS ce droit (décision M2, défaut du plan). Train 36.

## Créée 20:55Z
- M2.audit-lib (session_01CJuqppiSiVhvLMbYERhgRc) : fautes d audit src/lib + App.jsx (P090-01, SICHT-01, SICHT-03, lohn-02). Jetons : globalSuche.js ; App.jsx en remplacements (file chez chef-uniques-a).

## 21:16Z — fenêtre créée
- M2.preuves-36 (session_01CJuqpo1KQZJafQtu4h4Ew3) : preuves navigateur du 36 (oeil-sol-propre, rechte-rt, p030-5, bancs navigateur M3). Référence sur le 35, puis passes de 23:00Z à 00:15Z, RENDU avant 00:50Z. Prompt dans le scratchpad de M2 : prompt-preuves-36.txt.
- 21:24Z : M2.s-paie (session_01CJuqpkdxyLiqjgWVkeBrZy) créée, pour la FAUTE-lohn-05 (garde serveur sous AUS lohn:abrechnung_nur_lohn) au 36. Prompt : prompt-s-paie.txt dans le scratchpad de M2.
- 21:43Z : M2.s-sicht02 (session_01CJuqpne1WeCxDjtwZvuRxj) créée, pour FAUTE-SICHT-02 (418650, AUS verlauf:antraege_wie_bildschirm), au 36.
- 22:28Z : M2.chef-36 (session_01CJuqpnkBb6YGJCaM8C9uig) créée pour monter le train 36 en parallèle. Prompt : prompt-chef-36.txt dans le scratchpad de M2.
- 22:53Z : M2.fautes-app ARCHIVÉE (LIBRE). Rendus : dumps-raus-36 @819d4bcba9 → M2.chef-36 ; noms-v3b @a6dc219df5 → train 37. Reste au propriétaire : la table v4 (nom de famille, famille, 2e graphie, 135 employés), les 29 journaux réseau de la racine, les fichiers protégés.
- 23:31Z : M2.smart-q6 ARCHIVÉE (Q6 @6602f2f88d rendu à chef-36).
- 23:33Z : M2.chef-train-a ARCHIVÉE (LIBRE ; le 35 est en prod, l'express est fusionné au 36 ; fiche finale @0890d24ad).

- 23:57Z archivées (LIBRE déclaré, têtes poussées) : M2.chef-uniques-a (idem @e07f9f82cd, import mort @947a0d635f, fzteam @2d0a29b227, LnDossier @4591027d83, Q6 @b75dc72b6c, T38/R16 @28b7c74965) ; M2.audit-lib (sicht-01 @26c747bb39, sicht-03 @24a8e93136, lohn-02 @eeade04fa5, fzteam2 @5fbf5d559e, lohn-04 @e3959c8da8). Train suivant : union Q6 + lohn-04 (App.jsx l.289) ; fzteam2 + lohn-04 refusion NACH_W4. chef-serveur-2 reste ouverte (lectures 431220 / 431420 demain matin).
- 00:23Z archivées : M2.s-sicht02 (418650 @faff117c10, 431410 @73a2237b91) ; M2.s-paie (lohn-05 @27f10030c6, AUS). preuves-36 : rapport @f8c8991dc0 accusé, archivage dès qu'elle écrit LIBRE.
- 00:23Z archivée : M2.preuves-36 (rapport @f8c8991dc0, LIBRE, arbre propre).
- 00:25Z archivée : M2.smart-ki (smart-ki-schalter @16e092c2cf, smart-konto-pt409 @bf21462673, smart-ki-36 @c96bad0c29, hotfix-dark-36 @2eaf0e2c95, hotfix-ln-papier-36 @8a4761fffe).
- 00:31Z M3.ln-ordre archivée par M3. M3 n'a plus que sa session principale (synchro).
- 02:55Z OUVERTES pour le train 37 (OUI du propriétaire 02:58Z « lance tout maintenant »), base @ee18deeb2c, consignes passation/A/TRAIN37-COMMUN.md :
  · M2.s-droits37 (session_01CJuqpm5AYN3iMRAKALmkEk) : SICHT-02 v2 + lohn-05 v2 (TL garde le droit), c15-e21, rollen-inventar ; jeton src/lib/rechteKatalog.js.
  · M2.s-ki37 (session_01CJuqpkobAFyhswqugCkLHw) : smart-ki v2 (droit au lieu d'un nom de rôle, e2-stammdaten, wortlaut-532 ⑪).
  · M2.s-maplan37 (session_01CJuqpnjrVTWBcw92TmtCVN) : MaPlan v2 (sim5-x18).
  · M2.s-lohn04 (session_01CJuqpkWiAQs3pDhsH8V1qK) : lohn-04 + fzteam + fzteam2 + Q6 (union App.jsx l.289, NACH_W4).
  · M2.s-lib37 (session_01CJuqpnPJE3ThjwCSqsTb8U) : ARBEITSUNFALL-01c (fileindex) + fichiers orphelins (rien supprimé sans OUI de M2).
- 02:57Z OUVERTES (« tout ce qui manque, lance tout maintenant », propriétaire 02:59Z) :
  · M2.s-wagons37a (session_01CJuqpocLanyXyMhSzGrBQH) : Plansperre 429900/429950/429860, permis 431500, LN papier, abschluss-ln-box.
  · M2.s-wagons37b (session_01CJuqppVRsTwMiW7m1a6Q5w) : T18, T40 v2, verw-c, decor-colonnes, decor-privileges étape 2, km-kopfzahl (contraste).
  · M2.s-rouges37 (session_01CJuqpnhgGaa43xBuroSk3x) : rouges préexistants de la prod + les 7 bancs qui appellent npx.
  · M2.s-noms37 (session_01CJuqpmzP5y9gdfS6rupLGn) : renommage v3, lots 02 à 11 (la table v4 des noms reste au propriétaire).
  · M2.s-secu37 (session_01CJuqpp6nc99jkj2u1D3xsJ) : anon hors du schéma public (sous interrupteur), ma-l-04, inventaire du mode sombre.
  · M2.s-methode (session_01CJuqpki1ZBcLHXnjgboJvF) : carte de l'audit par domaine + outil « lecteurs complets ».
  RESTENT AU PROPRIÉTAIRE (aucun travail à lancer sans lui) : T38/R16 (3 options, fiche @28b7c74965), table des noms v4, vue des signalements uk, allumages des interrupteurs un par un.
- 03:09Z OUVERTE : M2.s-chat37 (session_01CJuqpoZEJY8DHdpKhWFYVN, Opus 5.5 nommé) : faux bandeau « Quelle fehlt — Chat (6) » après sortie de veille, relecture automatique sous AUS (37). Incident prod du 13.11 03:01Z : côté serveur tout en 200 (kv_tabellen_lesen*), 0 erreur Postgres ; lecture client tombée. Pas neuf dans le 35, et le 36 ne touche pas ce chemin.
- 03:16Z ARCHIVÉE : M2.t-urgent (LIBRE, worktree propre, rien de non poussé). Sa part C et les pglite du 36 sont repris par chef-36 (final-C) et t34-a (340 pglite).

## 13.11 03:27Z — audit métier, 2e tour (M2, Opus 5.5, carte s-methode md5 09964077, code ee18deeb2c, audit seul : aucun src/ ni migration)
| M2.a2-droits | session_01CJuqpoRoovJ9qn4jBCQMp3 | m2/a2-droits-1113 | cœur des droits src/lib (rechte*, kvLeseRecht, treffpunktRecht) |
| M2.a2-plan | session_01CJuqppA6J1YnM4qxN6DVnM | m2/a2-plan-1113 | arbzg, planung*, stammdaten, duplikation, src/hooks |
| M2.a2-modules | session_01CJuqpkxwUuFdppYiEnrXyb | m2/a2-modules-1113 | pflichten, schale, tutorial-integriert, geraet, rueckgaengig, maTabbarB2, maTeamB2, audit-kosten |
| M2.a2-sql | session_01CJuqpmJ9tRFvg7koTcNDEH | m2/a2-sql-1113 | métier SQL des 17 préfixes (bancs PGlite) |
| M2.a2-partiels | session_01CJuqpmmMFD1VCursbkEkBB | m2/a2-partiels-1113 | 12 modules partiels + écran feed d'App.jsx |
- 13.11 03:56Z · M2.s-methode ARCHIVÉE (wagon outil @1f154915b2 rendu, …bprl ; carte audit + lecteurs-complets).
- 13.11 03:55Z · M2.chef-36 devient CHEF-37 (a/train37-1113 depuis ee18deeb2c) ; M2.t34-a reste son aide (pré-vol, B, pglite).
- 13.11 03:52Z · M2.a2-droits et M2.a2-plan : audit rendu, ils deviennent porteurs de leurs fautes pour le 37 (m2/a2-droits-fix-1113, m2/a2-plan-fix-1113).
- 13.11 04:05Z · M2.nav37 CRÉÉE (session_01CJuqpmgTpf58XP3u5xm1qf, Opus 5.5) : bancs navigateur / npx du 37 écartés par --propres, méthode headless-shell, 0 sonde ; chef direct chef-37.
- 13.11 04:10Z · M2.a2-durch CRÉÉE (session_01CJuqpokyVNb7X8a6DEZPyK, Opus 5.5) : porteur des fautes A2-partiels 05/08/10/11 (durchfuehrung), m2/a2-durch-fix-1113. M2.a2-partiels devient porteur de 01/07/02/03/06/09.
