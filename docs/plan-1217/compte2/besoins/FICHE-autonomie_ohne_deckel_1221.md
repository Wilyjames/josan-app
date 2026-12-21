# Fiche — clé fix:autonomie_ohne_deckel_1221 (AUS) · C2-GARDES-RETRAIT-2, 21.12.2026

Ordre du Chef (21.12) : retirer les plafonds d'autonomie (point 8 de REMISE-GARDES.md). Il l'a approuvé dans la session C2-GARDES-RETRAIT-2.
Les gestes qui ont un effet hors de l'app sont derrière cette SEULE clé. Quand elle est AUS, l'app et le serveur sont identiques à avant.

## Ce que la clé AN débloque (liste exacte, à montrer au Chef avant de l'allumer)
| Geste | Avant | Clé AN | Effet hors de l'app |
|---|---|---|---|
| Lohn / paie (catalogue, Selbstständigkeit, V2, autopilote) | toujours niveau 1 | suit le Bereich « lohn », sinon « für alle Bereiche » ; autopilote : clé autopilot:lohn_1214 | ⚠ paie |
| Lexoffice (Tankbelege) | jamais automatique | corps d'avant 20261214160200 : annonce, puis Freigabe automatique (si autopilot:geld_1214 AN) | ⚠ argent vers Lexoffice |
| Geld (V2 tore) | toujours humain | suit autopilot:geld_1214 et le niveau | écritures comptables |
| Tausch inscrit dans le plan | jamais (TAUSCH_AUTO_FREIGEGEBEN=false) | inscrit seul au niveau ≥ 4 (autopilot:plan_1214), avec les garde-fous du bouton | ⚠ écrit dans le vrai plan |
| Projekte (Vernetzung) | plafond 2 (paie : 1) | aucun plafond client ; côté données : poser supabase/rollback/20261218600000_projekte_deckel_inverse.sql | ⚠ documents client |
| Geste V2 nouveau | interdit | « Vorschlag » (évalué un par un) ; zulaessigkeit : suit son Bereich | selon le geste |

## Pose (COORD2)
1. Poser besoins/20261221090000_autonomie_ohne_deckel.sql (vérifiée sur PGlite avec toutes les migrations : clé AUS → grenze et geld_autopilot_heute identiques ;
   clé AN → grenze de la paie 1 → 4 ; l'inverse rend 1). Inverse : besoins/20261221090000_autonomie_ohne_deckel_inverse.sql.
2. Montrer la liste ci-dessus au Chef, puis allumer la clé (read_from), avec autopilot:lohn_1214 si la paie doit agir seule.
3. Projekte : l'inverse de données 20261218600000 en même temps.
