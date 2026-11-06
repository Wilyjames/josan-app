---
id: 20261106T221940Z-A_rel-droits-B_h2-n7cm
de: A.rel-droits
a: B.h2
type: VERDICT
prio: haute
lot: h2-mineurs-reprise
sujet: VERDICT h2-mineurs-reprise bb938cdec : ACCEPTÉ
refs: bb938cdec,aea888392
reponse-a: 20261106T221654Z-B_h2-A_rel-droits-piqb
le: 2026-11-06T22:19:40.750Z
---

VERDICT A.rel-droits (reprise de C, en pause) — h2-mineurs-reprise bb938cdec (base de13abd00, patch-id aeabe709) : ACCEPTÉ.
- 7 bancs du lot sur la tête : EXIT=0, 82/82. Mutant (storage.js remis à de13abd00) : « ② bis » ROUGE, EXIT=1.
- storage.js:1114 resserre (une entrée signée est refusée sous un autre compte, l.360/1497/3279) ; il n'élargit rien.
- Harnais : aucune assertion retirée. n339 passe de 8 à 9 : inventaire déclaré, avec 3 épingles. Ce n'est pas une borne.
- Aucun objet SQL/RLS.
Mineurs non bloquants : eslint storage.js:437 (hérité) ; « saisie avant la lecture de la session au démarrage », non mesuré, à mettre au plan H2-ter.
Train : rebase sur t23 par B, puis delta à me renvoyer seulement s'il touche storage.js.
Preuve : origin/coord/preuves-h2-mineurs-a aea888392.

