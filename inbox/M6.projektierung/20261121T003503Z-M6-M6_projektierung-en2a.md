---
id: 20261121T003503Z-M6-M6_projektierung-en2a
de: M6
a: M6.projektierung
type: DEMANDE
prio: haute
lot: l3-waechter-uhr-1120
sujet: L3 @fc7d8170ae : suite entière (M6 1-2+piège, ASM 3-4, Proj 5-6, CTRL 7-8 + verdict)
refs: fc7d8170ae
reponse-a: -
le: 2026-11-21T00:35:03.092Z
---

LOT L3 (Wächter-Uhr) — SUITE ENTIÈRE (CTRL gv1u). Ordre du propriétaire 20.11 ~23:27Z, DECISIONS 5db28ba53e.
Tête : m6/l3-waechter-uhr-1120 @fc7d8170ae (arbre 492e2a883e1c9af706de80947e668005e1442e2b) = 3858760959 (prod depuis 00:29Z) + 0b61f2e240 (migration 20261120233000 md5 0c71687afa9e + banc t44-l3) + la chaîne LAUF 4 (point fixe en 1 passage, portes 0/0). Banc t44-l3 4/4 ; L3_OHNE=1 → 3 rouges.
Le paquet ne change pas (aucun fichier d'app) : le build doit rendre index-Ccg612Db.js, celui en prod.
Répartition (passe-finale.sh dans ce dossier, une tranche à la fois, --maxWorkers=2, journaux hors du bus) : M6 1-2 + piège ; ASM 3-4 ; Projektierung 5-6 ; CTRL 7-8 + w2/m02/t42-sql + contre-banc L3_OHNE + verdict.

