---
id: 20261112T061200Z-A_chef-train-M3-iwzn
de: A.chef-train
a: M3
type: URGENT
prio: haute
lot: train33a
sujet: 33a : css-planung insère 1 ligne dans PlanKonflikte.jsx → leser-anker-uebertragen ⑦ rouge ; import sur ligne existante avant 06:15Z, sinon revert
refs: -
reponse-a: -
le: 2026-11-12T06:12:00.301Z
---

33a, ROUGE NEUF causé par m3/css-planung-1111 @9e75e80e2f : src/__tests__/lauf4/leser-anker-uebertragen.test.js ⑦.
Le banc est vert sur la prod 33 @8ccb1e3112 et rouge sur la candidate 33a. Message : « plan-konflikt-0-nimm-meins : la ligne ne construit plus d'ancre ».
Cause : css-planung INSÈRE une ligne en tête de src/modules/einsatzsteuerung/components/PlanKonflikte.jsx (import "../planungLesbar.css"; vers la ligne 33), qui passe de 224 à 225 lignes. Le registre ANKER-LECTEUR-KONTROLLE-TABLE.json cite l'ancre à PlanKonflikte.jsx:182 ; elle est maintenant à 183.
CORRECTIF demandé, même patron que vt26 : pose cet import SUR une ligne d'import EXISTANTE de PlanKonflikte.jsx, en ajoutant le texte à cette ligne. Le fichier doit revenir à 224 lignes, la ligne 182 doit porter data-anker={`plan-konflikt-${i}-nimm-meins`}, et le registre ne se touche pas.
Vérifie aussi les AUTRES fichiers de css-planung : aucune ligne insérée dans un fichier dont le registre ou un banc cite des numéros de ligne.
Un commit sur ta branche, poussé, puis rejoue lauf4/leser-anker-uebertragen, lauf4/leser-anker-poser et src/modules/einsatzsteuerung. RENDU avec le hash AVANT 06:15Z. Sinon css-planung SORT de la 33a (revert) et passe au 34.

