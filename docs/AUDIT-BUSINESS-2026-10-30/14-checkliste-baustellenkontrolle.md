# Business-Audit 14 · Checkliste und Baustellenkontrolle

Basis: `ext/train-r363` @ `ad11ace5f` (Prod). Nur gelesen: Code, lokale Bank (erfundene Daten). Kein Prod- oder Staging-Zugriff, keine echten Daten.
Auftrag: Koordinator #20 6517617715 (Korrektur 6517627775). Agent: K3-AUDIT-14.

## Kurzfassung

Die Baustellen-Checkliste (eine je A-Nummer und Zeitraum, OK-Kästchen mit Name und Uhrzeit, Versionen im Baustellen-Postfach) und die Baustellenkontrolle (Bogen vorbereiten, QM-Freigabe, „In der App ausfüllen“, Mängel ins NK-Register, PDF, Senden, Unterschrift) sind **vollständig verdrahtet**. Kein Knopf ist ohne Wirkung, jeder Geste hat ihre Porte, jeder Refus wird als Toast gezeigt, und Rückwege (✕, Schleier, „Version öffnen“) sind vorhanden.

Was einen echten Nutzer heute bremst:
1. **Egress und Wartezeit:** Jedes Öffnen eines Schirms und jede Speicherung liest den ganzen Speicher `state:dokumente`. Laut Repo-Doku sind das in Prod 4,4 MB, in der Bank 8,2 MB. Eine Kontrolle mit Erfassung kostet so etwa 6 bis 8 volle Lesungen.
2. **Datenverlust bei der Erfassung:** Ein Tipp neben das Panel (390 px), ✕ oder ein Nachladen des Dokuments verwirft ungespeicherte Bewertungen und Mängel ohne Warnung.
3. **Offline ist der Speicher leer:** Mit 4,4 MB passt `state:dokumente` nicht in den Spiegel (Quota etwa 5 MB). Kalt und offline zeigt die Checkliste dann „Noch keine Version“ als Tatsache. „Akte anlegen“ und „Entwurf legen“ können dabei eine zweite Kette anlegen.
4. **Rechte ohne Oberfläche:** Projektmanager, QM, Statistiker und Lager dürfen Punkte abzeichnen, aber weder eine Checkliste ablegen noch einen Kontrollbogen vorbereiten noch einen Zeitraum setzen.
5. **Veraltete Texte:** „IST bleibt leer … den es noch nicht gibt (Update 12)“ steht da, obwohl die IST-Spalte seit R34 aus dem Verbrauch gefüllt wird.

## Urteil

**Mit Einschränkungen.** Die tägliche Arbeit (Checkliste prüfen und abzeichnen, Kontrollbogen vorbereiten, ausfüllen, freigeben, versenden) ist in Prod möglich. Sie ist aber langsam beim Öffnen, auf dem Telefon riskant (Verlust der Erfassung) und offline nicht verlässlich.

Blockierend: 0 · Hoch: 3 · Mittel: 5 · Klein: 4

## Geschwindigkeit

Gemessen lokal mit `scripts/k4/boot-messung.mjs`, Bank-Welt mit erfundenen Daten (app_state 8,3 MB, davon `state:dokumente` 8,2 MB). Localhost hat kein Netz-RTT: Die Werte sind eine Untergrenze. Median aus 2 gezählten Läufen nach 1 Vorlauf, ms.

„Kalt“ = 1. Lauf je Rolle und Gerät (Vorlauf), „warm“ = Mittel der Läufe 2 und 3. Maske = Login sichtbar, Klick = erste Interaktion, Bedienbar = Menü bedienbar. Je Boot: 21 Supabase-Anfragen ≈ 76 KB gz, statisch 13 Dateien ≈ 1 964 KB gz.

| Rolle | Gerät | Maske kalt / warm | Erste Interaktion kalt / warm | Bedienbar kalt / warm |
|---|---|---|---|---|
| einsatzleiter | Desktop | 1 146 / 1 159 | 2 435 / 2 499 | 4 055 / 4 009 |
| einsatzleiter | 390 px | 1 178 / 1 446 | 1 704 / 2 397 | 4 167 / 4 794 |
| qm | Desktop | 1 078 / 1 050 | 2 426 / 2 251 | 3 965 / 3 822 |
| qm | 390 px | 1 746 / 1 481 | 3 085 / 2 473 | **5 564** / 4 959 |
| projektmanager | Desktop | 1 129 / 1 125 | 2 468 / 2 303 | 3 930 / 3 803 |
| projektmanager | 390 px | 1 166 / 1 469 | 1 726 / 2 188 | 4 317 / 4 612 |
| material (Lager) | Desktop | 1 052 / 1 116 | 2 388 / 2 329 | 3 913 / 3 850 |
| material (Lager) | 390 px | 1 201 / 1 210 | 1 646 / 1 772 | 4 088 / 4 301 |

Alle Rollen werden auf Desktop unter 5 s bedienbar. Auf 390 px liegt QM kalt darüber (5,6 s). Boot ist für diesen Bereich nicht der Engpass. Der Engpass ist das Öffnen des Panels (siehe unten und H1). Messung: `boot-messung.mjs --rollen einsatzleiter,qm,projektmanager,material --geraete desktop,390 --laeufe 2 --bloecke vor`, Exit 0, fremd 0.

**Öffnen von Checkliste oder Kontrolle (Schätzung, nicht gemessen):** Das Panel wird erst nach dem Laden von `state:dokumente`, `state:akten`, `state:projekte`, Zähler, QM-Freigaben und Material vollständig. Bei 4,4 MB über Mobilfunk (~10 Mbit/s netto, bei gzip ~5×) dauert das etwa 1 bis 4 s, ungezippt 3,5 s und mehr. Warm gilt dasselbe, weil `state:dokumente` nicht versionsgeprüft ist (`src/lib/storage.js:424`). Ein Warm-Öffnen liest also erneut alles.

## Datenfluss je Schirm (aus dem Code)

| Schirm / Geste | Liest | Schreibt | Egress je Vorgang (Schätzung, Prod 4,4 MB) |
|---|---|---|---|
| Checkliste öffnen | `state:dokumente` voll (`ablage.js:451` → `lies()` :171), `state:akten`, `state:dokumentationen`, `state:projekte`, QM-Freigaben, Material (`PhaseCSchirme.jsx:105-160`) | — | ≈ 4,5 MB |
| OK-Kästchen (je Klick) | `state:akten` voll (`projekte/repository.js:216`), danach Invalidierung `["akten"]` → `state:akten` + Zähler erneut | `state:akten` **ganz** (`:231`, ohne `teil`) + Verlauf | 2–3 × Größe `state:akten` (mehr als 29 Kästchen je Bogen) |
| Akte anlegen | `state:akten`, Zähler, `state:dokumente` voll (`PhaseCSchirme.jsx:325`) | Akte + eine Checkliste (`nachfuehren`, nur das Dokument) | ≈ 4,5 MB |
| Entwurf ablegen / neue Version | `state:dokumente` voll (`ablage.js:560`) | ein Dokument (`teil`) | ≈ 4,4 MB + Neuladen |
| Live-Nachführung (Checkliste oder Kontrolle offen, Plan ändert sich) | `state:dokumente` voll | ein Dokument | ≈ 4,4 MB je Planänderung |
| Kontrolle vorbereiten | `state:dokumente` voll + `frisch()` liest erneut (`PhaseCSchirme.jsx:533-560`) | ein Dokument | ≈ 8,8 MB |
| Erfassung speichern | `state:dokumente` voll (`kontrolleErfassen` → `lies`), Invalidierung → erneut; NK-Register | ein Dokument, NK, Fotos (`saveFile`) | ≈ 8,8 MB + NK |
| Foto ansehen | `getFile(id)` je Foto (`KontrolleErfassung.jsx:16-24`) | — | Fotogröße (Data-URL) |

## Befunde

### Hoch

**H1 · Egress: Jeder Schirm und jede Speicherung liest den ganzen Dokument-Speicher**
- Schwere: hoch
- Ort: `src/modules/phasec/PhaseCSchirme.jsx:105`, `src/lib/dokument/ablage.js:171`, `src/lib/storage.js:424`
- Beleg: `dokumentAblage.liste()` liest `state:dokumente` voll, und der Schlüssel steht nicht in `VERSIONS_GEPRUEFT`. Jedes Öffnen, jedes Vorbereiten und jedes Speichern holt also erneut 4,4 MB (Prod laut `docs/R35-KOEPFE-AUS-TABELLE-NOTIZ.md:18`). Speichern liest sogar zweimal (Porte und Invalidierung).
- Vorschlag: `perf/d2-dokumente-tables` (läuft schon) für diese Schirme nutzen und nur die Dokumente der Akte oder der Kästen lesen (`fuerAkte` / `fuerBaustelle` auf Tabellen). Bis dahin `state:dokumente` in `VERSIONS_GEPRUEFT` aufnehmen, damit warm nicht neu gelesen wird.
- Aufwand: 0,5 Tag (Versionsprüfung) bzw. Teil von d2 (2 bis 3 Tage).

**H2 · Erfassung der Kontrolle geht ohne Warnung verloren**
- Schwere: hoch
- Ort: `src/modules/phasec/PhaseCSchirme.jsx:1042`, `src/modules/projekte/components/KontrolleErfassung.jsx:49`
- Beleg: Bewertungen, Kräfte, Bemerkungen und Mängel leben nur im lokalen State. Ein Tipp auf den Schleier, ✕ oder ein neu gelesenes Dokument (`useEffect(() => setE(gespeichert))`, z. B. nach einer Live-Nachführung oder einer Speicherung eines anderen) setzt alles ohne Rückfrage zurück. Am Telefon, mit dem Daumen auf der Baustelle, ist das wahrscheinlich.
- Vorschlag: Bei `geaendert` vor dem Schließen fragen (`frage`). Den Entwurf je Dokument in `sessionStorage` halten. Beim Zurücksetzen durch ein neues Dokument nur übernehmen, wenn nichts geändert ist, sonst Hinweis „Bogen wurde geändert“.
- Aufwand: 0,5 Tag.

**H3 · Offline (kalt) erscheint „keine Version“ als Tatsache, mit Risiko einer doppelten Kette**
- Schwere: hoch
- Ort: `src/lib/storage.js:110` und `:163` (Spiegel-Quota), `:483` (Rückfall), `src/modules/phasec/PhaseCSchirme.jsx:325`
- Beleg: `state:dokumente` (4,4 MB) passt nicht in den Spiegel (Quota etwa 5 MB, Fehler wird „tant pis“ verschluckt). Ohne Netz und ohne Sitzungsspeicher liefert `sGet` den Rückfall `[]`. Die Checkliste zeigt dann „Noch keine Version dieser Liste ist herausgegangen.“, und `checklisteMitAkte` bzw. `entwurfLegen` sehen „keine Kette“ und legen eine neue an. Die Datei geht in die Warteschlange und wird beim Rejeu ohne Versions-CAS (`versionen.parken`) Stück für Stück geschrieben. Nicht im Browser nachgestellt, nur aus dem Code.
- Vorschlag: Offline-Rückfall für `state:dokumente` als „nicht gelesen“ (`null`) kennzeichnen statt `[]` und die Gesten „Akte anlegen“, „Entwurf ablegen“ und „Kontrolle vorbereiten“ offline sperren, mit Text „Ohne Verbindung — die Dokumente sind nicht geladen.“
- Aufwand: 0,5 bis 1 Tag.

### Mittel

**M1 · Rechte ohne Oberfläche: abzeichnen ja, ablegen und vorbereiten nein**
- Schwere: mittel
- Ort: `src/lib/roles.js:1339`, `:1575`, `src/modules/phasec/PhaseCSchirme.jsx:101`, `:944`
- Beleg: Projektmanager, QM, Statistiker und Lager haben `checkliste_abzeichnen`, aber nicht `dateien`. Sie sehen die Checkliste, können aber keinen Entwurf ablegen, keinen Zeitraum setzen (`darfZeitraum = kannEntwurfLegen`) und keinen Kontrollbogen vorbereiten (`onVorbereiten` nur mit `dateien`). Der Kontrolleur ist laut Klausel 250 (5) „jedes Profil“, die Vorbereitung aber nur 9 von 15 Profilen. Umgekehrt legt der Teamleiter Entwürfe ab, darf aber nicht abzeichnen.
- Vorschlag: Inhaber entscheiden lassen. Entweder eigener Bereich `kontrolle_vorbereiten` (inkl. QM und Projektmanager) oder ein Hinweis „Vorbereiten: Einsatzleitung / Dispo“ an der Stelle des fehlenden Knopfs.
- Aufwand: 0,5 Tag + Migration der Matrix.

**M2 · Ein OK-Kästchen schreibt den ganzen Akten-Speicher**
- Schwere: mittel
- Ort: `src/modules/projekte/repository.js:216-235`
- Beleg: `punktGeprueft` liest `state:akten` voll, schreibt `{ eintraege }` ganz zurück (ohne `teil`) und invalidiert `["akten"]`, was zwei weitere volle Lesungen auslöst. Eine Checkliste hat mehr als 29 Kästchen, und `pruefungen` wächst mit jedem Haken und jeder Rücknahme in genau diesem Speicher.
- Vorschlag: Prüfungen in eine eigene Tabelle oder einen eigenen Schlüssel je Akte auslagern (`akte:<nr>:pruefungen`) und nur `setQueryData` statt Invalidierung nutzen.
- Aufwand: 1 Tag.

**M3 · Eine Kontrolle je Baustelle, aber der Schirm ist an eine Kalenderwoche gebunden**
- Schwere: mittel
- Ort: `src/modules/phasec/PhaseCSchirme.jsx:533-545`, `src/modules/projekte/components/KontrolleVorbereiten.jsx:105`, `:434`
- Beleg: Die wählbaren Tage kommen nur aus dem Kasten der geöffneten KW. Der Bogen bekommt aber den Einsatzzeitraum der ganzen Gruppe und bleibt eine einzige Kette. Ein zweiter Besuch in einer anderen Woche wird daher eine neue **Version** desselben Bogens statt einer eigenen Kontrolle. Mängel und Bewertungen des ersten Besuchs werden übernommen (`erfassungUebernehmen`).
- Vorschlag: Fachlich klären (Inhaber und QM): Kontrolle je Besuch oder je Baustelle. Falls je Besuch, die Kette nach Besuchsdatum schlüsseln, wie bei der Checkliste nach Zeitraum (R35).
- Aufwand: Klärung + 1 bis 2 Tage.

**M4 · Veralteter Hinweis zur IST-Spalte**
- Schwere: mittel
- Ort: `src/modules/projekte/components/Checkliste.jsx:561-563`, `src/lib/checkliste.js:1245`
- Beleg: Der Schirm sagt immer „Die Spalte IST bleibt leer: sie kommt aus dem bestätigten Verbrauch (Update 12), den es noch nicht gibt“. Seit R34 füllt aber `verbrauchIndexFuer` die Spalte (`checkliste.js:956`, `PhaseCSchirme.jsx:944`). Der Nutzer sieht Werte und daneben den Satz, dass es sie nicht gibt. „Update 12“ ist außerdem interner Jargon.
- Vorschlag: Den Hinweis nur zeigen, wenn eine Zeile ohne IST existiert, und ohne „Update 12“: „Für dieses Material ist noch kein bestätigter Verbrauch erfasst. Eine Lagerausgabe ist kein Verbrauch.“
- Aufwand: 1 Stunde.

**M5 · Zwei Erfolgsmeldungen, eine davon falsch, wenn nichts neu erzeugt wird**
- Schwere: mittel
- Ort: `src/modules/projekte/components/KontrolleVorbereiten.jsx:241`, `src/modules/phasec/PhaseCSchirme.jsx:552-556`
- Beleg: Bei `unveraendert` zeigt die Porte „Keine Änderung … nichts neu erzeugt.“, und direkt danach meldet der Schirm „Kontrollbogen vorbereitet — er liegt im Baustellen-Postfach.“
- Vorschlag: Die Meldung im Schirm nur bei `angelegt` zeigen. Die Porte liefert `r.art` schon.
- Aufwand: 30 Minuten.

### Klein

**K1 · Französische Anführungszeichen im deutschen Text**
- Schwere: klein
- Ort: `src/modules/projekte/components/Checkliste.jsx:576`, `src/lib/checkliste.js:1141`
- Beleg: Im deutschen Text stehen „« Personal-Anlage »“ und „« nicht von Josan »“.
- Vorschlag: Deutsche Anführungszeichen „…“ verwenden.
- Aufwand: 15 Minuten.

**K2 · Interne Begriffe im Nutzertext**
- Schwere: klein
- Ort: `src/lib/checkliste.js:141`, `:1146`
- Beleg: „das DOCX (eine Seite) wird nicht gefolgt“ und „Das Feld « ap » des Plans“ sind Entwickler- und Datenfeld-Sprache. „wird nicht gefolgt“ ist außerdem kein korrektes Deutsch.
- Vorschlag: „Maßgeblich ist das leere PDF (zwei Seiten mit Personal-Anlage).“ und „Ansprechpartner aus dem Plan“.
- Aufwand: 15 Minuten.

**K3 · Kein Speichern-Hinweis bei Seitenwechsel in der Erfassung**
- Schwere: klein
- Ort: `src/modules/projekte/components/KontrolleErfassung.jsx:204`
- Beleg: Der Knopf „Erfassung speichern“ steht nur ganz unten. Auf 390 px mit 8 Prüfpunkten, Kräften und Mängeln sieht man oben nicht, dass Ungespeichertes vorliegt.
- Vorschlag: Ein Hinweis „Ungespeichert“ oben im Block oder ein Sticky-Footer (gehört zu H2).
- Aufwand: 1 Stunde.

**K4 · Fotos werden einzeln und unkomprimiert geladen**
- Schwere: klein
- Ort: `src/modules/projekte/components/KontrolleErfassung.jsx:16-24`
- Beleg: `FotoVorschau` lädt je Foto die ganze Data-URL (`getFile`) bei jedem Mount, nur für ein 72-px-Vorschaubild.
- Vorschlag: Beim Ablegen ein Vorschaubild erzeugen oder `sGetViele` gebündelt nutzen (wie WP3 für Avatare).
- Aufwand: 0,5 Tag.

## Geprüft, ohne Befund

- **Knöpfe ohne Wirkung:** keine. Alle Gesten (Akte anlegen, Entwurf, OK-Kästchen, Zeitraum, Vorbereiten, Freigabe, Erfassen, PDF, Senden, Unterschrift, Archiv) sind an eine Porte gebunden. Ohne Recht wird der Knopf nicht gezeigt oder ist begründet deaktiviert.
- **Sackgassen und Rückwege:** Die Checkliste ohne A-Nummer sagt, wo diese einzutragen ist. Ohne Akte erklärt sie das deaktivierte Kästchen (`OK_OHNE_AKTE`). Mehrere A-Nummern führen zu einer Auswahl mit eigenem ✕. Versionen öffnen das Dokument-Panel.
- **Geschäftslogik der Checkliste:** Keine Selbstankreuzung, Rücknahme mit Spur (`zurueckVon/Am`), Idempotenz der Porte und eine Warteschlange je Kästchen (`punktFolge`, kein verschluckter Klick). A/B-Abschnitt nach Eigentum, unbekannt oder widersprüchlich wird nicht geraten. Zeitraum-Überlappung warnt, ohne zu sperren. Die Signierte Version bleibt, die Änderung wird als neue Version verkettet.
- **Kontrolle:** QM-Freigabe wird gelesen, bevor vorbereitet wird. Ein unterschriebener Bogen ist für die Erfassung gesperrt. Mängel mit Frist gehen ins NK-Register, mit Hinweis bei fehlendem Recht.
- **Sprache:** Alle Texte gehen über `tt()` und sind deutsch (Ausnahmen K1, K2, M4).
