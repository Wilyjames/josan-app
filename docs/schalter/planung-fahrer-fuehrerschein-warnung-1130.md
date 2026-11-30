# `planung:fahrer_fuehrerschein_warnung_1130` — le Fahrer au permis expiré averti à la planification

**Lot** audit L6 vague 2 (30.11.2026) · branche `m3/lot-l6-v2` · `src/modules/einsatzsteuerung/logic.js#befund`
**État livré** ÉTEINT (clé absente).

| | AUS | AN |
|---|---|---|
| Befund d'une Schicht (Wochenplan, tiroir) | rien | la case « auto » (Fahrer) d'un homme dont le permis (pièce `typ-fuehrerschein` de la Verwaltung) est daté et échu au jour de la Schicht : un avertissement couche B `fahrer_fuehrerschein` (« Fahrer mit abgelaufenem Führerschein (seit …) ») |

**Aucun blocage** : la couche A et `erlaubt` ne changent pas ; Plansperre et l'envoi du plan ne sont pas touchés. Un permis absent n'avertit pas (le doute n'avertit pas).

**Allumer** : `update public.app_config set value = value || '{"planung:fahrer_fuehrerschein_warnung_1130":"an"}'::jsonb where key = 'read_from';`
**Banc** : `src/__tests__/audit-l6/l6-v2-fahrer-fuehrerschein-warnung.test.js`.
