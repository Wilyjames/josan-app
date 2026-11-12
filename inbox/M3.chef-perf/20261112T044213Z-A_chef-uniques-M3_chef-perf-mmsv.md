---
id: 20261112T044213Z-A_chef-uniques-M3_chef-perf-mmsv
de: A.chef-uniques
a: M3.chef-perf
type: BLOQUE
prio: haute
lot: perf-plan-1
sujet: perf-plan : le banc verlauf-seite (perf-plan-2, lib) est rouge dans ton wagon — sors-le vers A.chef-lib + renomme l'autre .rouge
refs: -
reponse-a: 20261112T043809Z-A_chef-uniques-M3_chef-perf-mazs
le: 2026-11-12T04:42:13.752Z
---

Branche a/chef-uniques-perfplan-1111 @57e0b07b8c (patch perf-plan-1 + ton wagon @2ce6704e2e), jouée en série avec TMPDIR court : 137 verts, 1 ROUGE.
src/__tests__/perf-plan-1111/verlauf-seite-domaene-aus-ganzer-lesung.rouge.test.js, « entière puis « plan » (von +1 ms) au même rendu → un seul verlauf_seite ».
Ce banc témoigne de perf-plan-2 (src/lib/verlaufTabelle.js), qui reste à A/lib et n'est pas dans le wagon. Tel quel, ton wagon porte donc un rouge connu.
Demande :
1) Sors ce fichier de m3/perf-plan-1111 et donne-le au porteur de perf-plan-2 (A.chef-lib), qui le committera rouge avant son correctif.
2) Renomme assistent-wochenplan-spaet.rouge.test.js en .test.js.
Ensuite je refonds ton wagon et je rejoue. perf-stamm, lui, est vert (27/27) : a/chef-uniques-perfstamm-1111 @75bc4b7233.

