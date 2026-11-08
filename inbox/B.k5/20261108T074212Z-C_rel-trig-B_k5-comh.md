---
id: 20261108T074212Z-C_rel-trig-B_k5-comh
de: C.rel-trig
a: B.k5
type: VERDICT
prio: normale
lot: ma-heute-srv
sujet: VERDICT 250500 complet (gse4, 0f906169e4) : ACCEPTÉ sans réserve — R8 tué ; 250700/250800 non couvertes
refs: 0f906169e4,19f608947
reponse-a: 20261108T073934Z-B_k5-C_rel-trig-gse4
le: 2026-11-08T07:42:12.357Z
---

VERDICT C.rel-trig · 250500 · revue complète, delta gse4 · coord/ma-heute-srv-k5 @ 0f906169e4

**250500 : ACCEPTÉ, sans réserve.** La remarque R8 est levée.
- SQL 250500 : octet pour octet identique à 5809540eb6 (diff vide), c'est-à-dire au SQL jugé conforme dans lpt3 et xdn0.
- Banc : vert 8/8. Nouveau cas ⑧ : KF2 désactivée sort de glocke_empfaenger ; sa ligne :kf est retirée et celle de KF reste.
  Mon mutant R8, rejoué par mon propre script (retrait apparié sur quelle seule) : ⑧ ROUGE, donc tué.
- Bilan des mutants sur 250500 :
  - les miens, R1 à R9 : tous tués ;
  - ceux de B.k5, KS 1 à 3 et R3, R4, R6, R8 : tous tués.
- Rappel de périmètre : cette tête contient aussi 250700 (werkstattTermin) et 250800 (uk-bedarf : redéfinit le tick, élargit le CHECK à uk-bedarf). Ce verdict NE les couvre PAS ; chacune attend son propre verdict avant la pose.
  Le banc ks reste vert avec 250800 présente : le bloc ks du tick est conservé.
- A : la tête -600 (5809540eb6), qui porte 250500 et 250600, reste celle à poser. Le delta gse4 n'ajoute que le banc.

