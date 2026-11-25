# tagesbericht:datenschutz

**Schlüssel:** `app_config.read_from["tagesbericht:datenschutz"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Die Datenschutz-RPC wirken nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server, A+1a: `public.tagesbericht_datenschutz_an()` (Migration `supabase/migrations/20261125100000_tagesbericht_datenschutz.sql`), über `public.tagesbericht_datenschutz_konto()` von jeder Datenschutz-RPC gelesen: `tagesbericht_hinweis_lesen`, `tagesbericht_hinweis_bestaetigen`, `tagesbericht_auskunft`, `tagesbericht_text_schwaerzen`.
- **Nicht** A+1b: seit A+1c (Durchsicht TB.2 von `34f37f969b`) liest `public.tagesbericht_aufbewahrung_purgen` (`20261125110000`) diesen Schlüssel NICHT mehr; der echte Löschlauf hat seinen eigenen Schlüssel `tagesbericht:aufbewahrung_loeschen` (`docs/schalter/tagesbericht-aufbewahrung-loeschen.md`). Einschalten von A+1a macht keine Löschung möglich.
- Client (A+2, später): `src/modules/tagesbericht/schalter.js` (`tagesberichtDatenschutzAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:datenschutz")`).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json` (der Schlüssel wird von einer Migration gelesen).
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125100000_tagesbericht_datenschutz_inverse.sql`.
**Vertrag für den Client:** `docs/tagesbericht/VERTRAG-STUFE-A.md` §2 ter und §2 quinquies (Angaben, A+2b).
**Angaben des Hinweises (A+2b):** Migration `supabase/migrations/20261125330000_tagesbericht_hinweis_angaben.sql`, Rückweg `supabase/rollback/20261125330000_tagesbericht_hinweis_angaben_inverse.sql` — liest diesen Schlüssel NICHT (nur `tagesbericht:modul`), siehe „Die Angaben füllt die Geschäftsführung“.

Clé tagesbericht:datenschutz : à allumer seulement après Art. 13 vollständig.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Bei der Setzung bleibt er AUS.** `ETAT-CIBLE.json` steht auf `null` (= AUS, Schlüssel fehlt); setzt M8 bei der Setzung ausdrücklich `"aus"`, wird die Zeile im selben Zug auf `"aus"` gestellt.
- **Einschaltwert `"an"`** — erst wenn die Geschäftsführung die Lücken des Datenschutzhinweises (Art. 13) gefüllt hat: Verantwortlicher, KI-Dienstleister und Vertrag nach Art. 28, Prüfung der Rechtsgrundlagen, Unterschrift (Entscheid TB.2 Nr. 4, an den Inhaber weitergegeben). Vorher nicht. Seit A+2b füllt sie diese Lücken **in der App** (Entscheid des Inhabers 24.11 / 25.11), siehe unten.
- Zwei Migrationen, **getrennt gesetzt** von M8 (zuerst Staging), durchgesehen von M8.ersatz-m3: A+1a (`20261125100000`, dieser Schlüssel) und A+1b (`20261125110000`, Ausnahme zu „nie DELETE“, eigener Schlüssel `tagesbericht:aufbewahrung_loeschen`).

## Warum

Entscheid §0 Q1 / Q5 / Q7 des Inhabers: Information nach Art. 13 beim ersten Öffnen von „Mein Tagesbericht“, Auskunft (Art. 15) mit Download (Art. 20), Schwärzen (Art. 17), Aufbewahrung „Ende des Jahres + 3 Jahre“ mit echter Löschung danach. Ein eigener Schalter, damit diese Gesten unabhängig vom Modul ein- und ausgeschaltet werden können, ohne Deploy.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- `tagesbericht_hinweis_lesen`, `tagesbericht_hinweis_bestaetigen`, `tagesbericht_auskunft`, `tagesbericht_text_schwaerzen` lehnen ab (`42501` „Datenschutz-Funktionen sind ausgeschaltet“); nichts wird gelesen oder geschrieben.
- Client (A+2): „Mein Tagesbericht“ wie gestern (Knopf „Wer liest meinen Bericht?“), kein Hinweis, kein „Meine Daten“, kein „Schwärzen“.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Datenschutzhinweis** (Fassung vom Server: `tagesbericht_hinweis_fassung()` liest seit A+2b `tagesbericht_hinweis_angaben.fassung`, ohne Zeile 1 = `HINWEIS_FASSUNG`, nur noch der Vorgabewert): Karte beim ersten Öffnen, mit den Angaben der Geschäftsführung an Stelle der Lücken (ein leeres Feld behält seine Lücke „[… von der Geschäftsführung einzutragen]“); „Verstanden“ = `tagesbericht_hinweis_bestaetigen(<gültige Fassung>)`; danach jederzeit lesbar. Ändert die Geschäftsführung den vollständigen Text, steigt die Fassung und die Karte kommt bei allen wieder. Information, keine Einwilligung: die Eingabe ist nie gesperrt.
- **Meine Daten** (`tagesbericht_auskunft`): immer nur die eigene Person — Zusammenfassung (Person, Funktionen auch archiviert, Jahre, Erinnerungen ohne Absender), dann je Jahr alle Tage mit Einträgen, Änderungsvermerken (`korrekturen`) und archivierten Tagen; „Als Datei herunterladen“ = genau dieses JSON (je Jahr); „Überblick als Datei herunterladen“ = genau das JSON der Zusammenfassung (mit den Abschnitten der Stufen und den Auftrags-Quittungen, falls vorhanden).
- **Schwärzen** (`tagesbericht_text_schwaerzen`): die Person schwärzt ihren eigenen Text oder den Verlauf ihres Tages (frühere Status- und Zeitangaben); die Leitung (`sonder.vollzugriff`, bestehendes Recht) schwärzt einen Text einer anderen Person. Der Vermerk `{ art:"geschwaerzt", durch:"selbst"|"leitung" }` bleibt — nie eine Kennung, nie ein Textinhalt.
- **Aufbewahrung** (A+1b): hängt NICHT an diesem Schlüssel — siehe `docs/schalter/tagesbericht-aufbewahrung-loeschen.md` (nur `service_role`, nie ein Bildschirm; Tage des Jahres J bis 31.12.(J+3); erste fällige Zeilen: 01.01.2030).
- **Lohn: kein Bezug.** Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund oder Stundenzettel wird gelesen oder geschrieben.
- **Kein neues Recht**, kein Eintrag in `role_permissions`; keine Zeile in `event_log` oder `app_state`.

## Beweise

- `src/modules/tagesbericht/__tests__/datenschutz-pglite.test.js` — ⓪ ohne Schlüssel / ohne Modul 42501, ① anon / Mitarbeiter / inaktiv 42501, ② Hinweis (Fassung, Wiederholung, Zeile ohne Nebenwirkung), ③ Auskunft (nur soi, kein `von_profil`, kein `geaendert_von`, Jahre 1999 / Zukunft 22023), ④ Schwärzen (soi, Leitung, Version 40001, Feld 22023, leer 22023, Verlauf, keine Textinhalte und keine Kennung in `korrekturen`), ⑤ `event_log` / `app_state` unverändert, ⑥ Tabellen und interne Funktionen direkt 42501, ⑦ Hin / Rück / Wieder-hin.
- `src/modules/tagesbericht/__tests__/hinweis-angaben-pglite.test.js` (A+2b) — ⓪ ohne Migration, ① anon / Mitarbeiter / inaktiv 42501, ② ohne Modul 42501, ③ mit `tagesbericht:datenschutz` AUS lesen und schreiben möglich, ④ Büro / Teamleiter schreiben 42501, ⑤ Eingaben 22023, ⑥ PT409, ⑦ identische Wiederholung, ⑧ Fassung erst nach vollständig (r2: „Verstanden“ bei unvollständigem Text 22023), ⑧bis gültige Fassung = Paar (Datenbank, Textversion), ⑨ korrekturen mit altem Wert, ⑩ event_log / app_state / Rechte, ⑪ Hin / Rück / Wieder-hin; `hinweis-angaben.test.jsx` (Editor, Hinweis mit den Werten).
- `src/modules/tagesbericht/__tests__/aufbewahrung-pglite.test.js` — ⓓbis: `tagesbericht:datenschutz = an` allein öffnet den echten Löschlauf NICHT (42501); die übrigen Fälle in `docs/schalter/tagesbericht-aufbewahrung-loeschen.md`.

## Die Angaben füllt die Geschäftsführung (A+2b, `20261125330000`)

Die Lücken des Hinweistextes sind keine Konstanten des Codes mehr: die Geschäftsführung trägt sie in der App ein.

- **Wo:** „Tagesberichte Team“ → Reiter **Stamm** → Abschnitt „Datenschutzhinweis · Angaben der Geschäftsführung (Art. 13 DSGVO)“ (`src/modules/tagesbericht/components/HinweisAngaben.jsx`). Sichtbar für die Leitung (`sonder.vollzugriff`, bestehendes Recht), **nur mit dem eigenen Schlüssel `tagesbericht:datenschutz_angaben` = `"an"`** (r5, Urteil TB.2, Konzept v7; `docs/schalter/tagesbericht-datenschutz_angaben.md`) — dieser Schlüssel hier (`tagesbericht:datenschutz`) bleibt dafür AUS: die Angaben werden VOR dem Einschalten gefüllt. Reihenfolge: `datenschutz_angaben` an → Eingabe → Sonde `vollstaendig = true` → `datenschutz` an.
- **Felder** (eine Zeile je Feld, kein HTML; leer = die Lücke bleibt sichtbar): Verantwortlicher (Unternehmen, Anschrift; ≤ 300) · Kontakt für Datenschutzfragen (≤ 200) · KI-Dienstleister und Vertrag nach Art. 28 DSGVO (≤ 500) · Prüfung der Rechtsgrundlagen (Vermerk, ≤ 300) · Unterschrift der Geschäftsführung (≤ 200) · Datum der Unterschrift (01.01.2026 bis heute).
- **Anzeige:** „Art. 13 vollständig“ oder „noch offen: …“ (die leeren Felder); „Vorschau“ zeigt den Text so, wie ihn jeder lesen wird. Der Satz „Die Datenschutz-Information wird erst angezeigt, wenn alle Angaben vollständig sind und der Datenschutzhinweis eingeschaltet ist.“ steht im Abschnitt.
- **Wer schreibt (r2, Befund 2 des Urteils k97p, von TB.2 entschieden):** die Leitung (`sonder.vollzugriff`, bestehendes Recht) — die Geschäftsführung **und die Administration**, dieselbe Regel wie beim Stamm. Die **„Unterschrift der Geschäftsführung“ bleibt Sache der Geschäftsführung**: speichert die Administration die Angaben, unterschreibt trotzdem die Geschäftsführung. Der Bildschirm sagt es im Klartext unter dem Feld: „Unterschreiben muss die Geschäftsführung selbst — auch wenn die Administration die Angaben speichert.“
- **Sperre „Angaben vollständig“ (r2, Befund 1):** solange nicht alle sechs Angaben gefüllt sind, erscheint die Karte **nicht**, auch wenn dieser Schlüssel AN ist: jede Person behält das alte Feld „Wer liest meinen Bericht?“, Byte für Byte wie bei Schlüssel AUS (`DatenschutzTor`, Feld `vollstaendig` von `tagesbericht_hinweis_angaben_lesen()`). Der Server lehnt „Verstanden“ bei unvollständigem Text ab (22023 „Der Datenschutzhinweis ist noch nicht vollständig“).
- **Gültige Fassung = das Paar (r2, Befund 3):** (`fassung` in der Datenbank, Textversion im Code = `HINWEIS_TEXT_FASSUNG` in `konstanten.js` = `tagesbericht_hinweis_textfassung()`). Steigt eines von beiden, kommt die Karte bei allen wieder. „Verstanden“ = `tagesbericht_hinweis_bestaetigen(p_fassung, p_textfassung)` speichert das Paar (`tagesbericht_personen.hinweis_fassung`, `.hinweis_textfassung`). Ein künftiges Los, das den Text ergänzt (z. B. der Satz zu G2, Entscheid Nr. 6 des Inhabers), erhöht die Textversion: im selben Los `HINWEIS_TEXT_FASSUNG` **und** eine Migration, die `tagesbericht_hinweis_textfassung()` auf denselben Wert setzt. **Reihenfolge (r3, Befund A3 des Urteils k97p): erst den Client ausliefern, dann die Text-Migration setzen** — und zwar unmittelbar danach. Wird die Migration zuerst gesetzt, ist die Karte bei allen fällig, aber „Verstanden“ des alten Clients schickt die alte Textversion und wird bis zur Auslieferung mit 22023 abgelehnt. Auch in der umgekehrten Reihenfolge bleibt ein kurzes Fenster (neuer Client, Server noch alte Textversion → 22023); es endet mit dem Setzen der Migration. Kein Code dafür (Entscheid TB.2).
- **Aufruf mit einem Parameter (r3, Befund A1):** `tagesbericht_hinweis_bestaetigen(p_fassung)` stammt von Clients vor A+2b, die den Text **mit Lücken** und ohne die Angaben zeigen. Er bestätigt **nichts** mehr: nach den 42501-Prüfungen immer 22023 „Veraltete Fassung – bitte die Seite neu laden.“ (nichts geschrieben).
- **Fassung:** solange der Text nicht vollständig war, bleibt sie (1); jede Änderung am **vollständigen** Text erhöht sie um 1 → alle bestätigen den Hinweis erneut. Alte Werte bleiben in `korrekturen` (Rolle `leitung`, nie eine Kennung).
- **Konflikt:** zwei Geräte gleichzeitig → `PT409` (HTTP 409, nie 40001) → im Abschnitt „Neu laden“. Ein identischer zweiter Klick ändert nichts.
- **Server:** `tagesbericht_hinweis_angaben_lesen()` (jedes Konto des Moduls) und `tagesbericht_hinweis_angaben_schreiben(p_felder, p_version)` (Leitung); beide lehnen bei `tagesbericht:modul` AUS ab (42501). Tabelle `tagesbericht_hinweis_angaben` (eine Zeile, RLS ohne Policy, Klasse `betrieb`, nie gelöscht).

**Reihenfolge:** ① ausfüllen (GF, in der App) → ② prüfen (GF mit „Vorschau“, „Art. 13 vollständig“; Sonde unten) → ③ M8 schaltet `tagesbericht:datenschutz` ein.

Sonde vor dem Einschalten (nur lesen, Staging zuerst):

```sql
select (verantwortlich is not null and kontakt is not null and auftragsverarbeiter is not null
        and rechtsgrundlagen is not null and freigabe is not null and freigabe_am is not null) as vollstaendig,
       version, fassung, geaendert_am
  from public.tagesbericht_hinweis_angaben;            -- keine Zeile = nichts gefüllt = NICHT einschalten
select public.tagesbericht_hinweis_fassung();          -- = fassung oben (ohne Zeile: 1)
select public.tagesbericht_hinweis_angaben_json() ->> 'vollstaendig';   -- 'true' verlangt (service_role), sonst NICHT einschalten
select public.tagesbericht_hinweis_textfassung();      -- = HINWEIS_TEXT_FASSUNG des ausgelieferten Codes
```

## Vor dem Einschalten

1. Durchsicht M8.ersatz-m3 (A+1a; A+1b getrennt, mit eigenem Schlüssel und eigener Fiche).
2. Die Geschäftsführung füllt die Lücken des Hinweistextes (Art. 13) **in der App** (siehe oben; braucht A+2b `20261125330000` und den Code von A+2b) und unterschreibt dort; „Art. 13 vollständig“; VVT: Sicherungen der Datenbank löschen nicht sofort.
3. Code in Produktion (A+2, A+2b); A+1a `20261125100000` auf Staging, dann Produktion; danach A+2b `20261125330000` (immer NACH A+1a: A+1a erneut gespielt setzt die Fassung auf 1 zurück — dann A+2b erneut spielen). (A+1b `20261125110000`: getrennt, siehe seine Fiche.)
4. Schalter EIN (erst wenn die Sonde oben `vollstaendig = true` zeigt):

```sql
update public.app_config set value = value || '{"tagesbericht:datenschutz":"an"}'::jsonb where key = 'read_from';
```

5. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf `"an"`.
6. Beobachtung: PostgREST `tagesbericht_hinweis_*`, `tagesbericht_auskunft`, `tagesbericht_text_schwaerzen`: 200 gut; 42501 Recht / AUS; 22023 Eingabe; 40001 neu laden.

## Aufbewahrung — Bedienung

Nicht mehr hier: `docs/schalter/tagesbericht-aufbewahrung-loeschen.md` (eigener Schlüssel seit A+1c).

## Rückweg — Wert `"aus"`, nie ein Löschen

```sql
update public.app_config set value = value || '{"tagesbericht:datenschutz":"aus"}'::jsonb where key = 'read_from';
```

- Wirkung: sofort am Server, im Client nach höchstens 5 Minuten.
- **Keine Daten werden entfernt**: `hinweis_fassung` / `hinweis_am` bleiben; die Angaben der Geschäftsführung (`tagesbericht_hinweis_angaben`) bleiben und bleiben in „Tagesberichte Team · Stamm“ bearbeitbar. Was geschwärzt wurde, kommt nicht zurück (das ist der Zweck). Der Löschlauf A+1b hängt nicht an diesem Schlüssel.

## A+3 — DSGVO der Stufen (`20261125310000`, kein neuer Schlüssel)

- `tagesbericht_auskunft` zeigt zusätzlich, jeweils **nur unter dem Schlüssel der Stufe**: Rückmeldungen, Antworten,
  Stellungnahmen, „Braucht GF“, Weitergaben, gelesene Fäden (`tagesbericht:dialog`); eigene Entwicklungsziele und eigene
  Messpunkt-Notizen, im Jahr „Bezug zu Ziel“ und „Hindernis“ (`tagesbericht:ziele`); Abwesenheitsfenster, „Kann nicht
  vertreten“, Rang (`tagesbericht:vertretung`). Ohne diese Schlüssel: genau die Auskunft von A+1a.
- `tagesbericht_stufen_schwaerzen(objekt, id, feld, version)`: eigene Texte (die Person), alle Texte (Leitung); Text wird
  „— geschwärzt —“, Vermerk nur mit Rolle; veraltete Version → PT409 (neu laden), nie 40001.
- Beobachtung: PostgREST `tagesbericht_stufen_schwaerzen`: 200 gut; 42501 Recht / AUS; 22023 nichts zu schwärzen; 409 neu laden.
- Rückweg: Stufen-Schlüssel auf `"aus"` (Auskunft ohne Stufen, Schwärzen der Stufen 42501). Geschwärztes kommt nicht zurück.
