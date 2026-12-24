# Interrupteur `kraftstoff:teil_rueckforderung_1224` : une demande sur plusieurs jours, réclamer seulement les trajets tombés

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Une demande de carburant peut couvrir plusieurs jours. Si un jour tombe, l'app réclame seulement la part de ce jour ; aujourd'hui elle réclame tout quand le premier jour tombe, et rien quand c'est un autre jour.

## Règle
- Part = montant libéré × trajets tombés ÷ trajets libérés, au centime. Le calcul part de tous les trajets tombés : le total réclamé ne dépasse jamais le montant versé.
- Un trajet déjà réclamé ne l'est pas une seconde fois. Si un autre jour tombe plus tard, seule sa part s'ajoute, dans la même Rückzahlung (le serveur n'en permet qu'une par demande).
- Ce qui est déjà au compte carburant comme différence de Beleg compte dans la part.
- Une personne du bureau confirme, comme aujourd'hui. Rien ne part tout seul.
- « Fehlendes Geld » et « Ausnahme » portent la même part.

## Avant et après (inventé : lundi, mardi, mercredi, 3 trajets, 60 € versés)
| | AUS | AN |
|---|---|---|
| Lundi tombe | 60 € réclamés | 20 € |
| Mercredi tombe | 0 € | 20 € |
| Mardi et mercredi tombent | 0 € | 40 € |
| Les trois tombent | 60 € | 60 € |
| Lundi réclamé et payé, puis mardi tombe | rien de plus | encore 20 € |

## Ce qui ne change pas
Une demande d'un seul jour. Une Rückzahlung déjà réclamée en entier : elle reste entière. Aucun mois clos n'est recalculé.

## Limites
- Après une première part réclamée, un Beleg déposé ou corrigé ne change plus le compte (règle d'aujourd'hui pour toute avance réclamée).
- Une Ausnahme donnée pour un jour vaut pour la demande : un autre jour qui tombe ensuite n'est plus proposé. Pour cela, reprendre l'Ausnahme.

## Banc
`src/modules/kraftstoff/__tests__/paie-1224-teil-rueckforderung.test.js`.

## Revenir
Retirer la clé. Une part déjà réclamée garde son montant ; plus aucun jour ne s'y ajoute.
