# A6 · vitesse de mes écrans · mesure du 23.12., rien à livrer

**Méthode** : app montée @ 2a0ab3a4dec, monde inventé agrandi six fois en mémoire (26 semaines, 36 Baustellen par semaine, 8 382 temps confirmés). Temps entre le geste et le dernier changement de l'écran. Pas un vrai réseau, pas un vrai téléphone.

| Écran (Chefin, bureau) | Ouvrir |
|---|---|
| Rentabilität, Finanzen, Stammdaten | 0,6 à 1,2 s |
| Zahlen-Cockpit | premiers chiffres 0,3 à 0,5 s, tout est là entre 1,0 et 1,7 s ; une mesure à 3,3 s |
| Changer de période (Tag, Woche, Monat, Quartal, Jahr) | moins de 0,2 s |
| Stammdaten, choisir « Woche », « Monat », « Aus » | 0,4 à 0,7 s |
| Material, Unterkunft, QM (leurs onglets) | moins de 0,2 s |

Téléphone (390 px), processeur ralenti quatre fois, monde normal : Material, QM 0,2 à 0,4 s ; Unterkunft 0,9 s ; Rentabilität 1,0 s ; Finanzen 1,5 s ; Stammdaten 1,7 s ; Zahlen-Cockpit 2,5 s.

**Pas de défaut à corriger chez moi.** Un essai sur le rond « J » (place libre cherchée à chaque changement) n'a rien gagné, il est retiré.

**Pour A5 (Lohn)** : `fichenMitNamen` (`src/modules/lohn/lohnGruppeMaId.js:32`) relit toute la liste du personnel à chaque appel, une fois par personne et par mois. C'est le premier poste de calcul de Finanzen et de Rentabilität : 80 à 190 ms avec 120 personnes environ, et cela grandit avec le carré du nombre de personnes. Un index par nom suffirait, sans changer un montant. Je n'y touche pas.
