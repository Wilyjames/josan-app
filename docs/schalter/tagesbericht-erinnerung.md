# tagesbericht:erinnerung

**Schlüssel:** `app_config.read_from["tagesbericht:erinnerung"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server: `public.tagesbericht_erinnerung_an()` (Migration `supabase/migrations/20261124230000_tagesbericht_erinnerung.sql`), über `public.tagesbericht_erinnerung_konto()` von jeder RPC des Erfassungsstands gelesen: `tagesbericht_stand`, `tagesbericht_erinnern`, `tagesbericht_erinnerung_kanal`.
- Client: `src/modules/tagesbericht/schalter.js` (`tagesberichtErinnerungAn`, `tagesberichtMenue` mit `darfStand`, `tagesberichtNav`) über den Leser der Maison `schalterAn` (dieselbe Karte, alle 5 Minuten neu gelesen, keine zusätzliche Anfrage).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json` (der Schlüssel wird von einer Migration gelesen).
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261124230000_tagesbericht_erinnerung_inverse.sql`.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Einschaltwert `"an"`.** Gesetzt von M8 bei der Setzung, NACH der Durchsicht durch M3 (neues Recht `sonder.tagesbericht_stand`; die Ansicht ist eine Erfassungskontrolle je Person — BetrVG).
- `ETAT-CIBLE.json` steht bis zur Setzung auf `null` (= AUS); M8 stellt `prod` / `staging` im selben Zug auf `"an"`.

## Warum

Anordnung des Inhabers (24.11.2026): „Der Qualitätsmanager soll sehen, wer mit seinem Tagesbericht nicht auf dem Laufenden ist, und die Person über das Team erinnern können.“ Eine neue Sicht auf Daten je Person und ein neues Recht: ein eigener Schalter, damit sie unabhängig vom Modul aus- und eingeschaltet werden kann, ohne Deploy.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- `tagesbericht_stand`, `tagesbericht_erinnern`, `tagesbericht_erinnerung_kanal` lehnen ab (`42501` „Tagesbericht-Erinnerung ist ausgeschaltet“); nichts wird gelesen oder geschrieben.
- Kein Menüpunkt: `tagesberichtMenue` und `tagesberichtNav` geben das Menü von gestern zurück (dasselbe Objekt) — „Mein Tagesbericht“ und „Tagesberichte Team“ bleiben, wie `tagesbericht:modul` sie zeigt.
- Das Recht `sonder.tagesbericht_stand` steht im Katalog, öffnet aber nichts.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **„Tagesbericht · Stand“** (Ansicht `tagesbericht_stand`), Menügruppe „TAGESBERICHT“, nur für Konten mit `sonder.tagesbericht_stand` (Standard und Saat: Geschäftsführung, Qualitätsmanagement, Administrator — schriftliche Entscheidung des Eigentümers vom 25.11.2026, „gf qm admin“) oder `sonder.vollzugriff` (Leitung).
- Je Büro-Person mit einer Zuordnung im Zeitraum (diese Woche, dieser Monat, letzte 30 Tage; Server: höchstens 62 Tage): die offenen Tage (Datum), Soll und erfasst, der letzte erfasste Tag, die letzte Erinnerung. **Nie** ein Text, ein Status (auch nicht „krank“) oder eine Uhrzeit.
- Offen = Montag–Freitag, ohne Feiertage RP, in einer Zuordnung, ohne Status „feiertag“, bis GESTERN (heute ist noch nicht verspätet), nicht erfasst (Text oder Urlaub/Krank/Frei) — dieselbe Regel wie `logic.js`. Eine archivierte Funktion beendet ihre Zuordnungen am Berliner Tag der Archivierung: die Tage davor bleiben offen, die Tage danach sind nicht mehr fällig (N4, TB.2).
- „Erinnern“: Vorschau der Nachricht, dann „Über Team senden“ — eine Direktnachricht im Dispo-Team, im Namen des Absenders (bestehende Geste `dispo_nachricht_senden`, mit Glocke). Höchstens eine Erinnerung je Person und Berliner Tag, gleich von wem; nur für wirklich offene Tage; nie an sich selbst. Kanal in der Zeile: `team`, oder `fehlgeschlagen` (archiviert, die Erinnerung kann erneut gehen).
- **Lohn: kein Bezug.** Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund oder Stundenzettel wird gelesen oder geschrieben.

## Beweise

- `src/modules/tagesbericht/__tests__/erinnerung-pglite.test.js` — je Ablehnung ein Fall, Projektion ohne Text/Status/Uhrzeit, Rechnung der offenen Tage (Parität mit `logic.js`), Feiertage RP = `feiertageLand`, Erinnerung (offen, einmal am Tag, am Folgetag), Kanal, RLS, Rechte (nur das neue Recht), Hin / Rück / Wieder-hin.
- `src/modules/tagesbericht/__tests__/erfassungs-stand.test.jsx` — Ansicht, Menü (AUS = dasselbe Objekt), Demo, Kanal Team.
- `src/modules/tagesbericht/__tests__/schalter.test.js`, `repository.test.js`.

## Vor dem Einschalten

1. Durchsicht M3 (neues Recht, BetrVG).
2. Code in Produktion; Migration `20261124230000` nach `20261124210000` auf Staging, dann Produktion.
3. Schalter EIN:

```sql
update public.app_config set value = value || '{"tagesbericht:erinnerung":"an"}'::jsonb where key = 'read_from';
```

4. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf `"an"`.
5. Beobachtung: `select kanal, count(*) from public.tagesbericht_erinnerungen where gesendet_am > now() - interval '1 day' group by 1;` — PostgREST `tagesbericht_stand` / `tagesbericht_erinnern`: 200 gut; 42501 Recht / AUS; 22023 Eingabe („Heute schon erinnert“, „Diese Tage sind nicht offen — bitte neu laden“).

## Rückweg — Wert `"aus"`, nie ein Löschen

```sql
update public.app_config set value = value || '{"tagesbericht:erinnerung":"aus"}'::jsonb where key = 'read_from';
```

- Wirkung: sofort am Server, im Client nach höchstens 5 Minuten (der Menüpunkt verschwindet).
- **Keine Daten werden entfernt**: die Erinnerungen bleiben (nie DELETE, `archiviert_am`); gesendete Team-Nachrichten bleiben im Team.

## Risques connus

- **Liegengebliebene Zeile „ausstehend“ (Server, offen).** `tagesbericht_erinnern` schreibt die Zeile mit `kanal = 'ausstehend'`; erst `tagesbericht_erinnerung_kanal` setzt `team` oder `fehlgeschlagen` (dann archiviert). Scheitert der Team-Versand UND bleibt der Vermerk aus (Netz weg, Tab geschlossen, Absturz zwischen den beiden Aufrufen), bleibt die Zeile „ausstehend“, nicht archiviert: der eindeutige Index `tagesbericht_erinnerungen_tag_uidx` und `heute_erinnert` sperren den Berliner Tag („Heute schon erinnert“), obwohl nichts gesendet wurde. Am Folgetag ist die Person wieder erinnerbar (der Index gilt je Tag).
- **Client-seitig abgefangen (FIX5, C2):** der Kanal wird zweimal versucht; scheitert er zweimal nach einem Team-Fehler, zeigt „Tagesbericht · Stand“ eine klare Meldung und „Erneut versuchen“, das `tagesbericht_erinnerung_kanal` mit dem Ergebnis des Versands (`fehlgeschlagen`) erneut aufruft. Der Aufruf ist idempotent (gleicher Kanal = dieselbe Antwort). Bänke: `erfassungs-stand.test.jsx`, Fälle „C2 (FIX5)“.
- **Bleibt am Server:** schließt die Person den Tab vor dem erneuten Versuch, bleibt die Zeile „ausstehend“ bis Tagesende. `20261124230000_tagesbericht_erinnerung.sql` wird dafür NICHT geändert (OUI k97p, vor der Setzung). Später, in einer eigenen Migration: eine „ausstehend“-Zeile, die älter als eine Frist ist (z. B. 15 Minuten), gilt als nicht gesendet und wird **archiviert** (`kanal = 'fehlgeschlagen'`, `archiviert_am = now()`, nie DELETE) — beim nächsten `tagesbericht_erinnern` für dieselbe Person oder durch einen Abräumer. Beobachtung bis dahin: `select count(*) from public.tagesbericht_erinnerungen where kanal = 'ausstehend' and archiviert_am is null and gesendet_am < now() - interval '15 minutes';`

## Lokal (Demo)

Nur im Entwicklungsserver: `?demo=dispo&tagesbericht=an` (A10) setzt die Karte DIESES Browsers; der Patch `docs/tagesbericht/A12-APP-PATCH.md` setzt dort auch `tagesbericht:erinnerung`. Demo-Daten und ein simulierter Team-Kanal aus `src/modules/tagesbericht/demo.js`; nichts geht an einen Server.
