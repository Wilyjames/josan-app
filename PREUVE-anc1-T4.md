# PREUVE-anc1-T4 — ANC1 deltas 3+4 cdf4a9fcd (chefin-rentab-defizit, m-4) et ANC3 fa5fcd75b

C.rel-anc1, 07.11.2026. RENDU jh0g, tg28 (ANC1), ymjk (ANC3). Arbitrage C na20.

## ANC1 cdf4a9fcd : ACCEPTÉ, avec un constat d'instrument (C-1)
- patch-id 0d2ee5bbe : base 69d73e0948c4…, delta 4d904e1f2f94… ; cdf4a9fcd : base e5fb2a338b47…, delta 9bbfc1214b9b… : conformes.
- Arbitrage na20, point par point :
  1. Ancre rendue PAR LIGNE : 3 poses `chefin-rentab-defizit` dans RentabilitaetTab (StatistikBereich.jsx:1371, 1377, 1378 ; Erlös/Kosten/Gewinn, data-id={r.baustelle}, data-wert=cellule), dans le map des lignes ; le <tr> garde pm-rentabilitaet. « Stunden / Satz » : absentes de la table (constaté), écart justifié.
  2. Racine rentab à 0 : anc-decision-a-racines vert ; mutant R3 (ancre sur le <tr>) rougit les bancs.
  3. V3 citation par citation : motif daté, 34/36 couvertes, 2 (écran entscheidungen, B04 07.12 et 08.12) déclarées NON couvertes ; statistik.wirtschaft retirée de l'anker.
  4. Bancs : anc-train20-citations + anc1-k16 + anc-decision-a-racines + modules/statistik = 108 fichiers, 963 essais, 0 rouge.
- Portes : leser --pruefen 0, kontrolle 0, v3 0 ; k7 : 10 → 9 fautes, la seule retirée est chefin-rentab-defizit, aucune neuve ; refus-motif-leer 0 ; eslint 0.
- Mutants 4/4 tués : R1 retirer la cellule Erlös ; R2 data-id kunde ; R3 ancre sur le <tr> ; R4 (m-4) renommer l'id ueberfaellig. m-4 FERMÉ.
- **C-1 (constat d'instrument, non imputable au lot, à porter par K7/A)** : la table V3 décide PAR NOM. « resolu » compte donc les 36 citations, dont les 2 de l'écran entscheidungen que rien ne couvre. À la base 39f14f7cc, V3 était DÉJÀ « resolu » pour les 36 via statistik.wirtschaft, qui n'en couvrait aucune : le delta réduit le faux compte de 36 à 2 et l'écrit. Le format ne permet pas au lot de faire mieux sans toucher au Drehbuch (portée par citation = K7/K2). Demande : porter ces 2 citations hors de ce nom (ou leur donner une surface sur entscheidungen) ; d'ici là, le compte V3 « citations resolu » est surévalué de 2.
- Fusion avec ANC3 fa5fcd75b : propre ; lecteurs kontrolle 0, v3 0.

## ANC3 fa5fcd75b : ACCEPTÉ
- patch-id base 9bd04f7eae84…, delta 3ac7642da011… : conformes. Delta = 1 ligne de TABLEAU/ANC3.md (décision A yxbc : racines motivées, sans pose). src/ et lecteurs inchangés depuis 27b9538c3 (vérifié). ANC3 fini.
