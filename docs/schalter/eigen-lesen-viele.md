# Schalter `read_from["eigen_lesen_viele"]` — die Part eines Wertes mit vielen Einträgen

Lot F, 11.11.2026. Migration `20261111106300_lot_f_eigen_lesen_viele_eintraege.sql`.
Bank: `src/__tests__/lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js` (jede Rolle × jeder eigen-Schlüssel: ohne Migration = AUS = EIN).

## Was der Schalter tut

`app_state_eigen_lesen` rechnet die Part seit Lot C (03.11.) auf zwei Wegen mit demselben Ergebnis: dem alten (Eintrag für Eintrag, `app_state_pfad_ohne`) für Werte unter 16 kB und dem schnellen (eine Abfrage) darüber.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard: AUS**) | wie heute: unter 16 kB der alte Weg. |
| `"ein"` | ein Wert unter 16 kB, der selbst oder in einem Glied der ersten Ebene mehr als 64 Einträge trägt, nimmt den schnellen Weg. |

Kein Ergebnis und kein Recht ändert sich, in keiner Stellung. Betroffen ist vor allem die Part des Mitarbeiters von `app:stammdaten` (alle Fiches, gekürzt): im Banc 3 345 Aufrufe von `app_state_pfad_ohne` → 0, 184 ms → 88 ms.

## Vor dem Umlegen (Staging, dann Prod; nur lesend)

Lohnt es sich hier? Als ein Mitarbeiter-Konto (Sitzung der App) oder über `pg_stat_statements`:

```sql
select calls, round(mean_exec_time::numeric, 1) ms from pg_stat_statements where query ilike '%app_state_eigen_viele_lesen%' or query ilike '%app_state_eigen_lesen(%' order by total_exec_time desc limit 5;
```

## Umlegen

```sql
update public.app_config set value = value || '{"eigen_lesen_viele": "ein"}'::jsonb where key = 'read_from';
```

Danach dieselbe Messung: die mittlere Zeit von `app_state_eigen_viele_lesen` (Start des Mitarbeiters) soll sinken; steigt sie, zurück.

## Zurück (sofort, ohne Auslieferung)

```sql
update public.app_config set value = value - 'eigen_lesen_viele' where key = 'read_from';
```
