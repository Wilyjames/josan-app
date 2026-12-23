# Ce que le Verlauf garde en clair, et qui le lit (A3-PERSONAL, 23.12.2026)

Pour le Chef. Rien n'est changé. Une décision est demandée à la fin.

## Ce qui est écrit

Quand une donnée d'une personne change dans les Stammdaten, le Verlauf garde l'ancienne valeur, la nouvelle, le nom de la personne, qui a changé et quand.

| Donnée | Ce qui reste écrit |
|---|---|
| Geburtstag | la date d'avant et la date d'après |
| Adresse (point de départ) | l'adresse d'avant et celle d'après |
| Telefon | le numéro d'avant et celui d'après |
| E-Mail | l'adresse d'avant et celle d'après |
| Name, Eintritt, Urlaubstage | l'avant et l'après |
| Compte de l'app (invitation, changement de rôle, suppression) | l'e-mail du compte |

Une donnée effacée dans la fiche reste donc lisible dans le Verlauf.

## Qui peut le lire

| Profil | Changements d'une fiche | Comptes de l'app | A l'écran Verlauf |
|---|---|---|---|
| Administrator | oui | oui | oui |
| Geschäftsführung | oui | oui | oui |
| Teamleiter | oui | oui | oui |
| QM | oui | oui | oui |
| Einsatzleiter | oui | non | non |
| Verwaltung | oui | non | non |
| Les autres profils | non | non | non |

- Einsatzleiter et Verwaltung n'ont pas l'écran Verlauf, mais le serveur leur répond si on l'interroge.
- Ces six profils ont aussi le menu Stammdaten. Le Verlauf leur donne en plus les anciennes valeurs, même effacées.
- Chaque personne peut recevoir les lignes qui parlent d'elle-même.

**Comment c'est vérifié :** les profils du bureau, l'un après l'autre, sur une base inventée avec les droits copiés de la production le 22.11.2026. Pas lu dans la vraie base. Un droit changé depuis dans l'éditeur ne se voit pas ici.

## La question

Faut-il garder les anciennes valeurs en clair ?

1. **Ma proposition : garder la trace sans la valeur.** Le Verlauf dirait « Telefon geändert », par qui et quand, sans l'ancien ni le nouveau numéro. Pour Geburtstag, Adresse, Telefon et E-Mail seulement. On perd la possibilité de retrouver une ancienne valeur tapée par erreur.
2. Montrer la valeur à l'Administrator et à la Geschäftsführung seulement.
3. Laisser comme aujourd'hui.

Les choix 1 et 2 partiraient avec une clé éteinte. Le choix 1 vaudrait pour les nouvelles lignes ; les anciennes seraient cachées à la lecture, rien ne serait effacé.
