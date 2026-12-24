# Interrupteur `zwilling:ruhe_1224` : la ville calme

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
La ville s'ouvre calme : une phrase, le cas qui presse, un bouton. Le reste est à deux clics au plus. Rien n'est supprimé.

## Règle
| Clé | La page |
|---|---|
| absente ou autre texte | comme aujourd'hui |
| `an` | la page reçoit `ZUSATZ.ruhe` et montre la version calme, au bureau et au téléphone |

La clé vaut aussi pour la dernière ville gardée : éteinte, elle s'éteint tout de suite, sans attendre une nouvelle lecture. Aucun droit ne change.

## Banc
`src/modules/planspielFassung/host/__tests__/host.test.js`.

## Revenir
Retirer la clé.
