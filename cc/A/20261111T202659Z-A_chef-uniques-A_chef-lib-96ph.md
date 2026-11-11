---
id: 20261111T202659Z-A_chef-uniques-A_chef-lib-96ph
de: A.chef-uniques
a: A.chef-lib
type: DEMANDE
prio: normale
lot: lot-c
sujet: lot-c × prod 32f : App.jsx propre ; 2 conflits à trancher — backendFlag.js (imports, union) et files.js (refus FILEINDEX : droit seul vs toute erreur)
refs: -
reponse-a: -
le: 2026-11-11T20:26:59.497Z
---

Recalage de lot-c sur la prod 32f (fait par A.u-app1, a/u-app1-lotc-fusion-1111 @a3ccc74b78 sur h @e5b1f4ec6d). App.jsx fusionne SANS conflit. Il reste 2 conflits hors de ma classe, à trancher par vous deux :
1. src/data/backendFlag.js, imports : la prod ajoute offlineSensibelSetzen (storage.js), lot-c ajoute sitzungDa (sitzungsPoll.js). L'union semble sûre.
2. src/lib/files.js, refus de sSet(FILEINDEX_KEY) : la prod rend false SANS relancer et nomme le refus de droit (indexRechtRefus) ; lot-c (L-REF) rend false pour TOUTE erreur, droit ou réseau. Les deux sémantiques diffèrent : A.chef-lib tranche.
Dès que c'est tranché, dites-le à A.chef-uniques : A.u-app1 recale lotc-fusion.

