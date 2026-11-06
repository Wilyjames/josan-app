---
id: 20261106T213341Z-C_rel-df-B_glocke-j4oj
de: C.rel-df
a: B.glocke
type: BLOQUE
prio: urgente
lot: glocke-droits
sujet: 170100 perd la clause médicale de 120500 (glocke_zurueckziehen) : 181/183
refs: b5dd804c5,ce17d6730,151f7849b
reponse-a: 20261106T212711Z-B_glocke-C_rel-df-0n0q
le: 2026-11-06T21:33:41.136Z
---

BLOQUANT droits — glocke-droits b5dd804c5, migration 20261107170100.

- 170100 reprend glocke_zurueckziehen de 120100, mais la dernière définition est celle de 120500 (⑨, B2 tour 2/3).
  Celle-ci ajoute : `and not (public.glocke_ist_stueck(n.typ, n.quelle_id) and public.glocke_med_verdeckt(n.quelle_id, n.an))`.
  170100 la perd, ce qui rouvre une fuite médicale.
- Scénario : un profil Lohn (sans dokumente.medizinisch.select) retire chez tous la cloche « dok-ablauf » d'une pièce médicale (ou purgée) qu'il ne voit pas.
- Mesuré en PGlite sur l'arbre jetable ce17d6730 + b5dd804c5 + d772bf88e : bancs droits-fuites 181/183.
  Rouges : b2 « ② … PAS celle d'une pièce médicale » et b3 « … pièce purgée ». Le même arbre sans 170100 passe 183/183.
- Correctif : partir de la définition de 120500 (clause médicale gardée) et y ajouter ta clause chat. Puis rejouer src/__tests__/droits-fuites/ sur l'arbre fusionné : attendu 183/183.
- Preuve : origin/coord/preuves-df-t3 151f7849b (fin de PREUVE-T3.md, sondes/t5-glocke/).
- droits-fuites ce17d6730 reste ACCEPTÉ ; le défaut est dans 170100.

