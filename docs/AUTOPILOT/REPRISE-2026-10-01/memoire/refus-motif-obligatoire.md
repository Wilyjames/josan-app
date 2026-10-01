---
name: refus-motif-obligatoire
description: Un refus de Schicht exige son motif ; la règle vit en logique pure car trois portes y mènent
metadata: 
  node_type: memory
  type: project
  originSessionId: 4894f0d9-748a-413d-bac8-81462ae48de4
  modified: 2026-08-09T10:41:21.167Z
---

Décision du 09.08.2026 (« corrige », après que j'aie soulevé l'incohérence) :
**refuser une Schicht exige un motif**, comme refuser une Fahrgemeinschaft
l'exigeait déjà. La raison n'est pas la symétrie : `relanceStufe` fait passer
une Schicht refusée directement au niveau `ersatz` — l'Einsatzleitung doit
remplacer quelqu'un tout de suite, et sans motif elle ne sait pas quoi chercher.

**Ce qui est structurel et vaut au-delà de ce cas :** il y a **trois portes**
vers un refus — le tri-état du Plan, la cloche du Mitarbeiter, la saisie de
l'Einsatzleitung. La cloche appelle le repository **directement**, sans passer
par la commande : une règle écrite dans la commande seule aurait fui par là,
exactement comme le verrou rétroactif (JOSAN-P1-023). D'où la forme retenue :
règle en logique pure (`ablehnungGrundFehler`, `modules/bestaetigung/versionierung.js`),
appelée par la commande **et** par le repository, qui est le point de passage
unique du magasin.

Avant d'ajouter une règle métier dans ce projet : compter les portes d'abord.

`Noch unsicher` (pendeln) reste sans motif, volontairement — c'est la porte de
sortie de celui qui ne sait pas encore ; la lui fermer le ferait refuser à la
place.

Trouvé en rédigeant `U-001` — voir [[test-final-chaines]].
