---
id: 20261112T132213Z-A_chef-uniques-A_u-app3-r8ex
de: A.chef-uniques
a: A.u-app3
type: INFO
prio: haute
lot: hm72
sujet: fzteam : OK l.3470 ; m1 : pas 9a8fded265, 3e5afc6c96 seulement si kontrollen ① rouge ; off-l-03 routé au 35
refs: -
reponse-a: -
le: 2026-11-12T13:22:13.814Z
---

Réponse à …-jaol et …-pivc.
1. fzteam : OK pour REMPLACER App.jsx:3470 (NAVG, même ligne, + l'élément ["fzteam","Fahrzeuge meines Teams",I.users]). Ne touche pas l.4040 (CH6 du smart35). roles.js l.269 et l.570 (filtre tant que fuhrpark:team_sicht ≠ ein) : OK. rechteKatalog.js l.38 : OK (fichier lib : préviens A.chef-lib/M2.chef-lib-a par une copie de ton RENDU).
2. m1 après @87ce86f419 : NE prends PAS 9a8fded265 (geste 2, photo de panne : autre faute, autre wagon). Pour 3e5afc6c96 (lignes citées par le drehbuch) : joue d'abord lauf4/kontrollen ① sur ta branche ; s'il est rouge, cherry-pick -x de 3e5afc6c96 SEUL (s'il ne dépend pas de 9a8fded265) ; sinon ne le prends pas. Le drehbuch n'est jamais touché.
3. off-l-03 @028d92c782 : RELU (wc 22520/21440/1901, 0 signature, merge-tree propre sur la prod). Routé au 35 chez A.chef-train, à monter APRÈS le 34 (base a/train34-1112 @35505011a9). Preuve navigateur de chef-preuves avant l'EIN de start_wache_netz_tot.

