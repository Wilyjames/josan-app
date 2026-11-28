# tagesbericht:anhang

**Schlüssel:** `app_config.read_from["tagesbericht:anhang"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server: `public.tagesbericht_anhang_an()` (Migration `supabase/migrations/20261127120000_tagesbericht_anhang.sql`), über `public.tagesbericht_anhang_konto()` (nach `tagesbericht_konto()` des Moduls) gelesen von `tagesbericht_anhang_anmelden`, `tagesbericht_anhang_bestaetigen`, `tagesbericht_anhaenge_lesen`, `tagesbericht_anhang_archivieren` und von den beiden Richtern der Storage-Policies (`tagesbericht_anhang_lesbar`, `tagesbericht_anhang_ablegbar`).
- Client: `src/modules/tagesbericht/schalter.js` (`tagesberichtAnhangAn()` = Modul **und** `tagesbericht:anhang`) → `components/AnhaengeBlock.jsx`, eingehängt von `components/TagEditor.jsx` (letzte Zelle des Tages, vor der Speichern-Leiste). Porte: `anhangRepository.js`; reine Regeln: `anhang.js`.
**Eintrag:** `docs/schalter/ETAT-CIBLE.json`.
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261127120000_tagesbericht_anhang_inverse.sql`.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- Die Migration verlangt nur die Basis des Moduls (`20261124210000`: `tagesbericht_tage`, `tagesbericht_konto`, `tagesbericht_an`, `tagesbericht_heute`). Sie ersetzt **keine** bestehende Funktion.
- **Bei der Setzung bleibt er AUS.** `ETAT-CIBLE.json` steht auf `null`.
- **Einschaltwert `"an"`** — nach Migration auf Staging, einem echten Versand auf Staging (PDF, Foto, Word), dann Produktion.

## Warum

Wunsch der Inhaberin vom 27.11.2026: „dans le Tagesbericht on doit pouvoir uploader une pièce jointe“. Eine Person hängt an IHREN Bericht des Tages eine oder mehrere Dateien (PDF, Baustellenfoto, Scan, Word, Excel); die Geschäftsführung öffnet sie in Team › Lesen.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- Alle vier RPC lehnen ab (`42501` „Anhänge sind ausgeschaltet“, oder vorher die Absage des Moduls); nichts wird gelesen oder geschrieben.
- Der Bucket `tagesbericht-anhang` bleibt zu: die Richter der Policies sagen `false` (kein Lesen, kein Ablegen).
- Keine bestehende Funktion ist berührt (`tagesbericht_lesen`, `tagesbericht_tag_schreiben`, Auskunft, Aufbewahrung: unverändert).
- Client: TagEditor, „Mein Tagesbericht“ und „Tagesberichte · Team“ wie gestern — dieselben Bytes (Bank `anhang-ansicht.test.jsx` ①, `*-aus-empreintes`), keine Anfrage.

## AN (beide Schlüssel `"an"`)

- **Mein › Tag (eigener Tag, nicht in der Zukunft, keine Abwesenheit im Voraus):** Zone „Anhänge“ unten im Tag. Knopf „Datei anhängen“ (Mehrfachauswahl; das `accept` des Feldes lässt das Telefon die Kamera anbieten). Liste mit Symbol (PDF / Bild / DOC / XLS), Name, Größe, „Öffnen“, „Entfernen“. Fortschritt je Datei (vorbereiten → senden → prüfen). Klare Absagen: „Datei zu groß — höchstens 10 MB“, „Dateityp nicht erlaubt — PDF, JPG, PNG, HEIC, DOCX oder XLSX“, „Höchstens 10 Anhänge pro Tag“, „Bitte den Tag zuerst speichern, dann Dateien anhängen“ (der Knopf ist aus, solange der Tag nie gespeichert wurde).
- **Team › Lesen › Tag (Leitung):** dieselbe Liste, nur „Öffnen“ (signierte URL, 2 Minuten gültig).
- **Rechte = die des Tagestextes:** die Person liest und schreibt an IHREN Tagen; die Leitung (`sonder.vollzugriff`) liest; eine Vertretung schreibt an ihren EIGENEN Tag und sieht nie die Anhänge der Inhaberin / des Inhabers; Mitarbeiter-Konto, inaktives Konto, anon: nichts.
- **Grenzen (Server und Bucket):** 10 MB je Datei; 10 je Tag (eine angekündigte, nie angekommene Datei zählt 30 Minuten); Typen pdf, jpg/jpeg, png, heic/heif, docx, xlsx — Endung UND MIME-Typ müssen passen.
- **Entfernen = löschen (Art. 17, ab `20261128300000_tagesbericht_anhang_loeschen.sql`, Entscheidung der Inhaberin vom 28.11.2026):** nur die Person selbst (wie bisher). In einer Transaktion: der Pfad der Datei kommt in `tagesbericht_anhang_loeschauftraege`, die Zeile wird gelöscht, in `tagesbericht_loeschprotokoll` bleibt ein Vermerk ohne Inhalt (`zahlen.art = 'anhang_entfernt'`: anhang_id, groesse, hochgeladen — nie Name, Typ, Pfad oder Berichtstag; ab `20261128411000` **nie eine Person**: kein `von` mehr, schon geschriebene `von` entfernt, ohne Personenbezug keine Aufbewahrungsfrist nötig). Wiederholung = dieselbe Antwort (ab 411000 an der Spur dieses Anhangs erkannt, nicht mehr am Konto). Die Warteschlange blockiert nicht mehr (`20261128410000`: Fehlschläge gezählt, nie versuchte Zeilen zuerst, nach 10 Fehlschlägen beiseitegelegt, nie gelöscht). Die Datei entfernt der Prozess `supabase/functions/tagesbericht-anhang-loeschen` über die Storage-API (siehe dort, Kopf von `index.ts`: Deploy-Befehl). Weiterhin keine Löschrechte an der Tabelle für Clients, keine DELETE- und keine UPDATE-Policy im Bucket. Vor `20261128300000`: Entfernen = archivieren (`archiviert_am`), Zeile und Datei bleiben.
- **Lohn: kein Bezug.** Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund oder Stundenzettel. **Kein neues Recht.**

## Offen (eigener Lot)

- **Aufbewahrung und Auskunft:** erledigt durch `20261128150000` (Anhänge in Purge und Auskunft). Die Datei-Löschung über die Storage-API: `supabase/functions/tagesbericht-anhang-loeschen` (geliefert, weder deployt noch geplant).
- **Art. 13:** Textfassung 5 (`20261128301000`) nennt die Anhänge.

## Beweise

- `src/modules/tagesbericht/__tests__/anhang-pglite.test.js` — ① AUS / 42501, Bucket zu; ② selbst ankündigen, ablegen, bestätigen, lesen; andere Büro-Person (Vertretung) nein; Leitung liest (RPC und Objekt), entfernt nicht; Mitarbeiter, anon nein; ③ 10 MB, Typen, 10 je Tag, Zukunft, ungespeicherter Tag, Datei nicht angekommen; ④ archivieren, Datei bleibt, kein DELETE / UPDATE für niemanden; ⑤ SECURITY DEFINER, `search_path ''`, Rechte, Bucket privat 10 MB / 7 Typen, nur SELECT- und INSERT-Policy; ⑥ Hin / Rück / Wieder-hin.
- `src/modules/tagesbericht/__tests__/anhang-loeschen-pglite.test.js` — Entfernen = löschen (Art. 17): Rechte wie bisher, Zeile weg, Pfad in der Warteschlange, Vermerk ohne Inhalt, Auskunft ohne sie; der Prozess der Warteschlange (begrenzt, idempotent, Zeile erst nach dem Entfernen, Protokoll ohne Namen); Hin / Rück / Wieder-hin.
- `src/modules/tagesbericht/__tests__/anhang-ansicht.test.jsx` — AUS = dieselben Bytes; AN: Zone, Knopf, `accept`; Zukunft nichts; Lesen ohne Knopf; Gesten (Senden über `hochladen(datum, datei)`, Absagen ohne Versand, Entfernen, Öffnen); Porte (RPC-Namen, `p_*`, Bucket).

## Vor dem Einschalten

1. `20261127120000_tagesbericht_anhang.sql` auf Staging (M8 allein). Prüfen: Bucket `tagesbericht-anhang` privat, 2 Policies `tagesbericht_anhang_lesen` / `_ablegen` auf `storage.objects`.
2. Auf Staging Schlüssel EIN, echter Versand (PDF, Foto vom Telefon, DOCX) und Öffnen als Leitung; Absagen prüfen (11 MB, .exe).
3. Migration auf Produktion; Code in Produktion.
4. Schalter EIN:

```sql
update public.app_config set value = value || '{"tagesbericht:anhang":"an"}'::jsonb where key = 'read_from';
```

5. `ETAT-CIBLE.json` im selben Zug auf `"an"`.

## Zurück

```sql
update public.app_config set value = value || '{"tagesbericht:anhang":"aus"}'::jsonb where key = 'read_from';
```

Anhänge und Dateien bleiben (außer den von ihrer Person entfernten: gelöscht, Datei in der Warteschlange). Beim Wiedereinschalten gilt alles wieder.
