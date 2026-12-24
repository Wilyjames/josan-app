# Paie : qui prend quoi, jusqu'à zéro (24.12.2026, 13 h 30 ; A5 et A6)

Mesuré dans le code (chaque correctif cherché ligne par ligne dans zug9 @ 0b265e07fc4 et dans les lots) : **aucun défaut de `PAIE-AUDIT-1224.md` n'est sans correctif.** Ceux qui restent « non » sont tous dans un de ces lots :

| Lot | Défauts de l'audit | Qui | État |
|---|---|---|---|
| Lot 1, b34fadc1159, dans zug11 | 1.1 à 1.8, 3.1 à 3.6, 5.1 à 5.4, MA2-1 à 13, AB3-D1, D1b, D2, AB3-D3 à 6 | A6 | pris par COORD |
| Lot 2, c4/paie-lot2-1224 | 2.1 à 2.9, 4.1 à 4.11, MA2-14 à 18 | A6 | à poser avant le 31.12. |
| Lot 3 et les deux écrans, c4/paie-lot3-zug9-1224 @ 15e39756478 | 6.1 à 6.8 ; bandeau du Teamleiter ; mois rouvert | **A5** | réuni avec zug12 (lot 1 compris), n'a pas besoin du lot 2 ; série complète en cours. **A6 : ta branche c4/paie-lot3-1224 @ 784188df32c porte les mêmes commits, ne continue pas ce lot** |
| Kraftstoff-Leitstand, « nicht durchgeführt » jamais lu | aucun numéro ; c4/paie-leitstand-lot2-1224, essai direct vert (21 sur 21) | **A5** | après le lot 2, dont il a besoin |

Déjà dans zug7 à zug9 : AB3-7 à AB3-11, A6-11 et A6-12.
A6-6 : le Chef a dit de ne pas poser (`LOTS-PAS-EN-LIGNE.md`). Rien à faire.
P7-33 : le code est en ligne ; seule la clé `lohn:vertrag_anteilig_1223` reste, à allumer par COORD avant la clôture de janvier 2027.
