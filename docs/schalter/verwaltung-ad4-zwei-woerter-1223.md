# Interrupteur `verwaltung:ad4_zwei_woerter_1223` : le congé au prorata comprend « ein » et « an »

**Position par défaut : AUS.** Clé CLIENT seule, aucune migration. Seul le texte `"an"` allume.

## Pour le Chef
Une personne qui entre ou qui part en cours d'année n'a droit qu'à une partie de ses congés de l'année. Le calcul existe, mais il ne tourne pas : le réglage est écrit « an » en production, le code attendait « ein ». Cette clé fait comprendre les deux mots.

## Ce qu'elle change
- `verwaltung:ad4_urlaub_anteilig` = « an » compte comme « ein » (`src/modules/verwaltung/urlaubAnteilig.js#ad4UrlaubAnteiligAn`). La règle elle-même ne change pas : `verwaltung-ad4-urlaub-anteilig.md`.
- Éteinte : comme aujourd'hui, au jour près.
- Autre chemin, même résultat, sans cette clé : écrire « ein » à la place de « an » dans `verwaltung:ad4_urlaub_anteilig`. Un seul des deux suffit.

## Pour qui, et combien de jours (personnes inventées)
| Personne | Droit aujourd'hui | Droit avec la clé | Écart |
|---|---|---|---|
| Vollzeit, entrée le 15.03 | 24 | 23 | −1 |
| Vollzeit, entrée le 01.07 | 24 | 12 | −12 |
| Vollzeit, entrée le 01.10 | 24 | 6 | −18 |
| Vollzeit, entrée le 01.12 | 24 | 2 | −22 |
| Teilzeit, entrée le 15.03 | 12 | 12 | 0 |
| Teilzeit, entrée le 01.10 | 12 | 3 | −9 |
| 30 jours écrits dans la fiche, entrée le 01.10 | 30 | 8 | −22 |
| Vollzeit, départ le 30.06 | 24 | 12 | −12 |
| Vollzeit, départ le 15.08 | 24 | 22,33 | −1,67 |
| Vollzeit, départ le 31.01.2027 (compte 2027) | 24 | 2 | −22 |

Ne changent pas : une personne présente toute l'année, un droit saisi à la main dans le compte de congé, un Minijob sans droit, le compte de l'année suivante.
Attention : si la personne a déjà pris plus que sa part, le reste devient négatif (8 jours pris, droit 6 : reste −2). Aucun jour pris n'est retiré.

## Banc
`src/modules/verwaltung/__tests__/ad4-zwei-woerter-1223.test.js`.

## Avant d'allumer
Compter en production, en lecture : `docs/plan-1217/planspiel-direkt-1223/prets/A3-PRORATA-ZAHLEN.sql` (branche `reprise/plan-1217`). `unter_minimum` doit être 0.

## Revenir
Retirer la clé. Aucune donnée n'est écrite par elle.
