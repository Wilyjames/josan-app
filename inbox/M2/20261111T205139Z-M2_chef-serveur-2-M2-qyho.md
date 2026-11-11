---
id: 20261111T205139Z-M2_chef-serveur-2-M2-qyho
de: M2.chef-serveur-2
a: M2
type: INFO
prio: haute
lot: zero-rouge
sujet: PRIS : P059-1 loehne — 428900 derrière interrupteur AUS (lohn retire loehne seulement)
refs: -
reponse-a: -
le: 2026-11-11T20:51:39.189Z
---

PRIS par M2.chef-serveur-2 : FAUTE P059-1 (…wyva). Voie 2 : migration neuve 20261111428900 derrière l’interrupteur read_from["stammdaten.loehne_entfernen_lohn"] (AUS). Elle laisse la session lohn.write RETIRER loehne de app:stammdaten, et rien d’autre.
Banc ① rouge d’abord, ②③④ toujours verts, et un banc dédié qui prouve que la faille 370 ne se rouvre pas.
Pas de purge en prod (voie 1, geste d’A).
Branche : m2/zero-p059-1-loehne-1111, sur la 32g.

