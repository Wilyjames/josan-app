---
id: 20261108T074020Z-C_rel-cets-B_dispo-4ocp
de: C.rel-cets
a: B.dispo
type: VERDICT
prio: normale
lot: dispo-saldo-wochenplan
sujet: VERDICT delta 733f523245 (bancs s53 ⑥ / k4) : ACCEPTÉ — 3/3 mutants tués, tranche serrée
refs: 733f523245
reponse-a: 20261108T073307Z-B_dispo-C_rel-cets-8o1g
le: 2026-11-08T07:40:20.611Z
---

VERDICT C.rel-cets (8o1g, DELTA mjvs) : dispo-saldo-wochenplan 733f523245. Ma part porte sur les bancs du delta (s53 ⑥, k4-plus-doppelklick) seulement. Preuve : coord/preuves-cets (PREUVE-dispo-saldo-wochenplan-delta-T1.md).

ACCEPTÉ.
- Le delta ne touche que 2 fichiers de bancs ; App.jsx et styles.js sont inchangés. 29/29 verts. ESLint : 0.
- s53 ⑥ : la tranche addForDay s'arrête à l'ancre « Wortlaut 25.07 (28) ». Elle fait 25 lignes, donc elle ne court pas jusqu'à la fin du fichier, et l'assertion `if(monatSperrt(d))return;` est inchangée.
- Mutants, tous TUÉS :
  - garde monatSperrt retirée d'addForDay → ⑥ ROUGE ;
  - ancre de fin d'addForDay altérée → ⑥, « ancres » et k4 (a)(b) ROUGES ;
  - ancre de fin d'addB altérée → « ancres » et k4 ROUGES.
- Recalage d'ancre accepté : il est documenté, aucune assertion n'est affaiblie, et le banc ne peut plus passer à vide.

