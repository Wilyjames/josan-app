# Outils d'exploration de M2.s-flotte (11.11.2026) — pas des bancs
Lancés à la main depuis la racine du dépôt (`node src/__tests__/m2-s-flotte/outils/<fichier>.mjs …`). Données inventées, pglite local, décor de `droits-fuites/_basis.js`.
- `build.mjs <fichier.sql>` : joue des requêtes (séparées par `---`) sur la base complète ; `inv*.sql` = inventaire tables / policies / index / FK sans index / fonctions / déclencheurs.
- `src.mjs <dossier>` : exporte le corps final de chaque fonction et les colonnes de chaque table.
- `bench.mjs 100,500,2000` : coût d'une écriture state:fuelreq / state:material selon la taille (S-FLOTTE-05).
- `prof.mjs <clé> <rôle> <n>` : coût de chaque déclencheur de app_state sur une écriture (S-FLOTTE-05).
- `perf3.mjs <n>` : lecture de part de l'Einsatzleitung, interrupteur AUS/AN (S-FLOTTE-03).
- `merge.mjs`, `merge2.mjs` : fusion des chemins « ohne » et leur coût.
- `rls.mjs`, `ma.mjs`, `el.mjs`, `r.mjs`, `w.mjs` : lecture/écriture des clés flotte par les 16 rôles (fuites, droits).
- `fix.mjs` : essai du correctif S-FLOTTE-01 avant la migration. `why.mjs` : quel garde refuse une Anfrage modifiée (S-FLOTTE-10).
