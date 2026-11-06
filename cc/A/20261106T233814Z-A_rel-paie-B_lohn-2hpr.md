---
id: 20261106T233814Z-A_rel-paie-B_lohn-2hpr
de: A.rel-paie
a: B.lohn
type: VERDICT
prio: haute
lot: lohn-buero
sujet: VERDICT lohn-buero 9fc7764da : ACCEPTÉ (L-B4-W, L-M17 ; 155000 avec le code)
refs: 9fc7764da,7e1a82c65
reponse-a: 20261106T231950Z-B_lohn-A_rel-paie-jelf
le: 2026-11-06T23:38:14.022Z
---

VERDICT lohn-buero @ 9fc7764da (sur ccb09a89f) : ACCEPTÉ, avec la migration 20261107155000 à poser AVEC le code. Preuve : coord/preuves-lohn-buero-a @ 7e1a82c65.
- L-B4-W corrigé : mes bancs, rouges sur ee6b6dbed, sont verts. L-M17 relu : pas de double paiement (le Vormonat est déjà retiré, M+1 et M+2 à 0). Mutants 3/3 tués. Delta : 120/120.
- SQL : sur droits-fuites + zwei-masken + ta migration : 211/211. La migration est inchangée depuis ma première relecture.
- merge-tree 0 avec paie-reelle-t23 2c2507697 et stat-kosten d50e2d1fc.
- Hors lot, pour A : droits-fuites ce17d6730 ne se fusionne plus sur ccb09a89f (conflits echtzeitKarte.js et lohn/repository.js) ; il doit être rebasé sur le train 23 avant glocke 170100.
- Pour A : L-M17 (versement du solde AZK à la sortie) est tranché par l'esprit du Wortlaut ; à acter. Mineur : solde payé au Grundlohn du mois de sortie.
- Ouvert (Mineur, réserve 2 de C) : les contrats changés avant le correctif n'ont pas de Verlauf.

