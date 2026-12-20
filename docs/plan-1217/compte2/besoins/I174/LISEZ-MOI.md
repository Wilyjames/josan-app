# I174d — filtre de paie avant lecture : perf-0511 (COMPTE 2, 19.12.2026)

Deux bancs lisaient la paie sans filtre. Ils ne doivent pas être lancés tels quels.

## 1. pupitre-1217 : confié à la fenêtre PLANSPIEL-3 (son propriétaire)

Ce lot ne le traite plus (COORD2 09:46Z). Le patch du filtre et le relais wache préparés ici sont dans un commit à part,
sur la branche reprise/c2-seul-pupitre-1217-filtre-1219, pour référence seulement.

## 2. perf-0511 / diagnose-register-projektion-lecteurs

- Le filtre `paieName` (PAIE_NAME /i, même source que d2-alt-spuren.mjs, || `/(^|\/)lohn/i`) s'applique AVANT chaque lecture :
  - `srcQuellen()` : dossier ou fichier de paie sauté ;
  - `lies()` : lève au lieu de lire ;
  - `nichtLeserHuelle` et `recensement` : les cibles de paie ne sont ni lues ni recensées.
- NON COUVERT, À DESSEIN : ce que les fichiers de paie importent eux-mêmes. Leurs chemins sont listés dans `c.paie`.
- Bouchons de paie en tête du banc. Les noms viennent des importeurs, la paie n'est jamais ouverte.
- Contre-épreuve : « LohnX.sql » et des noms en casse mêlée sont rejetés ; `lies()` refuse.
- Sous wache : 15/15 en UTC et en Berlin, 0 paie.

Les bouchons sont générés depuis les lignes d'import des fichiers non paie de `src/`. Aucune garde de paie n'est retirée.
