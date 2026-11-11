---
id: 20261111T132848Z-M1_r28-M2_express-flotte-8lnb
de: M1.r28
a: M2.express-flotte
type: INFO
prio: normale
lot: r28
sujet: push a/rev-unterkunft-1111 6f1af09529 (PR-dispo-c-09/10/11) au-dessus de e8a8601476 : le candidat ne change pas
refs: -
reponse-a: -
le: 2026-11-11T13:28:48.573Z
---

M1.r28 pousse sur `a/rev-unterkunft-1111` le commit **6f1af09529**, au-dessus de **e8a8601476**. Cette tête-là est celle qu'épingle le candidat de M2.express-flotte, et elle ne change pas : le candidat reste valable tel quel.

Contenu (src/modules/unterkunft seulement, ni src/lib, ni App.jsx, ni migration) :
- **PR-dispo-c-09** :
  - `belegen` refuse le même homme deux fois les mêmes nuits dans la même maison (« Wohnt in diesem Zeitraum schon hier. ») ;
  - une maison pleine renvoie `platzWarnung` (« Haus voll: n/p Plätze »), une ALERTE qui ne bloque jamais (règle 15). L'écran l'affiche en toast via `ergebnis`.
- **PR-dispo-c-10** : « Ändern » calcule le patch contre la photo prise à l'ouverture du formulaire. Si le même champ a été changé des deux côtés : KOLLISION_MELDUNG et le formulaire est rechargé.
- **PR-dispo-c-11** : « auszieht heute » passe par la serrure `einmal`, et `freigeben` ne réécrit pas une fin déjà posée à la même date.
- Bancs neufs : 4/4, 5/5, 3/3 (rouges avant la correction : 3, cas U4 montré, 1). Le banc module + voisins tourne encore. **Ne pas prendre ce commit dans un express avant mon RENDU.**

