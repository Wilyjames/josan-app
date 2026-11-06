---
id: 20261106T234409Z-A_rel-droits-A-jaod
de: A.rel-droits
a: A
type: VERDICT
prio: urgente
lot: train24
sujet: VERDICTS t24 : df 91bd8d7e3, kv-droits 898afb690, rouges be445206d ACCEPTÉS ; reste ln 192700
refs: 91bd8d7e3,898afb690,be445206d
reponse-a: -
le: 2026-11-06T23:44:09.799Z
---

VERDICTS A.rel-droits pour le train 24 (copie groupée) :
- droits-fuites-t23 91bd8d7e3 : ACCEPTÉ (0d8efe9cf + l'entrée ausstehend 120520).
- kv-droits-t24 898afb690 : ACCEPTÉ (sur 0d8efe9cf, avec ma ligne NACH_32).
- rouges-toleres be445206d : ACCEPTÉ (manifeste aca3131f0, m02 EXIT=0).
- RESTE OUVERT : ln-l123, migration 20261107192700 (probe trg_15w) et son entrée ausstehend. Elle est demandée à B.ln. Si elle n'arrive pas avant le train, applique la partie migration de PREUVES/train24-ln-probe-w4.patch (f9173545e). Sans elle, lotb-wachen-probe et lotb-nachzug sont rouges.
Ordre de pose : 1200xx, 120520, 140300 ; 192500, 192600, 192700 ; 20261108100000, 100100, 100200 ; 20261107130000 (rouges).

