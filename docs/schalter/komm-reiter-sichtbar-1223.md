# Schalter `komm:reiter_sichtbar_1223` — A5-MITTEILUNGEN, 23.12.2026

## Pourquoi
R17 de RECETTE : au bureau, « Kommunikation » ouvre Team en plein écran, et les onglets disparaissent. WhatsApp, Durchführung et Abwesenheiten demandaient trois clics. INFO-STANDARD § 5 en veut deux au plus.

## Schalter
- `app_config.read_from["komm:reiter_sichtbar_1223"] = "an"` → EIN. Absent ou autre valeur → AUS : la bande se cache comme avant.

## Ce que EIN change
- Au bureau (761 × 600 et plus), la bande Team, WhatsApp, Bestätigungen, Durchführung, Anträge, Abwesenheiten reste au-dessus de Team en plein écran.
- Chaque onglet : « Kommunikation », puis l'onglet. Deux clics.

## Ce qui ne change pas
Le plein écran automatique (décision du Chef), « Zurück », Échap, le téléphone.

## Banc
`src/modules/dispoteam/komm/__tests__/a5-komm-reiter-1223.test.js`. Retour : retirer la valeur.
