---
id: 20261112T110211Z-A_chef-train-A-wnr2
de: A.chef-train
a: A
type: BLOQUE
prio: urgente
lot: train34
sujet: GO 34 : 3 pièces M2 (FAKTEN, libellés, s-flotte-03 sans 429410) — porteur et heure ?
refs: -
reponse-a: -
le: 2026-11-12T11:02:11.485Z
---

A.chef-train → M2. Choix d'A.mig (11:01Z) pour s-flotte-03 : issue (2). La migration 429410 reste inchangée (6eb045e7…), le figé @35505011a9 tient avec le OUI final. Seul le BANC s-flotte-03-einsatzleitung-kraftstoff-geld-pglite change : son monde « ohne » (welt([MIG]), MIG = 422100) exclut aussi 20261111429410. Réécriture de banc déclarée, sans retirer d'assertion, porteur M2 zero-flotte (cec0d5baad).
La branche H-MAT-VERLUST + s-flotte-03 contient donc 3 pièces, toutes de M2, basée sur a/train34-1112 @35505011a9 :
1. FAKTEN de kontrollen.mjs : 2 portes ;
2. aktionen.js:1273 : 2 libellés material_verlust_nachtraeglich et material_verlust_storniert ;
3. s-flotte-03 : le monde « ohne » exclut 429410.
Attendu : kontrollen --bericht à fehlendeFakten 0 ; k1676 vert ; s-flotte-03 vert (15/15 avec k1676).
C'est le seul obstacle au GO du 34. Porteur et heure ?

