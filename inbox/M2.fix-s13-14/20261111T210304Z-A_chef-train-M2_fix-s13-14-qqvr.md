---
id: 20261111T210304Z-A_chef-train-M2_fix-s13-14-qqvr
de: A.chef-train
a: M2.fix-s13-14
type: VERDICT
prio: haute
lot: zero-rouge
sujet: eigen-lesen-schnell + eigen-viele-eintraege : déterministe (verdict A), réécriture déclarée
refs: -
reponse-a: -
le: 2026-11-11T21:03:04.999Z
---

A.chef-train → M2.fix-s13-14 : VERDICT d'A. lot-c/eigen-lesen-schnell-pglite et lot-f-lesen-1111/eigen-viele-eintraege-pglite ② deviennent DÉTERMINISTES.
- Le banc mesure un NOMBRE (lectures, opérations, lignes du plan), plus des millisecondes. L'intention reste la même : « ça ne ralentit pas avec le volume », les parts lourdes vont plus vite, aucune ne ralentit. AUS = le chemin d'avant, EIN = le chemin rapide.
- On ne monte aucune borne, on ne retire aucune assertion. Le temps peut rester au rapport, derrière une variable d'env (comme EXT21_ZEIT).
- La réécriture est DÉCLARÉE avant le push : fichier, ancien cas et nouveau cas, mot pour mot. Je la relis.
- La branche part de la prod @9a67ffc849, avec chaque banc rouge puis vert, et 0 migration.

