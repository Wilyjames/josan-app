# C2-CSS-RESSOURCEN (ligne 25) : téléphone et entrée dans l'app

PRÊT · entrée unique et cadre au téléphone · `c2/direkt-einstieg-h95-1223` @ ae73c97e2a4 · lot_fini CONTROLE-OK · clé `planspiel:fassung_1223` (celle de h95, AUS)

## Ce que fait le lot (base h95 6644c4b4d23, aucun fichier de l'hôte ni App.jsx touché)
- Sans le cadre en direct dans le build (h95 seul) : l'entrée de h95, inchangée.
- Avec `src/modules/planspielFassung/host/` : pour la Leitung, l'onglet « Planspiel » ouvre la nouvelle version en plein cadre ; petit bouton « Bisherige Ansicht » pour l'ancienne ville.
- Téléphone et tablette : marges sûres, clavier, retour (geste, navigateur, Échap), la ville se rouvre au retour de « Frage an Josan ».

## Vérifié
- Ensemble réuni non commité (hôte ca65e56a12f + h95 + ce lot), vraie page direkt.html, données anonymes, app montée : 390 et 1440, tout vert ; 844 × 390 : marges respectées, boutons du bas atteignables en faisant défiler.
- Voisins (824 fichiers) UTC et Berlin : rouges restants identiques sur h95 seul (préfixe `josan-planspiel-fassung` non admis au diagnostic, ecrans-172 ⑤, dossier-warum ④, stadt-1217 montage) ; `app-kopplung` : rouge en UTC sous charge seulement. Les 4 rouges ecrans-172 Chromium venaient de ce lot : corrigés, rejoués verts (les 824 n'ont pas été rejoués après cette correction d'un fichier).
- La suite complète d'un seul trait ne finit pas en 50 min ici : pas de résultat.
- Pas sur un vrai téléphone ; clavier seulement simulé dans un test.

## Pour la réunion h96 (C2-ROUGES-SUITE)
- Fusionner ce lot APRÈS l'hôte. Laisser `planspiel:fassung_direkt_1223` éteinte, ou retirer la ligne `mitFassung` de `tagesbericht/index.js` : sinon deux clés pour la même porte.
- Les 4 rouges de h95 ci-dessus sont à prendre.

## Pour COORD2
- Migration : 20261223005900_planspiel_fassung_1223.sql (de h95).
- Le cadre de l'hôte est à z-index 9000, au-dessus des masques de l'app : à vérifier pour « In der App übernehmen » (C2-UEBERNEHMEN).
