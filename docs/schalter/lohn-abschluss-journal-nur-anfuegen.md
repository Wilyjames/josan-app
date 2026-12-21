# Schalter · `read_from["lohn.abschluss_journal_nur_anfuegen"] = "ein"` — Abschluss-Journale nur anfügen

M2 · zero-lohn-srv, Fehler **b-2** (gering), Zweig `m2/zero-abschluss-journal-1111`.
Migration `supabase/migrations/20261111429943_abschluss_journal_nur_anfuegen.sql`.
**Nur A schaltet.** Erst Staging, dann Prod mit dem OK des Inhabers.

## Warum
Die beiden Journale der Monatsabschlüsse lassen sich heute **umschreiben** (UPDATE), aber nicht löschen:

| Tabelle | UPDATE heute erlaubt durch | DELETE |
|---|---|---|
| `public.monatsabschluss_verlauf` | Policy `monatsabschluss_verlauf_schreiben` (FOR ALL, `abschluss.write`) | zu (`_kein_loeschen`, RESTRICTIVE) |
| `public.buero_abschluss_verlauf` | Policy `buero_abschluss_verlauf_update` (`lohn.write`) | zu (`_kein_loeschen`, RESTRICTIVE) |

Gemessen mit `src/__tests__/m2-zero-lohn-srv/b-abschluss-schliessen-oeffnen-pglite.test.js` (`LOHN_SRV_SOLL=1`). Anforderung M2 : ein Journal darf weder gelöscht noch umgeschrieben werden.

## Was der Schalter tut
Die Migration legt je Tabelle eine Policy **RESTRICTIVE FOR UPDATE TO anon, authenticated** an:
`using (not (select public.abschluss_journal_nur_anfuegen_an()))`.
Die Funktion (SECURITY DEFINER, `search_path` fest, kein EXECUTE für `public`) liest `app_config.read_from ->> 'lohn.abschluss_journal_nur_anfuegen'`.

| | AUS (Schlüssel fehlt / jeder andere Wert als `"ein"`) | `"ein"` |
|---|---|---|
| UPDATE über die API | wie heute (Admin, GF, Lohn) — Byte für Byte | **0 Zeilen**, kein Fehler (RLS verbirgt die Zeile) |
| `INSERT … ON CONFLICT DO UPDATE` | wie heute | Konflikt-Zweig → `42501` (kein Pfad im Repo tut das) |
| INSERT (das Journal-Anfügen) | unverändert | unverändert |
| SELECT, DELETE | unverändert (DELETE zu) | unverändert |
| `service_role`, `postgres` (BYPASSRLS) | unverändert | unverändert |
| Reprise `reprise_lohn_buero_aus_kv` (DEFINER, Eigentümer postgres, `on conflict do nothing`) | unverändert | unverändert |
| Fremdschlüssel-Aktionen (`on delete set null` auf `akteur`/`akteur_id`, `on delete cascade` von `buero_monatsabschluss`) | unverändert | unverändert (RI-Abfragen laufen ohne RLS) |

Kein Trigger, keine Daten geändert. Kein Client-Pfad schreibt diese Tabellen (`read_from.lohn = "kv"`); die App schreibt das Journal heute in den KV (`state:monatsabschluss[monat].verlauf`, `state:bueroabschluss`) — dieser bleibt unberührt (Fehler b-1, eigener Fall).

## Wer verliert was (Prod-Rechte `supabase/baseline/rollenrechte-produktion.json`)
- **administrator, geschaeftsfuehrung, lohn** (`abschluss.write` und `lohn.write`): verlieren das UPDATE einer bestehenden Zeile in beiden Journalen. Sie behalten Anfügen (INSERT) und Lesen.
- Alle anderen Rollen und der Mitarbeiter: verlieren nichts (sie konnten nicht schreiben).
- Eine Korrektur eines Journaleintrags geht danach nur als **neue Zeile** (z. B. `wiedergeoeffnet` mit Grund) oder, im Ausnahmefall, durch den Betrieb mit `service_role`.

## Grants (Befund, unverändert)
`authenticated`: SELECT, INSERT, UPDATE, DELETE auf beiden Tabellen; **kein TRUNCATE** (Default-Privilegien seit `20260912070000` widerrufen, die Tabellen sind danach entstanden). `anon`: nichts. Prüfung auf Prod (nur lesend):
```sql
select t, has_table_privilege('authenticated', t, 'TRUNCATE') auth_truncate,
          has_table_privilege('anon', t, 'TRUNCATE') anon_truncate,
          has_table_privilege('authenticated', t, 'UPDATE') auth_update
  from unnest(array['public.monatsabschluss_verlauf', 'public.buero_abschluss_verlauf']) t;
```
Erwartet: `false, false, true`. Zeigt Prod `true` bei TRUNCATE → **an M2 melden** (TRUNCATE umgeht RLS) ; nicht ohne eigenen Schalter entziehen.

## Vorher (nur lesend)
```sql
select 'monatsabschluss_verlauf' t, count(*) n, max(ts) letzte from public.monatsabschluss_verlauf
union all
select 'buero_abschluss_verlauf', count(*), max(ts) from public.buero_abschluss_verlauf;
select value -> 'lohn.abschluss_journal_nur_anfuegen' from public.app_config where key = 'read_from';  -- null erwartet
select tablename, policyname from pg_policies where policyname like '%_nur_anfuegen';                 -- 2 Zeilen erwartet
```

## Einschalten (Staging, dann Prod)
```sql
update public.app_config
   set value = value || '{"lohn.abschluss_journal_nur_anfuegen": "ein"}'::jsonb
 where key = 'read_from';
```
Wirkt sofort (jede Abfrage liest den Schalter), kein Browser-Neuladen nötig.

## Beobachten
- Zählung oben: `n` wächst nur (Anfügen), keine Zeile ändert sich. Optional vorher/nachher `select md5(string_agg(t::text, '|' order by id)) from public.<tabelle> t;` → bestehender Teil bleibt gleich.
- Die App (Abschluss schließen / wieder öffnen) arbeitet weiter: sie schreibt den KV, nicht diese Tabellen.
- STOPP (dann Rückweg und Meldung an M2): ein Betriebs- oder Edge-Pfad als `authenticated` meldet „0 Zeilen“ bzw. `42501` auf einer dieser Tabellen.

## Rückweg (immer erlaubt, sofort)
```sql
update public.app_config set value = value - 'lohn.abschluss_journal_nur_anfuegen' where key = 'read_from';
```
Danach gelten die Rechte von heute. Nichts wurde gelöscht oder umgeschrieben.

## Rollback (Objekte entfernen, nur wenn nötig)
```sql
drop policy if exists monatsabschluss_verlauf_nur_anfuegen on public.monatsabschluss_verlauf;
drop policy if exists buero_abschluss_verlauf_nur_anfuegen on public.buero_abschluss_verlauf;
drop function if exists public.abschluss_journal_nur_anfuegen_an();
```

## Bänke
- `src/__tests__/m2-zero-lohn-srv/b3-abschluss-journal-ein-pglite.test.js` — AUS = Befund, EIN = UPDATE 0 Zeilen für alle 16 Profile, INSERT/DELETE/service_role/FK-Aktion, Wiederholung der Migration, Rückweg.
- `src/__tests__/m2-zero-lohn-srv/b-abschluss-schliessen-oeffnen-pglite.test.js` — Befund AUS (unverändert).
