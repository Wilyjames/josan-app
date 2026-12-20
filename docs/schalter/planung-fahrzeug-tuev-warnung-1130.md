# `planung:fahrzeug_tuev_warnung_1130` — le véhicule du Fahrer au TÜV échu, averti à la planification

**Lot** vague 3 F2 (30.11.2026) · branche `m3/v3-f2` · `src/modules/einsatzsteuerung/logic.js#befund`,
`src/modules/einsatzsteuerung/fahrzeugTuevHinweis.js` ; couche App.jsx F2FLOTTE (l. 7746, 7754 : le plan passe la flotte).
**État livré** ÉTEINT (clé absente). Clé lue par le navigateur seulement (aucune migration ne la lit).

| | AUS | AN |
|---|---|---|
| Befund d'une Schicht (bandeau du Wochenplan, tiroir) | rien | la case « auto » (Fahrer) d'un homme dont le véhicule ce jour-là (période de Zuordnung d'abord, sinon le conducteur courant d'un véhicule sans période — la lecture de `fuhrpark/planBedarf.js#fahrzeugDesMa`) a un TÜV échu au jour de la Schicht (`tuevBis` < jour ; le jour même est encore valable, comme `fahrzeugNutzungssperre`) : un avertissement couche B `fahrzeug_tuev` (« Fahrzeug <Kennzeichen> mit abgelaufenem TÜV (seit …) ») |

**Aucun blocage** : la couche A et `erlaubt` ne changent pas ; Plansperre et l'envoi du plan ne sont pas touchés.
Une flotte pas encore lue ou un TÜV sans date n'avertissent pas. La Zuordnung du Fuhrpark refuse déjà un véhicule
au TÜV échu (fuhrpark/repository.js, REP.1) et sa carte le dit (⛔) : rien n'y change.

**Allumer** : `update public.app_config set value = value || '{"planung:fahrzeug_tuev_warnung_1130":"an"}'::jsonb where key = 'read_from';`
**Banc** : `src/__tests__/audit-l6/v3-f2-plan-flotte.test.js`.
