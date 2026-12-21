# tagesbericht:auftrag

**Schlüssel:** `app_config.read_from["tagesbericht:auftrag"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server, G1: `public.tagesbericht_auftrag_an()` (Migration `supabase/migrations/20261125260000_tagesbericht_auftrag.sql`), über `public.tagesbericht_auftrag_konto()` von jeder Auftrags-RPC gelesen: `tagesbericht_auftrag_abteilung_setzen`, `tagesbericht_auftrag_anlegen`, `tagesbericht_auftraege_lesen`, `tagesbericht_auftrag_uebernehmen`, `tagesbericht_auftrag_auskunft`.
- Client: `src/modules/tagesbericht/schalter.js` (`tagesberichtAuftragAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:auftrag")`), gelesen von `components/MeinTagesbericht.jsx` (Block „Aufträge“ im Tag) und `components/TagesberichteTeam.jsx` (Reiter „Aufträge“).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json` (prod / staging `null`).
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125260000_tagesbericht_auftrag_inverse.sql`; für die Auskunft `supabase/rollback/20261125340000_tagesbericht_auftrag_auskunft_inverse.sql`.
**Abhängigkeiten (Garde `P0001`, nichts wird gesetzt):** `20261125260000` braucht D1 (`20261125200000`, `tagesbericht_traeger_am(text, date)`); `20261125340000` braucht D4 (`20261125320000`, Auskunft mit `tagesbericht_uebergaben`) und G1.
**Vertrag für den Client:** `docs/tagesbericht/VERTRAG-STUFE-A.md` §2 octies.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Bei der Setzung bleibt er AUS** (`ETAT-CIBLE.json`: `null`; setzt M8 ausdrücklich `"aus"`, wird die Zeile im selben Zug auf `"aus"` gestellt).
- **Die Pforte C15 `e18_01` (Server-Garde der Aufgaben, `20261113432920`, heute `scharf = false`) wird von G1 NICHT scharf gestellt.** Solange sie nicht scharf ist, lehnt `tagesbericht_auftrag_anlegen` ab (`42501` „Aufträge erst, wenn die Aufgaben-Garde (e18_01) scharf ist“): es entsteht kein Auftrag in einem Aufgaben-Speicher, dessen Regel „der Träger prüft sich nicht selbst“ nur im Client gilt.

## Warum

Konzept TB.2 v7 §4 „G · Commandement“ (Achse T6 §2.1–2.2): die Geschäftsführung gibt einen Auftrag an eine **Funktion**; die App findet die Person des Tages (Titular, sonst Vertretung). Frist Pflicht; „Übernehmen“ ist die Quittung; quittiert niemand innerhalb von **4 Stunden**, sehen ihn die Vertretungen (Netz für „krank und schreibt nichts“). Ein eigener Schalter, ohne Deploy ein- und ausschaltbar.

## Form (die am wenigsten eingreifende)

- Der Auftrag **ist eine bestehende Aufgabe** von `state:koordination.todos`, geschrieben über die bestehende Pforte `koordinationRepository.todoSpeichern`, nur mit Feldern, die es schon gibt: `id` (= Auftrags-Id `tba-…`), `titel`, `beschreibung`, `besitzerRolle` (= Abteilung der Funktion), `deadline` (= Frist), `status` „offen“, `quelle` „zugewiesen“, `zugewiesenVon` / `gesetztVon` (Profil der Leitung), `refTabelle` „tagesbericht_auftraege“, `refId`.
- **Keine neuen Felder im Todo**, keine Änderung an `koordination/repository.js` (Positivliste), an `todo/` oder an der Garde `e18_01`.
- Was dem Todo fehlt, lebt in **modul-eigenen Tabellen**, über die Id verbunden: `tagesbericht_funktion_abteilungen` (Abteilung je Funktion), `tagesbericht_auftraege` (Funktion, Abteilung, Frist), `tagesbericht_auftrag_empfang` (Empfangsjournal: Rolle `haupt|vertretung`, Grund, Datum — **nie** der Tagesstatus des Titulars).
- „Wer trägt die Funktion heute“: **die Regel von D1.** Serverseitig ruft `tagesbericht_auftrag_traeger(uuid, date)` (intern, gleiche Form `funktion_id, art, zu_vertreten`, die RPC ändern sich nicht) für jede Funktion des Profils `tagesbericht_traeger_am(funktion, datum)` von D1 (`20261125200000`) auf: `zu_vertreten` = D1 nennt **dieses** Profil als Vertretung des Tages (Titulare abwesend — Status, Abwesenheitsfenster, inaktiv —, Rang, „Kann nicht“, Wochenende und Feiertage RP inklusive); eine Funktion, die für D1 nicht in Kraft ist, zählt nicht. `tagesbericht_traeger_am` wird hier aufgerufen, nie definiert (Korrektur 65a4). Ohne D1 bricht die Migration mit `P0001` ab. Das alte Provisorium (Lesen der `tagesbericht_zuordnungen`) lebt nur noch im Banc, als Mutant. Client: `traegerAm.js` bleibt bis D2 das Provisorium (STUB D). „Funktion heute nicht besetzt“ beim Senden prüft weiter nur eine gültige Zuordnung mit aktivem Konto.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- Alle fünf RPC lehnen ab (`42501` „Aufträge sind ausgeschaltet“); nichts wird gelesen oder geschrieben; keine Aufgabe entsteht.
- „Mein Tagesbericht“ und „Tagesberichte Team“ wie gestern (gleiche Bytes / dieselben Objekte, Banc `auftrag-ansichten`).

## AN (`"an"`, und `tagesbericht:modul` = `"an"`, und `e18_01` scharf)

- **Leitung** (`sonder.vollzugriff`, bestehendes Recht — GF, Administrator): Reiter „Aufträge“ — Funktion, Abteilung der Funktion (einmal gesetzt, gemerkt), Titel, Frist (Tag + Uhrzeit, Pflicht), Beschreibung; „Heute: der Titular / die Vertretung / nicht besetzt“ (nie ein Abwesenheitsgrund); Kachel **je Funktion** (offen, ohne Quittung, überfällig, übernommen — nie je Person); Liste mit Empfang (Rolle und Datum).
- **Büro**: im Tag von „Mein Tagesbericht“ der Block „Aufträge“ — nur Aufträge an die eigenen Funktionen: Titular immer; Vertretung, wenn alle Titulare an dem Tag abwesend sind (urlaub/krank/frei, wie Stufe A, ohne Grund), oder 4 h nach dem Senden ohne Quittung; Label „Vertretung“. „Übernehmen“ (nur heute) = Quittung, danach Träger + „in Bearbeitung“ in der Aufgabe. „Erledigt melden“, Prüfen, Unzureichend, Zurückziehen: im bestehenden Aufgaben-Zyklus (Meine Aufgaben / Koordination).
- **Die 4-Stunden-Regel ist Uhrzeit, nicht Arbeitszeit.** Gezählt werden 4 Stunden Uhrzeit ab dem Senden (`erstellt_am + 4 h`, Serveruhr; `tagesbericht_auftrag_quittung_stunden()` = 4 = `QUITTUNG_STUNDEN` im Client, Banc ⑪). Ein „gleicher Arbeitstag“ wird **nicht** modelliert: kein Kalender, keine Feiertage, keine Dienstzeiten, keine Wochenenden. Folge: ein Auftrag, der um 17:00 gesendet wird, ist ab 21:00 für die Vertretung sichtbar; einer vom Freitagabend am selben Abend. Die Vertretung sieht ihn dann im Tag, an dem sie „Mein Tagesbericht“ öffnet (Fenster 60 Tage); „Übernehmen“ bleibt auf heute beschränkt. Soll später „Arbeitsstunden“ gelten, ist das eine neue Entscheidung (neue Migration, die die Funktion ersetzt), keine Auslegung dieser.
- Abgelehnt (benannt): Funktion unbekannt / archiviert; ohne Abteilung; ohne Frist; Frist in der Vergangenheit; Frist > 1 Jahr; Funktion heute nicht besetzt; Auftrag-ID schon vergeben (`22023`); Büro gibt Auftrag (`42501`); nicht sichtbar für den Übernehmenden (`42501`); schon übernommen (`PT409`, HTTP 409, nie wiederholt — Hausregel 20261021225500; der Client zeigt ihn als Konflikt).
- **Lohn: kein Bezug.** Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund oder Stundenzettel wird gelesen oder geschrieben.
- **Kein neues Recht**, kein Eintrag in `role_permissions`; keine Zeile in `event_log` oder `app_state` durch den Server (die Aufgabe schreibt der Client über die bestehende Pforte, mit ihrem bestehenden Verlauf und ihrer bestehenden Glocke `dispo:<Abteilung>`).

## Auskunft (Art. 15 / 20) — Migration `20261125340000` (Nummer VORGESCHLAGEN, M8 bestätigt sie)

Entscheidung des Eigentümers: die Quittungen von G1 stehen **in der einen Auskunft** `tagesbericht_auskunft`. Weil A+3 (`20261125310000`) und D4 (`20261125320000`) diese Funktion neu setzen, liegt die Zusammenführung in einer **eigenen Migration nach D4**: `supabase/migrations/20261125340000_tagesbericht_auftrag_auskunft.sql`. **Die Nummer 340000 ist ein Vorschlag**; M8 bestätigt oder vergibt sie (die Datei hängt nur davon ab, nach 320000 zu liegen).
- Körper von D4 **Wort für Wort**, mit einer einzigen Einfügung im Überblick (`p_jahr` null): `auftrag_quittungen` = die eigenen „Übernehmen“: `auftrag_id`, `funktion_id`, `funktion`, `rolle` (Abteilung des Auftrags), `art` (haupt / vertretung), `datum`, `am`, `frist`. **Nie** der `grund` (er verriete die Abwesenheit eines Dritten), nie wer gesendet hat, nie das Profil eines anderen.
- Ohne Quittung: das JSON von D4 **bitgenau**; das Jahres-Detail ändert sich nie.
- Garde `P0001`: ohne D4 oder ohne G1 wird nichts gesetzt. Inverse: der Körper von D4 **bytegenau** (md5 des `prosrc` gleich).
- `tagesbericht_auftrag_auskunft()` von G1 (unter dem Schlüssel) bleibt bestehen.
- **Wo die Person ihre Quittungen sieht** (k97p R2): in „Meine Daten“ (Abschnitt „Aufträge“ des Überblicks: Tag, Funktion, „Vertretung“, Frist, Auftrag `tba-…`; nie Abteilung, Absender oder `grund`) **und in der Datei**: „Überblick als Datei herunterladen“ speichert den Überblick (`p_jahr` null) genau so, wie der Server ihn liefert — also mit `auftrag_quittungen` — als `tagesbericht-meine-daten-ueberblick.json`. Die Jahresdatei („Als Datei herunterladen“ je Jahr, `tagesbericht-meine-daten-<Jahr>.json`) bleibt das Jahres-JSON, bytegenau wie bisher, und enthält keine Quittungen.

## Beweise

- `src/modules/tagesbericht/__tests__/auftrag-pglite.test.js` — ⓪ ohne Migration 42883 / ohne Schlüssel 42501; ① anon, Mitarbeiter, inaktiv 42501; ② Abteilung; ③ e18_01 nicht scharf 42501, benannte Ablehnungen 22023, Entstehen, Wiederholung; ③bis nach dem Senden identifiziert keine Spalte von `tagesbericht_auftraege` den Absender (Entscheidung der Eigentümerin R-c: keine Absender-uuid gespeichert); ④ Lesen (Leitung, Titular, Vertretung nicht vor 4 h, Fremde nichts, Datum außerhalb 22023); ⓪ ohne D1 `P0001`, nichts gesetzt, D1 als Fixture (md5 `9cb200f70358`); ⑤ ohne Quittung; ⑥ vertretung_aktiv ohne Status, nur die von D1 genannte Vertretung; ⑥bis nach D1: Abwesenheitsfenster, Rang, „Kann nicht“, Mutant = altes Provisorium (rot); ⑦ Übernehmen (42501, haupt, Wiederholung, „Schon übernommen“ → PT409, Vertretung), ⑦bis keine Funktion von 20261125260000 enthält 40001 (Text + prosrc, Mutation rot); ⑧ Auskunft; ⑨ `event_log` / `app_state` unverändert; ⑩ Tabellen und interne Funktionen direkt 42501, EXECUTE, RLS, Text der Migration (D1 aufgerufen, nie definiert; Garde vorn); ⑩bis „Nie löschen“, außer dem Löschlauf Q5 (`20261125370000`) für `tagesbericht_auftrag_empfang`: service_role nur SELECT, INSERT, UPDATE; ⑪ 4 h = `QUITTUNG_STUNDEN`; ⑫ Hin / Rück / Wieder-hin.
- `src/modules/tagesbericht/__tests__/auftrag-auskunft-pglite.test.js` — Kette D1, B, E, A+3, D4 als Fixtures (md5 gepinnt): ⓪ ohne D4 / ohne G1 `P0001`; ① ohne Quittung = D4 bitgenau (Überblick und Jahr); ② mit: + `auftrag_quittungen`, nie `grund`, nie ein Profil; ③ Text = Block von D4 + nur die Einfügung, Rechte; ④ Hin / Rück (D4 bytegenau) / Wieder-hin.
- `auftrag.test.js` (Regeln, STUB D, Geste in zwei Schritten), `auftrag-ansichten.test.jsx` (AUS = gleiche Bytes), `auftrag-bloecke.test.jsx` (Verhalten der Bildschirme; k97p R1 Lesefehler → Senden gesperrt mit Grund und „Erneut laden“, NIT 1 kein Widerspruch zwischen Speichern und Neulesen), `meine-daten.test.jsx` (Abschnitt „Aufträge“ in „Meine Daten“: Tag, Funktion, Vertretung, Frist, Referenz, nie uuid oder Abteilung; ohne Quittung nichts; „Überblick als Datei herunterladen“ = Überblick unverändert, mit `auftrag_quittungen`), `styles.test.js` ⑪ (§26, 44 px, 4,5:1 hell und dunkel).

## Vor dem Einschalten (M8, in dieser Reihenfolge)

1. Durchsicht M8.ersatz-m3 (Migration, Inverse, Bildschirme).
2. Code in Produktion; D1 (`20261125200000`) ist gesetzt; Migration `20261125260000` auf Staging, dann Produktion (der Schlüssel bleibt AUS). Nach D4 (`20261125320000`): `20261125340000` (Nummer von M8 bestätigt).
3. **M8 stellt die Pforte `e18_01` scharf** (Fiche `docs/schalter/koordination-aufgaben-garde.md`, eigene Entscheidung, eigene Sonde) — Voraussetzung, sonst lehnt `tagesbericht_auftrag_anlegen` ab.
   Bekannte Grenze bei scharfer Pforte: „Erledigt melden“ darf nur die Abteilung der Aufgabe (`besitzerRolle`) oder der Geber. Eine Vertretung aus einer **anderen** Abteilung kann den Auftrag übernehmen, aber nicht „erledigt“ melden — die GF wählt die Abteilung der Funktion so, dass Titular und Vertretungen ihr angehören, oder prüft selbst.
4. Die GF ordnet jeder Funktion, die Aufträge erhalten soll, eine Abteilung zu (Reiter „Aufträge“).
5. Server: `tagesbericht_auftrag_traeger` ruft bereits D1 auf (G1 r2). Mit D2: `traegerAm.js` (Client-Provisorium) durch die Datei von D2 ersetzen — die RPC bleiben.
6. Schalter EIN:

```sql
update public.app_config set value = value || '{"tagesbericht:auftrag":"an"}'::jsonb where key = 'read_from';
```

7. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf `"an"`.
8. Beobachtung: PostgREST `tagesbericht_auftrag_*`, `tagesbericht_auftraege_lesen`: 200 gut; 42501 Recht / AUS / e18_01; 22023 Eingabe; 409 (PT409) schon übernommen.

## Rückweg — Wert `"aus"`, nie ein Löschen

```sql
update public.app_config set value = value || '{"tagesbericht:auftrag":"aus"}'::jsonb where key = 'read_from';
```

Die entstandenen Aufgaben bleiben Aufgaben (Meine Aufgaben, Koordination), die Tabellen behalten ihre Zeilen. Inverse nur auf Anordnung von M8: die elf Funktionen fallen, die Tabellen bleiben; die Pforte `e18_01` wird nicht berührt.
