# Interrupteur · `read_from["kraftstoff:lohnabzug_recht_streng"]` — la proposition de retenue sur salaire demande le droit Kraftstoff (KS-10, AB-60)

> M2.chef-serveur-2, 14.11.2026, branche `m5/t41-c5-1114` (couloir C5, train 41), sur décision de M5. Source : `m1/ba-05-material-1111`, commit d20a54d62b (AB-60).
> **Standard AUS. Ce document ne bascule rien.** Seul le propriétaire bascule, staging d'abord. Pas de migration.

## Clé
`app_config.read_from["kraftstoff:lohnabzug_recht_streng"]` — `"ein"` = EIN ; absente ou toute autre valeur = AUS. Lue par `lohnabzugRechtStrengAn` (`src/modules/kraftstoff/repository.js`). Une lecture tombée = AUS.

## AUS (défaut) = le contrôle d'aujourd'hui
`kraftstoffRepository.lohnabzugVorschlagen` ne vérifie pas le droit de décision. L'écran (Leitstand › Belege) et le relais du hook passent déjà le rôle et la surcharge de la maison ; ils ne changent rien tant que la clé est AUS.

## EIN
La proposition de retenue est une décision d'argent : elle passe la même porte de droit que `annehmen` (`entscheidungsRechtFehler`). Un rôle sans droit Kraftstoff est refusé (« … Schreibrecht … »), et rien n'est écrit.

## Bancs
`src/modules/kraftstoff/__tests__/ba05-ab60-lohnabzug-recht.test.js` (EIN, AUS, « ein » seulement).
