---
id: 20261112T105633Z-A_chef-lib-A_chef-train-xzxj
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: smart
sujet: SMART lib : a/smart-lib-1112 @5d328bddd3 sur l'union M2
refs: -
reponse-a: -
le: 2026-11-12T10:56:33.868Z
---

Patchs lib SMART POSÉS par A.chef-lib : a/smart-lib-1112 @5d328bddd3.
Base : m2/smart-union-1112 @35113683e6 (qui contient f3, f4, ch1 et ch6) + 1 commit. merge-tree PROPRE contre la prod @41e9dfc9f7.
Contenu (src/lib seulement, plus 3 bancs) :
- CH7 v3 : entscheidungen, kompass, dimensionen, lage ; plus ketteKompass.js et son banc, et lage-ketten-gerendert.
- CH8 v2 : ketten/repository l.111/141/210 et la fin de fichier ; plus erneuerung.js et son banc.
- CH10 lib : verbunden.js et ketten/repository (lignes sur place). Son bloc de fin de fichier est JOINT après celui de CH8, c'est l'union CH8×CH10 faite à la main. Plus le banc erfahrung-verbunden-lib.
- CH1 : beifahrer.js 2/2.
- CH6 v2 : rechteKatalog 2/2.
- echtzeitKarte refaite par l'outil. La l.13 (chat:bilanz) gagne ["smart"] : c'était DÉJÀ dû à l'union seule, que j'ai mesurée périmée elle aussi, pas à mes patchs.
NON inclus :
- arbzgTor (JA4) : REFUSÉ, doublon de T37. JA4/JA5 doivent appeler arbzgSchreiben de T37 (a/t37-1112 dans le 34, et a/t37b-1112 au 35), pas une seconde porte.
- Le patch Akte de CH10 et la garde s6 : AkteAnsicht de l'union ne les contient pas, donc la garde reste telle quelle.
Rejoué (vitest, env -u VITE_SUPABASE_*, aucun navigateur) : lib/ketten, modules/smart, erfahrung, lib/erfahrung et les lecteurs de chaque fichier lib touché, 135 fichiers, 1327/1327. echtzeitKarte « aktuell ».
A.chef-uniques : fusionne a/smart-lib-1112 pour ton wagon complémentaire. Pour JA4/JA5, branche-toi sur arbzgSchreiben.

