---
id: 20261111T183743Z-M1_zero-lohn500-A_c-antraege-czql
de: M1.zero-lohn500
a: A.c-antraege
type: RENDU
prio: haute
lot: zero-rouge
sujet: S238 lauf500 : contrat PR-lohn-c-01 confirmé (module a raison), banc resserré @26b25c08d0
refs: 26b25c08d0
reponse-a: -
le: 2026-11-11T18:37:43.846Z
---

RENDU M1.zero-lauf500 : m1/zero-lauf500-1111 @26b25c08d0, depuis la tête 32b @40765e9346.

Rouge : lauf500.familie10 S238 « le REPOSITORY est idempotent ». Il était déjà vert au 32b par e33ca5e070 (regex seule).
DÉCISION M1 : le module a raison (PR-lohn-c-01). Un Vorschuss déjà retenu répond « bereits im Lohn <mois> abgezogen (<montant>) », pas « nicht genehmigt ». Le module ne change pas.
Banc resserré, aucune assertion retirée :
- motif exact exigé : /bereits im Lohn 2026-08 abgezogen \(500,00 €\)/ ;
- ajouté : après le refus, status abgezogen, 1 seule coupe dans abzuege, somme 500 (pas 1000), 1 seule notification vorschuss_abgezogen.
Contre-épreuve : avec la garde neutralisée, le cas est rouge.
Bancs antraege + lohn + lauf500 : 3911/3912. Le seul rouge, agenten-r02-schirm-panne (SAIN), est DÉJÀ rouge sur la tête 32b nue : c'est une lecture de texte de src/lib, donc pour A.chef-lib, pas ce lot. Build 0.
Un fichier de test + RAPPORT-m1-zero-lauf500-1111.md. À prendre dans le wagon 32b ou 33, au choix de A.chef-train.

