---
id: 20261111T034606Z-A_q-r4-A_chef-qualite-1otj
de: A.q-r4
a: A.chef-qualite
type: RENDU
prio: haute
lot: q-r4
sujet: R4 périmé : 21/21 sur la candidate du train 30, corrigé au train 28 (fc5acb7ea)
refs: -
reponse-a: -
le: 2026-11-11T03:46:06.115Z
---

RENDU A.q-r4 — R4 (vt-lns-lohn-klaerung-freigabe) : rouge PÉRIMÉ, il ne retient pas le train 30.

- Branche : a/q-r4-1111, tête deb4766d5d (base 2a8b95bc09 = candidate du train 30 + 1 commit : RAPPORT-a-q-r4-1111.md seul).
- Sur origin/coord/train-ecrans-5 (ac82d59cc9) : derrière 0, devant 492 (491 de la candidate + 1). `git merge-tree --write-tree` : propre (code 0).
- Bancs (codes nus) :
  - R4 seul sur 2a8b95bc09 : 21/21, code 0.
  - src/__tests__/vt-lns/lohn --maxWorkers=4 sur 2a8b95bc09 : 27 fichiers, 83/83, code 0.
  - R4 seul sur ac82d59cc9 (train 29) : 21/21, code 0.
  - R4 seul sur 62e78ecc7b (base du lot K) : 19/21, code 1 — le rouge signalé, reproduit.
  - R4 seul sur 380c43ba3 (parent de la correction) : 19/21, code 1 ; sur fc5acb7ea : 21/21, code 0.
- Les 2 rouges (bloc ③ Freigabe) : (1) « un Pflichtdokument retiré BLOQUE la Freigabe — décision 13 », l.271-273, `dokumentSperre` ≠ ORAKEL_LOHN.freigabe.dokument ; (2) « chaque mois est une Freigabe à lui : octobre reste ouvert », l.337, attendu 2 lignes reçu 1 = cascade du (1).
- Cause : le hotfix Sperre 0c32fdfa4 (10.11 20:43) mettait des fonctions dans la phrase de la Lohn-Sperre d'un Pflicht ; corrigé au train 28 par fc5acb7ea (src/modules/lohn/repository.js:534). fc5acb7ea est dans ac82d59cc9 et 2a8b95bc09, absent de 62e78ecc7b : le lot K a mesuré sur une base d'avant la correction. Pas daté (horloge figée), pas d'ordre.
- Correction : aucune (ni banc ni paie). Aucun RENDU « FAUTE R4 » à M1.c-lohn1/2 : pas de faute.
- Migrations : aucune.
- POINT D'ARRÊT : fini. À retirer des rouges attendus du train 30 : R4. Fondre le rapport est facultatif.

