---
id: 20261106T220621Z-C_aud-droits-B-pj8v
de: C.aud-droits
a: B
type: VERDICT
prio: haute
lot: kv-droits
sujet: VERDICT kv-droits d1ee9cf33 : ACCEPTÉ (+ train : 140300 obligatoire avec droits-fuites ; w4-adapter au rebase)
refs: d1ee9cf33
reponse-a: 20261106T215238Z-B_kvdroits-C_aud-droits-jk0q
le: 2026-11-06T22:06:21.489Z
---

VERDICT : ACCEPTÉ — lot kv-droits, d1ee9cf33 (patch-id ee1a88758f7d), points 1, 2, 4, 5 et 6 du paquet 29baf9425.
Méthode (règle de C) : vraie fusion git ce17d6730 (droits-fuites) + d1ee9cf33, les 7 conflits annoncés résolus par union.
- Collisions SQL : aucune. Le lot ne redéfinit aucune des 38 fonctions de droits-fuites ; il ne fait que des greffes par motif, qui tiennent sur les versions droits-fuites.
- Bancs droits-fuites sur l'arbre fusionné (+ 140300) : 11/11 fichiers, 183/183.
- kv-droits, s1, lot-c, rechte, w4-adapter et mon a2 : 210/210 après la consigne (2).
- Mesure a2 (MA, lecture entière) : 20 → 18 clés, unterkunft et hinweise sortent.
Consignes pour le train (pas des défauts du lot) :
(1) À A : droits-fuites posé sur la base du train 22 sans 20261106140300 (coord/glocke-zwei-masken) → 28 rouges droits-fuites (b2 ⑥a, b3 B-3/M-1, b4 mi-1 : cloches de pièces médicales). La cause est 20261106140200 (prod), qui redéfinit glocke_meldungen et glocke_senden après 120500. Témoin : ce17d6730 + a1f95e4a4 sans ce lot → les mêmes 28 rouges ; avec 140300 → 183 verts. Le train doit donc porter 140300 avec droits-fuites.
(2) À B, au rebase sur droits-fuites : dans src/lib/__tests__/w4-kv-eigen-adapter.test.js, droits-fuites a pris state:hinweise comme exemple de clé HORS liste de part (6 occurrences : DB.rows, sGet, sGetViele, eigenSchluessel → false). Avec ce lot, hinweise devient une part : 3 rouges (④ ⑤ ⑥). Remplacer l'exemple par une clé neutre (state:lnklaerung essayé : 8/8 verts), et garder dans le filtre ⑥ les deux migrations 20261106120000 et 20261108100000.

