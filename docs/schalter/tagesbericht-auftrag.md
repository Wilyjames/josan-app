# tagesbericht:auftrag

**Schlüssel:** `app_config.read_from["tagesbericht:auftrag"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server, G1: `public.tagesbericht_auftrag_an()` (Migration `supabase/migrations/20261125260000_tagesbericht_auftrag.sql`), über `public.tagesbericht_auftrag_konto()` von jeder Auftrags-RPC gelesen: `tagesbericht_auftrag_abteilung_setzen`, `tagesbericht_auftrag_anlegen`, `tagesbericht_auftraege_lesen`, `tagesbericht_auftrag_uebernehmen`, `tagesbericht_auftrag_auskunft`.
- Client: `src/modules/tagesbericht/schalter.js` (`tagesberichtAuftragAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:auftrag")`), gelesen von `components/MeinTagesbericht.jsx` (Block „Aufträge“ im Tag) und `components/TagesberichteTeam.jsx` (Reiter „Aufträge“).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json` (prod / staging `null`).
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125260000_tagesbericht_auftrag_inverse.sql`.
**Vertrag für den Client:** `docs/tagesbericht/VERTRAG-STUFE-A.md` §2 quater.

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
- „Wer trägt die Funktion heute“: **STUB D** (`tagesbericht_auftrag_traeger(uuid, date)` serverseitig, `traegerAm(funktionId, datum, welt)` in `src/modules/tagesbericht/traegerAm.js`), liest `tagesbericht_zuordnungen` haupt / vertretung wie die Stufe A. `tagesbericht_traeger_am` wird weder definiert noch aufgerufen (Korrektur 65a4).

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

## Beweise

- `src/modules/tagesbericht/__tests__/auftrag-pglite.test.js` — ⓪ ohne Migration 42883 / ohne Schlüssel 42501; ① anon, Mitarbeiter, inaktiv 42501; ② Abteilung; ③ e18_01 nicht scharf 42501, benannte Ablehnungen 22023, Entstehen, Wiederholung; ④ Lesen (Leitung, Titular, Vertretung nicht vor 4 h, Fremde nichts, Datum außerhalb 22023); ⑤ ohne Quittung; ⑥ vertretung_aktiv ohne Status; ⑦ Übernehmen (42501, haupt, Wiederholung, „Schon übernommen“ → PT409, Vertretung), ⑦bis keine Funktion von 20261125260000 enthält 40001 (Text + prosrc, Mutation rot); ⑧ Auskunft; ⑨ `event_log` / `app_state` unverändert; ⑩ Tabellen und interne Funktionen direkt 42501, EXECUTE, RLS, Text der Migration; ⑪ 4 h = `QUITTUNG_STUNDEN`; ⑫ Hin / Rück / Wieder-hin.
- `auftrag.test.js` (Regeln, STUB D, Geste in zwei Schritten), `auftrag-ansichten.test.jsx` (AUS = gleiche Bytes), `auftrag-bloecke.test.jsx` (Verhalten der Bildschirme), `styles.test.js` ⑪ (§26, 44 px, 4,5:1 hell und dunkel).

## Vor dem Einschalten (M8, in dieser Reihenfolge)

1. Durchsicht M8.ersatz-m3 (Migration, Inverse, Bildschirme).
2. Code in Produktion; Migration `20261125260000` auf Staging, dann Produktion (der Schlüssel bleibt AUS).
3. **M8 stellt die Pforte `e18_01` scharf** (Fiche `docs/schalter/koordination-aufgaben-garde.md`, eigene Entscheidung, eigene Sonde) — Voraussetzung, sonst lehnt `tagesbericht_auftrag_anlegen` ab.
   Bekannte Grenze bei scharfer Pforte: „Erledigt melden“ darf nur die Abteilung der Aufgabe (`besitzerRolle`) oder der Geber. Eine Vertretung aus einer **anderen** Abteilung kann den Auftrag übernehmen, aber nicht „erledigt“ melden — die GF wählt die Abteilung der Funktion so, dass Titular und Vertretungen ihr angehören, oder prüft selbst.
4. Die GF ordnet jeder Funktion, die Aufträge erhalten soll, eine Abteilung zu (Reiter „Aufträge“).
5. Wenn D1 (`20261125200000`, `tagesbericht_traeger_am`) gesetzt ist: M8.ctrl ersetzt den Körper von `tagesbericht_auftrag_traeger` durch einen Aufruf von D1 (gleiche Form: `funktion_id, art, zu_vertreten`) und `traegerAm.js` durch die Datei von D2 — die RPC bleiben.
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
