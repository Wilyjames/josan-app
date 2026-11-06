# Lot rouges-toleres (compte B, B.rouges) — base a1f95e4a4 (prod du train 22)

Ordre de Wilfrid du 06.11 (18:55) : « TOUS doivent être corrigés ». Feuille : coord/uebergabe:lots/rouges-toleres.md.

## Liste rayée
- #1 sim5-t6u ⑨ : dans la base (974376f61 ancêtre de a1f95e4a4 ; citation 2422, l.242). Suite ultérieure : B.unterkunft (2478, son diff).
- #2 flex-zeilen : dans la base (koordination.js:75 `min-width:min(100%,140px)`).
- #3 g6 ②, #4 josan-v2-001, #6 oeil-sol : rouges-charge 5a031a2c5 (ee3e748e4 + 5a031a2c5, sur 0da52d588), au train 23. Non retouchés ici.
- #5 n486 : VERT seul sur bd3a9f153 et ce17d6730 (droits-fuites), 9/9. ROUGE (⑨) reproduit dans un clone frais
  sans `npm install` (core.hooksPath non posé), vert après `node scripts/githooks-arm.mjs`. Aucune autre suite ne touche
  la config du dépôt (w1a, n298, n340 : dépôts temporaires). Cause : environnement, pas l'ordre. Fermé sans diff.

## Rouges neufs de la base (déterministes, rouges SEULS sur a1f95e4a4), tous venus du train 22 (Datencenter, glocke)
1. wortlaut-459 : ZielWahl.jsx, 2 `<select>` natifs (plafond 4, jamais relevé) → JosanWahl ; la nature de la cible
   précède chaque nom (JosanWahl ne prend pas d'`<optgroup>`).
2. audit-knopf-ohne-grund : ZielWahl.jsx « Plan ansehen » fermé sans motif → title.
3. k4-plus-inventar : deux « ＋ Ziel zuordnen » sans entrée → FORMULAR (le pas du plan est BUSY + ZUSTAND).
4. wache1 ① : datencenter_zurueckstellungen sans classe → `betrieb` dans SA migration 20261106150000 (non posée).
5. m02 : 26 écarts des migrations non posées 20261106140200 et 20261106150000 → `ausstehend` (procédure de E9).
Mutants : 5/5 rouges.

## État
- (ligne à chaque push)
