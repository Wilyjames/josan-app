# tagesbericht:modul

**Schlüssel:** `app_config.read_from["tagesbericht:modul"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**.
**Leser:**
- Server: `public.tagesbericht_an()` (Migration `supabase/migrations/20261124210000_tagesbericht_basis.sql`), über `public.tagesbericht_konto()` von JEDER Tagesbericht-RPC gelesen: `tagesbericht_lesen`, `tagesbericht_tag_schreiben`, `tagesbericht_team`, `tagesbericht_stamm_lesen`, `tagesbericht_stamm_schreiben` und die Übernahme `tagesbericht_import` (`supabase/migrations/20261124220000_tagesbericht_import.sql`).
- Client: `src/modules/tagesbericht/schalter.js` (`tagesberichtAn`, `tagesberichtMenue`, `tagesberichtNav`) über den Leser der Maison `schalterAn` (`src/data/backendFlag.js`, dieselbe Karte, alle 5 Minuten neu gelesen, keine zusätzliche Anfrage).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json` (der Schlüssel wird von einer Migration gelesen).
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261124210000_tagesbericht_basis_inverse.sql`, `supabase/rollback/20261124220000_tagesbericht_import_inverse.sql`.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Einschaltwert `"an"`, eingeschaltet BEI DER SETZUNG** (Anordnung des Inhabers, über M3): M8 setzt den Schlüssel im selben Durchgang wie die Migrationen — Staging, Sonde, Produktion. Der Schlüssel bleibt der Schalter für den Rückweg (`"aus"`).
- `ETAT-CIBLE.json` steht bis zur Setzung auf `null` (= AUS, der Zustand einer frischen Datenbank); M8 stellt `prod` / `staging` im selben Zug auf `"an"`.

## Warum

Der Tagesbericht der Büros verlässt die Excel-Mappe (SUIVI 1065n): jede Person schreibt ihren Bericht aus ihrem Hauptprofil, je feste Aufgabe ihrer Funktion; Geschäftsführung und Administrator (`sonder.vollzugriff`, bestehendes Recht) lesen alles und pflegen Funktionen, Aufgaben, Zuordnungen. Ein neues Modul mit neuen Tabellen und neuen Bildschirmen: es braucht einen Schalter, der es als Ganzes aus- und wieder einschaltet, ohne Deploy.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- Jede Tagesbericht-RPC lehnt ab (`42501` „Tagesbericht ist ausgeschaltet“); nichts wird gelesen oder geschrieben.
- Kein Menüpunkt, keine Ansicht: `tagesberichtMenue` gibt das empfangene Menü zurück (dasselbe Objekt), `tagesberichtNav` dasselbe Nav — das Cockpit von gestern, Byte für Byte, für jedes Profil.
- Keine Rechte entzogen oder neu vergeben; `DISPO_ALLOW` (`src/lib/roles.js`) und `NAVG` bleiben unverändert.

## AN (`"an"`)

- **„Mein Tagesbericht“** (Ansicht `tagesbericht`), Menügruppe „TAGESBERICHT“ (direkt vor „Mein Konto“), nur im **Hauptprofil** des Kontos (`account.drole`, sonst das erste Profil der Liste) eines Büro-Kontos: Jahr, Monat, KW, Tag; je Aufgabe Erledigt, Geplant, Zielbezug & Hindernisse; Status und Von/Bis.
- **„Tagesberichte Team“** (Ansicht `tagesberichte_team`), dieselbe Menügruppe, nur mit `sonder.vollzugriff`: Cockpit, Kalender, Lesen, Stamm.
- Server: ein Büro-Konto liest und schreibt NUR seinen Bericht und nur die Aufgaben seiner Funktionen; `sonder.vollzugriff` liest alles und pflegt den Stamm; Mitarbeiter-Konten und anon nie.
- Übernahme der Mappe (`tagesbericht_import`, nur `sonder.vollzugriff`): ein bestehender Tag wird NIE überschrieben (gezählt als `schon`), neue Tage tragen `quelle = 'classeur'`; wiederholbar.
- **Lohn: kein Bezug.** Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund oder Stundenzettel wird gelesen oder geschrieben; die Stunden des Berichts gehen in keine Rechnung.

## Beweise

- `src/modules/tagesbericht/__tests__/tagesbericht-basis-pglite.test.js` (A1) — Rechte, AUS, Version, Nachgetragen.
- `src/modules/tagesbericht/__tests__/import-pglite.test.js` — Übernahme: AUS → 42501; nur Leitung; neuer Tag; bestehender Tag nie überschrieben; Wiederholung ändert nichts; Prüfung 22023 (alles oder nichts); Hin / Rück / Wieder-hin des Inversen; kein Recht, keine Policy neu.
- `src/modules/tagesbericht/__tests__/classeur-ops.test.js` — Vorbereitung der Mappe auf einer im Test GEBAUTEN Probe-Mappe, bis durch die RPC.
- `src/modules/tagesbericht/__tests__/app-kopplung.test.js` — Verkabelung der Schale (Patch `docs/tagesbericht/A10-APP-PATCH.md`, mit Jeton zu setzen): AUS → Menü und Ansicht identisch; AN → Eintrag nur im Hauptprofil, Team-Ansicht nur für die Leitung.
- `src/modules/tagesbericht/__tests__/schalter.test.js` (A3) — der Client-Leser.

## Vor dem Einschalten

1. Code in Produktion (Menü und Ansichten sind ohne Schlüssel unsichtbar).
2. Migrationen `20261124210000` und `20261124220000` auf Staging, dann Produktion (die Funktionen lehnen ohne Schlüssel ab).
3. Stamm anlegen (Funktionen, Aufgaben, Zuordnungen) — über „Tagesberichte › Stamm“ oder die Ops aus `scripts/tagesbericht/classeur-ops.mjs` (Mappe und Zuordnung LOKAL, außerhalb des Repositorys; nie ins Repository).
4. Schalter EIN:

```sql
update public.app_config set value = value || '{"tagesbericht:modul":"an"}'::jsonb where key = 'read_from';
```

5. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf `"an"`.
6. Beobachtung: `select count(*), count(*) filter (where quelle = 'classeur') from public.tagesbericht_tage where erstellt_am > now() - interval '1 day';` — PostgREST `tagesbericht_*`: 200 gut; 42501 Recht / AUS; 22023 Eingabe (deutscher Text, so angezeigt); 40001 anderes Gerät war schneller.

Der Client liest `read_from` mit 5 Minuten Cache; der Server bei jedem Aufruf.

## Rückweg — Wert `"aus"`, nie ein Löschen

```sql
update public.app_config set value = value || '{"tagesbericht:modul":"aus"}'::jsonb where key = 'read_from';
```

- Wirkung: sofort am Server (jede RPC 42501), im Client nach höchstens 5 Minuten (Menü und Ansichten verschwinden; eine offene Ansicht fällt auf die Startansicht zurück).
- **Keine Daten werden entfernt**: Tage, Einträge, Stamm bleiben in ihren Tabellen (nie DELETE, `archiviert_am`), unsichtbar bis zum nächsten `"an"`. Die Inversen werfen nur Funktionen ab; Tabellen und die Spalte `quelle` bleiben.
- Wieder einschalten = dieselbe Zeile mit `"an"`.

## Lokal (Demo, Aufnahmen für das CSS)

Nur im Entwicklungsserver (`npm run dev`, `import.meta.env.DEV`), nie im Build: `http://localhost:5173/?demo=dispo&tagesbericht=an` setzt die Karte DIESES Browsers auf `{"tagesbericht:modul":"an"}` (Demo-Daten aus `src/modules/tagesbericht/demo.js`, nichts geht an einen Server). Dann im Menü „TAGESBERICHT › Mein Tagesbericht“ bzw. „TAGESBERICHT › Tagesberichte Team“ (Konto des Harnischs: Administrator, Hauptprofil `master`). Ohne `&tagesbericht=an` bleibt die Demo AUS, wie heute.
