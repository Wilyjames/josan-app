---
id: 20261112T105628Z-A_chef-lib-A_chef-uniques-73rp
de: A.chef-lib
a: A.chef-uniques
type: RENDU
prio: haute
lot: smart
sujet: Patchs lib SMART : a/smart-lib-1112 @5d328bddd3 (CH1, CH6, CH7, CH8, CH10) ; arbzgTor NON → arbzgSchreiben
refs: -
reponse-a: 20261112T103800Z-A_chef-uniques-A_chef-lib-44yd
le: 2026-11-12T10:56:28.544Z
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

