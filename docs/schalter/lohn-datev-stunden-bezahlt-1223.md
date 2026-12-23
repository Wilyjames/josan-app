# Interrupteur `lohn:datev_stunden_bezahlt_1223` : le fichier DATEV ne porte que les heures payées (P7-LOHN)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Quand un nouveau est malade à la fin de ses quatre premières semaines, le fichier pour le Steuerberater compte aussi les jours non payés ; l'argent est juste, les heures sont trop hautes.

Qui : un Mitarbeiter malade à cheval sur la fin de la Wartezeit. Sens : **aucun euro ne change** ; moins d'heures sur la ligne Krank (1002).

## Règle citée
EFZG § 3 Abs. 3 (Wartezeit de quatre semaines), déjà suivie par `lohn:wartezeit_krank_baustelle`.

## Avant et après (données inventées, 16,00 €/h, entrée le 10.11, malade les 04., 07. et 08.12)
| Ligne 1002 Krank | Heures | Montant |
|---|---|---|
| AUS | 24,00 | 128,00 € |
| AN | 8,00 | 128,00 € |

Un mois clos n'est pas touché : sa photo ne porte pas les heures à retirer.

## Banc
`src/modules/lohn/__tests__/p7-krank-wartezeit-1223.test.js`. Revenir : retirer la clé.
