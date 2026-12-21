# tagesbericht:datenschutz_angaben

**Schlüssel:** `app_config.read_from["tagesbericht:datenschutz_angaben"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`).
**Leser (nur Client, A+2b r5 — Urteil TB.2, Konzept v7):** `src/modules/tagesbericht/schalter.js` (`tagesberichtDatenschutzAngabenAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:datenschutz_angaben")`, unter try/catch → sonst falsch). Gelesen von `HinweisAngaben.jsx` (Reiter **Stamm** von „Tagesberichte Team“, nur die Leitung).
**Server:** keiner. Keine Migration liest ihn, keine RPC, kein Recht, keine Ansicht, kein Menüeintrag. Die RPC der Angaben (`tagesbericht_hinweis_angaben_lesen` / `_schreiben`, Migration `20261125330000`) verlangen weiterhin nur `tagesbericht:modul` (Schreiben: die Leitung).
**Eintrag in `ETAT-CIBLE.json`:** keiner — die Datei führt nur Schlüssel, die eine Migration liest (Banc `t12`). Vermerk in `docs/schalter/ETAT-CIBLE.md`.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in keiner Migration und in keinem Seed → **AUS**.
- **Einschaltwert `"an"`** — sobald 20261125330000 gesetzt ist und die Geschäftsführung die Angaben eintragen soll.

## Warum

Die Regel des Hauses: Schlüssel AUS = der Bildschirm von gestern, Byte für Byte. Bis r3 erschien der Abschnitt der Angaben schon mit `tagesbericht:modul` allein im Stamm (ein neuer Bildschirm ohne Schlüssel); r4 legte ihn unter `tagesbericht:datenschutz` — dann hätte die Geschäftsführung die Angaben erst NACH dem Einschalten eintragen können. Ein eigener Schlüssel trennt beides: die Eingabe (Leitung) VOR der Karte (alle).

## Reihenfolge beim Einschalten

1. `tagesbericht:datenschutz_angaben` = `"an"` → der Abschnitt „Datenschutzhinweis · Angaben der Geschäftsführung (Art. 13 DSGVO)“ erscheint im Stamm.
2. Die Geschäftsführung trägt die sechs Angaben ein und unterschreibt.
3. Sonde: `tagesbericht_hinweis_angaben_lesen()` → `vollstaendig = true`.
4. `tagesbericht:datenschutz` = `"an"` → Karte und `DatenschutzTor` für alle (`docs/schalter/tagesbericht-datenschutz.md`).

Der Schlüssel darf danach AN bleiben (spätere Änderungen der Angaben → neue Fassung, jede Person bestätigt erneut) oder wieder AUS gehen (der Stamm von gestern; die Angaben bleiben gespeichert).

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- Stamm von „Tagesberichte Team“ wie gestern, **byte-gleich**; die Angaben werden nicht gelesen. Unabhängig von `tagesbericht:datenschutz`.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- Nur der Abschnitt der Angaben im Stamm (Leitung). Für die Mitarbeitenden ändert sich nichts: „Mein Tagesbericht“ bleibt, solange `tagesbericht:datenschutz` AUS ist, Byte für Byte der von gestern. **Lohn: kein Bezug.**

## Beweise

- `src/modules/tagesbericht/__tests__/schalter.test.js` ⑩ bis, `hinweis-angaben.test.jsx` ⑤ (AN: Editor im Stamm; AUS: Stamm von gestern; AN mit `datenschutz` AUS: Editor für die Leitung, „Mein Tagesbericht“ byte-gleich) und ④ bis.

**Profil** : Geschäftsführung und Administrator (Recht „sonder.vollzugriff“) — Ansicht „tagesberichte_team“; Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6127` (`view==="tagesberichte_team"`), `src/legacy/App.jsx:4037` (`istLeitung:istAdmin`), `src/modules/tagesbericht/schalter.js:335`, `src/lib/roles.js:833`.
