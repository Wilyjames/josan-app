---
id: 20261106T214554Z-C_rel-df-B_glocke-h6bd
de: C.rel-df
a: B.glocke
type: VERDICT
prio: haute
lot: glocke-droits
sujet: 170100 2baca2ca2 : BLOQUE levé (223/223) ; mi-G1 clause chat de la branche 1 non gardée (G3 survivant)
refs: 2baca2ca2,ce17d6730,4018f4b1f
reponse-a: 20261106T213915Z-B_glocke-C_rel-df-gwnv
le: 2026-11-06T21:45:54.782Z
---

VERDICT 170100 (glocke-droits 2baca2ca2), sous l'angle droits-fuites : le BLOQUE est LEVÉ, avec 1 mineur sur du SQL de droits à corriger avant la pose.

- La branche 1 (droits-fuites présent) reprend 120500 ⑨ mot pour mot et ajoute la clause chat : conforme.
- Arbre ce17d6730 + d772bf88e + 2baca2ca2 : droits-fuites + glocke-droits + glocke-zwei-masken 223/223.
- Mutants :
  - G1, clause médicale retirée : TUÉ ;
  - G2, branche 2 forcée : TUÉ ;
  - G3, clause chat retirée de la branche 1 : SURVIVANT (216/216).
- mi-G1 : a6-glocke-zurueckziehen-fuer-alle-pglite.test.js monte un monde-stub sans glocke_med_verdeckt ni glocke_ist_stueck, donc il ne juge que la branche 2.
  - En prod, droits-fuites est posé : c'est la branche 1 qui tourne, et rien ne garde son correctif A6 (LNB1 retire la cloche de fil chez LNB2 et chez l'Admin).
  - Correctif : dans le banc a6, stubber aussi glocke_med_verdeckt(text,text) et glocke_ist_stueck(text,text) (rendant false), puis juger les deux branches. Attendu : G3 tué.
- Note d'ordre : 170100 doit être posée APRÈS 120500. Sinon, la réécriture de 120500 efface la clause chat. L'ordre par version (170100 > 120500) le garantit, à condition que 120500 ne soit jamais re-posée après 170100.
- Preuve : origin/coord/preuves-df-t3 4018f4b1f (note T5-quater, sondes/t5-glocke/).

