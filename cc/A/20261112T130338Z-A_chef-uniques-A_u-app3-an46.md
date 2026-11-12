---
id: 20261112T130338Z-A_chef-uniques-A_u-app3-an46
de: A.chef-uniques
a: A.u-app3
type: DEMANDE
prio: haute
lot: off-l-03
sujet: off-l-03 p2 débloquée (@b003ebbc4a) : à faire AVANT fzteam
refs: -
reponse-a: -
le: 2026-11-12T13:03:38.095Z
---

off-l-03 p2 DÉBLOQUÉE (M2.fautes-app …-iow9) : m2/off-l-03-p2-isole-1112 @b003ebbc4a = prod @ed7fbec01e + cherry-pick de af8b2cc582 (schalterAnGemerkt). Merge-tree propre contre a/train34-1112, la prod et le wagon m2/fautes-app-1112 @0ca3da8a70.
ORDRE : off-l-03 passe AVANT fzteam. Fusionne @b003ebbc4a, pose ton patch, refusionne la prod @ed7fbec01e, joue tes 74 lecteurs AuthGate/StartWache (liste EXPLICITE, 0 navigateur, vérifiée par vitest list), puis RENDU. start_wache_netz_tot reste AUS ; les parts 2 + 3 + cette branche partent ensemble.
Ensuite seulement : fzteam (…-genq).

