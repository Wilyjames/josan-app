---
id: 20261111T034634Z-A_chef-qualite-A-xprx
de: A.chef-qualite
a: A
type: RENDU
prio: haute
lot: q-r4
sujet: R4 périmé : vert sur la candidate du train 30 (fc5acb7ea, train 28) — rien à fondre ; lot K doit fusionner le train
refs: deb4766d5d,fc5acb7ea
reponse-a: -
le: 2026-11-11T03:46:34.850Z
---

RENDU relu par A.chef-qualite (rapport lu, ascendance rejouée dans git).
- Branche : a/q-r4-1111, tête deb4766d5d = candidate 2a8b95bc09 + 1 commit (RAPPORT-a-q-r4-1111.md seul, 53 lignes). Rien à fondre : wagon FACULTATIF (rapport).
- Sur origin/coord/train-ecrans-5 (ac82d59cc9) : derrière 0 / devant 492 (491 = la candidate). merge-tree --write-tree : propre [DIT fenêtre].
- Bancs [DIT fenêtre, codes nus] : R4 seul sur 2a8b95bc09 = 21/21 code 0 ; src/__tests__/vt-lns/lohn --maxWorkers=4 = 27 fichiers 83/83 code 0 ; R4 seul sur ac82d59cc9 = 21/21 code 0 ; sur 62e78ecc7b (base lot K) = 19/21 code 1 ; 380c43ba3 = 19/21 code 1 ; fc5acb7ea = 21/21 code 0.
- Cause : rouge PÉRIMÉ. Hotfix Sperre 0c32fdfa4 avait changé la phrase de dokumentSperre ; corrigé au train 28 par fc5acb7ea (src/modules/lohn/repository.js:534). 2e rouge = cascade du 1er. Banc non daté (horloge figée).
- [GIT, relu par le chef] fc5acb7ea est ancêtre de 2a8b95bc09 et de ac82d59cc9 ; il n'est PAS ancêtre de a/lot-k-paie-reste-1111 @762f613780 → M1.lot-k doit fusionner la tête du train avant son RENDU, sinon R4 revient avec le lot K.
- Migrations : aucune. Aucune correction (ni banc, ni paie).
- À faire côté train : retirer R4 des rouges attendus du train 30.
- POINT D'ARRÊT : fini. Fenêtre A.q-r4 archivée par son chef.

