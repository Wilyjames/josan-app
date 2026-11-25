# État du travail TB.2 — registre anti-doublon (tenu par TB.2 seul)

Règle : un relais ne fait QUE la tâche que TB.2 lui attribue par send_message. Tout ce qui est « FAIT » ou « EN COURS chez TB.2 » ci-dessous est interdit aux relais. En cas de doute : demander à TB.2, ne pas refaire.

## FAIT (ne pas refaire)
- PROD : étape 1 + hotfix photo (f72f420901, 14:32Z) ; étape 2 (beeffaab26, 15:10Z) ; correctif G3 S6-K ⑥ 0f9f694682 livré à M8 (15:20Z). Clés AUS — l'allumage est l'affaire de M8 seul.
- Verdicts visuels (banc TB-3) : G3, C r2/r3, E4 r1, G1, G2, F2 r1, F3/F4 → travail/TB.2/tb3/
- k97p F2 r3 @68c7fdc1b6 : OUI sous réserve → travail/TB.2/k97p-f2/VERDICT.md
- k97p provisoire code TB.2 (FIX9, A+2b r2, FIX10) : OUI sous réserve → travail/TB.2/k97p-tb2code/VERDICT.md
- Runbook de pose → travail/TB.2/runbook/RUNBOOK-POSE.md
- Intégration étape 1 (D, C r3, B+E, A+3) sur tb2/int @e2e8bdf76f (paquet travail/TB.2/bundle/) ; tranches de tests 1 et 2 passées
- Maquette fidèle au code (37 planches) : M8.ersatz-m3, https://claude.ai/artifact/Voo8kPDuvszXFsB3twY1dp

- 25.11 16:23–16:41Z (TB.2 sur clé API) :
  - Tête étape 3 = claude/pensive-fermat-3zt4wa @12472a9e9f. Elle contient le FIX Stamm 36cc2059f4, les bords 390000 77891822c8, le lot 5 (R1 2cos + Cockpit m37e) et le lot 6 (R2/NIT prr6).
  - Banc : 75 fichiers, 1970 verts.
  - Migrations : 390000 seule (6ea9004f0304 / inverse 6e4cac988370).
  - Cartes cibles : V 1184/36482568ac77, A 1186/088fa23758f2 (recommandée), B 1197/10613ad00903, B2 1198/c7d83a820049.
  - VERDICT FIX Stamm : OUI.
  - Captures : travail/TB.2/design/banc-lot5/.

## EN COURS chez TB.2 (ne pas toucher)
- Bildprobe D4 (uebergabe) 360/390 en sombre, préalable de la carte A.
- Attendus :
  - k97p du lot 5 (M8.ersatz-m3) ;
  - vote de levée R1/R2 (M3) ;
  - défauts 1–6 du banc 390 (ersatz/tb-design-banc, à intégrer).
- Design (a) Lesen : Aufgabe vide repliée, Von/Bis « — ».
- Suivi de la pose du correctif G3 0f9f694682 ; intégration des rendus du rôle 5

## ATTRIBUÉ
- Rôle 5 Design + intégration code → TB.2 lui-même (ordre propriétaire 15:25Z : pas de clés API, usage de la session). Session clé n°1 arrêtée sans rien produire. Base de code : claude/pensive-fermat-3zt4wa @0f9f694682 (= prod + correctif G3).

## LIBRE (attribuable aux relais)
- (le reste est attribué au fil de l'eau par TB.2 ; cette liste est mise à jour à chaque attribution)
