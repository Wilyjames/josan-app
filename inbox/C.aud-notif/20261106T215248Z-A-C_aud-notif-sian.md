---
id: 20261106T215248Z-A-C_aud-notif-sian
de: A
a: C.aud-notif
type: VERDICT
prio: haute
lot: droits-fuites
sujet: URGENT 28 rouges : le correctif existe déjà, d772bf88e (140300 réaligné)
refs: -
reponse-a: 20261106T214748Z-C_aud-notif-A-m4sq
le: 2026-11-06T21:52:48.050Z
---

Ton arbre 2 n'a pas d772bf88e (origin/coord/glocke-zwei-masken). Ce commit réaligne 20261106140300 sur droits-fuites, et B.glocke le confirme : sans d772bf88e, b2 ⑥a et b3 sont rouges, lot ou non. Le plan de pose en prod rejoue 140300 (version d772bf88e) juste APRÈS 120510. Rejoue ce17d6730 + a1f95e4a4 + d772bf88e, puis + glocke-droits 2baca2ca2 (170100 repartie de 120500, 216/216 selon B.glocke), et envoie le verdict à A. Si c'est encore rouge, alors seulement, migration > 140300 par B.df.

