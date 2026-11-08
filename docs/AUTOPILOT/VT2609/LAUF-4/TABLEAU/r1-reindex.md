# B.r1 · r1-reindex (PRIO 0 PAIE) — audit remontée R1

Base a1f95e4a4. Décision A : « Zeile löschen » réindexe state:ist / state:anwesen / state:psaq
(clé `tag_bi_d_pi`) selon la règle conf2/durchfuehrung (p<pi reste, p==pi part, p>pi -1).

- lib/schichtSpeicher.js : `ZEILE_EINSATZ_SPEICHER` + branche dans `nachZeilenLoeschungReindexieren`.
- lib/zeileEinsatzNachziehen.js : I/O (positionsUmbau, lecture DANS sSeriell, chutes nommées).
- Banc src/__tests__/audit-remontee/r1-ist-gleitet-nach-zeilenloeschung.test.js :
  rouge sur la base (C payé 330 au lieu de 240), vert après ; mutants 6/6 tués.
- App.jsx : 4 lignes modifiées, 0 ajoutée (22520 inchangé) — EN ATTENTE DU JETON de A.

## État
- 2026-11-06 : lib + banc poussés ; DEMANDE de jeton App.jsx envoyée à A.
- 2026-11-06 : patch App.jsx en attente de jeton rangé dans TABLEAU/r1-reindex-app-jeton.patch (App.jsx non touché sur la branche).
- 2026-11-06 (2) : périmètre élargi (B : R1 + ZF-06 + ZF-06 bis + PS-06).
  · Duplication d'un Kasten : `nachDuplikationReindexieren` décale aussi ist/anwesen/psaq (baustelleCascade.js).
  · hinweise (`wi_bi`) et elkontrolle (`tag|bi|d`) ne portent PAS la rangée : rien à faire pour « Zeile löschen » ;
    à la duplication ils étaient déjà décalés.
  · Serveur : banc pglite r1-ist-spiegel-folgt — ist_zeiten suit (pos_idx + ma_name) quand la case porte son nom.
    CONSTAT ouvert (it.fails, migration hors lot) : case sans maId/name → ist_zeiten garde le ma_name de l'ancien
    occupant (`coalesce` dans kvs_ist). La paie lit le KV : pas d'effet paie mesuré.
  · Défense adapter.js (refuser une case Ist au nom/maId différent) : NON PRISE — pas sûre (un renommage
    laisse l'ancien nom dans l'Ist ; « abgerechnet als » diffère légitimement de qui a saisi ; la porte
    istSetzen n'inscrit aucune identité, donc la défense couvrirait peu).
  · Banc voisin agenten-widerlegt-r08 : dépendances injectées (ZEILE_EINSATZ_SPEICHER, setIst/setAnwesen/setPsaq).
  · Patch App.jsx (6 lignes modifiées, 22520 inchangé) : r1-reindex-app-jeton.patch, en attente du jeton.
- 2026-11-06 (3) : R5 (C.aud-remontee 3b479a4c0, dupB au milieu) couvert par le même correctif — banc ⑧ (B garde 540 ; sans décalage : 450). NB : ⑤ ⑦ ⑧-liste ne passent qu'avec le patch App.jsx (jeton).
- 2026-11-06 (4) : VERDICTS — C.aud-remontee ACCEPTÉ sous condition de la pose du patch ; C.aud-plan ACCEPTÉ, m1.
  · m1 corrigé : setIst / setAnwesen / setPsaq prennent `{nurAnzeige:true}` → l'écran suit, AUCUNE 2e écriture
    (le module a déjà écrit). Banc ⑨ ; mutants 11-12 tués (12/12 au total).
  · Risque résiduel noté (C.aud-remontee, mineur non bloquant) : si la réindexation tombe APRÈS l'écriture de la
    semaine, le toast dit « neu laden » mais rien ne la rejoue. Non traité ici (file de reprise = changement plus large) ;
    à prendre en suite si A le décide. Détection prod : requête R1-02.
  · Patch App.jsx : 9 lignes modifiées, 22520 inchangé.
- 2026-11-06 (5) : JETON A (20261106T214101Z-A-B_r1-h5fd) — App.jsx 607/6934/9482/9488 POSÉS, texte exact de la 1re DEMANDE.
  · RESTE (extension demandée à A) : 2052/2082/2088 (`nurAnzeige`, m1), 8596/8616 (dupB, R5/ZF-06 bis) et 9482 en
    `nurAnzeige` — r1-reindex-app-extension.patch. Jusque-là le banc r1-ist-gleitet ⑤⑦⑨ est ROUGE (attendu) :
    NE PAS PRENDRE AU TRAIN avant l'extension.
  · ZF-06 REFUSÉ par C.aud-zeit (garde serveur trg_15z refuse le déplacement d'une case avec meldung/geprueft) →
    migration 20261107137500_r1_ist_garde_reine_verschiebung.sql : la garde reconnaît un DÉPLACEMENT PUR (case identique,
    même semaine/jour, rangée du dessous qui remonte ou autre Kasten, source quittée). Banc pglite r1-zf06-garde-server
    (repris de C.aud-zeit 808c762b0) : rouge sans migration (2/4), vert avec (8/8 dont copie/retouche/descente refusées) ;
    mutants SQL 4/4 tués. Banc g2-ist-garde : son monde « sans la migration » saute aussi 20261107137500 (8/8).
    APPLICATION de la migration : geste de A (staging puis prod).
- 2026-11-06 (6) : extension du jeton (A 20261106T215223Z-A-B_r1-w3su) POSÉE : 2052/2082/2088/8596/8616/9482. App.jsx = version finale ; r1-ist-gleitet vert. Migration 20261107137500 : posée par A après VERDICT ZF-06 de C.aud-zeit.
- 2026-11-06 (7) : ZF-02 (B zuiz) — storage.js ausstandSelbstErledigenRoh : un refus au rejeu, quand le serveur a BOUGÉ depuis erw.v, relit (serverStandLesen, lecture factorisée) et fusionne à 3 voies ; serveur immobile → corbeille au même tour (LOT 1424 inchangé). Banc zf02 (repris de C.aud-zeit 0cb38f22f) rouge ① → vert 3/3 ; voisins non-pglite 575/575 ; pglite en cours.
- 2026-11-06 (8) : ZF-06-g (C.aud-zeit t8tj/wzwx) — garde v3 20261107137600 : le déplacement n'est reconnu que si l'homme de la case source (ist_zeiten, sinon maId/name) est celui du plan À LA CIBLE ; la lib attend l'écriture de la semaine (planGeschriebenAbwarten, 10 s). 137500 non réécrite (citée par g2). Banc serveur v3 10/10 ; sans v3 : ZF-06-g + mauvais homme ROUGES. Risque : case geprüft/Meldung sans identité (miroir ist éteint) → réindexation refusée, nommée.
- 2026-11-06 (9) : prod train 23 (dcccbfb32) fusionnée (d8711a1c2). ZF-02 TRANCHÉ : sur cette base le rejeu tombe en COLLISION et H2 gare la clé positionnelle state:ist (« positionell », attend un OK) — plus de corbeille, rien perdu ; fusion automatique d'une clé positionnelle refusée à dessein (H2 / R6). storage.js REMIS identique à la prod (mon correctif 42501 devenu inatteignable) ; banc zf02 ① mesure la doctrine H2 (3/3). VERDICT A.rel-droits : garde v3 ACCEPTÉE (poser 137500 PUIS 137600 ensemble). B.kvdroits : sa greffe 108100100 compose avec ma garde (bloc MA inchangé).
- 2026-11-06 (10) : R6 (C.aud-remontee oc7c, banc c6424f5b7) — storage.js dreiWege : un enregistrement von/bis changé des DEUX côtés est un ATOME (pris entier selon meinsGewinnt, conflit tracé sur l'enregistrement). Banc r6 rouge 2/2 → vert 5/5 ; mutants 3/3 ; voisins non-pglite 577/577 ; pglite en cours. A : 0 fusion suspecte en prod → aucune reprise de paie.
- 2026-11-06 (11) : R4 (C.aud-remontee e8x7, banc ca2f3ee78) — ladeplan.js : wochenFenster et ordneNachIndex ne gardent qu'UNE fois un tag dupliqué de plan:index (1re occurrence ; la 1re semaine, l'état vivant, gagne toujours). wochenLesen inchangé (contrat « une réponse par tag demandé »). Banc r4 rouge sur la base → vert 6/6 ; mutants 3/3 ; voisins ladeplan 309/309. App.jsx inchangé.
- 2026-11-07 (12) : train 24 (A.t24 rieo point 2) — zf02 ① rouge sur caa4fb306 : CAUSE = droits-fuites B1 d304cf10e (state:ist devient PART du MA → rejeu par app_state_eigen_schreiben : case du MA écrite, case EL intacte, rien en file), NI ZF-02 3db0f0162 NI zf01-t23. Banc ① mesure les DEUX chemins strictement (selon le protocole RPC). Vert branche 3/3 et caa4fb306 3/3 ; contre-épreuves (chemin forcé faux) rouges des deux côtés. Aucun code de prod touché, aucune borne montée, aucun test retiré.
