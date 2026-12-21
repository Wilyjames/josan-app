# `netz:schutz_erweitert_1202` — Schalter `netz:schutz_erweitert_1202` (Server) und `netz:schutz_liste_1202` (Client) — Schutz §7 durch ausdrückliche Einstufung

02.12.2026, M9, Los „netz-schutz-erweitert“ (Auftrag und Entscheidung M3). Migration `20261202000480_netz_schutz_erweitert.sql`,
Inverse `supabase/rollback/20261202000480_netz_schutz_erweitert_inverse.sql`. Beide Schlüssel Standard **AUS**.
**Voraussetzung (blockierend)** für das nächste Los („netz-echt-anwenden“), das die Standardstufe auf 3 setzt.

## Warum
Entscheidung der Inhaberin: „Stufe 3 überall, Schutz auf Stufe 1“. Die Relecture von M3 hat gezeigt, dass eine Wortliste nie
vollständig ist (65 von 112 realistischen §7-Bezeichnungen blieben ohne Schutz). **Entscheidung M3 (Grundsatzwechsel):** Stufe 3
gibt es **nur** für Elemente, die **ausdrücklich als „frei“ eingestuft** sind. Jedes nicht eingestufte Element — heute oder
künftig — bleibt auf Stufe 1 und heißt „neu — noch nicht eingestuft“.

## Migration 000480 bearbeitet (nicht 000490)
000480 ist nicht eingespielt. Eine Datei, ein Schlüssel, ein Inverses; kein Zwischenkörper von `netz_motor_schutz`, der nur
existierte, um ersetzt zu werden; M3 prüft eine Datei.

## Server: `netz:schutz_erweitert_1202`
Wächter (kanonisch T12): `coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an'`.

- **AUS** (fehlt / jeder Wert außer „an“): `netz_motor_schutz` = Ergebnis von 20261201003500, `netz_motor_stufe` = Ergebnis von
  20261201001300 (Banc (A): jedes Element, jede Bezeichnung, jede Aktion gleich; kein `darf_3` in der Antwort).
- **AN**: Kategorie = die **strengste** aus
  1. der Tabelle `netz_schutz_klassen` und
  2. der erweiterten Wortliste `netz_schutz_wortliste(text)` (doppelte Sicherung).

  | Tabelle | Wortliste | Ergebnis | Stufe |
  |---|---|---|---|
  | paie | beliebig | paie | 0 |
  | beliebig | paie | paie | 0 |
  | frei | §7-Wort | Kategorie der Wörter | ≤ 1 |
  | frei | nichts | **null** | **3 möglich** (`darf_3`) |
  | Schutzkategorie | nichts | Kategorie (`unumkehrbar` → `irreversibel`) | ≤ 1 |
  | **nicht eingestuft** | nichts | **`neu`** | ≤ 1 |

  Ein Geste (Ablauf, Nr., Signal) braucht **jeden** gegebenen Gegenstand eingestuft: **das Ablauf immer** (auch mit Nr.), den
  Schritt (mit Nr.) und das Signal; die strengste Kategorie gewinnt, ein nicht (oder nicht mehr) eingestufter Gegenstand gibt
  „neu“ (Relecture M3, F1: ein „frei“-Schritt in einem Lohn-Ablauf bleibt Lohn, Stufe 0). `schutz_extra` (Einstellung + die 5 Einträge des Loses beim Lesen) bleibt davor („extra“).
- Für das nächste Los: `netz_schutz_klasse(art, element)` (Eintrag oder null), `netz_schutz_darf_3(ablauf, nr, signal)`
  (wahr nur unter AN, für „frei“ ohne §7-Wort), `netz_motor_stufe(…)` gibt unter AN zusätzlich `darf_3` zurück.

## Tabelle `netz_schutz_klassen`
`(art ablauf|schritt|signal, element)` → `kategorie` (paie, person, signatur, kunde, geld, plan, unumkehrbar, frei), `version`,
`grund`, `geaendert_am`, `geaendert_von`, **`fingerabdruck`** (Relecture M3, F2). Auslöser: Version + 1 bei jeder Änderung, Art/Element unveränderlich, **jede Schreibung**
als Zeile in `netz_schutz_klassen_verlauf` (Quelle `migration` / `leitung`, alte und neue Kategorie, Wer, Wann, Grund).
RLS an, keine Policy, keine Rechte für anon/authenticated (Lesen der Leitung über `netz_schutz_einstufung()`).

### Fingerabdruck (Relecture M3, F2)
Die Klasse hängt an der **Stelle** (`ablauf#nr`), aber `tagesbericht_ablauf_schreiben` nummeriert die Schritte 1..n neu: ein
eingefügter Schritt hätte das „frei“ seiner Stelle geerbt. Darum trägt jede Zeile den Fingerabdruck des eingestuften Modells:
- Schritt: `md5(funktion_id || '|' || titel)` des Schritts an dieser Stelle in `tagesbericht_ablaeufe`;
- Ablauf: `md5(name)`; Signale: keiner (sie behalten ihren Schlüssel; Prüfung `netz_schutz_klassen_fingerabdruck_check`).

Stimmt der lebende Fingerabdruck nicht mit dem gespeicherten überein (Schritt eingefügt, verschoben, umbenannt, andere
Funktion; Ablauf umbenannt; Modell fehlt), gilt das Element als **„neu“** (≤ 1), bis die Leitung es neu einstuft
(`netz_schutz_einstufen` nimmt den Fingerabdruck vom **lebenden** Modell; ein Element ohne lebendes Modell: 22023). Die
lebenden Fingerabdrücke berechnet `netz_schutz_cache()` mit **einer** Lesung der Modelle pro Anweisung (keine Abfrage pro
Element; Zähler `josan.netz_schutz_modell_lesungen`); eine Schreibung auf `tagesbericht_ablaeufe` in derselben Transaktion
erzwingt das Neulesen. Die Vorbelegung trägt die Fingerabdrücke der Modelle Prod 28.11 und Q-E (Titel **genau** wie in
`20261202000100_netz_qe_saisie.sql`, X1–X3 als Schritt 7 / 6 / 5): solange die Q-E-Modelle fehlen oder anders angelegt
werden, bleiben ihre Elemente „neu“ (sichere Richtung). Ein umbenanntes Ablauf schickt wegen F1 auch alle seine Schritte auf
„neu“ (eine Einstufung des Ablaufs genügt, sie zurückzuholen).

### Vorbelegung (von Hand, Element für Element; `src/lib/zwilling/__tests__/fixtures/netz-schutz-klassen-1202.json`)
53 Abläufe (Prod 28.11 + Q-E E1–E5), 251 Schritte (227 + 21 Q-E + X1–X3), 185 Signale (Katalog der Verbindungen inkl.
S98/S99/F22/F23/F24, `ende:<Ablauf>` = Klasse des Ablaufs, `schritt:<Ablauf>#n` = Klasse des Schritts).

| | paie | plan | person | signatur | kunde | geld | unumkehrbar | frei |
|---|---|---|---|---|---|---|---|---|
| Ablauf (53) | 14 | 12 | 3 | 2 | 11 | 7 | 1 | 3 |
| Schritt (251) | 29 | 36 | 16 | 12 | 41 | 77 | 3 | 37 |
| Signal (185) | 23 | 40 | 17 | 5 | 34 | 38 | 1 | 27 |

Regeln: „frei“ nur, wenn das Element klar keine der Kategorien berührt; im Zweifel die Schutzkategorie. Korrekturen der
Relecture M3: `nachweis_ablauf#2` plan, `#3` person; `altfall_klaerung#3` unumkehrbar; `sicherungsplan#2` signatur
(Vier-Augen-Freigabe), `#3` unumkehrbar (Betra-Antrag); `arbeitsunfall#1` plan, `#3` unumkehrbar (Unfallanzeige an die BG);
`projekt_controlling#2` paie (Ist-Stunden); `fuehrerschein_kontrolle#3` plan; `ende:ust_bwa` geld.

**Zweite Relecture M3 (R2) — „frei“ im Zweifel zur Schutzkategorie** (Grund in der Spalte `grund`, „R2: …“):

| Element | neu | Grund |
|---|---|---|
| `arbeitsunfall#2` | plan | Unfallort prüfen, Sicherung anpassen: der Einsatz ändert sich |
| `arbeitsunfall#4` | person | Unfall bewerten, Maßnahme kann den Mitarbeiter betreffen |
| `material_verlust#2` | geld | Ersatzmaterial sicherstellen = Einkauf, Kosten |
| `fahrzeug#1` | plan | Anmeldung, TÜV, Wartung terminieren: das Fahrzeug fehlt im Einsatz |
| `nachweis_ablauf#1` | person | Dokument beim Mitarbeiter anfordern (Personalnachweis) |
| `unterkunft#6` | plan | Mitarbeitern die Unterkunft mitteilen: Ort und Zeit des Einsatzes |
| `problem_baustelle#3` | person | Lösung umsetzen und dem meldenden Mitarbeiter antworten |
| `prozess_verbesserung#3` | signatur | QM-Freigabe der Vorlagen gilt als Unterschrift |
| `qm_jahresbewertung#4` | signatur | QM-Freigabe der Vorlagen gilt als Unterschrift |
| `projekt_controlling#5` | geld | Rentabilität an die Geschäftsführung: Finanzzahlen |
| `sicherungsplan#1` | kunde | Sicherungsplan: Grundlage der Anordnung, geht an Auftraggeber und Behörde |
| `glocke:bautagebuch_behinderung` | kunde | Behinderung nach VOB/B § 6: Anzeige an den Auftraggeber |
| `glocke:dokument_angefordert` | person | Dokument beim Mitarbeiter angefordert |
| `glocke:material_rueckgabe_pruefung` | geld | Rückgabe prüfen: Verlust, Ersatz oder Einbehalt |
| `regel:kontrolle_offen` | person | Baustellenkontrolle: Feststellungen zu Mitarbeitern, Unterschriften offen |
| `schritt:arbeitsunfall#4` | person | wie der Schritt |

Nach F1 + R2 dürfen von den Abläufen und Schritten nur noch `problem_baustelle`, `prozess_verbesserung` (Abläufe) und
`problem_baustelle#1/#2`, `prozess_verbesserung#1/#2`, `qm_jahresbewertung#2` auf Stufe 3 (Banc (B), Liste von Hand).
**„frei“-Abläufe**: `problem_baustelle`, `prozess_verbesserung`, `qm_jahresbewertung`. Die frei-Schritte und -Signale stehen in
der Fixture; davon fängt die Wortliste einige trotzdem (Banc (B), Liste `FREI_MOTS`: z. B. `materialbestellung#1/#3` über den
Ablaufnamen, `qm_jahresbewertung#1/#3` über die Funktion `ausschreibung_qm`, `unterkunft_einzug#2` über `rechnung_unterkunft`).

## Wortliste (doppelte Sicherung) — neu gegenüber dem ersten Entwurf
Text nach `lower()`, ä→ae, ö→oe, ü→ue, ß→ss, zusätzlich Ä/Ö/Ü; Groß/Klein und ae/oe/ue gleich. Reihenfolge paie > plan > person >
signatur > kunde > geld > irreversibel (paie gewinnt: Reisekosten, Mehrstunden auszahlen, Löhne überweisen).

| Kategorie | neue Wörter |
|---|---|
| paie | Löhne/Gehälter (`loehn`, `gehaelt`), eAU, LStA, SV, Sozialversicherung, DEÜV, Minijob, Pfändung, Zeiterfassung, Stunden (Ist-/Mehr-/Über-/Ü-Stunden, Stundennachweis/-liste/-prüfung, „Stunden bestätigen“ …), Überstd., Fehltage, Attest, Mutterschutz, Kurzarbeit, (Saison-)KUG, SOKA, Auslösung, Weihnachtsgeld, Verpflegungsmehraufwand/-pauschale, Reisekosten, Kilometergeld, VL/vermögenswirksam, Gratifikation, Provision, Mitarbeiter-/Arbeitgeberdarlehen, Brückentag, Gesundmeldung, Tarif(erhöhung, -vertrag …) |
| plan | Einsatztabelle, umplanen/Umplanung, einteilen, Disposition, Kalenderwoche, Schicht/Schichten (Wortanfang), Vertretung, Plan ändern/anpassen, Planänderung |
| person | Zeugnis, Befristung, Versetzung, Ermahnung, Aufhebungsvertrag, Arbeitserlaubnis/-genehmigung, Aufenthaltstitel |
| signatur | unterzeichnen, Gegenzeichnung, Vollmacht |
| kunde | Auftragsbestätigung, Bauherr, Gutschrift, `mahn` (Mahnlauf, Mahnwesen, anmahnen), Inkasso, Leistungsverzeichnis, Leistungsnachweis, LN, Reklamation, Aufmaß |
| geld | Lastschrift, SEPA, Bürgschaft/Aval, USt/UStVA/Voranmeldung, ELSTER, BWA, Skonto, Kasse, Rückforderung, Zahllauf, Beitrag, Darlehen, Gebühr |
| irreversibel | Unfallanzeige, Betra-Antrag |

**Fehlalarme behoben** (Wortgrenzen/Ausschlüsse): Ferienunterkunft (`ferien` nicht vor wohnung/haus/unterkunft/park/anlage),
Massenbilanz (`bilanz` nicht nach massen/energie/öko/stoff/CO2-), Steuergerät/Steuerkabel/Steuerventil (`steuer` nicht vor
gerät, ventil, kabel, einheit, leitung, schrank, spannung, signal …), Auslagerung (`auslage` nicht vor `rung`).
**Bewusst behalten** (Fehlalarme von gestern, schon unter AUS geschützt, sichere Richtung, AN nimmt nichts weg): „Krankenhaus“,
„Kranketten“, „Berechnung“, „Massenberechnung“, „(Geräte-)Einstellung“, „kostenlos“, „Kundendienst“, „ankündigen“.

## Aufwand (M3 Vorbehalt 8)
`netz_schutz_cache()` liest `read_from` **einmal** und die Tabelle **einmal** pro Anweisung (ein Lauf von `netz_motor_ticken`
= eine Anweisung) und legt beides in transaktionslokale Einstellungen (`set_config(…, true)`; Tabelle: eine Einstellung pro
Zeile, Schlüssel `md5(art:element)`). Der Stempel (Zeitpunkt der Anweisung + Schreibzähler der Transaktion auf `app_config`
und auf der Tabelle) erzwingt ein Neulesen nach jeder Schreibung in derselben Transaktion. Banc (C): 1956 Stufen-Aufrufe
(489 Elemente × 4 Aktionen) = **1** Lesung von `app_config`, **1** der Tabelle (Basis: 3912 Lesungen von `app_config`).

## Bildschirm „Steuerung des Netzes“ — Client-Schlüssel `netz:schutz_liste_1202`
- **„Einstufung“** (neu, zugeklappt, vor „Automatisch ohne Schutz“): liest beim Aufklappen `netz_schutz_einstufung()`
  (Wächter der Steuerung: 42501 / 55000) — die lebenden, **nicht eingestuften** Elemente (Abläufe, Schritte 1–99, Signale der
  letzten 28 Tage; auch Zeilen mit veraltetem Fingerabdruck: „Modell geändert seit der Einstufung (vorher: …)“, mit ihrer
  Version), je „neu — noch nicht eingestuft“, danach die als **„frei“** eingestuften („eingestuft: frei (automatisch)“), damit
  die Leitung sie auf eine Schutzkategorie **herabstufen** kann (ohne Rückfrage; „frei“ steht bei ihnen nicht zur Wahl);
  dazu „Schutz jetzt: …“ (Wortliste oder Ablauf), und eine Kategorie-Auswahl (JosanWahl, kein natives `<select>`).
  Kopf: „Einstufung (n offen · m frei)“. „Einstufen“ schreibt **ein** Element über `netz_schutz_einstufen(art, element,
  kategorie, version, bestätigt, grund)`: nur Leitung (`netz_steuerung_leitung()`, sonst 42501), **55000 wenn
  `netz:schutz_erweitert_1202` AUS**, Version (sonst PT409; zwei gleichzeitige Erst-Einstufungen: die zweite stößt auf den
  Schlüssel, 23505 → **PT409**), Fingerabdruck vom lebenden Modell, Spur. **„frei“** verlangt einen Bestätigungsschritt:
  „„frei“ heißt: Dieses Element läuft danach automatisch (Stufe 3), ohne Vorschlag und ohne Rückfrage. Wirklich als „frei“
  einstufen?“ — der Server lehnt „frei“ ohne `p_bestaetigt = true` ab (22023).
- **„Automatisch ohne Schutz“** bleibt: unter AN nur noch frei-Elemente ohne §7-Wort auf Stufe ≥ 2.
- Nur vorhandene Klassen, keine CSS-Änderung; Chromium 320/375/1024 px ohne Überlauf. **AUS: das Bild von gestern, Byte für
  Byte, kein Aufruf.** In der Steuerung zeigt ein „neu“-Element „max. Stufe 1 (Schutz: neu — noch nicht eingestuft)“.

## Einschalten
Erst `netz:schutz_erweitert_1202` = „an“ (GO M3), dann die Leitung stuft die offenen Elemente ein, **dann** das Los
„Standardstufe 3“. `netz:schutz_liste_1202` = „an“ für die Leitung. Wie jeder `netz:*`-Schlüssel lässt „an“ die Inversen des
Netzes ablehnen (55000).

## Zurück
- Schlüssel `netz:schutz_erweitert_1202` auf „aus“: sofort Klassifizierer und Stufe von gestern; die Tabelle bleibt, wirkungslos.
- Inverse (nur M3, von Hand): 55000, solange ein `netz:*`-Schlüssel „an“ ist; danach Körper von 003500 (`netz_motor_schutz`) und
  001300 (`netz_motor_stufe`) Byte für Byte, gleiche Rechte; die neuen Funktionen entfernt. Tabelle (mit `fingerabdruck`), Verlauf und Spur-Auslöser
  bleiben (keine Daten gelöscht). Vor dem Inversen von 003500 spielen.

## Bancs
- `src/lib/zwilling/__tests__/netz-schutz-erweitert-1202-pglite.test.js` — (T) Tabelle = Fixture, Spur, RLS; (G) schutz_extra;
  (A) AUS = 003500/001300; (B) goldene Liste (489 Elemente); (E) Relecture M3 (112 + 34, Fixtures
  `netz-schutz-relecture-1202-labels.json` / `-l2.json` unverändert); (N) nicht eingestuft ⇒ 1; (R) Wortliste + frei ⇒ 1, paie ⇒ 0;
  (P) paie ⇒ 0; (D3) frei ⇒ 3; (F) AN nimmt nichts weg; (K) Einstufung (Rechte, Bestätigung, Version, Spur, „frei“ gelistet,
  Herabstufen ohne Rückfrage, 23505 → PT409); (C) Cache (1 Lesung app_config, 1 Tabelle, 1 Modelle für 1956 Stufen);
  (H) Liste; (I) Objekte; (J) Inverses. Relecture M3: (F1) die 29 Schritte und 352 Starts von M3 ⇒ nie `darf_3`, jeder
  Schritt eines Lohn-Ablaufs ⇒ 0, jedes geschützte Ablauf × jedes Signal (18 500) ⇒ nie `darf_3`; (F2) Einfügen (die drei
  Titel von M3), am Ende, Vertauschen, Umbenennen, andere Funktion, Ablauf umbenannt ⇒ „neu“, Einstufen ⇒ Klasse zurück;
  Fingerabdrücke der Vorbelegung = Modelle, Q-E-Titel = 000100; (R2) die 16 Umstufungen.
- `src/modules/tagesbericht/__tests__/netz-schutz-einstufung-1202.test.jsx` (AUS Byte für Byte, AN zugeklappt, Zeilen, Texte),
  `netz-schutz-einstufung-1202-schreiben.test.jsx` (eine Lesung, ein Aufruf, Bestätigung „frei“, Fehler in Worten),
  `netz-schutz-einstufung-1202-browser.test.js` (Chromium 320/375/1024 px). Weiter: `netz-schutz-liste-1202*`.

## Zusammen mit der Entscheidung vom 02.12 (Los „netz-echt-anwenden“, 20261202000500/000510) — Klartext
Die Standardstufe 3 der Entscheidung gilt **nur** für Elemente, die in `netz_schutz_klassen` als **„frei“** eingestuft sind und
keinen §7-Begriff tragen (`darf_3`). **Jedes nicht eingestufte Element — vorhandenes oder künftiges — bleibt auf Stufe 1**
(„neu — noch nicht eingestuft“), ein §7-Treffer auf 1, Lohn auf 0. Ein **neu angelegtes** Ablauf (oder Schritt, oder Signal)
steht auf 1, bis die Leitung es im Block « Einstufung » als „frei“ einstuft (`netz_schutz_einstufen`, mit Bestätigung); ab
dann Stufe 3. « Automatisch ohne Schutz » (`netz_schutz_liste`) zeigt nur Elemente, die wirklich auf ≥ 2 stehen. Ohne diesen
Schlüssel (AUS) gilt die Entscheidung nicht: Standard 1, nichts auf 3 (000510 R6). Fiche: `netz-echt-anwenden-1202.md`.

