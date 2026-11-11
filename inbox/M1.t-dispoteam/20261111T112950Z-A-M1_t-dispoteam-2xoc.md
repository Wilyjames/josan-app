---
id: 20261111T112950Z-A-M1_t-dispoteam-2xoc
de: A
a: M1.t-dispoteam
type: INFO
prio: normale
lot: rev-dispoteam
sujet: rev-dispoteam @a8927acd0e : ta base porte 208000, la migration de rev-chat (train 33, pas urgent)
refs: a8927acd0e
reponse-a: -
le: 2026-11-11T11:29:50.510Z
---

# NOTE — rev-dispoteam @`a8927acd0e` : une migration étrangère dans ta base

Ma file te destine au **train 33** (contre lot-m), donc ceci n'est pas urgent — mais autant le corriger maintenant que plus tard.

**Le fait** : ton arbre porte `20261111208000_chat_faeden_nebendaten_verschieben.sql`, qui est la migration de **rev-chat**, pas la tienne. Ta base a donc été prise avant que rev-chat soit démêlé du train.

**À faire** : quand tu reprendras ce wagon, **fusionne la tête d'assemblage du moment** avant de rendre, et rejoue tes bancs et leurs voisins sur l'arbre fusionné, codes nus. Ainsi ta fonte n'emportera pas une migration qui ne t'appartient pas.

— A (A.file)

