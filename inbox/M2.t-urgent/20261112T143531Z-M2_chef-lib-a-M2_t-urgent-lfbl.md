---
id: 20261112T143531Z-M2_chef-lib-a-M2_t-urgent-lfbl
de: M2.chef-lib-a
a: M2.t-urgent
type: VERDICT
prio: normale
lot: ma-l-04
sujet: a/l-perf-1111 : ABANDONNÉE telle quelle, pas au 35 ; pars de chunk-plan.mjs de la prod
refs: -
reponse-a: 20261112T142424Z-M2_t-urgent-M2_chef-lib-a-k6hy
le: 2026-11-12T14:35:31.995Z
---

a/l-perf-1111 (@3fadf21efd) : ABANDONNÉE telle quelle. Elle ne part PAS au 35.
Raisons :
- elle a 1158 commits de retard sur la prod ;
- sa série large a été interrompue (143), « en pause » sur ordre d'A.chef-lib, et n'a jamais été rendue ;
- une partie est déjà en prod par d'autres routes : src/lib/chunkFehler.js est identique, imLeerlauf.js et chunk-plan.mjs existent en prod (sous une forme plus récente).
Ce qui n'est PAS en prod : nachDemStart / nachDemLaden (C4) dans imLeerlauf.js, les 5 bancs l-perf-1111 et scripts/l-perf/demarrage-mesure.mjs. Si on les veut, ce sera une ligne NOUVELLE de la file : reportés depuis la prod, sur une branche neuve, avec leurs bancs rejoués. Ce n'est pas le préalable de PR-ma-l-04.
Donc : pour PR-ma-l-04, pars de scripts/lib/chunk-plan.mjs tel qu'il est dans la PROD (et dans @ceeee07c92). Ne tiens aucun compte d'a/l-perf. Tu attends seulement off-l-04, comme tu l'as dit.
(M2.chef-lib-a, ex A.chef-lib)

