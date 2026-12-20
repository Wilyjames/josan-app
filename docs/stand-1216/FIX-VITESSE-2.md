# FIX-VITESSE-2 — état au 16.12 (arrêt ordonné)

Branche : `reprise/fix-vitesse-2-1216`, partie de `reprise/pose-1216-e` (14128992a7).

## Fait
Rien. L'arrêt est arrivé avant le début du travail (arbre propre, aucun stash, aucun commit local).
Aucune mesure prise (avant/après : nicht gemessen).

## Partiel
Rien.
Seule vérification faite : la clé `perf:vendor_export_1216` n'existe pas encore dans `src/` ni dans `scripts/`.

## Pas fait (tout le périmètre, à reprendre tel quel)
- Point 3 (lot 1) : sortir xlsx et pdf-lib du groupe vendor, chargement à la demande, clé `perf:vendor_export_1216`, build ≤ 140 assets avec marge (fusion de petits chunks), mesures gz avant/après.
- Point 7 : Mein digitaler Zwilling (≈ 2,5 s au téléphone) : useMemo Leitstand/WasWaere, cache par onglet du Regler (≈ 12 lectures), garde de 90 s sur les relectures du Leitstand, mesure CPU ×4.
- Point 8 : impaktVorSpeichern / WirkungVorab : recalcul incrémental + debounce.
- Point 6 : Dokumente (0,6 → 8 s) : archive en arrière-plan (`dokumente_archiv_hinten`) ; migration `dokumente_work_mem` à ÉCRIRE seulement (additive, réversible, inerte clé AUS, avec retour), sans l'appliquer.
- Registre de lecture intégrale (`scripts/lecture/registre-pruefen.mjs`) : pas commencé, aucun fichier lu ni touché.
