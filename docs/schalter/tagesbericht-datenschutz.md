# tagesbericht:datenschutz

**Schlüssel:** `app_config.read_from["tagesbericht:datenschutz"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Die Datenschutz-RPC wirken nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server, A+1a: `public.tagesbericht_datenschutz_an()` (Migration `supabase/migrations/20261125100000_tagesbericht_datenschutz.sql`), über `public.tagesbericht_datenschutz_konto()` von jeder Datenschutz-RPC gelesen: `tagesbericht_hinweis_lesen`, `tagesbericht_hinweis_bestaetigen`, `tagesbericht_auskunft`, `tagesbericht_text_schwaerzen`.
- **Nicht** A+1b: seit A+1c (Durchsicht TB.2 von `34f37f969b`) liest `public.tagesbericht_aufbewahrung_purgen` (`20261125110000`) diesen Schlüssel NICHT mehr; der echte Löschlauf hat seinen eigenen Schlüssel `tagesbericht:aufbewahrung_loeschen` (`docs/schalter/tagesbericht-aufbewahrung-loeschen.md`). Einschalten von A+1a macht keine Löschung möglich.
- Client (A+2, später): `src/modules/tagesbericht/schalter.js` (`tagesberichtDatenschutzAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:datenschutz")`).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json` (der Schlüssel wird von einer Migration gelesen).
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125100000_tagesbericht_datenschutz_inverse.sql`.
**Vertrag für den Client:** `docs/tagesbericht/VERTRAG-STUFE-A.md` §2 ter.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Bei der Setzung bleibt er AUS.** `ETAT-CIBLE.json` steht auf `null` (= AUS, Schlüssel fehlt); setzt M8 bei der Setzung ausdrücklich `"aus"`, wird die Zeile im selben Zug auf `"aus"` gestellt.
- **Einschaltwert `"an"`** — erst wenn die Geschäftsführung die Lücken des Datenschutzhinweises (Art. 13) gefüllt hat: Verantwortlicher, KI-Dienstleister und Vertrag nach Art. 28, Prüfung der Rechtsgrundlagen, Unterschrift (Entscheid TB.2 Nr. 4, an den Inhaber weitergegeben). Vorher nicht.
- Zwei Migrationen, **getrennt gesetzt** von M8 (zuerst Staging), durchgesehen von M8.ersatz-m3: A+1a (`20261125100000`, dieser Schlüssel) und A+1b (`20261125110000`, Ausnahme zu „nie DELETE“, eigener Schlüssel `tagesbericht:aufbewahrung_loeschen`).

## Warum

Entscheid §0 Q1 / Q5 / Q7 des Inhabers: Information nach Art. 13 beim ersten Öffnen von „Mein Tagesbericht“, Auskunft (Art. 15) mit Download (Art. 20), Schwärzen (Art. 17), Aufbewahrung „Ende des Jahres + 3 Jahre“ mit echter Löschung danach. Ein eigener Schalter, damit diese Gesten unabhängig vom Modul ein- und ausgeschaltet werden können, ohne Deploy.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- `tagesbericht_hinweis_lesen`, `tagesbericht_hinweis_bestaetigen`, `tagesbericht_auskunft`, `tagesbericht_text_schwaerzen` lehnen ab (`42501` „Datenschutz-Funktionen sind ausgeschaltet“); nichts wird gelesen oder geschrieben.
- Client (A+2): „Mein Tagesbericht“ wie gestern (Knopf „Wer liest meinen Bericht?“), kein Hinweis, kein „Meine Daten“, kein „Schwärzen“.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Datenschutzhinweis** (Fassung 1, `HINWEIS_FASSUNG`): Karte beim ersten Öffnen, „Verstanden“ = `tagesbericht_hinweis_bestaetigen(1)`; danach jederzeit lesbar. Information, keine Einwilligung: die Eingabe ist nie gesperrt.
- **Meine Daten** (`tagesbericht_auskunft`): immer nur die eigene Person — Zusammenfassung (Person, Funktionen auch archiviert, Jahre, Erinnerungen ohne Absender), dann je Jahr alle Tage mit Einträgen, Änderungsvermerken (`korrekturen`) und archivierten Tagen; „Als Datei herunterladen“ = genau dieses JSON.
- **Schwärzen** (`tagesbericht_text_schwaerzen`): die Person schwärzt ihren eigenen Text oder den Verlauf ihres Tages (frühere Status- und Zeitangaben); die Leitung (`sonder.vollzugriff`, bestehendes Recht) schwärzt einen Text einer anderen Person. Der Vermerk `{ art:"geschwaerzt", durch:"selbst"|"leitung" }` bleibt — nie eine Kennung, nie ein Textinhalt.
- **Aufbewahrung** (A+1b): hängt NICHT an diesem Schlüssel — siehe `docs/schalter/tagesbericht-aufbewahrung-loeschen.md` (nur `service_role`, nie ein Bildschirm; Tage des Jahres J bis 31.12.(J+3); erste fällige Zeilen: 01.01.2030).
- **Lohn: kein Bezug.** Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund oder Stundenzettel wird gelesen oder geschrieben.
- **Kein neues Recht**, kein Eintrag in `role_permissions`; keine Zeile in `event_log` oder `app_state`.

## Beweise

- `src/modules/tagesbericht/__tests__/datenschutz-pglite.test.js` — ⓪ ohne Schlüssel / ohne Modul 42501, ① anon / Mitarbeiter / inaktiv 42501, ② Hinweis (Fassung, Wiederholung, Zeile ohne Nebenwirkung), ③ Auskunft (nur soi, kein `von_profil`, kein `geaendert_von`, Jahre 1999 / Zukunft 22023), ④ Schwärzen (soi, Leitung, Version 40001, Feld 22023, leer 22023, Verlauf, keine Textinhalte und keine Kennung in `korrekturen`), ⑤ `event_log` / `app_state` unverändert, ⑥ Tabellen und interne Funktionen direkt 42501, ⑦ Hin / Rück / Wieder-hin.
- `src/modules/tagesbericht/__tests__/aufbewahrung-pglite.test.js` — ⓓbis: `tagesbericht:datenschutz = an` allein öffnet den echten Löschlauf NICHT (42501); die übrigen Fälle in `docs/schalter/tagesbericht-aufbewahrung-loeschen.md`.

## Vor dem Einschalten

1. Durchsicht M8.ersatz-m3 (A+1a; A+1b getrennt, mit eigenem Schlüssel und eigener Fiche).
2. Die Geschäftsführung füllt die Lücken des Hinweistextes (Art. 13) und unterschreibt; VVT: Sicherungen der Datenbank löschen nicht sofort.
3. Code in Produktion (A+2); A+1a `20261125100000` auf Staging, dann Produktion. (A+1b `20261125110000`: getrennt, siehe seine Fiche.)
4. Schalter EIN:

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
- **Keine Daten werden entfernt**: `hinweis_fassung` / `hinweis_am` bleiben. Was geschwärzt wurde, kommt nicht zurück (das ist der Zweck). Der Löschlauf A+1b hängt nicht an diesem Schlüssel.

## A+3 — DSGVO der Stufen (`20261125310000`, kein neuer Schlüssel)

- `tagesbericht_auskunft` zeigt zusätzlich, jeweils **nur unter dem Schlüssel der Stufe**: Rückmeldungen, Antworten,
  Stellungnahmen, „Braucht GF“, Weitergaben, gelesene Fäden (`tagesbericht:dialog`); eigene Entwicklungsziele und eigene
  Messpunkt-Notizen, im Jahr „Bezug zu Ziel“ und „Hindernis“ (`tagesbericht:ziele`); Abwesenheitsfenster, „Kann nicht
  vertreten“, Rang (`tagesbericht:vertretung`). Ohne diese Schlüssel: genau die Auskunft von A+1a.
- `tagesbericht_stufen_schwaerzen(objekt, id, feld, version)`: eigene Texte (die Person), alle Texte (Leitung); Text wird
  „— geschwärzt —“, Vermerk nur mit Rolle; veraltete Version → PT409 (neu laden), nie 40001.
- Beobachtung: PostgREST `tagesbericht_stufen_schwaerzen`: 200 gut; 42501 Recht / AUS; 22023 nichts zu schwärzen; 409 neu laden.
- Rückweg: Stufen-Schlüssel auf `"aus"` (Auskunft ohne Stufen, Schwärzen der Stufen 42501). Geschwärztes kommt nicht zurück.
