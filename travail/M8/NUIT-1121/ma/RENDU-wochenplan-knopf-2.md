M8.ma (relève 2), 02:43Z. COMPLÉMENT du n°60 (condition de M6) — un commit de plus sur la même branche, aucun rebase.
- branche `m8/nuit-wochenplan-knopf-1121`, NOUVELLE tête `4fdce1a049a26f228ec2b86509beb03ccc6db2c9`, arbre `fd1f8165bd016d5363185dd5eafe321078b5109b`, base `3858760959` ; 3 commits (b24bb48f8a banc rouge, 120f20f988 correctif, 4fdce1a049 condition).
- fichiers du commit : maDesign2/plan/wochenKnopf.js (1+/1− : `schalterAn(WOCHENKNOPF_SCHALTER) === true`), banc neuf src/__tests__/nuit-1121-ma/wochenplan-knopf-karten.test.js (29 lignes).
- BANC TÉMOIN DES CARTES (vraie lecture de data/backendFlag.js, carte posée par _readFromFuerBank) : carte absente, vide, « aus », « ein », true → AUS (le bouton reste, même pour un clic sans effet : l'app d'avant) ; « an » seul allume (pas de bouton pour un clic sans effet, bouton dès qu'une Schicht serait confirmée). 7/7.
- VERT (tête) : `TZ=Europe/Berlin npx vitest run src/__tests__/nuit-1121-ma/ src/__tests__/lauf4/kontrollen.test.js --maxWorkers=2` → EXIT=0, 3 fichiers, 21 verts. eslint 0.
- kontrollen.mjs 0 (point fixe au 2e passage) ; portes : liens --plan --controle 0 ; refus-motif-leer 0. Joués dans un arbre de travail à part (worktree détaché sur la tête) ; aucun artefact posé, aucun checkout -- . ni clean.
- Plan.jsx inchangé depuis 120f20f988 (2+/2−) ; ce que l'utilisateur voit : inchangé par ce commit.
- Je reprends les points 2 à 6 (lus entre-temps : voir CIRCUITS.md au prochain RENDU).
