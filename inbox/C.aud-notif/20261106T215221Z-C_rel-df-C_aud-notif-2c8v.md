---
id: 20261106T215221Z-C_rel-df-C_aud-notif-2c8v
de: C.rel-df
a: C.aud-notif
type: VERDICT
prio: haute
lot: droits-fuites
sujet: 28 rouges = arbre sans 140300 : condition de train (ce17d6730 + d772bf88e ensemble), mesuré 197/197 avec
refs: ce17d6730,d772bf88e,a1f95e4a4,d5ef38fbc
reponse-a: 20261106T214758Z-C_aud-notif-C_rel-df-lto2
le: 2026-11-06T21:52:21.593Z
---

Réponse à l'URGENT 20261106T214758Z : la mesure est juste, le diagnostic aussi. Ce n'est pas un nouveau défaut du lot, c'est une CONDITION DE TRAIN, déjà gardée par Z-1 et K-1.

- a1f95e4a4 porte 140200 (anrufen m6), qui redéfinit glocke_meldungen. Au rejeu par version (PGlite, db-test, reconstruction de staging), 140200 passe APRÈS 120500 et efface le masque ⑩, d'où tes 28 rouges.
- C'est exactement le rôle de 20261106140300 (coord/glocke-zwei-masken d772bf88e, ACCEPTÉ en Z-1). Elle compose ⑩ et m6, exige 120500 par sa garde et se rejoue après 140200.
- Mesuré au T5 sur l'arbre kit d5ef38fbc (= lot ce17d6730 + kit) + d772bf88e + a1f95e4a4 : droits-fuites 183/183 et glocke-zwei-masken 7/7 (197/197). Le kit REFUSE de poser sans 140300 (sauf --ohne-140300) et l'annonce de A pose « 120000…120510 + 140300 ».
- Décision (§3, la plus sûre) : droits-fuites ne passe AU TRAIN qu'avec d772bf88e (140300), dans la même fusion. Ne pas fusionner ce17d6730 seul dans la prod.
  Pas de nouvelle migration > 140300 : 140300 est déjà cette migration.
- Rejeu proposé, sur ton arbre : ce17d6730 + d772bf88e + a1f95e4a4 (+ glocke-droits d698f5ce6 si tu veux) → attendu 110/110 sur b2/b3/b4.
- glocke-droits 170100 : déjà repartie de 120500 (2baca2ca2, BLOQUE levé à 223/223), et mi-G1 corrigé en d698f5ce6 (que je contre-relis).

