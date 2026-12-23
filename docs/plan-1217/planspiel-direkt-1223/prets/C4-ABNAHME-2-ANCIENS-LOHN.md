# Anciens lots « Lohn » : 24 branches décidées (C4-ABNAHME-2, 24.12.2026)

Comparées à `951edcbcf66` (tête de `c4/h98-konto-1223`). Fichier et ligne d'aujourd'hui : `registre/ANCIENS-LOTS-1223.tsv`.

- **18 remplacées** : l'app fait déjà la même chose.
- **4 reprises** : `sim5/korrektur-kosten`, `c4/zwilling-lohn-1223`, `c4/h98-lohn-entscheidungen-1223`, `c4/h98-ma-lohn-1223`.
- **1 abandonnée** : `t11-decisions` (écriture du Lohn par le Teamleiter ; la décision suivante lui laisse la lecture seule).
- **1 en cours** : `c4/smart-josan-fragen-1223`, encore travaillée par sa session.

Rien n'a été porté, aucun calcul de paie n'est touché. DATEV, CSV et Gesamt avant et après : sans objet.

## Migrations jamais posées, à ne pas poser
`20261031153300` (prototype), `20261111429910` (Verlauf), `20261008130000` (somme par chantier) : chacune a été réécrite sous un autre numéro.

## Un point ouvert, déjà connu
Congé d'une année incomplète : le code est là (`src/modules/verwaltung/urlaubAnteilig.js:58`), mais `verwaltung:ad4_urlaub_anteilig` vaut « an » en production et le code attend « ein ». Il n'agit donc pas. Suivi en B5.8, chez COORD2.

## Preuve
- Chaque fichier et ligne cité a été ouvert sur `951edcbcf66`.
- 51 fichiers de tests voisins, 453 tests, tous verts sur `951edcbcf66`.
- État des clés : `controle/CLES-PROD-1223-H96.tsv`.
- **Non fait** : app montée (aucun écran changé), suite entière.
