# État du travail TB.2 — registre anti-doublon (tenu par TB.2 seul)

Règle : un relais ne fait QUE la tâche que TB.2 lui attribue par send_message. Tout ce qui est « FAIT » ou « EN COURS chez TB.2 » ci-dessous est interdit aux relais. En cas de doute : demander à TB.2, ne pas refaire.

## FAIT (ne pas refaire)
- Verdicts visuels (banc TB-3) : G3, C r2/r3, E4 r1, G1, G2, F2 r1, F3/F4 → travail/TB.2/tb3/
- k97p F2 r3 @68c7fdc1b6 : OUI sous réserve → travail/TB.2/k97p-f2/VERDICT.md
- k97p provisoire code TB.2 (FIX9, A+2b r2, FIX10) : OUI sous réserve → travail/TB.2/k97p-tb2code/VERDICT.md
- Runbook de pose → travail/TB.2/runbook/RUNBOOK-POSE.md
- Intégration étape 1 (D, C r3, B+E, A+3) sur tb2/int @e2e8bdf76f (paquet travail/TB.2/bundle/) ; tranches de tests 1 et 2 passées
- Maquette fidèle au code (37 planches) : M8.ersatz-m3, https://claude.ai/artifact/Voo8kPDuvszXFsB3twY1dp

## EN COURS chez TB.2 (ne pas toucher)
- Étape 1 : tranche 3 (locale) ; tranches 4, 5, 6 (3 sessions cloud) sur e2e8bdf76f ; puis correctif E (seuil par case + NIT 4/5), push, proposition à M8
- Étape 2 : assemblage tb2/int2 (G1 r3, G2 r3, F2 r3 + 15 conflits, F3/F4 r3, E4, D4 r1b, FIX9)
- Correctifs A+2b r3 (A1, A2, A4, A5) et FIX10 r2 (F1)
- k97p E4 r1 ; k97p G1 r2 t2 / 340000 + G2 r3 ; k97p r3 ersatz (G2 @10a70d5632, F3/F4 @f535ba5949, G1 @fe248c0206)

## ATTRIBUÉ
- M3 place 1 : contre-vérification tête étape 1 @e2e8bdf76f
- M3 place 2 : k97p additifs ersatz 350000 / 360000 / 370000

## LIBRE (attribuable aux relais)
- Rôle 5 : Design proposé + intégration code (après la prod pour la fusion) — voir BRIEF-RELAIS.md
- (le reste est attribué au fil de l'eau par TB.2 ; cette liste est mise à jour à chaque attribution)
