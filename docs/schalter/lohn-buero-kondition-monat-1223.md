# Interrupteur `lohn:buero_kondition_monat_1223` : la condition Büro du bon mois (P7-LOHN)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume, et seulement avec `lohn:buero_kondition_datiert` (déjà allumée).

## Pour le Chef
Quand on corrige le Fixgehalt d'un ancien mois, l'app garde le nouveau salaire déjà prévu pour plus tard ; aujourd'hui elle l'efface sans le dire.

Qui : le personnel du Büro. Sens : les mois après la correction gardent le montant déjà décidé (**plus** si c'était une hausse, **moins** si c'était une baisse). Le Soll affiché d'un ancien mois peut aussi changer ; il ne change pas la paie.

## Règle citée
`src/modules/lohn/bueroDatiert.js`, L04 : « le calcul d'un mois lit celle qui vaut CE mois ».

## Ce qu'elle change
- Poser une condition pour un mois passé : elle prend sa place dans l'histoire, une condition plus tardive reste. Les champs non saisis viennent de la condition de ce mois.
- Formulaire, calendrier Büro, colonne Büro-Soll, Stundenkonto, Nachweis Büro : la condition du mois affiché, plus la courante.
- Nachweis Büro : la chaîne AZK et son journal comptent un jour d'absence au Soll par jour de la condition, comme le mois affiché (hier : 8 h). L'AZK Büro n'est pas payé.
- Pas encore : le PDF du Mitarbeiter-Verlauf garde le Soll courant pour toute la série.

## Avant et après (données inventées)
Octobre 2 000 €, décembre 3 000 € déjà posé ; on corrige novembre à 2 200 €.

| Fixgehalt | octobre | novembre | décembre | janvier |
|---|---|---|---|---|
| AUS | 2 000,00 € | 2 200,00 € | 2 200,00 € | 2 200,00 € |
| AN | 2 000,00 € | 2 200,00 € | 3 000,00 € | 3 000,00 € |

Un mois clos est refusé dans les deux cas, comme avant.

## Banc
`src/modules/lohn/__tests__/p7-buero-kondition-monat-1223.test.js`. Revenir : retirer la clé ; ce qui a été enregistré reste lisible par l'ancien calcul.
