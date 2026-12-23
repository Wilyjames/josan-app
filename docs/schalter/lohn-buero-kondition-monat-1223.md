# Interrupteur `lohn:buero_kondition_monat_1223` : la condition Büro du bon mois (P7-LOHN)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume, et seulement avec `lohn:buero_kondition_datiert` (déjà allumée).

> **NE PAS ALLUMER** avant la relecture de RECETTE sur le nouveau sha (23.12.2026). Le premier état perdait un retrait passé : 1 000 € en janvier, retiré en mars, 2 000 € en mai, retiré en juillet, et mars et avril redevenaient payés (R7). Corrigé depuis : l'épreuve de RECETTE, 5 000 suites au hasard, 0 fausse.

## Pour le Chef
Quand on corrige le Fixgehalt d'un ancien mois, l'app garde le nouveau salaire déjà prévu pour plus tard ; aujourd'hui elle l'efface sans le dire.

Qui : le personnel du Büro. Sens : les mois après la correction gardent le montant déjà décidé (**plus** si c'était une hausse, **moins** si c'était une baisse). Le Soll affiché d'un ancien mois peut aussi changer ; il ne change pas la paie.

## Règle citée
`src/modules/lohn/bueroDatiert.js`, L04 : « le calcul d'un mois lit celle qui vaut CE mois ».

## Ce qu'elle change
- Poser une condition pour un mois passé : elle prend sa place dans l'histoire, une condition plus tardive reste. Les champs non saisis viennent de la condition de ce mois.
- Formulaire, calendrier Büro, colonne Büro-Soll, Stundenkonto, Nachweis Büro : la condition du mois affiché, plus la courante.
- Nachweis Büro : la chaîne AZK et son journal comptent un jour d'absence au Soll par jour de la condition, comme le mois affiché (hier : 8 h). L'AZK Büro n'est pas payé.
- « Kondition entfernen » : retirée à partir du mois affiché ; les mois d'avant encore ouverts gardent leur condition (hier : ils la perdaient).
- PDF du Mitarbeiter-Verlauf : le Soll de chaque page est celui de son mois.
- Formulaire Büro : quand on change de mois à l'écran, il reprend la condition de ce mois.

## Avant et après (données inventées)
Octobre 2 000 €, décembre 3 000 € déjà posé ; on corrige novembre à 2 200 €.

| Fixgehalt | octobre | novembre | décembre | janvier |
|---|---|---|---|---|
| AUS | 2 000,00 € | 2 200,00 € | 2 200,00 € | 2 200,00 € |
| AN | 2 000,00 € | 2 200,00 € | 3 000,00 € | 3 000,00 € |

On retire en décembre un Fixgehalt de 2 000 € : novembre encore ouvert passe de 2 000 € à rien sous AUS, il garde 2 000 € sous AN ; décembre n'a plus de Fixgehalt dans les deux cas.

Chaîne AZK, 20 jours d'Urlaub à 6 h par jour : décembre s'ouvre à 46 h sous AUS, à 6 h sous AN.

Un mois clos est refusé dans les deux cas, comme avant.

## Banc
`src/modules/lohn/__tests__/p7-buero-kondition-monat-1223.test.js`. Revenir : retirer la clé ; ce qui a été enregistré reste lisible par l'ancien calcul.
