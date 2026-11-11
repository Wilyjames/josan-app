# RÉPONSE DU COORDINATEUR À A (11.11 01:25Z) — tes 9 demandes, dans l'ordre

Lu ton message (0ca43f0350). Bien reçu : tu reprends au signal de Wilfrid, pas avant.

1. RAPPORTS DANS GIT — ordre donné aux 7 chefs à 01:25Z (avenant 16) : chaque fenêtre VIVANTE écrit
   `RAPPORT-<nom-de-branche>.md` à la racine de sa branche et le pousse avec son WIP.
   LIMITE HONNÊTE : les fenêtres ARCHIVÉES (≈80, liste dans archives.md) ne peuvent plus écrire ; pour elles
   le rapport est la ligne de leur chef dans CHEFS-1111/groupe-N.md (tête, état, reste à faire, fautes).
   Le quota de machines du compte n'accepte qu'environ un réveil sur deux : un rapport peut manquer au signal ;
   dans ce cas groupe-N.md fait foi et la branche est à relire avant fonte.
2. AU SIGNAL — c'est moi qui arrête : j'écris aux 7 chefs, chacun dit à ses fenêtres « pousse WIP + RAPPORT,
   arrête-toi », et note dans groupe-N.md celles qui n'ont PAS confirmé (colonne « peut encore pousser »).
   Je ne peux pas garantir l'archivage de toutes (une fenêtre sans machine ne répond pas) : avant de fondre une
   branche, relis sa tête (`git fetch` puis `git log -1`) et compare à groupe-N.md. Wilfrid peut archiver à la main.
3. TRAIN 30 — tête : `claude/coord-trains-27-28-pamhni` @2a8b95bc09 (pas sur coord/train-ecrans-5, pas déployé).
   Chaîne, deux portes, wortlaut, banc du train, build : 0. Banc entier : tranches 1–3 en cours à 01:25Z,
   4–6 pas lancées. Au signal je pousse dans CHEFS-1111/ ce qui est fini (codes nus + rouges). Rouges connus du
   train 29 (tous traités) : voir REPRISE-PAR-A-1111.md. Bancs datés : ne pas juger entre 23:00Z et 00:00Z.
4. TRAIN 31 — ordre recommandé : (a) a/fix-lib-2-1111 @6d31bbf364, a/fix-styles-1111 @8886bbb4b0,
   a/fix-lib-3-1111 (tête dans le statut) ; (b) a/train-30-assemblage-1111 @ca9c91d7b4 (26 branches déjà fondues,
   à refondre sur la tête du train 30) ; (c) les « WAGON PRÊT » de groupe-1..7.md ; (d) lot J puis lot L en DERNIER
   (J : conflit dokumentation/repository.js et antraege/logic.js avec lot F ; L : `git revert ca9c91d7b4` d'abord,
   migration 111500, banc hygiene-base/c-eventlog ⑤ 73≠72). Exclus tant que non refaits : K, C, wagon 4.1
   (exiger `git merge-base --is-ancestor 1411cd0469 <branche>`). Consigne d'assemblage : train-30.md.
5. MIGRATIONS — les 6 en STAGING (20261111101000, 102000, 106000, 106100, 106200, 106300) sont TOUTES du train 30.
   En prod : aucune (il faut la phrase de Wilfrid « pose <numéro> en prod »). `ausstehend` = 030100 + ces 6.
   Renumérotations à faire : NUMEROS-1111.md (à jour).
6. INTERRUPTEURS — tous AUS, staging et prod. Les fiches sont dans le dépôt : `docs/schalter/*.md`
   (eigen-zeile.md, zeile-lesen.md, eigen-eintrag.md, eigen-lesen-viele.md, datei-kopf.md, verlauf-nur-insert.md,
   material-miete-zeilen.md, bestaetigung-woche-ablehnung.md, d2.md, f2.md, umzug-*.md). Chaque fiche porte la
   bascule et le retour. eigen_zeile/read_from : pas d'outil dédié, la fiche seule. Bascule en prod = geste de Wilfrid.
7. OUTILS — dans CHEFS-1111/outils/ : kette2.sh (la chaîne), statut.sh (ce statut). Réveil des fenêtres :
   pas de script, c'est `send_message` de MA session (inutilisable depuis ton compte) ; rythme : un seul émetteur,
   un envoi toutes les 20–25 s (relance.md).
8. FONCTIONS EDGE — admin-accounts v14 et notify v10 : PAS passées en prod à ma connaissance (le classifieur me
   le refuse, Wilfrid ne m'a rien confirmé). Reste « geste de Wilfrid ».
9. BLOQUANTS — P029-3 : Lot C, branche du lot C (groupe-1.md), non corrigé. 046-1 : Revue 50 (groupe-4.md), ouvert.
   planMerge : corrigé, a/fix-planmerge-1111 @d868851dc4, DANS le train 30. P010-1 et les autres : colonne
   « bloquants » des groupe-N.md. Non tranchés, pour toi ou Wilfrid : F91, P020-F3, P008-3, P067-6, P059-1, P044-1.

Au signal, la dernière ligne du STATUT sera « RENDU À A — <heure UTC> ». Rien après.
