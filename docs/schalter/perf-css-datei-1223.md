# `perf:css_datei_1223` — la feuille de styles de l'app en un vrai fichier (interrupteur de BUILD)

**Interrupteur** : au build, `VITE_PERF_CSS_DATEI_1223=an`. **AUS par défaut** : aucun plugin, le build d'hier. Avec `VITE_PERF_CSS_KRITISCH_1221=an`, celui-ci ne fait rien.

**Pourquoi** : la feuille (2,5 Mo, 18 000 règles) voyageait dans une chaîne de code et se posait pendant le premier dessin. Au téléphone (CPU ×4) : 320 ms d'un seul tenant, plus 70 ms pour en tirer la partie téléphone.

**Ce que fait AN** (`scripts/lib/css-datei-1223.mjs`, `src/lib/appStilLaden1223.js`, `src/hooks/useAppStilDatei1223.js`)
- Le même texte, calculé au build, sort en `assets/app-stil-<empreinte>.css`. Le morceau `stil` disparaît : le nombre de fichiers ne change pas.
- Le fichier part en même temps que l'app, éteint : l'écran de connexion ne change pas. L'app attend qu'il soit lu, puis l'allume au premier dessin : **jamais d'écran sans styles**.
- Sa place parmi les feuilles est celle d'aujourd'hui.
- Fichier absent : un essai de plus, puis comme pour un morceau de code manquant (un rechargement, puis le bouton « Neu laden »).
- Hors ligne : gardé comme les autres fichiers de l'app, et inscrit dans la réserve du Mitarbeiter.

**Retour** : retirer la variable et reconstruire. Aucune donnée, aucune migration.

## Mesuré (360×780, CPU ×4, monde de banc, clés de la prod et du lot vitesse)
| médiane | sans | avec |
|---|---|---|
| Lage de la Direction, réouverture : app visible (4 essais alternés) | 3,33 s | **2,92 s** |
| Mitarbeiter, première ouverture en 4G : app complète (2 séries) | 6,5 et 6,3 s | **6,1 et 5,8 s** |
| Mitarbeiter, réouverture | 3,0 et 3,4 s | 3,1 et 2,8 s (pas de différence sûre) |

Prouvé dans l'app montée : texte de la feuille identique à l'octet ; ordre de toutes les feuilles identique sur `/lage`, `/plan`, `/tank` (Direction, 360) ; fichier refusé 1, 2 ou toutes les fois : aucune image dessinée sans styles. **Pas essayé** : un vrai iPhone, le réseau coupé avec le Service Worker.
