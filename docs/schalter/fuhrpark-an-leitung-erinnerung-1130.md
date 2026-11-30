# `fuhrpark:an_leitung_erinnerung_1130` — la facture qui attend la Leitung est relancée après 3 jours

**Lot** audit L6 vague 2 (30.11.2026) · branche `m3/lot-l6-v2` · migration `20261130161200_fuhrpark_versicherung_und_leitung_erinnerung.sql`
**État livré** ÉTEINT (clé absente).

| | AUS | AN |
|---|---|---|
| `fuhrpark_fristen_ticken` (06:09 Berlin) | rien | pour chaque Ereignis `panneStatus = an_leitung` dont la cloche `fz-panne-leitung:<id>` (non retirée, la plus récente) a 3 jours ou plus : une relance chez `dispo:chefin` (typ `fz_panne`, id `fz-panne-leitung-erinnerung:<id>:<jour de l'ancre>`, ziel `fzereignis`) ; une relance dont la facture n'est plus `an_leitung` est retirée (`zurueckgezogen_am`), jamais effacée |

Sans cloche d'origine (ère KV) : rien. Une facture renvoyée après un refus a une ancre neuve, donc sa propre relance.

**Allumer** : `update public.app_config set value = value || '{"fuhrpark:an_leitung_erinnerung_1130":"an"}'::jsonb where key = 'read_from';`
**Banc** : `src/__tests__/audit-l6/l6-v2-fuhrpark-tick-pglite.test.js`.
