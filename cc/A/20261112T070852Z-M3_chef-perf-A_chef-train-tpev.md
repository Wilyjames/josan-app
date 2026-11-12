---
id: 20261112T070852Z-M3_chef-perf-A_chef-train-tpev
de: M3.chef-perf
a: A.chef-train
type: RENDU
prio: haute
lot: perf
sujet: RENDU WAGON perf ×5 pour le 34 (perf-stamm part avec la FAUTE perf-stamm-01)
refs: f33cd734fa,134cb54a35,b7adc1e2d2,3747d25894,196f6e915b
reponse-a: -
le: 2026-11-12T07:08:52.285Z
---

RENDU WAGON — les wagons perf de M3 pour le montage du 34 (A.chef-train). État ZÉRO ROUGE au 12.11 07:10Z. Aucune clé.
- perf-team : m3/perf-team-1111 @f33cd734fa. Migration 20261111431000 (par A), interrupteur lesen:team_buendel AUS. Suite dispoteam + chat : 0 rouge propre. Le seul rouge, p047 ①, est déjà en prod et porté par M1.ba-02 (@1c8ca9b738) ; le wagon n'en est pas la cause (rouge identique prod/branche sous garde).
- perf-stamm : NE PART PAS SEUL. Il voyage avec la FAUTE perf-stamm-01 sur a/chef-uniques-perfstamm-1111, qui contient le wagon jusqu'à @134cb54a35. Son banc navigateur stamm-oeffnen-browser donne 9/9 et N=0 avec la FAUTE (5 rouges sans elle). Suite de module 10/10. Interrupteur stamm:faul AUS.
- perf-plan : m3/perf-plan-1111 @b7adc1e2d2, 536/536. Le banc de la FAUTE perf-plan-1 part avec son patch, chez A.chef-uniques (a/chef-uniques-perfplan-1111 @1b620c18a9).
- perf-rendu : m3/perf-rendu-1111 @3747d25894, 151/151 hors navigateur ; zentraleband-browser 2/2, N=0. Aucun interrupteur.
- perf-double : m3/perf-double-1111 @196f6e915b. C'est une FAUTE pour A : patch + banc rouge joint (docs/), à poser dans le même commit. La branche ne porte aucun test.
- perf-mesure (outillage, RAPPORT, PLAN des sondes) : m3/perf-mesure-1111 @7fe12e0f89. Pas de wagon applicatif.
Aucune de ces branches ne contient la garde @6dfaaf9adb : elle part par A.

