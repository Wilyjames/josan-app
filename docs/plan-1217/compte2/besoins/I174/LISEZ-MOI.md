# I174d — filtre de paie avant lecture : pupitre-1217 et perf-0511 (COMPTE 2, 19.12.2026)

Deux bancs lisaient la paie sans filtre. Ils ne doivent pas être lancés tels quels.

## 1. pupitre-1217 (zone planspiel1215, lecture seule pour le compte 2)

- `01-pupitre-1217-filtre-paie.patch` : le banc écarte les migrations dont le NOM contient `lohn` (sans tenir compte de la casse) AVANT de les lire. Contre-épreuve dans le banc : « LohnX.sql », « x_LOHN.sql » sont rejetés.
- À appliquer par le propriétaire de planspiel1215 (`git apply`). 0 ligne de la zone n'est touchée sur cette branche.
- Relais `src/__tests__/c2-seul-filtre-pupitre-perf-1219/pupitre-1217-wache.test.jsx` :
  - il REFUSE de rejouer le banc tant que le patch n'est pas appliqué (vérifié : « banc NON lancé », 0 paie) ;
  - il coupe le chargement transitif de la paie par des bouchons, puis rejoue le banc tel quel.
- Sous wache, avec le patch : 10/10 en UTC et en Berlin, 0 paie.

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
