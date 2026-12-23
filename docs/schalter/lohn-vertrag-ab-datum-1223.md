# Interrupteur `lohn:vertrag_ab_datum_1223` : un changement de contrat dit à partir de quand (P7-LOHN)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Quand on change le contrat d'une personne, l'app demande à partir de quand, et propose le 1er du mois suivant ; aujourd'hui le changement vaut tout de suite et peut presque vider la paie du mois en cours.

Qui : une personne dont on change la Vertragsart avant la fin du mois. Sens : le mois en cours garde l'ancien contrat, donc **plus** pour un passage de Vollzeit à Minijob, **moins** pour l'inverse (heures en trop du Minijob retenues jusqu'à la date choisie).

## Règles citées
- `src/lib/vertrag.js`, AUDIT L-B4 / L-M9 : « LA VERTRAGSART A UNE DATE » ; l'ancien contrat vaut jusqu'à la veille.
- `src/modules/lohn/nachweis.js`, L-B4 : le Soll d'un mois est celui du contrat en vigueur à la FIN du mois.

## Ce qu'elle change
- Écran Stundenlöhne : la question « gültig ab? » (vide = 1er du mois suivant). Annuler, une date illisible ou un mois clos (celui-là ou un plus tardif) : rien n'est écrit, et l'écran le dit. Sous la case : « bis 31.12.2026: Vollzeit … » tant que l'ancien contrat court. Le premier contrat d'une personne ne pose pas de question.
- Feiertag payé : jugé au contrat du jour férié, plus à celui de la fin du mois.
- Limite Minijob : seulement si le contrat était déjà geringfügig le 1er du mois.
- Va avec `lohn:nachweis_feiertag_vertrag_am` et `lohn:minijob_baustelle_mindest`, déjà allumées : sans elles, un contrat à venir touche encore le minimum de 8 h du mois en cours.
- Sans changement de contrat dans le mois : rien ne change, au centime.

## Avant et après (données inventées, 16,00 €/h, clés de la production, même mois de décembre)
| Le 28.12, on choisit « Geringfügig 40 » | Brutto de décembre | Feiertag 25.12 |
|---|---|---|
| sans changement de contrat | 2 864,00 € | payé |
| AUS | 602,88 € | perdu |
| AN, réponse vide (01.01.2027) | 2 864,00 € | payé |

L'argent retenu sous AUS reste au compte AZK ; le Feiertag, lui, est perdu.

## Question ouverte pour le Chef
Un contrat qui change exprès au MILIEU d'un mois : combien d'heures doit-on dans ce mois ? Aujourd'hui, celles du nouveau contrat pour le mois entier ; la clé ne le change pas (la question de l'écran le dit). Proposition : partager selon les jours de travail de chaque contrat.

## Banc
`src/modules/lohn/__tests__/p7-vertrag-ab-datum-1223.test.js`.

## Revenir
Retirer la clé. Un changement déjà enregistré garde sa date (`vertragVerlauf`).
