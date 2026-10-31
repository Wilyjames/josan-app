# UMZUG Los U8/D8 (Betrieb) — Schalter `read_from["schreib_zeile.<domaene>"] = "ein"` — Runbook

Stand 31.10.2026: **AUS überall** (Standard). Nichts ist in Prod eingeschaltet.
Branch `feat/umzug-u8-betrieb`. KERN: K1-UMZUG-U1 `066f9191b` (cherry-pick, Migration
`20261031160000_u1_kern_schreib_zeile.sql`). Anmeldung U8: Migrationen
`20261031530000_umzug_u8_kv_zeilen_domaenen.sql` und `20261031530100_umzug_u8_write_skew.sql` (Stand), Client `src/lib/umzug/u8Domaenen.js` (geladen in `src/main.jsx`).
Bänke: `src/__tests__/umzug-u8/u8-zeilen-pglite.test.js`, `u8-write-skew-pglite.test.js`,
`u8-fg-vorschlaege-stand-pglite.test.js`, `u8-ma-eigen-pglite.test.js`.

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
| Domäne | Schlüssel | Teile (KERN) | Write-Skew |
|---|---|---|---|
| unterkunft | state:unterkunft | unterkuenfte, waechter | (b) haus:name\|adresse ; ma:<Person> je geänderter Belegung |
| unterkunft_elmarke | state:unterkunft:elmarke | marken | id = Person\|Baustelle (eindeutig) |
| unterkunft_entscheidungen | state:unterkunft_entscheidungen | entscheidungen, kandidaten, waechter | (b) e-n/e-i:Person\|Baustelle\|Beginn ; k:Person\|Baustelle\|Beginn |
| unterkunft_vertraege | state:unterkunft_vertraege | vertraege, waechter | (b) u:Unterkunft |
| unterkunft_zahlungen | state:unterkunft_zahlungen | zahlungen, waechter | (b) u-monat:Unterkunft\|Monat (Plan-ids uz:<vertrag>:<monat> eindeutig) |
| unterkunft_zuordnungen | state:unterkunft_zuordnungen | zuordnungen, waechter | (b) u:Unterkunft (Anteile = 100 %, Kapazität) |
| unterkunft_regeln, unterkunft_entscheidung_regeln | | — | (a) ganzer Wert (Schwellen über mehrere Felder) |
| fahrgemeinschaft | state:fahrgemeinschaft | fahrten, waechter | (b) tag-bs:Tag\|Baustelle (zweites Fahrzeug nur mit Grund) ; tag-ma:Tag\|Person (Plätze, eine Fahrt je Tag) |
| fahrgemeinschaften | state:fahrgemeinschaften | fahrgemeinschaften, waechter | (b) quelle:Vorschlag (einmal bestätigt) ; tag-bs ; tag-ma |
| fahrgemeinschaft_vorschlaege | state:fahrgemeinschaft_vorschlaege | vorschlaege, stand, staende | (b) staende[Tag\|Baustelle] (Ersatz je Bereich) ; `stand` wird nicht mehr geschrieben |
| fahrgemeinschaft_probleme | state:fahrgemeinschaft_probleme | probleme, waechter | (b) fg:Fahrgemeinschaft |
| fahrgemeinschaft_papierkorb | state:fahrgemeinschaft_papierkorb | Wurzel-Liste | keine Regel über mehrere Einträge |
| fahrgemeinschaft_regeln | | — | (a) ganzer Wert |
| koordination | state:koordination | todos, ziele, berichte, entscheidungen | Regeln je Eintrag (Zuweisung, Akzeptanz am selben Todo) ; Idempotenz clientRequestId je Gerät |
| notation | state:notation | 3 Listen, regeln, waechter | (b) bew:Quelle\|Bezug\|Person ; nv:Quelle\|Bezug |
| dokumentationen | state:dokumentationen | eintraege, zaehler, waechter | (b) linie:<schluesselLinie> ; Nummernkreis = Zähler-Zeile |
| dokumentregister_zeiger | state:dokumentregister_zeiger | Wurzel-Liste | id = wurzel>art:id>rolle (eindeutig) |
| datencenter | state:datencenter | dokumente, 3 Werte | keine |
| rechnreg | state:rechnreg | stand | rows wartet auf `id` im KERN |
| rechnungzuordnung | state:rechnungzuordnung | Wurzel-Objekt | Schlüssel = Rechnung (eindeutig) |
| planungsfaelle | | — | (a) ganzer Wert (Doppelt-Prüfung offener Fälle) |
| smart_bilanz | state:smart-bilanz | v | wochen wartet auf `id` im KERN |
| bareme, sentinelle, dokumentregister | | — nicht angemeldet | Entität nicht an `id` (KERN) |

(b) = Wächter-Zeile `waechter[<bereich>]`: die Anmeldung (`u8Anmelden`) schreibt sie bei jeder Geste mit, die einen
Eintrag des Bereichs anlegt, ändert oder entfernt. Zwei gleichzeitige Gesten im selben Bereich kollidieren benannt
(`zeilenKonflikt {teil: "waechter", id: <bereich>}`), die Wiederholung rechnet auf dem frischen Stand. Die Regeln
gelten zwischen Geräten, die über die Tür schreiben; ein Blob-Schreiber (Schalter aus, Eigen-Weg) setzt keine Wächter.

Eigen-Weg: ein Schlüssel, den das Konto « en part » gelesen hat (MA, `lib/kvEigen.js`: notation, fahrgemeinschaft,
fahrgemeinschaften, fahrgemeinschaft_vorschlaege, fahrgemeinschaft_probleme), geht nie durch die Tür, auch bei EIN.

Nicht in U8: `state:akten` (U2), `state:material` (U4).

**Reihenfolge:** `dokumentregister_zeiger` erst nach dem KERN-Fix 7 (Entfernen über die Tür; Listen-Wache
`schrumpfen_verboten`) auf EIN. Keine Domäne vor dem neuen KERN-SHA (Fehler 7 und 8).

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
- `fahrgemeinschaft_vorschlaege`: der Stand lebt je Tag × Baustelle in `staende`; `vorschlaegeStand(wert)` leitet
  den Gesamtstand beim Lesen ab (jüngster von `stand` und `staende`). Niemand las `stand`.
- `dokumentationen.zaehler`: eine Zeile je Zähler; zwei Geburten am selben Zähler kollidieren benannt
  (Nummern bleiben eindeutig).
