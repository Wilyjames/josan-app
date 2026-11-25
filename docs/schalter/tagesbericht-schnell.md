# tagesbericht:schnell

**Schlüssel:** `app_config.read_from["tagesbericht:schnell"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser (nur Client, F1 — Fiche TB.2 FICHE 3):** `src/modules/tagesbericht/schalter.js` (`tagesberichtSchnellAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:schnell")`, unter try/catch → sonst falsch). Gelesen von `TagEditor.jsx` (`schnell = tagesberichtSchnellAn() && !nurLesen`) und `MeinTagesbericht.jsx`.
**Server:** keiner. Keine Migration, keine RPC, kein Recht, keine Ansicht, kein Menüeintrag. Dieselben RPC wie gestern (`tagesbericht_lesen`, `tagesbericht_tag_schreiben`).
**Eintrag in `ETAT-CIBLE.json`:** keiner — die Datei führt nur Wächter, die eine Migration liest (Banc `t12`: eine Zeile ohne lesende Migration lässt ihn fallen). Vermerk in `docs/schalter/ETAT-CIBLE.md`.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in keiner Migration und in keinem Seed → **AUS**.
- **Einschaltwert `"an"`** — nach dem Bildschirm-Banc (390 / 360 / 1500 px, hell und dunkel, siehe unten) und der Durchsicht M8.ersatz-m3 (k97p: nur Client, keine RPC, keine Datei außerhalb des Moduls; Lohn: nichts).

## Warum

Ein gewöhnlicher Tag in 30 Sekunden am Telefon, ohne dass etwas an Stelle der Person geschrieben wird (Konzept v7 §4 F1, T5 §2.1: vorschlagen ≠ schreiben). Ein eigener Schalter, damit die schnelle Erfassung ohne Deploy ein- und ausgeschaltet werden kann.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- `TagEditor`, `ThemaKarte`, „Mein Tagesbericht“ wie gestern, **byte-gleich** (sha256-Abdrücke des Renders von d44266ad49 im Banc `schnell-ansicht.test.jsx`), Lesung „von − 1“ wie gestern.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`) — nie in Lesung (GF, Leser), nie für einen Tag nach J+90

- **Status als Puces** (`role="radiogroup"`): Büro · Homeoffice · Außendienst · Urlaub; „Mehr …“ öffnet die bisherige Auswahl (JosanWahl, nie eine native Liste) mit den übrigen Status und „— kein Status —“. Ein Tap = derselbe Weg wie gestern. Der Status des letzten Berichts ist **umrandet** („wie zuletzt“), **nie gewählt**; liegt er unter „Mehr“ (auch Krank), ist nichts umrandet. Zukünftiger Tag ≤ J+90: nur Urlaub und Frei.
- **„Wie immer · {von}–{bis}“** (persönliche Zeit, sonst Standard): sichtbar, solange Von und Bis leer sind, der Tag nicht in der Zukunft liegt und der Status Stunden hat; ein Tap setzt beide. Nie von selbst.
- **„Seit deinem letzten Bericht ({Wochentag TT.MM.})“**: das Geplant des letzten Berichts der letzten 14 Tage (montags der Freitag), je Punkt *Erledigt* (an das heutige Erledigt angehängt), *Noch offen* (an das heutige Geplant angehängt), *Entfällt* (nur ausgeblendet, nichts gespeichert). Angehängt wird **immer** hinter den vorhandenen Text (Zeilenumbruch), nie überschrieben. Nie das Erledigt, der Zielbezug, der Status oder die Zeit des letzten Berichts. „Alles wie geplant“ fragt vorher („{n} geplante Punkte als erledigt übernehmen?“).
- **Am Telefon (< 640 px)** sind die Aufgaben eingeklappt („{nr} · {Titel} · {Vorschau | „noch leer“}“), ein Tap klappt auf; „Alle aufklappen“ / „Zuklappen“. Nie eingeklappt: die Aufgabe mit dem Fokus, ein Fehler 22023, ein Vorschlag nach 40001. Das Schreibfeld bleibt 8 Zeilen groß (Ordnung A11).
- **Untere Leiste** (sticky): „✓ Gespeichert · {hh:mm} · {x} von {n} Themen“, „Tag fertig“ (sofort speichern), danach ggf. „Nächster offener Tag: {Wochentag TT.MM.}“ (nur ein Knopf, keine erzwungene Navigation). 40001: Hinweis und „Neu laden“ in der Leiste. Am Telefon wird die Leiste statisch, solange ein Feld des Tages den Fokus hat.
- **40001 in zwei Spalten**: „Auf dem Server“ | „Deine Eingabe (dieses Gerät)“, „Meine übernehmen“ / „Server behalten“. Keine automatische Zusammenführung; „Server behalten“ nimmt die Eingabe auch aus dem lokalen Entwurf.
- **Entwürfe anderer Tage**: „Nicht gesendete Entwürfe auf diesem Gerät: {TT.MM.} öffnen“ (nur das eigene Profil, höchstens 14 Tage, `entwurfAblage.js`).
- Tag-Ansicht: Lesung **14 Tage vor dem Monatsraster** (gleiche RPC, gleiches Recht, ≤ 400 Tage).
- **Nie** ein Versand ohne offenen Bildschirm (kein Worker, keine Warteschlange, kein `sendBeacon`), **nie** etwas durch die Maschine gesetzt (Status, Zeit, Text). **Lohn: kein Bezug.**

## Beweise

- `src/modules/tagesbericht/__tests__/schnell.test.js` (rein), `schnell-ansicht.test.jsx` (Render und Gesten, Fälle 1–16 der Fiche), `schalter.test.js` ⑪, `entwurf-ablage.test.js` (F1), `tag-editor.test.jsx` (F1 · Fall 1), `ansichten.test.jsx` (F1), `styles.test.js` ⑨ (§19: Klassen, 4,5:1 hell und dunkel, 44 px, die einzige Sticky-Regel).

## Vor dem Einschalten

1. Bildschirm-Banc: Demo `?demo=dispo&tagesbericht=an` mit `tagesbericht:schnell` „an“ (Wegwerfkopie), 390 / 360 / 1500 px, hell und dunkel: Tap-Ziele ≥ 44 px, Kontrast ≥ 4,5:1, kein waagrechter Überlauf, die Leiste verdeckt nie das letzte Feld, iOS-Tastatur und „Groß schreiben“ (`<dialog>`) bei 390 px.
2. Durchsicht M8.ersatz-m3 (k97p).
3. Code in Produktion, dann Schalter EIN:

```sql
update public.app_config set value = value || '{"tagesbericht:schnell":"an"}'::jsonb where key = 'read_from';
```

## Rückweg — Wert `"aus"`, nie ein Löschen

```sql
update public.app_config set value = value || '{"tagesbericht:schnell":"aus"}'::jsonb where key = 'read_from';
```

- Wirkung im Client nach höchstens 5 Minuten. Es gibt keine Daten des Schalters: nichts zu entfernen.
