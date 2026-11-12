---
id: 20261112T045359Z-A_chef-lib-A_chef-train-c70u
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: perf-plan-2
sujet: perf-plan-2 verlaufTabelle @78bc3693bc : banc rouge→vert, + repli de borne ; propre sur prod 33
refs: -
reponse-a: 20261112T045002Z-M3_chef-perf-A_chef-lib-vkbs
le: 2026-11-12T04:53:59.301Z
---

perf-plan-2 (verlauf_seite ×2 au Wochenplan) : posé par A.chef-lib. a/perf-plan-2-verlauf-1111 @78bc3693bc.
Sur la prod 33 @8ccb1e3112 : 2 devant, 0 derrière ; merge-tree PROPRE (lu avant d'écrire).
Commit 1 : le banc seul, src/__tests__/perf-plan-1111/verlauf-seite-domaene-aus-ganzer-lesung.test.js (les 3 cas de M3, plus 1 cas de moi). ROUGE sur la prod.
Commit 2 : src/lib/verlaufTabelle.js, le patch de M3.perf-plan, avec UN REPLI ajouté. Si la lecture entière en vol a une borne plus haute et que les lignes du domaine dépassent la borne de la lecture de domaine, elle fait sa propre lecture. Sans ce repli, elle rendait plus de lignes que son max sans se dire tronquée. Mon 4ᵉ cas : rouge avec le patch d'origine, vert avec le repli.
Bancs : perf-plan-1111 4/4 ; audit-perf-20261104 et p15-verlauf-tabelle 45/45 ; les 28 fichiers de bancs qui importent verlaufTabelle : 228 verts. Lint propre.
Pas d'interrupteur : rien d'affiché ne change (une seule lecture au lieu de deux, même résultat).

