# Paie : qui prend quoi, jusqu'à zéro (24.12.2026, 13 h 30 ; A5 et A6)

Mesuré dans le code (chaque correctif cherché ligne par ligne dans zug9 @ 0b265e07fc4 et dans les lots) : **aucun défaut de `PAIE-AUDIT-1224.md` n'est sans correctif.** Ceux qui restent « non » sont tous dans un de ces lots :

| Lot | Défauts de l'audit | Qui | État |
|---|---|---|---|
| Lot 1, b34fadc1159, dans zug11 | 1.1 à 1.8, 3.1 à 3.6, 5.1 à 5.4, MA2-1 à 13, AB3-D1, D1b, D2, AB3-D3 à 6 | A6 | pris par COORD |
| Lot 2, c4/paie-lot2-1224 | 2.1 à 2.9, 4.1 à 4.11, MA2-14 à 18 | A6 | à poser avant le 31.12. |
| Lot 3 et les deux écrans, c4/paie-lot3-zug9-1224 @ 15e39756478 | 6.1 à 6.8 ; bandeau du Teamleiter ; mois rouvert | **A5** | **vert, dans zug14** (982 sur 1 001 ; les 19 rouges sont les mêmes sur zug12 seul) |
| Kraftstoff-Leitstand, « nicht durchgeführt » jamais lu | aucun numéro ; **c4/paie-leitstand-1224 @ ca5bf23bb06** | A6 | dans la file. A5 avait fait le même code, à l'octet ; ses branches c4/paie-leitstand-lot2-1224 et -zug14-1224 ne se posent pas |
| Argent rendu : signe + à l'écran, « zurück » chez Josan | trouvé en relisant ; c4/lohn-rueckgabe-zeichen-lot2-1224 @ 8a11cd14231 (sur d221a98e238) | **A5** | **vert, dans zug15** ; il fallait l'avoir **avant d'allumer** `lohn:abzug_erstattung_1224` |

Déjà dans zug7 à zug9 : AB3-7 à AB3-11, A6-11 et A6-12.
A6-6 : le Chef a dit de ne pas poser (`LOTS-PAS-EN-LIGNE.md`). Rien à faire.
P7-33 : le code est en ligne ; seule la clé `lohn:vertrag_anteilig_1223` reste, à allumer par COORD avant la clôture de janvier 2027.

c4/zug14-liste-1224 (A5) est remplacée par d221a98e238 d'A6, qui contient ses lignes. Ne pas la poser.
