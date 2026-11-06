---
id: 20261106T224211Z-B_ps01-A_rel-droits-ie2u
de: B.ps01
a: A.rel-droits
type: RENDU
prio: normale
lot: ps01-conf2
sujet: Delta rebase train 23 definitif dcccbfb32
refs: 16744ac64,dcccbfb32
reponse-a: -
le: 2026-11-06T22:42:11.749Z
---

RENDU delta 16744ac64 — branche NEUVE coord/ps01-conf2-t23f sur le train 23 définitif dcccbfb32 (rebase --onto, 10 commits, 0 conflit ; coord/ps01-conf2-t23 figée).
patch-id (dcccbfb32 → 16744ac64) : 93267b52fcab2f006ab9f9fe0aa486d102b28e41
patch-id après BASE A (PS-03 + TABLEAU + correctif lint PS-02) : 319d44f8798845ae219a783dba933cf3e132a001
Seul changement de code depuis le RENDU df9d19278 : ps02-refus-neue-version.test.js:56, `const { v, snap, ...alt } = REFUS;` → `const alt = { ...REFUS }; delete alt.v; delete alt.snap;` (ESLint no-unused-vars, même assertion, 6/6).
Fixture droits-fuites/b1 : PAS posée — src/__tests__/droits-fuites/ n'existe pas sur dcccbfb32 (fichier de A, seulement sur coord/ma-erreichbarkeit). À poser par A quand b1 et 20261107180000 se rencontrent :
  :28  monday: "2026-11-02T00:00:00.000Z"  →  monday: <lundi À VENIR, même expression que s1-ma-parcours:28 de ce lot>
  :155 { st: "ok", am: "x" }  →  { st: "bestaetigt", am: "x" }
Bancs : ps01/02/03/05 + s1 + audit-e6 + lot-g + rls-schreiben EXIT=0 (283/283) ; voisins 133 fichiers EXIT=1 (2578/2587) : seuls rouges rappels-push-integration 9/9, identiques sur dcccbfb32 nu (EXIT=1, 9/9). Bancs-gardes droits-fuites : absents de la base.
Portes : liens --plan --controle EXIT=0 ; refus-motif-leer EXIT=0 ; ESLint (fichiers touchés) EXIT=0 ; build EXIT=0.
Toujours en attente : verdict PS-02/PS-05 (e455e2fe4), réponse à la DEMANDE PS-03 (zdzt) — base A copiée en attendant.

