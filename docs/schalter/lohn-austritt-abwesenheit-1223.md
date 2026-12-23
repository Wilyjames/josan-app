# Interrupteur `lohn:austritt_abwesenheit_1223` : le dernier mois de celui qui est parti (P7-LOHN)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Une personne dont on retire la fiche garde l'Urlaub, le Krank et le Feiertag payés de son dernier mois ; et si la fiche est retirée après la fin du mois, les heures mises au compte AZK ne sont plus payées deux fois.

Qui : seulement les personnes sorties dont la fiche est retirée. Sens : **plus** pour celui qui avait des absences payées dans son dernier mois ; **moins** pour celui dont le compte AZK était payé deux fois.

## Règle citée
`src/lib/stammdaten.js`, « LE REGISTRE PAIE UNE DERNIÈRE FOIS » : le registre des sorties existe pour payer le dernier mois comme avec la fiche.

## Ce qu'elle change
- `lohnMonatQuelle.js#kategorienJeMaBauer` et `azkAuszahlungMonat.js#azkKategorienJeMaBauer` : pour un mois où la personne était encore là, ses absences comptent, jusqu'au jour de la sortie compris.
- `azkAuszahlungMonat.js#azkAuszahlungJeMa` : une fiche retirée après le mois calculé garde la retenue AZK de ce mois.
- `stammdaten.js#mitarbeiterEntfernen` : le registre garde aussi l'entrée (Wartezeit du Krank) et le côté Büro.
- Pas concernés : une fiche vivante, une personne revenue sous le même nom, un sorti sans aucun Einsatz, un mois clos (sa photo fait foi).
- Limite : pour une sortie enregistrée AVANT l'allumage, le registre ne connaît pas la date d'entrée ; un Krank des quatre premières semaines serait payé. À regarder à la main pour ce cas rare.

## Avant et après (données inventées, 16,00 €/h, clés de la production)
| Même mois | Fiche encore là | AUS, fiche retirée | AN, fiche retirée |
|---|---|---|---|
| ① décembre, 2 jours Krank, 3 jours Urlaub, Feiertag 25.12, sortie le 30.12 | 2 936,00 € | 2 296,00 € | 2 936,00 € |
| ② décembre, heures au-dessus du Soll, fiche retirée le 04.01 | 2 924,00 € | 3 548,00 € | 2 924,00 € |
| ② janvier (clôture du compte AZK) | 752,00 € | 624,00 € | 752,00 € |

## Banc
`src/modules/lohn/__tests__/p7-austritt-abwesenheit-1223.test.js` (mesure : `P7_CLES=<fichier de clés> P7_MESURE=<sortie>`).

## Revenir
Retirer la clé de `app_config.read_from` ; les champs ajoutés au registre restent sans effet.
