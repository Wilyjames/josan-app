# tagesbericht:schnell

**Schlüssel:** `app_config.read_from["tagesbericht:schnell"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser (nur Client, F1 — Fiche TB.2 FICHE 3):** `src/modules/tagesbericht/schalter.js` (`tagesberichtSchnellAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:schnell")`, unter try/catch → sonst falsch). Gelesen von `TagEditor.jsx` (`schnell = tagesberichtSchnellAn() && !nurLesen`) und `MeinTagesbericht.jsx`.
**Server:** keiner. Keine Migration, keine RPC, kein Recht, keine Ansicht, kein Menüeintrag. Dieselben RPC wie gestern (`tagesbericht_lesen`, `tagesbericht_tag_schreiben`).
**Eintrag in `ETAT-CIBLE.json`:** keiner — die Datei führt nur Wächter, die eine Migration liest (Banc `t12`: eine Zeile ohne lesende Migration lässt ihn fallen). Vermerk in `docs/schalter/ETAT-CIBLE.md`.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in keiner Migration und in keinem Seed → **AUS**.
- **Einschaltwert `"an"`** — nach dem Bildschirm-Banc (360 / 390 / 480 / 1500 px, hell und dunkel, siehe unten) und der Durchsicht M8.ersatz-m3 (k97p: nur Client, keine RPC, keine Datei außerhalb des Moduls; Lohn: nichts).

## Warum

Ein gewöhnlicher Tag in 30 Sekunden am Telefon, ohne dass etwas an Stelle der Person geschrieben wird (Konzept v7 §4 F1, T5 §2.1: vorschlagen ≠ schreiben). Ein eigener Schalter, damit die schnelle Erfassung ohne Deploy ein- und ausgeschaltet werden kann.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- `TagEditor`, `ThemaKarte`, „Mein Tagesbericht“ wie gestern, **byte-gleich** (sha256-Abdrücke des Renders von d44266ad49 im Banc `schnell-ansicht.test.jsx`), Lesung „von − 1“ wie gestern.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`) — nie in Lesung (GF, Leser), nie für einen Tag nach J+90

- **Status als Puces** (`role="radiogroup"`): Büro · Homeoffice · Außendienst · Urlaub; „Mehr …“ öffnet die bisherige Auswahl (JosanWahl, nie eine native Liste) mit den übrigen Status und „— kein Status —“. Ein Tap = derselbe Weg wie gestern. Der Status des letzten Berichts ist **umrandet** („wie zuletzt“), **nie gewählt**; liegt er unter „Mehr“ (auch Krank), ist nichts umrandet. Zukünftiger Tag ≤ J+90: nur Urlaub und Frei.
- **„Wie immer · {von}–{bis}“** (persönliche Zeit, sonst Standard): sichtbar, solange Von und Bis leer sind, der Tag nicht in der Zukunft liegt und der Status Stunden hat; ein Tap setzt beide. Nie von selbst.
- **„Seit deinem letzten Bericht ({Wochentag TT.MM.})“**: das Geplant des letzten Berichts der letzten 14 Tage (montags der Freitag), je Punkt *Erledigt* (an das heutige Erledigt angehängt), *Noch offen* (an das heutige Geplant angehängt), *Entfällt* (nur ausgeblendet, nichts gespeichert). Angehängt wird **immer** hinter den vorhandenen Text (Zeilenumbruch), nie überschrieben. Nie das Erledigt, der Zielbezug, der Status oder die Zeit des letzten Berichts. „Alles wie geplant“ fragt vorher („{n} geplante Punkte als erledigt übernehmen?“, bei einem: „1 geplanten Punkt als erledigt übernehmen?“) — eine gewöhnliche Rückfrage, nicht rot (`gefahr: false`): es wird nur Text angehängt.
- **Am Telefon (< 640 px)** sind die Aufgaben eingeklappt („{nr} · {Titel} · {Vorschau}“; Vorschau = 1. Zeile des Erledigt, sonst „Geplant: …“, sonst „Zielbezug: …“, sonst „noch leer“), ein Tap klappt auf; „Alle aufklappen“ / „Zuklappen“. Nie eingeklappt: die Aufgabe mit dem Fokus, ein Fehler 22023, ein Vorschlag nach 40001. Das Schreibfeld bleibt 8 Zeilen groß (Ordnung A11).
- **Untere Leiste** (sticky, `bottom: 0`, die einzige klebende Regel des Moduls): links der Stand — „✓ Gespeichert · {hh:mm} · {x} von {n} Themen“; ein Tag, der nie gespeichert wurde (weder vom Server gelesen noch hier gesendet): „Noch nichts gespeichert · …“ ohne ✓; sonst „Nicht gespeichert“, „Wird gespeichert …“, „Offline — wird gesendet, sobald Verbindung besteht“. Eine Aufgabe zählt zu {x}, sobald Erledigt, Geplant oder Zielbezug Text hat. Rechts „Tag fertig“ (sofort speichern; während des Speicherns gesperrt), danach ggf. „Nächster offener Tag: {Wochentag TT.MM.}“ (nur ein Knopf, keine erzwungene Navigation).
  - **40001** (FIX9): oben in der Leiste der Hinweis „Ein anderes Gerät war schneller — bitte neu laden.“ (`role="alert"`) mit **„Neu laden“ als einzigem Knopf**; „Tag fertig“ und „Nächster offener Tag“ werden **nicht** gezeigt (auch nicht gesperrt), der Stand heißt „Nicht gespeichert“. Kein weiterer Versand bis zum Neu laden; der Hinweis über dem Editor (Schlüssel AUS) erscheint mit AN nicht doppelt.
  - **Telefon ≤ 620 px** (die feste `.mobbar` der Hülle): die Leiste klebt **über** der `.mobbar` (`bottom: calc(var(--mobbar-raum,0px) + var(--sp-1) + var(--sicher-unten,0px))`); bei 431–620 px liegt der Josan-Knopf der Hülle unter der `.mobbar` und berührt „Tag fertig“ nicht (Sache der Hülle, nicht dieses Schlüssels). **Ab 621 px**: rechts Platz für den Josan-Knopf (`padding-inline-end: calc(56px + var(--sp-4) + var(--sp-2))`), er verdeckt „Tag fertig“ nie.
  - **Telefon < 640 px, Tastatur**: die Leiste wird statisch, solange ein **Eingabefeld** des Tages (`textarea`, `input`) den Fokus hat (`.tb-tag:has(:is(textarea,input):focus)`); der Fokus auf einem Knopf (Puce, „Wie immer“, Erledigt …) lässt sie kleben. **Rückfall ohne `:has()`** (Safari < 15.4, Firefox < 121; R1 k1jh): unter `@supports not selector(:has(a))` macht jeder Fokus im Tag außerhalb der Leiste sie statisch (`.tb-tag:focus-within>.tb-schnell-leiste:not(:focus-within)`) — auch der Fokus eines Knopfs, nie der Fokus in der Leiste selbst.
- **40001 in zwei Spalten**: „Auf dem Server“ | „Deine Eingabe (dieses Gerät)“, „Meine übernehmen“ / „Server behalten“. Keine automatische Zusammenführung; „Server behalten“ nimmt die Eingabe auch aus dem lokalen Entwurf.
- **Entwürfe anderer Tage**: „Nicht gesendete Entwürfe auf diesem Gerät: {TT.MM.} öffnen“ (nur das eigene Profil, höchstens 14 Tage, `entwurfAblage.js`).
- Tag-Ansicht: Lesung **14 Tage vor dem Monatsraster** (gleiche RPC, gleiches Recht, ≤ 400 Tage).
- **Nie** ein Versand ohne offenen Bildschirm (kein Worker, keine Warteschlange, kein `sendBeacon`), **nie** etwas durch die Maschine gesetzt (Status, Zeit, Text). **Lohn: kein Bezug.**

## Beweise

- `src/modules/tagesbericht/__tests__/schnell.test.js` (rein), `schnell-ansicht.test.jsx` (Render und Gesten, Fälle 1–16 der Fiche), `schalter.test.js` ⑪, `entwurf-ablage.test.js` (F1), `tag-editor.test.jsx` (F1 · Fall 1), `ansichten.test.jsx` (F1), `styles.test.js` ⑨ (§19: Klassen, 4,5:1 hell und dunkel, 44 px, die einzige Sticky-Regel, FIX9 · B1 über `.mobbar` und Platz für Josan, R1 k1jh: `:has()` UND der Rückfall `:focus-within` unter `@supports`).
- Bildschirm-Banc mit Schlüssel AN nach FIX9 (Code d66f95d233 + R1, 26.11.2026): 360 / 390 / 480 / 1500 px, hell und dunkel, 6 Szenen je Format (heute, Leiste beim Scrollen, Fokus im Feld, 40001, Seitenende, „Groß schreiben“): kein waagrechter Überlauf, Kontrast ≥ 4,5:1 (schlechtester Text 4,88:1), keine Tap-Fläche < 44 px am Telefon, die Leiste verdeckt nie das letzte Feld, weder `.mobbar` noch Josan-Knopf überdecken „Tag fertig“ (auch bei 480 px).

## Vor dem Einschalten

1. Bildschirm-Banc: Demo `?demo=dispo&tagesbericht=an` mit `tagesbericht:schnell` „an“ (Wegwerfkopie), 360 / 390 / 480 / 1500 px, hell und dunkel: Tap-Ziele ≥ 44 px, Kontrast ≥ 4,5:1, kein waagrechter Überlauf, die Leiste verdeckt nie das letzte Feld, iOS-Tastatur und „Groß schreiben“ (`<dialog>`) bei 390 px. — **gemacht** (siehe Beweise) bis auf die echte iOS-Tastatur, die nur ein Gerät zeigt.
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
