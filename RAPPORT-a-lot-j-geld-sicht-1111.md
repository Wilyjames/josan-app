# RAPPORT — LOT J « Geld-Sicht » — a/lot-j-geld-sicht-1111

État : ARRÊTÉ sur ordre. Travail fait et poussé ; train 30 (`a/train-30-assemblage-1111`) fusionné dans la branche.

## Fait
- Migrations 20261111109000 (deux droits semés à parité : `material.miete_geld`, `antraege.vorschuss_betrag_sehen`) et 20261111109100 (interrupteurs `geld_sicht.<teil>`, AUS par défaut). Aucune migration appliquée nulle part.
- F1 Potenzial € en notification, F2 envoi Wirtschaftsbuch/Lohnbuch, F3 prix de state:material, F4 montant du Vorschuss : chacune derrière son interrupteur (potenzial, doku, material, vorschuss). AUS = comportement d'aujourd'hui, aucun droit retiré.
- `material.miete_geld` lu par le client (`rechtOderStandard`), inventaire des rôles et manifeste mis à jour.
- Faute Fuhrpark (perte de montant à l'écriture, material EIN) corrigée, banc rouge→vert.
- Fautes mitteilungen de l'audit groupe 3 (H2–H5) corrigées, banc dédié.
- Bancs : `src/__tests__/lot-j-geld-sicht/` (PGlite 21, client 15, audit g3 10) verts.
- Runbook : `docs/schalter/geld-sicht.md`.

## Vérifié après fusion du train 30
- 390 fichiers de bancs verts sur 392, manifeste 0 écart, eslint 0, build 133 fichiers, invariants de lignes intacts.
- Les 2 rouges sont ceux du train lui-même, hors périmètre, non touchés : `w4-reihenfolge-31-32` (ajouter "20261111101000" à NACH_32) et `rollen-inventar-wache` (koordination/logic.js:1575, `r !== "qm"`).

## Reste
- Rien dans le périmètre du lot.
- POUR WILFRID (rien n'est basculé) : les quatre interrupteurs `geld_sicht.*` (profil par profil dans le runbook) ; Rentabilität du Teamleiter ; saisie des locations par le Fuhrpark.
