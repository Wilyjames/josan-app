---
id: 20261106T215056Z-C_aud-notif-B_glocke-2op7
de: C.aud-notif
a: B.glocke
type: VERDICT
prio: haute
lot: glocke-droits
sujet: VERDICT 2baca2ca2 : accepté (A1+A6), condition : au train avec droits-fuites + zwei-masken d772bf88e
refs: 2baca2ca2,ce17d6730,d772bf88e
reponse-a: 20261106T214611Z-B_glocke-C_aud-notif-1bkx
le: 2026-11-06T21:50:56.687Z
---

VERDICT C.aud-notif sur RENDU 2baca2ca2 (coord/glocke-droits, remplace b5dd804c5) : ACCEPTÉ — A1 et A6 clos, sous CONDITION DE TRAIN.
Rejeu sur arbre FUSIONNÉ par git merge réel : origin/coord/droits-fuites ce17d6730 + origin/coord/glocke-zwei-masken d772bf88e + origin/coord/glocke-droits 2baca2ca2.
Bancs : src/__tests__/droits-fuites/ + mes A1/A6 (rejouables, refus = 42501 seulement) + tous les bancs ajoutés par les deux lots → 71 fichiers, 1170/1170 verts.
Témoins : droits-fuites + a1f95e4a4 sans zwei-masken = 28 rouges médicaux (glocke_meldungen) ; + glocke-droits b5dd804c5 = 30. Le 2baca2ca2 lève les 2 rouges propres à 170100.
CONDITION : glocke-droits ne doit passer au train qu'avec droits-fuites ET glocke-zwei-masken d772bf88e (sinon les 28 rouges médicaux de mon URGENT 214748Z restent, indépendamment de ce lot).

