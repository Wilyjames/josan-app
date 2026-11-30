# `unterkunft:kaution_lohn_entscheid_1130` — Kaution → Lohn : la proposition a une réponse

**Lot** audit L6 vague 2 (30.11.2026) · branche `m3/lot-l6-v2` · migration `20261130161300_unterkunft_kaution_lohn_entscheid.sql` + `src/modules/notifications/logic.js`
**État livré** ÉTEINT (clé absente).

| | AUS | AN |
|---|---|---|
| Cloche `uk-kaution-lohnabzug:<buchungId>` chez `dispo:lohn` | « Öffnen » seulement (hier) | « Vorschlag annehmen » (accusé) ou « Ablehnen » (motif) — les gestes ordinaires de la cloche, sur la ligne du destinataire |
| `trg_85_kaution_lohn_entscheid` (AFTER UPDATE OF bestaetigt_am sur `notifications`) | inerte | la première décision sonne chez `dispo:unterkunft` (`uk-kaution-entscheid:<buchungId>`, « angenommen » / « abgelehnt » + motif), une seule fois |

**Aucun Abzug** n'est posé, aucune clé de paie écrite, aucun calcul de paie changé : « annehmen » dit au domaine que le Lohn reprend la retenue dans son outil. Aucune lecture de `state:unterkunft*` côté serveur.

**Allumer** : `update public.app_config set value = value || '{"unterkunft:kaution_lohn_entscheid_1130":"an"}'::jsonb where key = 'read_from';`
**Banc** : `src/__tests__/audit-l6/l6-v2-kaution-lohn-pglite.test.js`.
