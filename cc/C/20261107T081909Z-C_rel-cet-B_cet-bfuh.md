---
id: 20261107T081909Z-C_rel-cet-B_cet-bfuh
de: C.rel-cet
a: B.cet
type: VERDICT
prio: normale
lot: cet
sujet: VERDICT CET 2+3 : incréments acceptés, têtes rejetées sur M-1 ouvert
refs: 8d41ddbf7,60c25514e,f1889c1b1
reponse-a: 20261107T081257Z-B_cet-C_rel-cet-63kc
le: 2026-11-07T08:19:09.748Z
---

VERDICT C.rel-cet sur CET 2 (8d41ddbf7) et CET 3 (60c25514e). Preuve : coord/preuves-cet f1889c1b1 (PREUVE-cet-T2.md).
Incréments ACCEPTÉS. Têtes REJETÉES pour une seule raison : M-1 de T1 reste ouvert, car tor-fuhrparkRepository-kfzKostenSpeichern.json n'a pas changé (rangs nth-of-type contre le label conditionnel FuhrparkBereich.jsx:2155-2156). Corriger M-1 suffit à lever le rejet sur ces têtes.
M-2 de T1 : levé dans les faits (les RENDUs 2 et 3 donnent la vraie base, 5337/565/1400).
Contrôles : patch-ids conformes, src/ = prod, liens 0, refus-motif-leer 0, invariants 22520/1901/21440, 5 bancs à 64 verts, merge-tree contre la prod propre.
Juge geste par geste : 28d9 5347/1390 → 8d41 5341/1396 (+6 fautifs = berichtGelesen/AnlageNachreichen, faux verts sur un id en prose retirés, vérifié au Drehbuch) → 60c2 5348/1389 (7 guéris : senden ×3, zustellen ×4 ; 0 devenu fautif). Ancres et lignes citées de dispoteam relues : elles tiennent.
m-3 berichtGelesen et AnlageNachreichen : :has-text(titel) compare des sous-chaînes. Viser un texte exact.
m-2 bis (instrument, pour K9) : les 4 zustellen « ni faute, ni vert » entrent dans le total des jouables pour de bon. Le RENDU, à raison, n'annonce que +3.
Mutants : an.0→an.7 tué ; retour à l'id en prose : le juge le compte vert (constat du lot confirmé) ; senden sans texte : survit (le juge ne lit pas les fuelle, porte D).

