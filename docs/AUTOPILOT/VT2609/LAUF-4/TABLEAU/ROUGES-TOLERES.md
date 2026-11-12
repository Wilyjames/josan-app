# Lot rouges-toleres (compte B, B.rouges) — base a1f95e4a4 (prod du train 22)

Ordre de le propriétaire du 06.11 (18:55) : « TOUS doivent être corrigés ». Feuille : coord/uebergabe:lots/rouges-toleres.md.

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
4. wache1 ① : datencenter_zurueckstellungen sans classe → `betrieb` dans une migration NEUVE 20261107130000 (150000 est POSÉE au train 22 : on ne la réécrit pas ; verdict C 215633Z, bloquant 1). À poser par A.
5. m02 : 140200 et 150000 sont POSÉES (train 22) : pas d'ausstehend (verdict C, bloquant 2). Le manifeste de prod est à refaire par A (DEMANDE au bus). Seules 150350/150351 (rappels-push, non posées selon ETAT) sont en ausstehend.
Mutants : 5/5 rouges.

## Train 23 (base 4c2e0cfca)
- W477 ② : 20260912155000 nommée (née après le registre posé), banc seul. n436 : signature `.exec(` de méthode exclue, 21/657.
- audit-knopf : WarteschlangeTafel.jsx:69, motif.
- m02 RESTE ROUGE (40 écarts, tous de migrations posées : 140200, 150000, hygiène 150300-150330) → manifeste de prod à refaire (A).

## État
- 06.11 22:20Z · tête rebasée sur 4c2e0cfca ; rejet partiel C corrigé (150000 restaurée, 130000 neuve, ausstehend retiré).
