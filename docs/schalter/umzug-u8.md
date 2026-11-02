# UMZUG Los U8/D8 (Betrieb) — Schalter `read_from["schreib_zeile.<domaene>"] = "ein"` — Runbook

Stand 31.10.2026: **AUS überall** (Standard). Nichts ist in Prod eingeschaltet.
Branch `feat/umzug-u8-betrieb`. KERN: K1-UMZUG-U1 v2e + B1 `faa4c2e47` (Merge; Migrationen `20261031161100`–`161700`). Anmeldung U8: Migrationen
`20261031530000_umzug_u8_kv_zeilen_domaenen.sql` (Endstand, los = D8), Client `src/lib/umzug/u8Domaenen.js` (geladen in `src/main.jsx`).
Bänke: `src/__tests__/umzug-u8/u8-zeilen-pglite.test.js`, `u8-write-skew-pglite.test.js`,
`u8-fg-vorschlaege-stand-pglite.test.js`, `u8-ma-eigen-pglite.test.js`.

> KERN v2c behebt die Fehler 7 (Entfernen über die Tür, Listen-Wache über `p_entfernen`) und 8 (fehlende RPC →
> heutiger Weg); die Bänke (c) und (h) sind grün. Die Eigen-Wache (MA « en part ») steht zentral in storage.js
> und zusätzlich in `u8Anmelden`.

> **Bedingung gemischter Betrieb: EIN erst, wenn alle aktiven Sitzungen ≥ r363.6.** Ein älterer Client
> (r363.5) schreibt bei EIN den ganzen Wert (er kennt die Tür nicht) und setzt keine Wächter-Zeilen: die
> Regeln über mehrere Einträge (Write-Skew, Tabelle unten) gelten dann nur zwischen neuen Clients, und
> `kv_zeilen` driftet (KV bleibt richtig). Prüfen: Sitzungen/Client-Stand im event_log bzw. Geräteliste;
> erst wenn keine Sitzung < r363.6 mehr aktiv ist, den Schalter einer Domäne umlegen.
> Bank (u8-write-skew, « alter Client gegen Tür »): schreibt die Tür zuerst, kollidiert der alte Client am CAS des
> ganzen Schlüssels (Regel hält); schreibt der alte Client zuerst, geht die Tür durch (it.fails, bekannte Grenze).
> KERN `pruefen` (161700) schließt das nicht: es prüft nur Zeilen, die die Geste nennen kann; die verletzende
> Zeile ist eine neue fremde Zeile. Nötig wäre eine Server-Marke für Nicht-Tür-Schreibungen (KERN). Dasselbe gilt für Blob-Schreibungen neuer Clients bei EIN (Eigen-Weg des MA, Gesten
> mit > 200 Änderungen): sie setzen keine Wächter.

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
| dokumentationen | state:dokumentationen | eintraege, zaehler, waechter | (b) linie:<schluesselLinie> ; Nummernkreis nk:<zähler> (ab KERN v2d : die Zähler-Zeile allein reicht nicht, zwei Geräte heben sie auf DENSELBEN Wert = Idempotenz ③) |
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

**Reihenfolge:** `dokumentregister_zeiger` erst nach dem KERN-Fix 7 auf EIN (mit KERN v2c gegeben: das Entfernen
geht angekündigt über `p_entfernen` durch die Listen-Wache). Keine Domäne vor dem Einspielen von KERN v2c
(`20261031161100`–`161700`) und nie vor der Bedingung « alle aktiven Sitzungen ≥ r363.6 ».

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

## `waechter` und `staende` im KV-Wert (R18-Nachprüfung)
Beide sind neue Mitglieder des JSON-Werts (Objekt `{ "<bereich>": iso }`). Alte Leser bleiben unberührt:
- r363.5-Client: die Repositories lesen benannte Felder (`unterkuenfte`, `fahrten`, …); Kaskade, kw41-Löschplan
  und Rückbau iterieren nur Listen (`Array.isArray`). Ein alter Blob-Schreiber, der den Wert neu baut, lässt die
  Wächter fallen: die KV bleibt gültig, die nächste Zeilen-Geste im Bereich kollidiert einmal und liest neu.
- Spiegel kvs_* (trg_95): die Spezifikationen (`kv_lese_quellen`) kennen `waechter`/`staende` nicht; sie landen in
  der Lese-Form (Rest), nie in einer Fachtabelle (Bank u8-write-skew: Parität 0, 0 Spiegelfehler, keine Fachzeile
  mit Bereich).
- Server-Projektionen (MA `app_state_eigen_lesen`, r35): projizieren nur benannte Teile — `waechter`/`staende`
  bleiben dem MA verborgen; `app_state_eigen_schreiben` lässt Ungesehenes unverändert.
- Backup/Restore: sichert und schreibt den ganzen Wert; die Wächter reisen mit und sind nach dem Restore gültig.

## Fachregeln, die die Tür nicht kennt
- Unterkunft-Entscheidungen und -Verträge werden nie gelöscht, nur markiert: das Repository entfernt sie nie;
  entfernt werden sie nur von Kaskade/Reset (ganzer Wert). Eine Regel im KERN gibt es dafür nicht.
- `fahrgemeinschaft_vorschlaege`: der Stand lebt je Tag × Baustelle in `staende`; `vorschlaegeStand(wert)` leitet
  den Gesamtstand beim Lesen ab (jüngster von `stand` und `staende`). Niemand las `stand`.
- `dokumentationen.zaehler`: eine Zeile je Zähler; zwei Geburten am selben Zähler kollidieren benannt an `waechter[nk:<zähler>]` (Wächter-Werte sind je Geste einmalig, Zeit + Zufall)
  (Nummern bleiben eindeutig).
