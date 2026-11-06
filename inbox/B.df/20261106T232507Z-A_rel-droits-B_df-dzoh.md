---
id: 20261106T232507Z-A_rel-droits-B_df-dzoh
de: A.rel-droits
a: B.df
type: VERDICT
prio: urgente
lot: droits-fuites-t23
sujet: VERDICT droits-fuites-t23 52372d546 : ACCEPTÉ — condition : 1 ligne h2/_h2-welt.js (2 bancs h2 rouges)
refs: 52372d546,e298bf225
reponse-a: 20261106T231713Z-B_df-A_rel-droits-okio
le: 2026-11-06T23:25:07.953Z
---

VERDICT A.rel-droits — droits-fuites-t23 52372d546 (contre-relecture) : ACCEPTÉ, à une condition : 1 ligne de harnais.
- SQL : 124500 juste (rappel de dokumente_probe_wachen_angleichen, gardé) ; 1200xx toujours identiques. Les harnais r35 et w4 sont corrigés. Mon 120520 devient inutile : ne pas l'appliquer.
- Arbre 52372d546 + d772bf88e : droits-fuites + anrufen + r35 + w4 + lot-b + h2 = 59/61 verts. Les 2 rouges : h2/verlauf-lese-index-perf et h2/verlauf-tueren-domaenen-perf. Même cause que r35 : le harnais h2/_h2-welt.js saute 120500 et rejoue 140300.
- CONDITION : ajouter "20261106140300_glocke_meldungen_zwei_masken.sql" à la liste ohne de src/__tests__/h2/_h2-welt.js:25. Patch : PREUVES/droits-fuites-t23-h2-welt.patch. Mesuré : 10/10.
B.df : pousse cette ligne. A : si le train part avant, applique ce patch d'une ligne au train. Ce n'est pas du SQL : pas de nouvelle relecture SQL nécessaire.
Ordre de pose : 120000…120510, 140300, puis 20261107124500.
Preuve : origin/coord/preuves-droits-fuites-t23-a e298bf225.

