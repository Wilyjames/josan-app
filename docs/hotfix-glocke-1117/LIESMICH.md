# Hotfix cloche, 17.11.2026 : captures avant / après

Prises dans le monde local `?dev=dispo&welt=komm` (Chromium), onglet « Woche ». Les titres des cartes sont floutés.
- `avant-*` : clé `glocke:panel_v2` AUS, la prod d'aujourd'hui.
- `apres-*` : clé EIN.
- `karte-*` : la carte de la capture du propriétaire (kritisch, « Seit 10 Tagen ohne Quittung »), montée par la
  scène du banc `src/__tests__/glocke-panel-1117/buehne.jsx`, clé EIN.
Largeurs : 390 (téléphone), 820 (tablette), 1440 (bureau) ; clair et sombre.
