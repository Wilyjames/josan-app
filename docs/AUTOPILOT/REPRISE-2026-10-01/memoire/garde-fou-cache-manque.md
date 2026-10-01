---
name: garde-fou-cache-manque
description: "Un `x || {}` posé sur un champ qui n'existe pas transforme une absence en état légitime — et rend le défaut invisible"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 8e5165b1-026d-46e5-adb3-29513f8eef91
  modified: 2026-08-15T11:58:14.407Z
---

`planungsKontext` lisait `vw.distanzMatrix || {}`. Le champ `distanzMatrix`
**n'existait dans aucun dépôt** : `useVerwaltung()` ne l'a jamais retourné. La
valeur était `{}` à chaque rendu, depuis toujours.

Conséquence : `planungsDistanz` répondait « Entfernung nicht berechnet », le
Kraftstoff sortait du total, l'optimiseur refusait tout. **Six unités inertes**
— et j'ai longtemps écrit qu'elles attendaient une décision géo. Elles
attendaient une table.

**Why:** le garde-fou déguise l'absence en état normal. Une matrice vide a
l'air d'une matrice qu'on n'a pas encore remplie, pas d'un magasin manquant.

**How to apply:** quand une unité reste muette, vérifier d'abord que sa source
de données **existe** — remonter le champ jusqu'à son dépôt, pas jusqu'à son
`||`. Chercher les `x.champ || défaut` où `champ` n'apparaît dans aucun
`repository.js`. Voir [[semis-p-etoile]] et [[declencheur-manquant]].
