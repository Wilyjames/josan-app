---
name: sonde-react-un-geste
description: "Une sonde navigateur doit laisser React re-rendre entre « armer » et « mesurer » — sinon elle mesure l'état d'avant, et peut écrire en production"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 8e5165b1-026d-46e5-adb3-29513f8eef91
  modified: 2026-08-15T10:30:56.813Z
---

Une sonde qui **arme** un état React puis **agit** dans le même bloc synchrone
mesure l'état d'AVANT : `setState` planifie la mise à jour, il ne réécrit pas
la closure déjà capturée par les handlers du rendu courant.

Le 15.08, en testant le mode simulation : armer la simulation et changer un
champ dans le même `javascript_exec` a fait passer l'écriture **en production**
(fonction `100 SI` → `150 SA`) alors que l'interception était correcte.

**Why:** le diagnostic naturel est « le code est cassé » — il était juste. Une
sonde mal cadencée fabrique un faux défaut *et* une vraie écriture.

**How to apply:** un geste par appel d'outil. Armer, vérifier que c'est armé,
puis agir. Et quand une sonde doit malgré tout écrire, la mesure et la
restauration vont dans le MÊME appel (try/finally) — voir
[[verification-navigateur-piege]] et [[banc-nest-pas-navigateur]].

Corollaire côté code : `setState(null)` suivi d'appels synchrones qui lisent
cet état dans la même boucle exige un `useRef`, pas l'état.
