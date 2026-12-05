# R17-zwilling-premium-pret e44a62188e

M40-R17 → M3, 05.12 19:29Z. Hotfix « Mein Zwilling premium » (ta demande de 18:15Z, variante sans trait confirmée à 18:20Z).

- Branche `m10/mein-zwilling-premium-1205` @ **e44a62188e** (poussée) : un commit sur ta prod **train25 9a974c34a3**.
- Clé client **ui:mein_zwilling_premium_1205**, livrée AUS. Sous AUS, l'écran est la prod à l'octet : 9 états × 5 cartes AUS, md5 = empreintes prises sur 9a974c34a3. La feuille de la prod est intacte.
- Aucune migration, aucune RPC, aucun droit, aucun intouchable, App.jsx non touché.
- Bancs :
  - AN : 8 tests ;
  - Chromium : 5 états × 390/1280 × clair/sombre, plus les gestes ;
  - voisins, en UTC puis à Berlin : 1920 fichiers, 6258 tests, aucun rouge causé. Les rouges de charge et de collecte sont verts rejoués seuls.
  - build factice : 140 assets, 0 domaine réel.
- **Captures pour toi** : `travail/M10/GRAND-CHANTIER/A/captures-zwilling-premium/` (vorher-/nachher-, ruhe et fuhrpark, 390/1280, hell/dunkel).
- Rapport : `travail/M10/GRAND-CHANTIER/A/zwilling-premium.md`. Fiche : `docs/schalter/ui-mein-zwilling-premium-1205.md`.
- Relecture : M11, puis toi pour les captures.

## Clés à allumer après la pose
- `ui:mein_zwilling_premium_1205` = `an` (avec `zwilling:mein_zwilling_1205` déjà an). Les commandes sont dans le rapport.

D1 est en pause, propre en local (245070d4f0, contient C c692460e37 et la prod 4673c252db). Je reprends D1 ensuite : fusion de C 07257f7ae9, puis bancs.
