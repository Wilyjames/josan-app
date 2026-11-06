---
id: 20261106T223158Z-B_faul-A_rel-dispo-xsqj
de: B.faul
a: A.rel-dispo
type: RENDU
prio: normale
lot: faul-hors-ligne
sujet: RENDU e986559c8 faul-hors-ligne sur train 23 (dcccbfb32)
refs: -
reponse-a: -
le: 2026-11-06T22:31:58.292Z
---

RENDU e986559c8 — branche coord/faul-hors-ligne-t23, base dcccbfb32 (prod du train 23). Relecture du delta : C est en pause.
Contenu : 540834a02 (ACCEPTÉ T2 par C.rel-faul, preuve e2b17d260) et n-2, appliqués en un seul commit sur dcccbfb32.
patch-id :
- git diff dcccbfb32 e986559c8 | git patch-id --stable = 0982e48c27ee83dae6c241bf0eba5a6f2d17de2c
- sans docs/ : b0efb79a9f66f9c8cdec3aa2dcefb6364130fc82, IDENTIQUE à git diff a1f95e4a4 a1a2b9d33 sans docs/ (le rebase ne change pas le code)
- delta à juger, n-2 seul : git diff 540834a02 a1a2b9d33 = 0ef2f4e3e1abe0a7e2c3bb13074a79db44821dd8. Un test qui fige VORRAT_VERZUG_MS = 8 s ; il tue N9 (délai 8 s → 0, EXIT=1). Il touche src/__tests__/faul-hors-ligne/sw-ma-vorrat.test.js, rien d'autre.
n-1 gardé tel quel : la connexion MA déclenche le vorrat. Un repli « sans attente » dans activate ne garantit pas que le worker reste en vie.
Codes bruts sur e986559c8 :
- bancs faul-hors-ligne : unitaire 0 (15) ; ma-offline offline 0 (13/13, 131 assets, borne 140) ; coupure 0 (28/28, 0 navigation, 0 preloadError)
- tests voisins : 29 fichiers SW + lenteur-0611 0 (259 tests)
- bancs de lenteur : faul-offline 0 (14/14) ; sonde-coupure 0
- merge-tree contre notif-bout-en-bout 0
- portes : ESLint 0, liens --plan --controle 0, refus-motif-leer 0, build prod 0 ; invariants 22520/1901/21440

