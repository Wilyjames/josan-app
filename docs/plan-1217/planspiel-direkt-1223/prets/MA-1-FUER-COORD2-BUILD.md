# Pour COORD2 : quatre réglages de vitesse à la construction (MA-1, 24.12.)

**Oui de COORD4, si l'app reste la même : elle l'est (voir plus bas).** À poser seulement avec `c4/h98-start-1223` @ 9e0b1b6aace768f505901b96325fd3fbe6182877 dans la tête. Sans ce commit, `VITE_PERF_CSS_DATEI_1223` n'existe pas et `VITE_PERF_MA_LEICHT_1223` change deux écrans du Mitarbeiter.

## Les lignes exactes
Dans `build-schalter.json`, à la racine, après `"VITE_PERF_MZ_SCHNELL_1218": "an"` (ajouter la virgule) :

```json
  "VITE_PERF_CSS_DATEI_1223": "an",
  "VITE_PERF_CSS_ENTFALTEN_1223": "an",
  "VITE_PERF_MA_LEICHT_1223": "an",
  "VITE_PERF_VENDOR_EXPORT_1216": "an"
```

`VITE_PERF_CSS_KRITISCH_1221` reste retirée : allumée, elle éteint `CSS_DATEI`.

## Vérifier que c'est pris
Après la construction, `dist/assets` contient `app-stil-*.css`, `geteilt-buero-*.js`, `geteilt-lauf-*.js` et `vendor-export-*.js`. S'il en manque un, les réglages n'ont pas été lus.

## Revenir en arrière
Retirer les quatre lignes et reconstruire. Aucune migration, aucune clé, aucun droit.

## Mesuré (base c4/h98-essai-1224 @ 9ed1a0987f6)
Mitarbeiter, 360, processeur ×4, 150 ms par fichier, 15 passages de chaque côté, alternés, médianes :

| | Sans | Avec |
|---|---|---|
| Plan, page rechargée | 3,2 s | 2,6 s |
| Heute, touché dès que le Plan est là | 1,1 s | 0,85 s |
| Carte Lohn, depuis « Alles ansehen » | 1,8 s | 1,3 s |

## La même app
- 64 images comparées : 6 onglets du Mitarbeiter ; Cockpit, menu et 8 écrans du bureau ; 360 et 1440, clair et sombre. 58 identiques (pixels et styles). Les 6 autres sont le Cockpit : 7 pixels au plus, et le même paquet lancé deux fois donne le même écart.
- Aucune erreur de page ; les mêmes refus du serveur d'essai des deux côtés.
- Hors ligne : démarrage, 14 écrans sur 14, coupure en route : vert.
- **Pas essayé :** un vrai téléphone, Safari, la vraie base, un tout premier chargement, les réglages un par un sur cette base.
