# Interrupteur `lohn:nach_austritt_unbezahlt_1223` : rien n'est payé après la sortie (P7-LOHN)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

> Relu par RECETTE sur 0f0be5e8904 : bon. Le Chef décide de l'allumage.

> **S'allume ENSEMBLE avec `lohn:austritt_abwesenheit_1223`** ; l'autre ne s'allume jamais seule (RECETTE, 23.12.2026).

## Pour le Chef
Une personne de chantier dont l'Urlaub ou le Krank accordé dépasse sa date de sortie n'est plus payée après cette date.

Qui : une fiche de chantier avec une date de sortie, et une absence accordée qui la dépasse. Sens : **moins** (le trop-payé s'arrête).

## Règle citée
- La maison l'applique déjà au Büro : `buero.js#bueroImArbeitsverhaeltnis`, AUDIT L-M1, décision A du 06.11.2026, « hors Eintritt…Austritt, aucun jour d'absence ».
- Et au Feiertag du chantier sous `lohn:algo_okt_1114` : « kein Feiertag nach dem Austritt ».

## D'où vient le défaut
`nachweis.js#kategorienAusDaten` écrit les jours d'un Antrag jusqu'à son dernier jour, sans regarder la sortie. L'app ne raccourcit pas l'Antrag quand une sortie est saisie : aucun code ne le fait.
Une fiche RETIRÉE n'est pas touchée aujourd'hui : ses absences ne sont plus payées du tout (voir `lohn:austritt_abwesenheit_1223`).
Dans l'app, le bouton « Entfernen » du chantier retire la fiche ; il ne pose pas de date sur une fiche gardée. Le champ « Austritt » n'existe à l'écran que dans le Büro-Personal. Le nombre de vrais cas se lit donc dans la base : requête A de `prets/P7-LOHN-lecture.sql` (bus).

## Ce qu'elle change
- `kategorienAusDaten` : plus aucun Urlaub, Krank, Schulung ni Feiertag après la sortie, le jour de la sortie reste payé. Toutes les surfaces la lisent (Lohn-Monat, Verlauf, Nachweis, AZK, DATEV, Firmenkosten).
- Ne change pas : un travail fait après la sortie, un jour Büro validé, une personne sans date de sortie, un mois clos (sa photo fait foi).
- Limite, tranchée le 23.12.2026 (« l'app s'arrête à la sortie ») : la loi garde le Krank au-delà de la sortie quand l'employeur a licencié À CAUSE de la maladie (EFZG § 8). L'app ne connaît pas la raison d'une sortie ; ce cas se paie à la main. À la sortie, l'app affiche un Hinweis si la personne est krank ce jour-là (sans clé, `krankAmAustritt.js`).

## Avant et après (données inventées, 16,00 €/h, clés de la production)
Trois jours travaillés, sortie le 10.12, absence accordée du 10.12 au 18.12.

| Décembre | AUS | AN |
|---|---|---|
| Urlaub | 1 280,00 € | 512,00 € |
| Krank | 1 280,00 € | 512,00 € |

## Mois clos
Un mois clos et jamais rouvert garde sa photo, et le mois suivant ne porte rien. Un mois clos qui a été ROUVERT une fois suit la règle « Ausgleich » de la maison : si la clé change son montant, l'écart passe sur le mois suivant s'il est ouvert. Pour une personne partie, l'écart serait une reprise ; sans paie ce mois-là, rien n'est retenu et la somme reste seulement marquée comme ouverte.

## Banc
`src/modules/lohn/__tests__/p7-nach-austritt-1223.test.js` (mesure : `P7_CLES=<fichier de clés> P7_MESURE=<sortie>`).

## Revenir
Retirer la clé de `app_config.read_from`.
