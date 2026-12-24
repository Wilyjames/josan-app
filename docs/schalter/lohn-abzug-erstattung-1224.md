# Interrupteur `lohn:abzug_erstattung_1224` : « Zu viel abgezogen: zurückzahlen »

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Un Beleg corrigé après la retenue peut montrer qu'on a trop retenu. Le Lohn voit alors la personne et le montant sous « Lohnabzüge », et rend l'argent avec un bouton. Rien ne part tout seul.

La cloche au Lohn (« Zu viel vom Lohn abgezogen ») vient aussi sans la clé.

## Règle
- Montant : ce qui est en plus sur le compte carburant, au plus ce que les retenues confirmées portent encore. L'app le recalcule au moment du clic.
- Mois : le premier, à partir du mois en cours, qui n'est ni clos ni libéré pour cette personne.
- Une seule fois : après le clic le compte est à 0, un second clic ou une seconde personne reçoit un refus clair.
- Trace au Verlauf (« Zu viel abgezogen: zurückgezahlt »), cloche à la personne.
- Qui : le droit de reprendre une retenue (Lohn, Geschäftsführung).

## Avant et après (inventé : 100 € versés, Beleg contrôlé par erreur à 8,41 €, 91,59 € retenus en novembre ; vrai Beleg 84,10 €)
| | AUS | AN, après le clic |
|---|---|---|
| Novembre (clos) | −91,59 € | −91,59 €, inchangé |
| Décembre, 1.000 € brut | 1.000,00 € | 1.075,69 € |
| Compte carburant | +75,69 €, personne ne rend | 0 € |

En décembre, le montant est dans la colonne Abzüge à l'écran, au PDF, à l'Excel, au CSV et dans la Lohnart 2000 du DATEV (en plus au lieu d'en moins).

## Où c'est écrit
Dans la ligne de la retenue d'origine (`erstattungen`), pas dans une ligne neuve : le serveur n'en permet pas au Lohn (20261027050000, `kein_neu`). Le serveur ne contrôle pas lui-même le mois de la restitution ; c'est l'app qui le fait.

## Banc
`src/modules/kraftstoff/__tests__/paie-1224-erstattung.test.js`.

## Revenir
Retirer la clé : le bouton part. Une restitution déjà faite reste dans la paie de son mois.
