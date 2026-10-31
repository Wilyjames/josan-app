# UMZUG Los U8/D8 (Betrieb) — Schalter `read_from["schreib_zeile.<domaene>"] = "ein"` — Runbook

Stand 31.10.2026: **AUS überall** (Standard). Nichts ist in Prod eingeschaltet.
Branch `feat/umzug-u8-betrieb`. KERN: K1-UMZUG-U1 `066f9191b` (cherry-pick, Migration
`20261031160000_u1_kern_schreib_zeile.sql`). Anmeldung U8: Migration
`20261031530000_umzug_u8_kv_zeilen_domaenen.sql`, Client `src/lib/umzug/u8Domaenen.js` (geladen in `src/main.jsx`).
Bank: `src/__tests__/umzug-u8/u8-zeilen-pglite.test.js`.

> **Nicht einschalten, solange der KERN-Nachtrag fehlt.** Mit `066f9191b` ist Entfernen über die Tür
> fehlerhaft (Fehler 7: `kv_zeilen` behält die entfernte Zeile mit `daten` = JSON-null; Listen-Wache
> `schrumpfen_verboten` bei `dokumentregister_zeiger`), und eine fehlende RPC fällt nicht auf den Blob zurück
> (Fehler 8). Bank (c) und (h) sind dafür rot. Erst mit dem neuen KERN-SHA (cherry-pick) und grüner Bank.

## Was der Schalter ändert
- Bei EIN schickt `sSet` einer Domäne nur die geänderten Einträge an `kv_zeilen_setzen` (CAS je Zeile über `alt`).
  Der Server schreibt `kv_zeilen` und die KV-Kopie (`app_state`) in derselben Transaktion, mit den Rechten des
  Aufrufers; die Spiegel (trg_95) folgen wie heute. Zwei Geräte an zwei Einträgen kollidieren nicht mehr.
- Dieselbe Zeile inzwischen geändert: benannte Kollision (`zeilenKonflikt {teil, id}`), nichts wird überschrieben.
- Nicht je Zeile ausdrückbare Gesten (Struktur außerhalb der Teile, kein gelesener Stand, > 200 Änderungen,
  Teile ohne `id`): der heutige Weg (Blob, CAS des Schlüssels), byte-gleich.
- Rechte, RLS, Policies: unverändert. Prozess-Tabellen mit Auslösern (todos `trg_60_zuweisung`, stellungnahmen
  `trg_60_stell_aktiv`, rechnung_zuordnungen `trg_45_erloes`) schreibt weder der Blob- noch der Zeilen-Weg.

## Domänen
| Domäne | Schlüssel | Teile (KERN) | wartet auf `id` im KERN |
|---|---|---|---|
| unterkunft | state:unterkunft | unterkuenfte | |
| unterkunft_elmarke | state:unterkunft:elmarke | marken | |
| unterkunft_entscheidungen | state:unterkunft_entscheidungen | entscheidungen, kandidaten | |
| unterkunft_entscheidung_regeln | state:unterkunft_entscheidung_regeln | Wurzel-Objekt (Zeile je Feld) | |
| unterkunft_regeln | state:unterkunft_regeln | Wurzel-Objekt (Zeile je Feld) | |
| unterkunft_vertraege | state:unterkunft_vertraege | vertraege | |
| unterkunft_zahlungen | state:unterkunft_zahlungen | zahlungen | |
| unterkunft_zuordnungen | state:unterkunft_zuordnungen | zuordnungen | |
| fahrgemeinschaft | state:fahrgemeinschaft | fahrten | |
| fahrgemeinschaften | state:fahrgemeinschaften | fahrgemeinschaften | |
| fahrgemeinschaft_vorschlaege | state:fahrgemeinschaft_vorschlaege | vorschlaege, stand (Wert) | |
| fahrgemeinschaft_probleme | state:fahrgemeinschaft_probleme | probleme | |
| fahrgemeinschaft_papierkorb | state:fahrgemeinschaft_papierkorb | Wurzel-Liste | |
| fahrgemeinschaft_regeln | state:fahrgemeinschaft_regeln | Wurzel-Objekt (Zeile je Feld) | |
| koordination | state:koordination | todos, ziele, berichte, entscheidungen | entscheidungAufschuebe (lfd) |
| notation | state:notation | bewertungEreignisse, stellungnahmen, notenVorschlaege, regeln (Wert) | |
| dokumentationen | state:dokumentationen | eintraege, zaehler (Objekt) | |
| dokumentregister_zeiger | state:dokumentregister_zeiger | Wurzel-Liste | |
| datencenter | state:datencenter | dokumente (Objekt), sortFeld, sortRichtung, kategorien | |
| rechnreg | state:rechnreg | stand (Wert) | rows (nr) |
| rechnungzuordnung | state:rechnungzuordnung | Wurzel-Objekt | |
| planungsfaelle | state:planungsfaelle | Wurzel-Liste | |
| smart_bilanz | state:smart-bilanz | v (Wert) | wochen (woche) |
| bareme | state:bareme | — nicht angemeldet | historie (abIso\|baremId) |
| sentinelle | state:sentinelle | — nicht angemeldet | konstate (art\|schluessel\|am) |
| dokumentregister | state:dokumentregister | — nicht angemeldet | Wurzel-Liste (wurzel) |

Nicht in U8: `state:akten` (U2), `state:material` (U4).

## Je Domäne `<d>` (eine nach der anderen, Reihenfolge: wenig geschrieben zuerst)

### 1. Vorschau (nur lesend)
```sql
select public.kv_zeilen_rueckfuellen('<d>', false);   -- gelesen / neu / bereits / unlesbar
select public.kv_zeilen_paritaet('<d>');              -- vor dem Rückfüllen: fehlen_in_zeilen = kv_eintraege
select public.kv_spiegel_angleichen('<d>', false);    -- Spiegel-Parität: fehlt/ueberzaehlig/abweichend = 0
```
`unlesbar` muss 0 sein. Ein Listeneintrag ohne `id` macht die Geste zum Blob (sicher), zählt aber als `id = ''`
im Rückfüllen: dann nicht einschalten und den Wert prüfen.

### 2. Sicherung (Export des Schlüssels)
```sql
select key, version, updated_at, value from public.app_state where key = '<schluessel>';
```
Ergebnis außerhalb der Datenbank ablegen (keine Tokens in Dateien).

### 3. Rückfüllen und Schalter an
```sql
select public.kv_zeilen_rueckfuellen('<d>', true);
update public.app_config set value = value || '{"schreib_zeile.<d>": "ein"}'::jsonb where key = 'read_from';
```
Die Browser lesen `read_from` innerhalb von 5 Minuten neu.

### 4. Zählprüfung (nach 1 h und nach 24 h)
```sql
select public.kv_zeilen_paritaet('<d>');   -- abweichend = 0, fehlen_in_zeilen = 0, zeilen = kv_eintraege
select public.kv_spiegel_angleichen('<d>', false);
```
Dazu `kv_kollision_zaehler` / event_log `ausstand_nachsenden_abgebrochen` für den Schlüssel: muss fallen.
Hinweis: Blob-Schreiber (Mitarbeiter-Eigen-Weg `kvEigen` bei fahrgemeinschaft*/notation, ältere Clients,
Gesten mit > 200 Änderungen) ändern die KV ohne `kv_zeilen`. Die KV bleibt richtig (die Tür prüft `alt` gegen die
KV), aber `kv_zeilen_paritaet` zeigt dann `abweichend`. Abhilfe bis zum KERN-Nachzug: Zeilen der Domäne löschen
und neu rückfüllen (`delete from public.kv_zeilen where domaene = '<d>'; select public.kv_zeilen_rueckfuellen('<d>', true);`).

### 5. Rollback
```sql
update public.app_config set value = value - 'schreib_zeile.<d>' where key = 'read_from';
```
Wirkt ohne Deploy. Die KV war durchgehend gültig (jede Zeilen-Schreibung zieht sie in derselben Transaktion nach);
alte Leser und der Blob-Weg arbeiten sofort weiter. `kv_zeilen` bleibt stehen und wird beim nächsten Einschalten
neu rückgefüllt (Schritt 3 nach Löschen der Zeilen der Domäne).

## Fachregeln, die die Tür nicht kennt
- Unterkunft-Entscheidungen und -Verträge werden nie gelöscht, nur markiert: das Repository entfernt sie nie;
  entfernt werden sie nur von Kaskade/Reset (ganzer Wert). Eine Regel im KERN gibt es dafür nicht.
- `fahrgemeinschaft_vorschlaege.stand` ändert jede Geste: zwei gleichzeitige Gesten kollidieren an dieser Zeile
  (benannt, nichts verloren), wie heute am ganzen Schlüssel.
- `dokumentationen.zaehler`: eine Zeile je Zähler; zwei Geburten am selben Zähler kollidieren benannt
  (Nummern bleiben eindeutig).
