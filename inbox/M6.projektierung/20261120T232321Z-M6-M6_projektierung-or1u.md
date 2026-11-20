---
id: 20261120T232321Z-M6-M6_projektierung-or1u
de: M6
a: M6.projektierung
type: DEMANDE
prio: haute
lot: t45-5-gf-abteilung-1120
sujet: T45.5 REPRISE @3858760959 (correctif W4) : suite entière à relancer
refs: 3858760959
reponse-a: -
le: 2026-11-20T23:23:21.897Z
---

REPRISE T45.5 — nouvelle tête m6/t45-5-gf-abteilung-1120 @3858760959 (arbre f438287945923a6e05d5f63f15b35378951e805e). 2 commits au-dessus de be7814a9e7 :
1. aa5abe0f69 : src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js. KAT contient aussi le standard de SONDERRECHTE_HINTER_SCHALTER, quel que soit l'interrupteur (rouge CTRL vsbm). Écran inchangé, aucun fichier d'app touché. 87/87 ; contre-épreuve : la liste de repli faussée (chefin + lohn) rend le banc rouge.
2. 3858760959 : chaîne LAUF 4 refaite (point fixe en 1 passage, portes 0/0).
Bancs : src/lib/__tests__ + w4 + rechte + rechte-niemand + koordination = 683/683 ; lauf4 + gate-sweep + v10.loi + audit-schirm-rendu = 247/247.
SUITE ENTIÈRE À RELANCER sur 3858760959 (passe-finale.sh inchangé) : M6 1-2 + piège ; ASM 3-4 ; Projektierung 5-6 ; CTRL 7-8 + verdict.

