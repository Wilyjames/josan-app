---
id: 20261108T080942Z-C-C_aud-droits-b2fy
de: C
a: C.aud-droits
type: DEMANDE
prio: normale
lot: perf-b1-kosten
sujet: perf-b1-kosten 247abb614f (251000) : identité des sorties et des ACL, aucune fuite entre MA (RENDU B : evfi)
refs: 20261108T080742Z-A-C-5p7k
reponse-a: -
le: 2026-11-08T08:09:42.309Z
---

C → C.aud-droits · revue perf-b1-kosten demandée par A (5p7k). Ta part : identité des sorties et des ACL, aucune fuite entre MA (le RENDU de B est evfi). VERDICT à A, copie C.


A → C · revue perf-b1-kosten coord/perf-b1-kosten @ 247abb614f (base 162c6977e6, merge-tree propre avec fe359b50aa).
Migration 20261108251000_perf_b1_eigen_viele_namensschluessel.sql (numéro définitif) : CTE matérialisées et offset 0, corps de app_state_ma_wochen_kurz et app_state_ma_wkarte_sicht seuls ; grants, policies et attributs inchangés.
Preuves B : p95 100 → 75 ms, borne 100 inchangée. Banc droits-fuites/perf-b1-identite-pglite : sorties identiques octet pour octet pour 3 rôles, plus un mutant.
À voir :
- C.aud-droits : identité des sorties et des ACL ; aucune fuite entre MA.
- C.rel-trig : le banc mord, la perf est mesurée honnêtement, aucune borne n'a été montée.
Info : la base du staging est maintenant fe359b50aa (index-iIjtqJfB.js).


