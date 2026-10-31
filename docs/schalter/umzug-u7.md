# Umzug D7 (Los U7): Anträge, LN, Lohn — Schalter `read_from["schreib_zeile.<d>"] = "ein"` — Runbook

Stand: gebaut am 31.10.2026, **nicht geschaltet** (alle 16 Schalter AUS).
Migrationen: KERN `20261031160000_u1_kern_schreib_zeile.sql` (K1-UMZUG-U1, Commit 066f9191b, übernommen) und
`20261031520000_umzug_d7_zeilen_anmelden.sql` (dieses Los). Client: `src/lib/umzug/d7Zeilen.js`, geladen von `src/main.jsx`.
Bank: `src/__tests__/umzug-d7/d7-schreib-zeile-pglite.test.js`.

Nicht in D7: `state:fuelreq`, `state:fuelwk`, `state:tankbelegzuordnung` (Los U5-kraftstoff), `state:lohnsaetze` (Los U3).

## Domänen

| Domäne (`<d>`) | Schlüssel | Zeile = | Besonderheit |
|---|---|---|---|
| antraege | state:antraege | Antrag (`id`) | MA in Teilsicht: heutiger Weg (eigen) |
| sonstige_antraege | state:sonstige_antraege | `antraege[].id`, `checkins[].id` | MA in Teilsicht: heutiger Weg |
| ln | state:ln | Kasten `<woche>\|<block>\|<tag>` | MA in Teilsicht: heutiger Weg; RPCs ln_einreichen/ln_pruefen/ln_zuordnung_* schreiben Prozesstabellen, nicht den KV: unverändert |
| lnanfragen | state:lnanfragen | Anfrage (`id`) | |
| nachweis | state:nachweis | `<maId>\|<monat>` | |
| lohnkonfig | state:lohnkonfig | ein Einstellungsfeld | |
| lohnkosten | state:lohnkosten | Periode | |
| lohnkonditionen | state:lohnkonditionen | `id` | |
| lohn | state:lohn | `id` | Muster `^state:lohn$`, fasst lohnsaetze nicht |
| lohnabschluss | state:lohnabschluss | **Monat** | Kern ohne `objekt2`: zwei Personen im selben Monat kollidieren (benannt, kein Verlust) |
| lohnfreigabe | state:lohnfreigabe | `<maId>\|<monat>` | |
| lohnklaerung | state:lohnklaerung | Fall (`id`) | |
| lohnsonderfall | state:lohnsonderfall | Schlüssel des Falls | |
| lohnexporte | state:lohnexporte | `items[].id` | |
| azkkorrektur | state:azkkorrektur | `id` | |
| azkeinstellungen | state:azkeinstellungen | `id` | kein Spiegel `kvs_*`; die Zeile ist `kv_zeilen` |

## Vor dem Schalten (Voraussetzung)

Der neue KERN-SHA von K1-U1 muss da sein. Er behebt die Fehler (6) Version-CAS, (7) Entfernen über die Tür
und (8) Rückfall bei fehlender RPC. Bis dahin **nicht schalten**: Ein Entfernen (Kaskade, Ablehnen/Löschen eines
Antrags, LN-Kasten löschen) wird bei EIN abgelehnt (Bank c2 rot), und es geht dabei nichts verloren.

## Pro Domäne (eine nach der anderen, kleine zuerst: azkeinstellungen, lohnkonditionen, nachweis …)

### 1. Vorschau (nur lesen): Zählung KV gegen Tabelle
```sql
select public.kv_zeilen_rueckfuellen('<d>', false);   -- gelesen / neu / bereits
select public.kv_zeilen_paritaet('<d>');              -- kv_eintraege, zeilen, abweichend, fehlen_in_zeilen
select public.kv_spiegel_angleichen('<d>', false);    -- Spiegel kvs_<d> (Lesen): fehlt/ueberzaehlig/abweichend = 0
```

### 2. Sicherung: Export des Schlüssels
```sql
select key, version, value, updated_at from public.app_state where key = 'state:<schluessel>';
```
Ergebnis außerhalb der DB ablegen (Deploy-Ablage, nicht ins Repo).

### 3. Rückfüllen und Schalter an
```sql
select public.kv_zeilen_rueckfuellen('<d>', true);
insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.<d>":"ein"}'::jsonb)
on conflict (key) do update set value = public.app_config.value || excluded.value;
select public.schreib_zeile_an('<d>');   -- erwartet: true
```
Die Browser lesen die Karte innerhalb von 5 Minuten neu. Bis dahin schreiben sie den Blob wie heute. Die Tür
antwortet nur bei EIN, und der Blob bleibt gültig.

### 4. Zählprüfung (nach 1 h und nach 24 h)
```sql
select public.kv_zeilen_paritaet('<d>');           -- abweichend = 0, fehlen_in_zeilen = 0, zeilen = kv_eintraege
select public.kv_spiegel_angleichen('<d>', false);  -- Spiegel weiter 0
```
Dazu `kv_kollision_zaehler` / event_log `ausstand_nachsenden_abgebrochen` für den Schlüssel: Sie sollen fallen.
Bleiben nach dem Schalten trotzdem Blob-Schreibungen übrig, dann ist das ein Geste, die sich nicht als Zeilen
ausdrücken lässt (Strukturänderung oder mehr als 200 Einträge). Dafür gilt der heutige Weg.

### 5. Rollback: Schalter aus
```sql
update public.app_config set value = value - 'schreib_zeile.<d>' where key = 'read_from';
select public.schreib_zeile_an('<d>');   -- erwartet: false
```
Wirkt sofort am Server (die Tür antwortet `aus`, der Client fällt auf den Blob zurück). Die KV-Kopie war
die ganze Zeit gültig, denn die Tür schreibt sie in derselben Transaktion. Alle Leser (Spiegel, `read_from kvs:<d>`)
bleiben deshalb richtig. `kv_zeilen` bleibt stehen. Wird später wieder geschaltet, dann zuerst Schritt 1 und 3
erneut ausführen (Rückfüllen zählt `bereits`; abweichende Zeilen vorher mit der Parität prüfen).

## Rechte

Die Tür ist INVOKER. Die KV-Kopie schreibt der Aufrufer mit seiner RLS und mit allen Wachen auf `app_state`.
Wer den Schlüssel heute nicht schreiben darf, schreibt auch keine Zeile. Wer in Teilsicht liest (MA bei
antraege, sonstige_antraege und ln), bekommt die Tür im Client nicht und schreibt weiter über `app_state_eigen_schreiben`.
`role_permissions`, Policies, Grants und Matrizen bleiben unberührt (Bank: Rechte-Hash vor/nach 20261031520000).

## Offen
- Outbox: Die generische Tür des KERN hat kein `nachsenden`. Was offline gewartet hat, geht beim Nachsenden
  als Blob (CAS des Schlüssels, wie heute). Das wird erst mit dem KERN behoben.
- lohnabschluss: Die Zeile ist der Monat (siehe oben).
- Ein Restore mit mehr als 200 Einträgen eines Schlüssels geht als Blob (Grenze des KERN).
