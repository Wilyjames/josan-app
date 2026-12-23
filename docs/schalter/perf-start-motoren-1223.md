# perf:start_motoren_1223 — les surveillants partent après l'affichage, l'un après l'autre

**Clé** : `read_from["perf:start_motoren_1223"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Profil** : le bureau (tous les profils qui ont la coque Dispo). Aucun droit changé, aucun écran changé.

**Pourquoi** : sept surveillants (matériel, véhicules, carburant, AU manquante, report de congé, logement, tâches sans réponse) se montaient dans le même rendu que l'écran. Ils lisaient et calculaient pendant que la personne attendait ses chiffres.

**Ce que fait la clé** (`src/lib/motorReihe1223.js`)
- Le premier part quand l'écran a fini de lire, les suivants un par un selon la même règle.
- Aucun n'est retiré. Au plus tard : le premier après 25 s, tous après 45 s, comptés depuis l'arrivée de la coque.
- Parti une fois, un surveillant ne repasse pas par la file dans cette page.
- `App.jsx` n'est pas touché.

**Mesuré** (app montée, base inventée, clés de la prod h96)
- Téléphone 360, processeur ×4, avec les lots de C2 (`perf:app_tempo_1223`) et de Z4 (`perf:app_start_spaeter_1223`) : 84 → 74 demandes avant le calme, 13 passages chacun.
- **Pas de gain de temps prouvé** : les chiffres de la Lage arrivent à 8,8 s (AUS) et 8,9 s (AN), écart plus petit que le bruit (6,3 à 11,2 s). Ce qui fait le temps est ailleurs : le montage de la Lage (C2) et les calculs du menu (Z4).
- Une minute sans toucher : mêmes cloches (15 et 4) et mêmes faits (16 et 23), AUS et AN, direction et Einsatzleitung. Dernier appel à 10,7 s et 7,9 s.

**Pas essayé** : vraie base, vrai téléphone.

**Rückweg** : « aus » ou absente → l'app d'hier au chargement suivant.

**Empfehlung: an**

**Bancs** : `src/__tests__/start-motoren-1223/` ; mesure : `scripts/app-start-1223/motoren-spur.mjs`.
