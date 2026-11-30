# psa:storno_glocke_sofort_1201 — la cloche d'une remise PSA stornée se retire tout de suite

**Pourquoi.** Depuis `psa:ausgabe_storno_bestand_1201` (20261130235200), une remise stornée ne sonne plus. Mais la cloche « PSA erhalten — bitte unterschreiben » déjà posée chez le Mitarbeiter (J+7) ne se retire qu'au tick suivant (job `psa-ausgabe-erinnern`, une fois par jour, 06:23 UTC). Jusque-là, elle mène vers « Meine Unterschriften », où la remise n'apparaît plus.

**Ce que fait la clé (serveur seul, migration 20261201000100).**
| Valeur | Effet |
|---|---|
| absente / autre que `"an"` | comme hier : la cloche se retire au tick suivant |
| `"an"` | au storno (`psa_ausgabe_stornieren`), ses cloches encore ouvertes (`psa-ausgabe:<id>:7`, tous les destinataires) reçoivent `zurueckgezogen_am = now()` — jamais un DELETE. Un second clic sur une remise déjà stornée (branche idempotente) fait de même : un storno posé avant l'allumage se rattrape. |

Le jsonb rendu par `psa_ausgabe_stornieren` est inchangé ; l'écran ne lit pas la clé. Le tick, `psa_ausgabe_anlegen` / `_unterschreiben` et la garde des notifications sont inchangés. Sans `psa:ausgabe_storno_bestand_1201`, il n'y a pas de storno, donc la clé n'a aucun effet.

**Allumer.** `update public.app_config set value = value || '{"psa:storno_glocke_sofort_1201":"an"}'::jsonb where key = 'read_from';`
**Zurück.** `update public.app_config set value = value - 'psa:storno_glocke_sofort_1201' where key = 'read_from';`
**Inverse.** `supabase/rollback/20261201000100_psa_storno_glocke_sofort_inverse.sql` (JAMAIS JOUÉ D'OFFICE) : refuse (55000) tant que la clé est à `an`, rend le storno de 20261130235200 à l'octet et retire la fonction neuve. À jouer avant l'inverse de 20261130235200.

**Bancs.** `src/modules/verwaltung/__tests__/psa-storno-glocke-sofort-pglite.test.js` ; psa-ausgabe-storno-pglite et psa-ausgabe-signatur-pglite jouent le monde sans cette migration ; NACH de vertretung-pglite.
