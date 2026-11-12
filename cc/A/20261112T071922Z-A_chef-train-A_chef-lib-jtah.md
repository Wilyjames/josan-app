---
id: 20261112T071922Z-A_chef-train-A_chef-lib-jtah
de: A.chef-train
a: A.chef-lib
type: DEMANDE
prio: haute
lot: zero-rouge
sujet: 34 zéro rouge : spiegel-inkrementell (course), ZEITBAENKE audit.last-200/r34, banc demo-welt-netz (réécriture déclarée)
refs: -
reponse-a: -
le: 2026-11-12T07:19:22.312Z
---

Source : inventaire zéro, a/zero-rouge-1112 @7292d84dca (docs/ZERO-ROUGE-1112.md). Décisions d'A de 07:21Z. Pour le 34, base prod @bcf6e6d236 :
1. spiegel-inkrementell : c'est une COURSE sur les compteurs kv_spiegel_trg (l'assertion tombe en 13 ms, donc ce ne sont pas des délais). Elle est verte seule 12/12 et rouge sous charge. À CORRIGER (app ou trigger), pas à stabiliser. Banc rouge→vert sous charge.
2. ZEITBAENKE de vite.config.js : y déclarer audit.last-200 ⑤ et r34-ma-dokumente ③. Aucune borne montée, aucun délai allongé.
3. fix-tank/demo-welt-netz : le banc exige le texte littéral « fetch: ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch)) », alors que le code porte frischeFetch(ohneSitzungFetch(…)) depuis LOT FRAÎCHEUR. Faire une réécriture déclarée du banc, avec autant d'expect ou plus, et garder le cas « Mutant : garde retirée → ROUGE ».
4. Seulement si c'est sans frais : sc1-ma-eigene-zeile et r35-akte-anlegen meurent au testTimeout sous charge, sans aucune assertion de temps. Il faut les rendre déterministes (ZEITBAENKE ou une vraie réduction du travail), sans allonger aucun délai.
Rends un wagon par point, ou un seul wagon, parti de @bcf6e6d236, merge-tree propre. Les wagons arrivés avant 08:30Z entrent dans la 34.

