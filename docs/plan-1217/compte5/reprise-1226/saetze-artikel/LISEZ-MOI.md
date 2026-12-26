# Article ou pronom : phrases-pièges (MA-3, 26.12.)

- `artikel.txt` : 153 questions complètes, dites derrière une réponse. Wily ne doit rien y changer.
- `fuerwort.txt` : 30 questions courtes où « der, die, den » veut dire la chose d'avant (`bus|` ou `alba|` : la réponse d'avant).
- `mess.mjs` : `S=<dossier> B=<arbre> node mess.mjs`, les listes dans `$S/art/`. Quelques secondes.
- `ergebnis-67c.txt` : chaque phrase encore déformée sur f18bc56a079.

| | Un nom mis à la place de l'article (sur 153) | Pronoms ratés (sur 30) |
|---|---|---|
| En ligne (67, 5066799f4a2) | 125 | 2 |
| 67c, f18bc56a079 | 3 | 4 |

Dans `ergebnis-67c.txt`, les lignes où seule une date s'ajoute (« am 28.12.2026 ») ne sont pas sûres : l'outil répond « connue » à toute question, l'app est plus sévère.

Pour l'entraînement : la classe juste de chaque phrase d'`artikel.txt` est celle qu'elle a sans conversation.
