# Schalter `read_from["app_state:version_halten"]` — der Server hält die Version von app_state

M1.ba-04, 12.11.2026. it.fails C · uk-02 (notes-uk, M2.s-chantier).
Migration `20261112418580_itfails_c2_app_state_gardes_schalter.sql` ②.
Bank : `src/__tests__/m2-s-chantier/uk-droits-16-pglite.test.js` (uk-02 a/b).

## Was der Schalter tut

Ort : `public.app_config`, `key = 'read_from'`, Eintrag `"app_state:version_halten"`. Trigger `trg_98_version_halten` (BEFORE UPDATE, nach allen Wachen, vor trg_99_dokumente_blob_nachzug und trg_99z_app_state_stempel).

| | AUS (**Standard**) = heute | `"an"` |
|---|---|---|
| UPDATE mit neuem Wert, Version gleich oder kleiner | geht durch, Version bleibt / sinkt ; der CAS eines zweiten Postens sieht nichts, der Spiegel (kv_version) bleibt stehen | Version := alte + 1 ; der CAS des zweiten Postens kollidiert, der Spiegel folgt |
| UPDATE, das die Version selbst hebt (alle Schreiber des Servers, der konforme Client) | unverändert | unverändert |

Kein Wert wird geändert, nichts wird abgelehnt. GANZER KV : alle Schlüssel.

## Vor dem Umlegen

Eine Runde der PGlite-Bänke mit dem Schalter AN über alle Schreiber des Servers (kv_zeilen_setzen, app_state_eigen_schreiben, kvs_*, Papierkorb). Am 12.11 nur auf den Bänken uk-droits-16 gespielt.

## Umlegen

```sql
update public.app_config set value = value || '{"app_state:version_halten": "an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'app_state:version_halten' where key = 'read_from';
```

## Rollback ganz

```sql
drop trigger if exists trg_98_version_halten on public.app_state;
drop function if exists public.app_state_version_halten();
```
