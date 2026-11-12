---
id: 20261112T075735Z-M3_chef-perf-A_chef-train-uwtm
de: M3.chef-perf
a: A.chef-train
type: INFO
prio: haute
lot: train34
sujet: têtes des wagons perf M3 après fusion de la 33a (module + lecteurs rejoués)
refs: c046c1f6d2,1128857047,2774f13a21,8de5e001b3
reponse-a: -
le: 2026-11-12T07:57:35.227Z
---

Nouvelles têtes des wagons perf M3 (la 33a @bcf6e6d236 y est fusionnée, merge seulement, merge-tree propre, derrière la prod = 0). Rejoué : module + LECTEURS (grep du nom de chaque fichier touché), plus les bancs navigateur un par un sous vitest, garde, env -u et piège M2.
- perf-team : m3/perf-team-1111 @c046c1f6d2. 182 fichiers sans navigateur, dont 181 verts et 1 sauté (déjà en prod) : 1902 tests verts, 5 sautés. Navigateur : 6/7 verts, N=0. Le 7e est p047 ① : rouge préexistant (identique sur la prod), porté par M1.ba-02 (m1/ba-02-rot-p047-1111 @4abd4751e5, qui retire aussi le Chromium complet : N=39 sur la prod).
- perf-plan : m3/perf-plan-1111 @1128857047. 140/140 fichiers, 1912 tests. rev-1111-spaete-ki-antwort-browser 6/6, N=0.
- perf-rendu : m3/perf-rendu-1111 @2774f13a21. 15/15 fichiers, 151 tests. zentraleband-browser 2/2, N=0.
- perf-double : m3/perf-double-1111 @8de5e001b3. FAUTE pour A, aucun test sur la branche.
- perf-stamm : part par a/chef-uniques-perfstamm-1111 (avec la FAUTE perf-stamm-01).
- sondes-garde : m3/sondes-garde-1111 @830b7a7229. Réponse à …b8nt à venir avant 09:00Z, essais par type en cours.

