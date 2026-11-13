# Schalter `read_from["chantier:ln_gf_pruefen"]` — die Geschäftsführung prüft Leistungsnachweise

M1.ba-02, 12.11.2026. Fehler S-CHANTIER ln-02. Entscheidung des Eigentümers (M2, 13:48Z) : « die Geschäftsführung darf LN prüfen, unter einem Schalter (Standard AUS), über die Wache der ln_*, role_permissions unverändert ».
Migration `20261112418610_s_chantier_ln_gf_pruefen_schalter.sql`.
Bank : `src/__tests__/m2-s-chantier/ln-gf-pruefen-pglite.test.js` (und ln-02 in `ln-rpc-garde-idempotenz-pglite.test.js`).

## Was der Schalter tut

Ort : `public.app_config`, Zeile `key = 'read_from'`, Eintrag `"chantier:ln_gf_pruefen"`. Server : `public.chantier_ln_gf_pruefen_an()`.
Wache : `public.ln_pruefen_darf()`, aufgerufen von `public.ln_pruefen` (die Zeile `if not public.authorize('ln.bearbeiten') then` wurde dort gepfropft, sonst nichts).

Heute lässt die App die Geschäftsführung einen LN prüfen (`src/lib/roles.js:1159`, ln.standard = master, chefin, lnb), der Server verweigert es (42501) : sie hat `schreiben.ln` und `ln.select`, aber nicht `ln.bearbeiten`.

| Wert | Wer darf `ln_pruefen` (einen eingereichten LN annehmen oder ablehnen) |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute : `ln.bearbeiten` (Administrator, LN-Manager). |
| `"an"` | wie heute, UND wer `sonder.vollzugriff` + `schreiben.ln` + `ln.select` trägt — heute genau die Geschäftsführung. |

Alle anderen RPC `ln_*` (zuordnen, erfassen, zeitraum, bestaetigen, manuell, einreichen) bleiben, wie sie sind : `ln.bearbeiten` (bzw. die Mitarbeiter-Regel von ln_einreichen). `role_permissions` wird nicht angefasst (Bank : × 16 Rollen).

## Vor dem Umlegen (Staging, dann Prod ; nur lesend)

```sql
select value from public.app_config where key = 'read_from';
select rolle, permission from public.role_permissions
 where permission in ('ln.bearbeiten', 'schreiben.ln', 'ln.select', 'sonder.vollzugriff') order by 1, 2;
```
Prüfen : `sonder.vollzugriff` + `schreiben.ln` + `ln.select` ohne `ln.bearbeiten` trägt nur `geschaeftsfuehrung`. Danach ein Gang in der App mit dem Konto der Geschäftsführung (Staging ; nur durch A) : einen LN annehmen, einen ablehnen.

## Umlegen

```sql
update public.app_config set value = value || '{"chantier:ln_gf_pruefen": "an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort, ohne Auslieferung)

```sql
update public.app_config set value = value - 'chantier:ln_gf_pruefen' where key = 'read_from';
```

## Rückbau ganz

Siehe Kopf der Migration : `ln_pruefen` aus `pg_get_functiondef` mit der alten Zeile wieder einspielen, danach `drop function if exists public.ln_pruefen_darf();` und `drop function if exists public.chantier_ln_gf_pruefen_an();`.
