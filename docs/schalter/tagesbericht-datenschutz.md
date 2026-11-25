# tagesbericht:datenschutz

**Schlüssel:** `app_config.read_from["tagesbericht:datenschutz"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Die Datenschutz-RPC wirken nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server, A+1a: `public.tagesbericht_datenschutz_an()` (Migration `supabase/migrations/20261125100000_tagesbericht_datenschutz.sql`), über `public.tagesbericht_datenschutz_konto()` von jeder Datenschutz-RPC gelesen: `tagesbericht_hinweis_lesen`, `tagesbericht_hinweis_bestaetigen`, `tagesbericht_auskunft`, `tagesbericht_text_schwaerzen`.
- Server, A+1b: `public.tagesbericht_aufbewahrung_purgen` (Migration `supabase/migrations/20261125110000_tagesbericht_aufbewahrung.sql`) liest denselben Schlüssel direkt: der **echte** Löschlauf (`p_ausfuehren => true`) nur bei `"an"`; der Probelauf (Standard) braucht ihn nicht.
- Client (A+2, später): `src/modules/tagesbericht/schalter.js` (`tagesberichtDatenschutzAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:datenschutz")`).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json` (der Schlüssel wird von beiden Migrationen gelesen).
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125100000_tagesbericht_datenschutz_inverse.sql`, `supabase/rollback/20261125110000_tagesbericht_aufbewahrung_inverse.sql`.
**Vertrag für den Client:** `docs/tagesbericht/VERTRAG-STUFE-A.md` §2 ter.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Bei der Setzung bleibt er AUS.** `ETAT-CIBLE.json` steht auf `null` (= AUS, Schlüssel fehlt); setzt M8 bei der Setzung ausdrücklich `"aus"`, wird die Zeile im selben Zug auf `"aus"` gestellt.
- **Einschaltwert `"an"`** — erst wenn die Geschäftsführung die Lücken des Datenschutzhinweises (Art. 13) gefüllt hat: Verantwortlicher, KI-Dienstleister und Vertrag nach Art. 28, Prüfung der Rechtsgrundlagen, Unterschrift (Entscheid TB.2 Nr. 4, an den Inhaber weitergegeben). Vorher nicht.
- Zwei Migrationen, **getrennt gesetzt** von M8 (zuerst Staging), durchgesehen von M8.ersatz-m3: A+1a (`20261125100000`) und A+1b (`20261125110000`, Ausnahme zu „nie DELETE“).

## Warum

Entscheid §0 Q1 / Q5 / Q7 des Inhabers: Information nach Art. 13 beim ersten Öffnen von „Mein Tagesbericht“, Auskunft (Art. 15) mit Download (Art. 20), Schwärzen (Art. 17), Aufbewahrung „Ende des Jahres + 3 Jahre“ mit echter Löschung danach. Ein eigener Schalter, damit diese Gesten unabhängig vom Modul ein- und ausgeschaltet werden können, ohne Deploy.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- `tagesbericht_hinweis_lesen`, `tagesbericht_hinweis_bestaetigen`, `tagesbericht_auskunft`, `tagesbericht_text_schwaerzen` lehnen ab (`42501` „Datenschutz-Funktionen sind ausgeschaltet“); nichts wird gelesen oder geschrieben.
- `tagesbericht_aufbewahrung_purgen(…, true)` lehnt ab (`42501` „Löschen nur mit tagesbericht:datenschutz = an“): nichts gelöscht, kein Protokoll. Der Probelauf zählt nur.
- Client (A+2): „Mein Tagesbericht“ wie gestern (Knopf „Wer liest meinen Bericht?“), kein Hinweis, kein „Meine Daten“, kein „Schwärzen“.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Datenschutzhinweis** (Fassung 1, `HINWEIS_FASSUNG`): Karte beim ersten Öffnen, „Verstanden“ = `tagesbericht_hinweis_bestaetigen(1)`; danach jederzeit lesbar. Information, keine Einwilligung: die Eingabe ist nie gesperrt.
- **Meine Daten** (`tagesbericht_auskunft`): immer nur die eigene Person — Zusammenfassung (Person, Funktionen auch archiviert, Jahre, Erinnerungen ohne Absender), dann je Jahr alle Tage mit Einträgen, Änderungsvermerken (`korrekturen`) und archivierten Tagen; „Als Datei herunterladen“ = genau dieses JSON.
- **Schwärzen** (`tagesbericht_text_schwaerzen`): die Person schwärzt ihren eigenen Text oder den Verlauf ihres Tages (frühere Status- und Zeitangaben); die Leitung (`sonder.vollzugriff`, bestehendes Recht) schwärzt einen Text einer anderen Person. Der Vermerk `{ art:"geschwaerzt", durch:"selbst"|"leitung" }` bleibt — nie eine Kennung, nie ein Textinhalt.
- **Aufbewahrung** (A+1b, nur `service_role`, nie ein Bildschirm): Tage des Jahres J (und ihre Einträge, Änderungsvermerke, auch archivierte Tage) und Erinnerungen bis 31.12.(J+3), danach gelöscht. Geschlossene Liste: `tagesbericht_eintraege`, `tagesbericht_tage`, `tagesbericht_erinnerungen` — nie die Stammdaten, `event_log`, `app_state`, Lohn, Zeit, Urlaub, Abwesenheit. Erste fällige Zeilen: 01.01.2030.
- **Lohn: kein Bezug.** Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund oder Stundenzettel wird gelesen oder geschrieben.
- **Kein neues Recht**, kein Eintrag in `role_permissions`; keine Zeile in `event_log` oder `app_state`.

## Beweise

- `src/modules/tagesbericht/__tests__/datenschutz-pglite.test.js` — ⓪ ohne Schlüssel / ohne Modul 42501, ① anon / Mitarbeiter / inaktiv 42501, ② Hinweis (Fassung, Wiederholung, Zeile ohne Nebenwirkung), ③ Auskunft (nur soi, kein `von_profil`, kein `geaendert_von`, Jahre 1999 / Zukunft 22023), ④ Schwärzen (soi, Leitung, Version 40001, Feld 22023, leer 22023, Verlauf, keine Textinhalte und keine Kennung in `korrekturen`), ⑤ `event_log` / `app_state` unverändert, ⑥ Tabellen und interne Funktionen direkt 42501, ⑦ Hin / Rück / Wieder-hin.
- `src/modules/tagesbericht/__tests__/aufbewahrung-pglite.test.js` — ⓐ nur service_role, ⓑ Probelauf als Standard, ⓒ Stichtag in der Zukunft 22023, ⓓ echter Lauf ohne Schlüssel 42501, ⓔ Fälligkeit (31.12.(J−4) gelöscht, 01.01.(J−3) bleibt), ⓔbis falsche Zählung → P0001 und alles zurück, ⓕ geschlossene Liste (jede andere Tabelle gleich gezählt, Text der Migration), ⓖ Wiederholung 0, ⓗ Hin / Rück / Wieder-hin.

## Vor dem Einschalten

1. Durchsicht M8.ersatz-m3 (beide Migrationen; A+1b: Ausnahme DELETE, geschlossene Liste, Fälligkeit, Probelauf als Standard, Schlüssel, nur service_role).
2. Die Geschäftsführung füllt die Lücken des Hinweistextes (Art. 13) und unterschreibt; VVT: Sicherungen der Datenbank löschen nicht sofort.
3. Code in Produktion (A+2); A+1a `20261125100000` auf Staging, dann Produktion; A+1b `20261125110000` getrennt, auf Staging, dann Produktion.
4. Schalter EIN:

```sql
update public.app_config set value = value || '{"tagesbericht:datenschutz":"an"}'::jsonb where key = 'read_from';
```

5. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf `"an"`.
6. Beobachtung: PostgREST `tagesbericht_hinweis_*`, `tagesbericht_auskunft`, `tagesbericht_text_schwaerzen`: 200 gut; 42501 Recht / AUS; 22023 Eingabe; 40001 neu laden.

## Aufbewahrung — Bedienung (Akt von M8, durchgesehen von M3; kein pg_cron in diesem Los)

```sql
select public.tagesbericht_aufbewahrung_purgen();               -- Probelauf: „faellig“ lesen
select public.tagesbericht_aufbewahrung_purgen(null, true);     -- echt: vorher / geloescht / nachher
select am, ausgefuehrt, zahlen from public.tagesbericht_loeschprotokoll order by am desc limit 5;
```

Beide Rückgaben (VORHER / NACHHER, nur Zahlen) gehen in den Setzungsbericht. Vor dem 01.01.2030 ist nichts fällig.

## Rückweg — Wert `"aus"`, nie ein Löschen

```sql
update public.app_config set value = value || '{"tagesbericht:datenschutz":"aus"}'::jsonb where key = 'read_from';
```

- Wirkung: sofort am Server, im Client nach höchstens 5 Minuten.
- **Keine Daten werden entfernt**: `hinweis_fassung` / `hinweis_am` bleiben, das Löschprotokoll bleibt. Was geschwärzt oder nach Ablauf gelöscht wurde, kommt nicht zurück (das ist der Zweck).
