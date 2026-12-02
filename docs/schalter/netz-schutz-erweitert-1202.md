# Schalter `netz:schutz_erweitert_1202` (Server) und `netz:schutz_liste_1202` (Client) — Schutz §7 erweitert

02.12.2026, M9, Los „netz-schutz-erweitert“ (Auftrag M3). Migration `20261202000480_netz_schutz_erweitert.sql`,
Inverse `supabase/rollback/20261202000480_netz_schutz_erweitert_inverse.sql`. Beide Schlüssel Standard **AUS**.
**Voraussetzung (blockierend)** für das nächste Los, das die Standardstufe auf 3 setzt.

## Warum
Entscheidung der Inhaberin: „Stufe 3 überall, Schutz auf Stufe 1“. Ab Standardstufe 3 hängt der Schutz §7
(Konzept 28.11, §7: Person, Lohn, Geld, Unterschrift, Kunde; dazu „Plan“) allein am Klassifizierer `netz_motor_schutz`.
Was er nicht erkennt, läuft automatisch. Die Regel „unbekannt → 3“ bleibt (Entscheidung der Inhaberin); dieses Los
erweitert den Wortschatz, legt Netze in `schutz_extra` und **zeigt** der Leitung, was ohne Schutz automatisch läuft.

## Server: `netz:schutz_erweitert_1202`
Wächter (kanonisch T12): `coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an'`.

- **AUS** (fehlt / jeder Wert außer „an“): `netz_motor_schutz` gibt genau das Ergebnis von 20261201003500 (die Zeilen von gestern
  laufen unverändert; Banc (A): jede Ablauf-, Schritt-, Signal- und Textprobe gleich dem Körper von 003500).
- **AN**: gleiche Kategorien, **gleiche Reihenfolge** (extra > paie > plan > person > signatur > kunde > geld > irreversibel),
  die Muster von gestern unverändert übernommen **plus**:

| Kategorie | neu (Text nach `lower()`, ä→ae, ö→oe, ü→ue, ß→ss; zusätzlich Ä/Ö/Ü) |
|---|---|
| paie (Stufe 0) | `gleitzeit`, `stundenkont`, `zeitkont`, `freizeitausgleich`, `elternzeit`, `freistellung`, `fehlzeit`, `ferien` (nicht Ferienwohnung/-haus), `abfindung`, `bonus`, `praemie` (nicht Versicherungsprämie), `verguetung`, `nacht/sonntags/feiertags/schicht/erschwernis/ueberstunden`+`zuschlag` |
| plan | `dienstplan`, `schichtplan`, `einsatzplan` (auch Einsatzplanung), `personalplan`, `schicht[-_ ]?tausch` |
| person | `probezeit`, `arbeitsvertrag`/`arbeitsvertraeg`, `befoerderung` (nicht Personen-/Waren-/Güter-/Materialbeförderung) |
| signatur | `jahresabschluss`, `bilanz`, `vertrag` (nicht „vertragen“), `vertraege` (nicht „verträglich“) |
| kunde | `nachtraeg` (Plural „Nachträge“; gestern nur `nachtrag`), `ausschreib` |
| geld | `steuer` (nicht Steuerung, steuert, gesteuert, steuerte), `finanzamt`, `zahlen`/`zahlt`/`gezahlt` **als eigenes Wort**, `ein-/nach-/vorauszahl`, `auslage`, `praemie` (Versicherungsprämie), `zuschlag` (nicht Zuschlagstoff) |

`kuendig` (Kündigung), `angebot`, `ausschreibung` gab es schon.

### Entscheidungen gegen Fehlalarme
- **„zahlen“** nur als eigenes Wort: „Kennzahlen“, „Stückzahlen“, „Zahlenwerk“, „Anzahl“ bleiben frei. Das Hauptwort „Zahlen“
  (Ziffern) als eigenes Wort wird erkannt — nach `lower()` nicht vom Verb zu trennen; sichere Richtung (Stufe 1).
- **„Zuschlag“ allein → geld, nicht paie**: im Vergaberecht heißt „Zuschlag“ Auftragserteilung; paie (Stufe 0) würde ein
  ganzes Ausschreibungs-Ablauf aus dem Netz nehmen. Lohnzuschläge (Nacht-, Sonntags- …) → paie.
- **„Freistellung“ (Hauptwort) → paie, „freistellen“ (Verb) nicht**: „Teilnehmer in der Einsatzplanung freistellen“ (Schulung)
  ist keine Lohnsache (der Schritt ist über „Einsatzplanung“ trotzdem „plan“).
- **„Beförderung“** nur als Hauptwort und nicht als Personen-/Warenbeförderung (Transport, Fahrgemeinschaft).
- **Zwei Funktions-Ids** zählen für die **neuen** Wörter nicht: `projekt_altlasten_steuer` („Projektmanagement, Altlasten &
  Steuern“: sonst würden E4 `altfall_klaerung` und E5 `projekt_wochenstatus` zu „geld“) und `bilanz_eingang` („Bilanz &
  Eingangsrechnungen“: sonst würden alle Belegzuordnungen zu „Unterschrift“). Der Titel des Schritts entscheidet. Die Muster
  von gestern sehen beide Ids weiter (nichts geht verloren).
- **Kein freistehendes „plan“**: „ereignis:plan:…“ ist ein Modulname, kein Wochenplan. „Sicherungsplan“ (technischer Plan der
  Baustellensicherung) ist kein Personalplan: `sicherungsplan` bleibt ohne Schutz (bewusst, Liste unten).
- **AN nimmt nichts weg**: Banc (F) — jedes Element, das AUS schützt, bleibt unter AN geschützt. Fehlalarme von gestern bleiben
  (z. B. „ankündigen“ enthält „kündig“ → person: `unterweisung_schulung#2`).

### `schutz_extra` (Einstellung `netz_motor_einstellungen.werte.schutz_extra`, Liste die nur wächst)
Unter **AN** wird die Liste der Einstellung **beim Lesen ergänzt** um `jahresabschluss`, `steuer_finanzamt`, `ust_bwa`,
`rechnung_verfolgung`, `ausschreibung_angebot`: gleicher Vergleich (Ablauf, `Ablauf#n`, Signal), gleiche Kategorie „extra“,
nichts aus der Einstellung wird ersetzt oder entfernt. **Keine Datenschreibung.** Grund: Ein Schreiben in die Einstellung
(Version + 1, Liste ergänzt) hat in den Bancs der Steuerung 17 Rote erzeugt (feste Versionsnummern, `schutz_extra` lässt sich
danach nicht mehr ohne diese 5 setzen, Gleichlauf/Simulation verschoben) und hätte unter AUS das Ergebnis geändert.
**Frage an M3**: Soll die Ergänzung zusätzlich als Daten in die Einstellung (dann: Version + 1, die alte Version in
`netz_motor_einstellungen_verlauf`, Bancs der Steuerung anpassen)? Die Lese-Ergänzung bleibt in beiden Fällen.
**„rechnung_*“**: ein Platzhalter ist unmöglich (der Setter lehnt „*“ ab und würde danach **jede** Speicherung der Leitung
ablehnen); die einzige Id `rechnung_*` im Modell (28.11) ist `rechnung_verfolgung`, und das Muster `rechnung` deckt jede Id,
die es enthält (Banc: `rechnung_verfolgung_neu` → kunde).

## Liste „Automatisch ohne Schutz“: `netz_schutz_liste()` + Client-Schlüssel `netz:schutz_liste_1202`
- Server, nur lesend, Wächter wie `netz_steuerung_versionen` (`netz_steuerung_leitung()`: Leitung + `netz:motor_1201`
  sonst 42501, `netz:steuerung_1201` sonst 55000). Elemente: Abläufe und Schritte (nicht archiviert), Signale aus
  `netz_motor_stufen` und aus 28 Tagen Vorschlägen / Vorgängen (ohne uuid-Form). Gelistet: **kein Schutz** und eingestellte
  Stufe (`netz_motor_stufe(…, simulation = true)`) **≥ 2** für mindestens eine Aktion; `jetzt_automatisch` = reale Stufe ≥ 2.
  Folgt dem Klassifizierer **in Kraft** (AUS oder AN).
- Client: unter der geöffneten „Steuerung des Netzes“ ein **zugeklappter** Block „Automatisch ohne Schutz“ (nur vorhandene
  Klassen; lange Ids mit `<wbr>`; Chromium 320/375/1024 px ohne Überlauf). Liest erst beim Aufklappen. **AUS: das Bild von
  gestern, Byte für Byte, kein Aufruf.**

## Goldene Liste (Banc `src/lib/zwilling/__tests__/netz-schutz-erweitert-1202-pglite.test.js`)
48 Abläufe des Prod-Modells 28.11 + 227 Schritte (Fixture aus dem Lese-Export, `__tests__/fixtures/ablaeufe-prod-20261128-schutz.json`),
dazu Q-E: E1–E5 (5 Abläufe, 21 Schritte) und X1–X3. Erwartungswerte **von Hand**, Element für Element.
**Bewusst ohne Schutz** (keiner der sechs Fälle: kein Geld, kein Lohn, keine Person-Entscheidung, keine Unterschrift, kein
Kunde, kein Plan): `audit_probe`, `nachweis_ablauf`, `nichtkonformitaet` (vor X3), `problem_baustelle`,
`prozess_verbesserung`, `qualitaet_baustelle`, `sicherungsplan`, `altfall_klaerung`, sowie einzelne Schritte
(z. B. `arbeitsunfall#1–4`, `fahrzeug#1–3`). Sie erscheinen in der Liste „Automatisch ohne Schutz“, sobald sie auf 2/3 stehen.

## Einschalten
Erst `netz:schutz_erweitert_1202` = „an“ (GO M3), **dann** das Los „Standardstufe 3“. `netz:schutz_liste_1202` = „an“ für die
Leitung, wenn sie die Liste sehen soll. Wie jeder `netz:*`-Schlüssel lässt „an“ die Inversen des Netzes ablehnen (55000).

## Zurück
- Schlüssel `netz:schutz_erweitert_1202` auf „aus“ (oder entfernen): sofort der Klassifizierer von gestern (inkl. ohne die
  5 Lese-Einträge). `netz:schutz_liste_1202` auf „aus“: das Bild der Steuerung von gestern.
- Inverse (nur M3, von Hand): `supabase/rollback/20261202000480_netz_schutz_erweitert_inverse.sql` — 55000, solange ein
  `netz:*`-Schlüssel „an“ ist; danach Körper von 20261201003500 Byte für Byte, gleiche Rechte, `netz_schutz_liste()` entfernt.
  Keine Daten berührt. Vor dem Inversen von 003500 spielen.

## Bancs
- `src/lib/zwilling/__tests__/netz-schutz-erweitert-1202-pglite.test.js` — (A) AUS = 003500, (B) goldene Liste Prod 28.11,
  (C) Q-E, (D) Signale, (E) Texte + neutrale Probe, (F) AN nimmt nichts weg, (G) schutz_extra, (H) Liste, (I) Objekte, (J) Inverse.
- `src/modules/tagesbericht/__tests__/netz-schutz-liste-1202.test.jsx` (AUS Byte für Byte, AN zugeklappt),
  `netz-schutz-liste-1202-lesen.test.jsx` (eine Lesung beim Aufklappen, 55000/42501 in Worten),
  `netz-schutz-liste-1202-browser.test.js` (Chromium 320/375/1024 px, kein Überlauf).
- Angepasst (Körper in Kraft = letzte Migration): `netz-motor-2-1201-pglite`, `netz-motor-3-1201-pglite`; NACH in `vertretung-pglite`.
