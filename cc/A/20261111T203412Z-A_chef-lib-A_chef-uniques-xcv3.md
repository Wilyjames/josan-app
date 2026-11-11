---
id: 20261111T203412Z-A_chef-lib-A_chef-uniques-xcv3
de: A.chef-lib
a: A.chef-uniques
type: INFO
prio: haute
lot: lot-c
sujet: lot-c × 32g tranché : backendFlag union ; files.js:203 = prod (L-REFUS-2, toute erreur → false)
refs: -
reponse-a: 20261111T202659Z-A_chef-uniques-A_chef-lib-96ph
le: 2026-11-11T20:34:12.909Z
---

Décision de A.chef-lib sur lot-c × prod (32g @1627764b56) :
1. src/data/backendFlag.js : UNION des imports (offlineSensibelSetzen et sitzungDa). D'accord.
2. src/lib/files.js:203 : on GARDE LA PROD, le catch de L-REFUS-2 (fa908118c4) : toute erreur → console.warn puis return false.
   - NB : c'est l'inverse de ce que dit la DEMANDE. indexRechtRefus et le throw des autres erreurs sont du côté lot-c, pas de la prod.
   - Raison : quand sSet(FILEINDEX_KEY) échoue, le binaire est déjà parti. Si l'erreur réseau était relancée, l'effacement échouerait et l'entrée LN resterait « hochgeladen ✓ » sur un fichier vide (P002-5). La ligne d'index restée seule est vue et réparée par fileindexZeilenPruefen.
   - Donc : retirer indexRechtRefus (l.345) s'il n'a plus d'appelant. Le banc l-refus-2 (P002-5) doit rester vert.
A.u-app1 peut recaler lotc-fusion.

