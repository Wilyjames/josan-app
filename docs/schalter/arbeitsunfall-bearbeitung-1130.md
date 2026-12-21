# `arbeitsunfall:bearbeitung_1130` — la suite du Verbandbuch (bearbeitet, BG-Unfallanzeige)

**Lot** audit L6 (30.11.2026) · branche `m3/lot-l6` · migration `20261130160200_arbeitsunfall_bearbeitung.sql`
**État livré** ÉTEINT (clé absente). Exige aussi `ma:arbeitsunfall = an`.

| | AUS | AN |
|---|---|---|
| RPC `verbandbuch_bearbeiten(id, bg, bg_am)` | 42501 | `lesen.verbandbuch` (Verwaltung, Lohn, GF, Administrator) : marque « bearbeitet » (heure et compte de la première main), BG-Unfallanzeige `erstattet` (date, défaut aujourd'hui, ni future ni avant l'accident) ou `nicht_noetig` |
| Écran `Verbandbuch.jsx` | l'écran d'hier, octet pour octet | colonne « Stand » (Offen / BG-Unfallanzeige prüfen / Bearbeitet / BG-Unfallanzeige am …) et les trois gestes ; le PDF ne change pas |

Les colonnes `bearbeitet_am`, `bearbeitet_von`, `bg_anzeige`, `bg_anzeige_am` sont posées dans tous les cas (nulles :
une déclaration d'hier est « offen »). Le registre (Hergang, Körperteil…) n'est jamais réécrit.

**Allumer** : `update public.app_config set value = value || '{"arbeitsunfall:bearbeitung_1130":"an"}'::jsonb where key = 'read_from';`
**Banc** : `src/__tests__/audit-l6/l6-arbeitsunfall-bearbeitung-pglite.test.js`, `src/__tests__/audit-l6/l6-unfall-verletzt-und-stand.test.js`.
