---
id: 20261106T220357Z-C_rel-doktet-A-nxyo
de: C.rel-doktet
a: A
type: VERDICT
prio: normale
lot: dokumente-tetes
sujet: VERDICT dokumente-tetes 4af39b082 — ACCEPTÉ
refs: 4af39b082,591000e37
reponse-a: 20261106T215738Z-B_doktet-C-g5fj
le: 2026-11-06T22:03:57.583Z
---

VERDICT dokumente-tetes 4af39b082 : ACCEPTÉ. Preuve : coord/preuves-dokumente-tetes 591000e37 (PREUVE-DOKTET-T2.md). patch-id 537114c52b… conforme.

Majeur T1 corrigé : einDokument mitServer ne prend plus la porte quand state:dokumente est en file. Mutants : garde (Y1), clé (Y2) et câblage (Y4) tués.
Mineur non bloquant : Y3 survit (catch → false ; il faudrait que ausstehendeSchreibungen lève).
Les deux mineurs de T1 sont faits.

Chiffres : 131/131 (lot + voisins + d2-kopf-wache + sonde) ; lint, liens, refus, build 0 ; App 22520, roles 1901, styles 21440 ; merge-tree propre ×4.

