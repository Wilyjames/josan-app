# Schalter `read_from["lohn.monatsabschluss_garde"]` — Monat schliessen / wieder öffnen : Grund, Verlauf, Spur am Server

M2, 12.11.2026. FAUTE b-1 (MAJEURE) aus `src/__tests__/m2-zero-lohn-srv/b-abschluss-schliessen-oeffnen-pglite.test.js`.
Migration `supabase/migrations/20261111429942_monatsabschluss_oeffnen_garde.sql`.
Bank (EIN) : `src/__tests__/m2-zero-lohn-srv/b2-monatsabschluss-garde-ein-pglite.test.js`. Der Bank (b) behält den AUS-Befund.

## Was der Schalter tut

Ort : `public.app_config`, `key = 'read_from'`, Eintrag `"lohn.monatsabschluss_garde"`.
Server : Funktion `public.monatsabschluss_oeffnen_pruefen(...)`, aufgerufen aus `app_state_journal_nur_anhaengen()` (Greffe, Marke `/* 20261111429942 */`) über den schon gesetzten Trigger `trg_05_journal_nur_anhaengen` (BEFORE UPDATE OR DELETE). **Kein neuer Trigger.**
Gilt für `state:monatsabschluss` und `demo:state:monatsabschluss`, für jede Sitzung mit Claims ausser `service_role` (Migrationen / Wartung ohne Claims : nicht geprüft).

| Wert | Schreiben von `state:monatsabschluss` |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard : AUS**) | wie heute, Byte für Byte : der Server prüft nichts, `event_log` erhält nichts. |
| `"ein"` | 42501 bei : Schlüssel löschen oder umbenennen ; Eintrag eines geschlossenen Monats entfernen ; `verlauf` eines Monats kürzen oder einen alten Eintrag ändern (nur anhängen) ; `geschlossenVon` / `geschlossenAm` eines geschlossenen Monats ändern, solange er geschlossen bleibt ; geschlossen → anderer Status ohne `wiedergeoeffnetGrund` (Leerzeichen zählen nicht) oder ohne neuen `verlauf`-Eintrag. Jeder Wechsel geschlossen ↔ offen schreibt eine Zeile `event_log` (`monatsabschluss.geschlossen` / `monatsabschluss.geoeffnet`, Tabelle `app_state`, Payload `key, monat, vorher, nachher, von, grund` — kein Betrag). |

Frei bleibt : offene Monate ändern (ausser Verlauf kürzen), neue Monate anlegen, schliessen, mit Grund wieder öffnen, Notiz eines geschlossenen Monats ändern.
Die App (`src/modules/abschluss/repository.js` `schliessen` / `oeffnen`) schreibt genau diese Form : die echten Payloads laufen im Bank b2 unter EIN durch.

## Wer verliert was (Rechte : `supabase/baseline/rollenrechte-produktion.json`)

Schreiben dürfen die Zeile heute Administrator, Geschäftsführung, Lohn (`abschluss.write`). Unter EIN verlieren genau diese drei, **nur ausserhalb der App-Wege** (REST, Skript, veralteter Client) :
- einen geschlossenen Monat ohne Grund / ohne Verlaufseintrag wieder öffnen ;
- den Verlauf eines Monats leeren oder umschreiben ;
- den Schliesser / das Schliessdatum eines geschlossenen Monats ändern ;
- den Eintrag eines geschlossenen Monats oder den ganzen Schlüssel löschen.

**Auch betroffen (App-Gesten, vor dem Einschalten prüfen) :**
- **Werksreset** (`src/modules/demo/global.js` `werksReset`, `KOMPLETT_LEEREN` enthält `state:monatsabschluss`) : leert den Schlüssel → wird verweigert, solange ein Monat geschlossen ist oder ein Verlauf existiert ; der Reset bricht an dieser Stelle ab.
- **Backup-Wiederherstellung** (`src/lib/backup.js`, `ZUSATZ_BACKUP_KEYS`) : eine ältere Sicherung, in der ein heute geschlossener Monat offen war oder der Verlauf kürzer ist, wird verweigert.
Beides läuft als Sitzung eines Kontos, nicht als `service_role`. Teamleiter und alle anderen Profile : unverändert (sie lesen die Zeile nicht, UPDATE 0 Zeilen).

## Vor dem Umlegen (nur lesend)

```sql
-- geschlossene Monate, Einträge ohne Verlauf, wieder geöffnete ohne Grund
select a.key, m.monat, m.e ->> 'status' as status,
       coalesce(jsonb_array_length(case when jsonb_typeof(m.e -> 'verlauf') = 'array' then m.e -> 'verlauf' end), 0) as verlauf_n,
       (m.e ? 'wiedergeoeffnetAm' and btrim(coalesce(m.e ->> 'wiedergeoeffnetGrund', '')) = '') as offen_ohne_grund
  from public.app_state a
  cross join lateral jsonb_each(case when a.value ~ '^\s*\{' then a.value::jsonb else '{}'::jsonb end) m(monat, e)
 where a.key in ('state:monatsabschluss', 'demo:state:monatsabschluss')
   and jsonb_typeof(m.e) = 'object'
 order by a.key, m.monat;

-- die Zählung
select count(*) filter (where m.e ->> 'status' = 'geschlossen') as geschlossen,
       count(*) filter (where jsonb_typeof(m.e -> 'verlauf') is distinct from 'array' or jsonb_array_length(m.e -> 'verlauf') = 0) as ohne_verlauf,
       count(*) filter (where m.e ? 'wiedergeoeffnetAm' and btrim(coalesce(m.e ->> 'wiedergeoeffnetGrund', '')) = '') as offen_ohne_grund
  from public.app_state a
  cross join lateral jsonb_each(case when a.value ~ '^\s*\{' then a.value::jsonb else '{}'::jsonb end) m(monat, e)
 where a.key = 'state:monatsabschluss' and jsonb_typeof(m.e) = 'object';
```
Einträge ohne Verlauf sind kein Hindernis (nichts zu schützen ; die App hängt beim Öffnen einen an).

## Umlegen

```sql
update public.app_config set value = value || '{"lohn.monatsabschluss_garde": "ein"}'::jsonb where key = 'read_from';
```

## Beobachten

```sql
select id, typ, rolle, payload ->> 'monat' as monat, payload ->> 'grund' as grund, created_at
  from public.event_log where typ like 'monatsabschluss.%' order by id desc limit 50;
```
Verweigerungen : 42501 mit « Monat … ist abgeschlossen — … » oder « … der Verlauf wird nur ergänzt » in den PostgREST-Logs.

## Zurück (sofort)

```sql
update public.app_config set value = value - 'lohn.monatsabschluss_garde' where key = 'read_from';
```

## Rollback ganz

Greffe umkehren (die Zeile mit `/* 20261111429942 */` aus `app_state_journal_nur_anhaengen` per demselben Motiv entfernen, `pg_get_functiondef` + `replace`), dann
`drop function public.monatsabschluss_oeffnen_pruefen(text, text, text, text, text), public.lohn_monatsabschluss_garde_an();`
(im Bank b2 in einer annullierten Transaktion geprüft).
