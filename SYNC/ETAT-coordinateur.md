# ÉTAT coordinateur — 2026-11-05 ~10:05 Berlin
- branche : audit/integration-20261104 @ f1739fac6 (train 13, pas en prod)
- fait : reprise de la coordination sur K2 ; `db-test` 825/825 ; vitest ciblé train 13 (652 fichiers, 17 lots) tout vert — les rouges vus d'abord venaient du clone peu profond (bancs qui lisent d'anciens commits) ; accès base en lecture vérifié ; fenêtres serene-cray et gate-sweep rouvertes sur K2 ; canal `coord/sync-fenetres` créé.
- en cours : préparation de la pose E8 sur staging.
- prochain : E8 `20261105070000` sur staging → `deploy:staging` → contrôle d'écran → présentation E8 à Wilfrid → « go prod ».
- besoin : l'ÉTAT de chaque fenêtre dans son fichier `SYNC/ETAT-<fenêtre>.md`.
- état mesuré : prod index-BJvGRRP4 (train 12) ; staging index-C0rKbYKK (8773a967b) ; staging schema_migrations jusqu'à 060000 (030100 enregistrée, fonctions en version prod), prod jusqu'à 060000 sans 030100 ; 070000 nulle part.
