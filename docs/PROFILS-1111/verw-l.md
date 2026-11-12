# PROFILS-1111 · verw-l — Verwaltung / Lagerist / Fuhrpark, lenteur mesurée (M2.p-verw-l)

Outils (pas de code d'app) : scripts/profils-1111/verw-l-sonde.mjs (sonde écran par écran), verw-l-saat.mjs (semence des listes longues, --jahre pour le jeu gonflé), verw-l-banc.mjs (bancs 03/04 sur build), verw-l-serveur-plan.mjs (plan PGlite, 01), verw-l-diag.mjs (pile d'appel, profil CPU), verw-l-tableau.mjs (condensé).
Fautes : PR-verw-l-01 (= PR-gf-l-03) → M2.chef-serveur ; 02 → M1.c-projekte ; 03, 04 → A.l-perf ; 05 → M1.c-material. Détail et ids : RAPPORT-m2-p-verw-l-1111.md.
Mesures avant : docs/PROFILS-1111/mesures/verw-l-avant-*.json (material fait ; fuhrpark, kraftstoff, verwaltung restent). Colonne « après » : même commande à chaque train.
Point clé : Material au téléphone utilisable en 12,4 s (PR-verw-l-05) ; frappe dans le filtre Material 1,7 s à 390 (cause à tracer).
