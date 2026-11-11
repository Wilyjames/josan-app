# Schalter `read_from["berliner_tag"]` — der gezählte Tag des Servers ist der Berliner Tag (F-S4)

A.q-waechter, 11.11.2026. Migration `20261111400100_a_q_waechter_berliner_tag.sql`.
Bank: `src/__tests__/sante-prod/s4-jour-de-berlin-sql-pglite.test.js` (ohne Migration 11 rot, mit Migration 11 grün; AUS = heutiges Verhalten, bewiesen zu vier Nachtzeiten).

## Was der Schalter tut

Die Sitzung von pg_cron und PostgREST läuft in UTC. Von 00:00 bis 01:00 in Berlin (Sommer: bis 02:00) ist `current_date` noch der Vortag. Die Migration legt `public.server_heute()` an; 12 Funktionen lesen sie statt `current_date`:

`app_state_ma_nahe_sicht(text)`, `app_state_ma_nahe_wochen(text)`, `d5_schreib_zeile_gleich(text,text,text,text)`, `dokument_status_wert(date,integer[])`, `dokument_typ_gedeckt(uuid,uuid)`, `kosten_zuordnung_verbuchung()`, `kvs_verwaltung(text,text,bigint,text)`, `kvs_verwaltung_paritaet()`, `push_erreichbarkeit()`, `rechnung_zuordnung_erloes()`, `team_schulung_zuweisen(text,uuid,text,date,text)`, `uebernahme_verwaltung()`.

(`dokumente_ablauf_pruefen()` gehört der Migration `20261111301000` von Lot H und ist hier NICHT angefasst.)

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard: AUS**) | `server_heute()` = `current_date`: genau wie heute. |
| `"ein"` | `server_heute()` = `(now() at time zone 'Europe/Berlin')::date`. |

Was sich mit `"ein"` für die Nutzer ändert, NUR zwischen 00:00 und 01:00 (Sommer 02:00) Berliner Zeit: ein Dokument, das gestern ablief, heißt `abgelaufen` (statt `laeuft_ab`); ein am Vortag abgelaufenes Dokument deckt keinen Typ mehr; das Fenster der nahen Wochen, das Jahr ohne Angabe (am 1. Januar), der Tag einer Buchung ohne Datum, die Grenze der Schulungsdaten und das Austrittsdatum in `push_erreichbarkeit` zählen ab dem Berliner Tag. Ausserhalb dieser Stunde(n) ist das Ergebnis in beiden Stellungen gleich. Kein Recht ändert sich (create or replace; die Bank vergleicht die ACL der 12 Funktionen mit vorher). `server_heute()`: execute für authenticated und service_role, nicht für anon/public.

## Beweis vor dem Umlegen (Staging, dann Prod; nur lesend)

```sql
select public.server_heute() schalter, current_date sitzung, (now() at time zone 'Europe/Berlin')::date berlin;
```
AUS: `schalter = sitzung`. Tagsüber sind alle drei gleich.

## Umlegen

```sql
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = value || '{"berliner_tag": "ein"}'::jsonb where key = 'read_from';
```
Danach: `select public.server_heute() = (now() at time zone 'Europe/Berlin')::date;` → `true`.

## Zurück (sofort, ohne Auslieferung)

```sql
update public.app_config set value = value - 'berliner_tag' where key = 'read_from';
```
