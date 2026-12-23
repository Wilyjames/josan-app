# Congé au prorata : « an » et « ein » (C4-ABNAHME-2, 24.12.2026, pour COORD2)

**Branche** `c4/ad4-zwei-woerter-1223` @ `989a5d140cd`, sur `9b38214723a`. Clé neuve, éteinte : `verwaltung:ad4_zwei_woerter_1223`. Aucune migration.

## Le défaut
`verwaltung:ad4_urlaub_anteilig` vaut « an » en production, le code n'écoute que « ein » : personne n'a son congé calculé au prorata.
Parmi les réglages lus de la même façon (nom de clé écrit dans le même fichier), c'est le seul où le mot de production et celui du code diffèrent.

## Deux chemins, même résultat : un seul suffit
1. poser la branche, puis allumer `verwaltung:ad4_zwei_woerter_1223` = « an » ;
2. ou écrire « ein » dans `verwaltung:ad4_urlaub_anteilig`, sans rien poser.

## Pour qui, et combien de jours (personnes inventées)
| Personne | Aujourd'hui | Avec le prorata | Écart |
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

Inchangés : année entière, droit saisi à la main dans le compte, Minijob sans droit, compte de l'année suivante.
Si la personne a pris plus que sa part, le reste devient négatif (8 pris, droit 6 : −2).

## Avant d'allumer
Relancer `A3-PRORATA-ZAHLEN.sql` en lecture : `konten_anders` = combien de comptes changent, `unter_minimum` doit être 0. Au dernier comptage noté (B5.8, 14:31), 0 compte changeait ; une entrée saisie depuis peut changer ce chiffre.

## Preuve
15 tests neufs ; Verwaltung, Abwesenheit et registres : 3042 tests verts, 20 sautés. **Non fait** : app montée, suite entière, comptage en production.
