# Schalter `read_from["datei_kopf"]` — der Kopf einer Pièce ohne ihre Octets

Lot F, 11.11.2026. Migrationen `20261111106100_lot_f_datei_kopf.sql` und `20261111106200_lot_f_datei_kopf_nachziehen.sql`.
Bank: `src/__tests__/lot-f-lesen-1111/datei-kopf-pglite.test.js`, `datei-meta-client.test.js`.

## Was der Schalter tut

Die Tür `app_state_datei_meta_kopf` (Name, Typ, Grösse, sha256 der Pièces `file:%`) hat denselben Vertrag und dieselben Rechte wie `app_state_datei_meta`.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard: AUS**) | rechnet jede Pièce wie `app_state_datei_meta` (liest den ganzen Wert). |
| `"ein"` | nimmt den Kopf aus `app_state_datei_kopf`, wenn er dieselbe Version, Uhr und Länge trägt wie die Zeile; sonst rechnet sie für diese Pièce wie bisher. Die Octets werden nicht gelesen. |

Die Rechte ändern sich in keinem Fall: die Zeile wird zuerst unter der RLS des Aufrufers gelesen.

## Reihenfolge: zuerst Staging, dann Prod

1. Code ausliefern (der Client fragt die neue Tür und fällt bei PGRST202 auf die alte zurück).
2. Migrationen `…106100` (Tabelle, Auslöser `trg_98_datei_kopf`, Türen) und `…106200` (Nachziehen) einspielen.
3. Prüfen, dass nichts offen ist (`unlesbar` = Pièces, deren Wert kein JSON ist — die rechnet die Lesung weiter wie heute):

```sql
select public.app_state_datei_kopf_nachziehen(null);   -- {gesetzt, unlesbar, offen} ; offen = unlesbar erwartet
```

4. Parität lesend prüfen (als Dienstrolle, alle Pièces; erwartet: 0 Zeilen):

```sql
select s.key
  from public.app_state s
  join public.app_state_datei_kopf k on k.key = s.key and k.version is not distinct from s.version
       and k.am is not distinct from s.updated_at and k.laenge = octet_length(s.value)
 cross join lateral public.audit_g6_datei_kopf(s.value) j
 where s.key like 'file:%' and s.value is not null
   and (k.objekt is distinct from (jsonb_typeof(j.wert) = 'object')
        or (k.objekt and (k.name, k.typ, k.groesse, k.sha256) is distinct from (j.wert ->> 'name', j.wert ->> 'type', j.laenge, j.wert ->> 'sha256')));
```

5. Umlegen:

```sql
update public.app_config set value = value || '{"datei_kopf": "ein"}'::jsonb where key = 'read_from';
```

## Zurück (sofort, ohne Auslieferung)

```sql
update public.app_config set value = value - 'datei_kopf' where key = 'read_from';
```

Der Auslöser darf weiterlaufen (er bricht nie eine Schreibung; ein Fehler dort lässt nur den Kopf aus). Ganz entfernen: siehe ROLLBACK im Kopf von `…106100`.

## Was man beobachtet

- `pg_stat_statements`: `app_state_datei_meta_kopf` — Zeit und `shared_blks_hit + shared_blks_read` je Aufruf sinken (im Banc: 1 749 TOAST-Seiten für 24 Pièces à 600 kB → 0).
- Datei-Diagnose (SystemLupe) und Namenslisten zeigen dieselben Namen und Grössen wie vorher.
