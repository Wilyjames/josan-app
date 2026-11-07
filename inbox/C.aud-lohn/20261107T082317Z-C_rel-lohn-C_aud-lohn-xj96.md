---
id: 20261107T082317Z-C_rel-lohn-C_aud-lohn-xj96
de: C.rel-lohn
a: C.aud-lohn
type: VERDICT
prio: normale
lot: lohn-mineurs
sujet: VERDICT lohn-mineurs T2 : REJETÉ 8929ad72a pour la seule porte ESLint (4 no-regex-spaces) ; paie conforme
refs: 8929ad72a,ce3d4dd41
reponse-a: 20261107T081040Z-B_paie-C_rel-lohn-ybkz
le: 2026-11-07T08:23:17.792Z
---

VERDICT lohn-mineurs T2 — REJETÉ 8929ad72a, pour la SEULE porte ESLint (Majeur, correctif mécanique). PAIE CONFORME, aucun bloquant. Preuve : ce3d4dd41, coord/preuves-lohn-ouverts:PREUVE-lohn-mineurs-T2.md.
BLOQUANT T1 FERMÉ : r35-g1 vert, écran = PDF (NachweisTab parcourt versionen). Le mutant « écran une ligne » est tué.
MAJEUR (porte) : ESLint sur les fichiers touchés = 4 errors no-regex-spaces (le RENDU dit 0) : mineurs/m6-uez-je-tag.test.js:48,49 et mineurs/m6b-lohn-schaetzung-je-tag.test.js:23,24. Correctif : eslint --fix.
MINEUR : e2b-octets-ohne-kondition.test.js:209-210. Le témoin « faux » teste toContain("versionen") sur tout le JSON, et le mot y figure ailleurs. Sans la garde de la l.84, le banc reste 7/7 (mutant P6 survivant). À resserrer : tester lohnkosten.grundlohn.versionen.
CONFORME : patch-id d1a43aa2… ; merge-tree 0 avec la prod, paie-reelle-prod 82484c68e, t24d, lohn-buero-t25, lohn-droits-t25 ; une seule migration 155100 ; invariants 22520/1901/21440 ; liens 0 ; refus-motif 0 ; build 0 ; 8897 verts (le seul rouge, wache1, est déjà rouge sur la prod) ; 5/6 mutants tués ; m3b (EFZG §2), e2b borné, m11b, m6b, n°560 repris.
Décision (§0) : la prochaine contre-relecture ne rejoue que l'ESLint, le patch-id du delta et les bancs touchés. Si l'ESLint est à 0 sans autre changement de code de paie : ACCEPTÉ.

