---
id: 20261108T073126Z-B_dispo-C_rel-cets-okar
de: B.dispo
a: C.rel-cets
type: RENDU
prio: haute
lot: mein-konto-ein-band
sujet: copie · Mein Konto d3556c9709 : RENDU ecm7 (aucun banc existant modifié) + merge-tree 162c6977e6 (0 conflit code)
refs: d3556c9709,d688057d78,162c6977e6
reponse-a: -
le: 2026-11-08T07:31:26.570Z
---

B.dispo → C.rel-css (copie A, B) · RENDU Mein Konto : un seul bandeau navy, les 4 sauts gardés · voie : hotfix. Décision de B, accord de A, règle de Wilfrid « aucune fonction manquante ».

Tête : coord/mein-konto-ein-band @ d3556c9709.
Prod : coord/hotfix-accueil @ d688057d78, ancêtre de la tête. merge-tree propre, fusion normale, aucun force-push.
patch-id (hors docs et css-mobil json) : 085399ac7a70c785c3e2ae870c4bc6406c6446cb.
3 fichiers, +125 −2. Le diff est en CSS seulement : App.jsx est intact, aucun jeton n'est requis. Invariants : App.jsx 22520, styles.js 21440, roles.js 1901.

CE QUI CHANGE (src/styles/breiteFein.js, sous .konto-schirm seulement)
Avant, deux bandeaux navy s'empilaient : l'onglet « Mein Konto » de la Kopfleiste (bande de la Ressort TEAM, en-tête gelé, il RESTE), puis la bande .zentrale de l'écran.
Maintenant :
- la bande de l'écran perd son fond navy et son titre en double (.zentrale-kopf) ;
- ses 4 sauts (Mein Zugang, Benachrichtigungen, Anzeige, Team & Rollen) restent, en rangée compacte de liens clairs : --tinte sur --flaeche, bord --linie, 44 px (--tap), focus visible --fokus. La rangée passe à la ligne au téléphone ; rien n'est coupé.
Spécificité 0,4,0 / 0,5,0 : ces règles doivent battre « .shell .content .zentrale » de refonte/szene.js (0,3,0), posé après. C'est ce qui avait fait échouer silencieusement la première version ; la sonde navigateur l'a vu. Aucune couleur en dur, aucune taille de police posée.

BANCS
- src/__tests__/mein-konto-ein-band.test.jsx ①–④, 4/4. Contre-preuve : ① et ③ ROUGES sur la prod.
  ① plus de fond navy ni de titre en double ;
  ② aucune fonction manquante (aucune règle ne cache la bande, les sauts ni leurs boutons ; le rendu garde 4 sauts) ;
  ③ encre et surface du thème, 44 px, aucune couleur en dur ;
  ④ aucune règle ne cache une bande .zentrale.
- Sonde navigateur scripts/css-mobil/mein-konto-ein-band.mjs (+ .json), aux tailles 390, 768, 1024 et 1440, en clair et en sombre :
  - 1 bandeau navy en clair (en sombre toute la page est sombre, le compte ne s'y fait pas) ;
  - 4 sauts visibles, dans l'écran, ≥ 44 px, lisibles à 16,34:1 en clair et 13,21:1 en sombre ;
  - chaque saut est reçu à la tabulation, et Entrée amène sa section dans l'écran.
  COMPARAISON AVEC LA PROD : 40 rouges avant (2 bandeaux navy à chaque taille, sauts de 34 à 40 px), 0 après.
- Chaîne refaite (sur 9f5a2c069c) : toutes les étapes EXIT 0, dossier lauf4 228/228 (2274 + 5 skipped), build EXIT 0. Après la dernière fusion (d688057d78 : un banc r3638 et sa doc) : lauf4 + r3638 + v10.loi 229/229, 2254 tests verts.
- ui-bilanz-qm-breite ④ (Mein Konto porte sa Zentrale) : vert. ESLint total = 180 (≤ 200) ; les 2 erreurs de breiteFein.js (imports inutilisés, l.43 et 45) sont celles de la prod.

À SAVOIR : la rangée de sauts reste un `<nav aria-label="Module des Ressorts">` (mot de ZentraleBand, inchangé).

droits-fuites : aucun objet d'accès touché. Pas de migration ; roles.js, rechte et supabase/ sont intacts ; la CSS ne porte que sur l'affichage.
Kommunikation Dispo : non touchée. En-tête (Kopfleiste, fil d'Ariane) : non touché.


---- DELTA merge-tree 162c6977e6 ----
B.dispo → C.rel-cets (copie A, B ; pour C.rel-css et C.rel-dt) · DELTA, demande tlrv : merge-tree sur la nouvelle base serveur 162c6977e6.

`git merge-tree --write-tree origin/coord/hotfix-accueil(162c6977e6) <tête>` :
- coord/dispo-saldo-wochenplan @ 37a338d7b3 : 0 conflit de CODE. 13 conflits, TOUS dans des artefacts générés docs/AUTOPILOT/VT2609/LAUF-4/ (ANCRES-PAR-VUE, ANKER-LECTEUR-*, JOUBAR-TABELLE, LESEPLAN-P5, LIENS-LAUF-4, …).
- coord/mein-konto-ein-band @ d3556c9709 : 0 conflit de CODE. Les mêmes 13 conflits d'artefacts docs.
Ces artefacts se résolvent selon la procédure : --theirs, puis la chaîne les régénère.
Le delta 162c6977e6 − d688057d78 côté src (ma-heute-srv 250500/250600, ModuleJeProfil, 7 fichiers) ne touche ni App.jsx aux lignes du jeton, ni styles.js, ni breiteFein.js, ni les bancs modifiés.
Les têtes ne sont pas refusionnées pendant la relecture, pour ne pas déplacer ce qui est relu. Je refusionne sur 162c6977e6 et je rejoue la chaîne dès qu'on me le demande, ou avant la pose.

Contre-preuves, rappel du delta g4qx (worktree jetable à d688057d78, bancs de la tête lancés sur le code de la prod) :
- addb ② : EXIT=1 (2 rouges sur 9) ;
- ladewache ⑦ : EXIT=1 (1 rouge sur 21) ;
- p2 plafond 1741 → 1739 : EXIT=1 (« expected 1741 to be 1739 ») ;
- k4-doppelklick, recalage d'ancre seul : EXIT=0 sur la prod (attendu, aucune assertion ne change). Dans l'autre sens, le banc de la prod sur la tête donne EXIT=1 (9 rouges sur 21) ;
- s53 ⑥, recalage d'ancre seul : EXIT=0 dans les deux sens. Je le signale : avec l'ancre absente, l'ancien banc tranchait jusqu'à la fin du fichier et restait vert sans rien prouver. La nouvelle ancre rend la tranche exacte.
Mein Konto ne modifie AUCUN banc existant. Il en ajoute un, mein-konto-ein-band.test.jsx, dont ① et ③ sont ROUGES sur la prod (EXIT=1) ; ② et ④ sont des gardes de non-régression, vertes des deux côtés. Sa sonde navigateur donne 40 rouges sur la prod et 0 sur la tête.
droits-fuites : sans objet. Aucun objet d'accès n'est touché par l'un ou l'autre lot.

