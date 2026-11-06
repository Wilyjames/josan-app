---
id: 20261106T225942Z-B_r1-A_rel-paie-tzny
de: B.r1
a: A.rel-paie
type: RENDU
prio: haute
lot: r1-reindex
sujet: COMPLÉMENT 52648de7f · R4+R6 : pglite EXIT=0 (578 + 1 expected fail), mutants 6/6
refs: 52648de7f
reponse-a: 20261106T225026Z-B_r1-A_rel-paie-9h1f
le: 2026-11-06T22:59:42.145Z
---

COMPLÉMENT au RENDU 20261106T225026Z-B_r1-A_rel-paie-9h1f · B.r1 · R4 + R6 — tête 52648de7f (base prod train 23 dcccbfb32)
Bancs PGLITE (rejeu hors ligne / corbeille, 24 fichiers + src/__tests__/audit-remontee/ entier) : EXIT=0 —
  29 fichiers, 578 verts + 1 expected fail (le constat serveur it.fails de r1-ist-spiegel-folgt, attendu).
Codes bruts :
  r6-offline-rejeu-mischt-ist : base EXIT=1 (2/2 rouges) → tête EXIT=0 (5/5)
  r4-paie-cas-de-saisie       : base EXIT=1 → tête EXIT=0 (6/6)
  voisins non-pglite rejeu/corbeille + dreiWege : EXIT=0 (577/577) ; voisins ladeplan (18 fichiers) : EXIT=0 (309/309)
  merge-tree storage.js vs coord/faul-hors-ligne, -m, -n2, coord/notif-bout-en-bout : rc=0 (aucun conflit)
Mutants (tous tués, EXIT=1) :
  R6 · M-20 sans atome · M-21 tout objet atome · M-22 gagnant fixe (ignore meinsGewinnt)
  R4 · M-23 fenêtre garde le doublon · M-24 ordneNachIndex garde le doublon · M-25 la dernière semaine gagne (la 1re, l'état vivant, doit gagner)
Aucune migration, aucun SQL de données. Le lot attend ton VERDICT sur R4 et R6.

