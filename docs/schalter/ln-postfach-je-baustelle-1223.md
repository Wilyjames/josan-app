# Schalter `ln:postfach_je_baustelle_1223` — A5-MITTEILUNGEN, 23.12.2026

## Pourquoi
Ordre du Chef (`docs/plan-1217/planspiel-direkt-1223/INFO-STANDARD.md`) : une cause = une ligne. Le Baustellen-Postfach s'ouvrait sur un jour manquant par ligne, avec la même Baustelle répétée.

## Schalter
- `app_config.read_from["ln:postfach_je_baustelle_1223"] = "an"` → EIN. Absent ou autre valeur → AUS : la carte d'avant.
- Agit seulement là où la carte du Zwilling existe déjà (`zwilling:modul_verhalten_1213`).

## Ce que EIN change (Baustellen-Postfach, carte « Erwartete Leistungsnachweise »)
- Une ligne par Baustelle et Auftraggeber : « 4 Leistungsnachweise fehlen, der älteste seit 7 Tagen überfällig ».
- D'abord la Baustelle à qui il en manque le plus. Ce qui est encore dans les temps tient en une seule ligne.
- « Warum? » donne les jours, l'habitude de l'Auftraggeber et la source.
- « Baustelle öffnen » ouvre la Baustelle du jour le plus ancien, dans le Postfach.
- Une phrase dit la suite : sans Leistungsnachweis, le jour ne peut pas être abgerechnet.

## Ce qui ne change pas
Les règles, les nombres des tuiles et les droits. La carte du LN-Management reste jour par jour.

## Banc
`src/modules/zwillingRegler/__tests__/a5-ln-je-baustelle-1223.test.js`. Retour : retirer la valeur.
