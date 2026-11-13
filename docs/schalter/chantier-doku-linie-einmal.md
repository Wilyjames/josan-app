# Schalter `read_from["chantier:doku_linie_einmal"]` — eine Linie des Archivs trägt jede Fassung nur einmal

M1.ba-04, 12.11.2026. it.fails C · pd-03 A (notes-pd, M2.s-chantier). Ergänzt S-CHANTIER-11 (App : `repository.js#erstellen` l.1295).
Migration `20261112418580_itfails_c2_app_state_gardes_schalter.sql` ③.
Bank : `src/__tests__/m2-s-chantier/pd-dokumentation-archiv-pglite.test.js` (pd-03 A).

## Was der Schalter tut

Ort : `public.app_config`, `key = 'read_from'`, Eintrag `"chantier:doku_linie_einmal"`. Trigger `trg_98_doku_linie_einmal` (BEFORE INSERT OR UPDATE, nur `state:dokumentationen`).

| | AUS (**Standard**) = heute | `"an"` |
|---|---|---|
| Schreiben, das ein Paar (schluesselLinie, version) oder eine id NEU verdoppelt | geht durch ; der Spiegel verliert eine Zeile (23505, kv_spiegel_fehler) | PT409 « diese Fassung gibt es auf ihrer Linie schon — bitte neu laden » |
| Doppel, das schon VOR dem Schreiben da war | geht durch | geht durch (alte Daten sperren nichts) |

Fügt eine Ablehnung hinzu, nimmt kein Leserecht.

## Vor dem Umlegen (nur lesend)

```sql
select e ->> 'schluesselLinie' l, e ->> 'version' v, count(*) from public.app_state s, jsonb_array_elements(s.value::jsonb -> 'eintraege') e
 where s.key = 'state:dokumentationen' group by 1, 2 having count(*) > 1;
```

## Umlegen

```sql
update public.app_config set value = value || '{"chantier:doku_linie_einmal": "an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'chantier:doku_linie_einmal' where key = 'read_from';
```

## Rollback ganz

```sql
drop trigger if exists trg_98_doku_linie_einmal on public.app_state;
drop function if exists public.app_state_doku_linie_einmal();
```
