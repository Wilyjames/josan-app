# Interrupteur `projekte:ist_korrektur_perioden` — la correction manuelle de l'Ist touche aussi les périodes (PN-19)

Fiche écrite par M6 (16.11, 09:2xZ) sur le gel 4672bbf22b, pour la V1 du 43 (M4 d4ay). À reporter dans docs/schalter/ au 44.
**Position par défaut : AUS.** Écran + document client (pas de paie). Valeur d'allumage lue dans le code : `"an"` (`logic.js:23` PN19_SCHALTER, lu par `schalterAn` dans `mitIstKorrektur`, `logic.js:289`).

## Ce qu'il change
| | AUS (aujourd'hui) | AN |
|---|---|---|
| Tableaux KW / Monat / Jahr d'un projet | la correction manuelle change le total seul ; `perioden` reste non corrigé | la correction d'un code est répartie sur les périodes au prorata des heures de ce code (`periodenKorrigiert`, `logic.js:334`) ; un code sans heure au plan ne touche aucune période ; les heures sans code ne bougent pas |
| PDF qui part au client | lignes par période NON corrigées | lignes par période corrigées, cohérentes avec le total |
**Attention** : le PDF client change de chiffres par période (le total ne change pas). 0 migration, aucune donnée écrite à la bascule (calcul à la lecture).

## Bascule et retour arrière
```sql
-- AN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"projekte:ist_korrektur_perioden":"an"}'::jsonb where key = 'read_from';
-- AUS (retour) : calcul d'avant, immédiat (rien n'est stocké)
update public.app_config set value = value - 'projekte:ist_korrektur_perioden' where key = 'read_from';
```
Absent ou autre valeur que `"an"` : AUS. Un PDF déjà envoyé sous AN garde ses chiffres.

## Banc
`src/modules/projekte/__tests__/pn-19-ist-korrektur-perioden.test.js` (AUS par défaut).
