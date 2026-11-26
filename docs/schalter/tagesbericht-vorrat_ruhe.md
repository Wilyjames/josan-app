# tagesbericht:vorrat_ruhe

**Schlüssel:** `app_config.read_from["tagesbericht:vorrat_ruhe"]` — nur `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `tagesbericht:modul` **und** `tagesbericht:vorrat` = `"an"`.
**Leser:**
- Server: `public.tagesbericht_vorrat_ruhe_an()` (Migration `supabase/migrations/20261126110000_tagesbericht_vorrat_ruhe.sql`), gelesen von `tagesbericht_vorrat_ruhe()`.
- Client: `src/modules/tagesbericht/schalter.js` (`tagesberichtVorratRuheAn()`), gelesen von `src/modules/tagesbericht/vorratRuhe.js` — `KraftstoffWaechter`, `MaterialWaechter`, `FuhrparkWaechter`, `TodoEcke`.
**Eintrag:** `docs/schalter/ETAT-CIBLE.json` (der Server liest den Schlüssel).
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261126110000_tagesbericht_vorrat_ruhe_inverse.sql` (3 Funktionen weg, sonst nichts).

## Warum

Konzept v7 §4 „C“, Los C4 („moins de cloches“, Option, Befehl des Inhabers 26.11 „tout appliquer“), Achse T2 §2.4: ein Fall, der im Wochenvorrat eines aktiven Inhabers liegt, braucht keine zweite Glocke an den Verwalter; und die TodoEcke soll die Warteschlange nicht doppeln.

## AUS

- `tagesbericht_vorrat_ruhe()` → `42501` „Ruhe ist ausgeschaltet“; der Client fragt gar nicht (`enabled: false`), `useVorratRuhe()` gibt immer dasselbe leere, eingefrorene Feld (`RUHE_LEER`) → die Wächter und die TodoEcke bekommen ihre Listen **als dieselben Objekte** zurück: Glocken und Vorschläge wie gestern (Prüfstand `vorrat-ruhe.test.jsx` ①).

## AN

- **(a) Glocken an den Verwalter:** der Server nennt die Regel-Codes (geschlossene Liste `beleg_fehlt`, `material_rueckgabe_ueberfaellig`, `fahrzeug_tuev_laeuft_ab`), deren Funktion (Zeile der GF, sonst die gültige Tabelle `tagesbericht_vorrat_standard()`) **heute** von ihrem Inhaber getragen wird (`tagesbericht_traeger_am`: `haupt`; `vertretung` nur mit `tagesbericht:vertretung`). Dann schweigt:
  - der Tankbeleg nach 14 Tagen an `dispo:kraftstoff` (`ks-beleg-mahnung:…:kf`);
  - die fällige Rückgabe an `dispo:material` (`material-rg-faellig:…:dispo`);
  - der TÜV an die Leitung (`dispo:chefin`).
  Die Glocke fällt aus dem Soll: der Wächter räumt sie ab; sie kommt zurück, sobald niemand die Funktion trägt.
  **Glocken an Mitarbeiter (`ma:*`) und an den Fuhrpark ändern sich nie.**
- **(b) TodoEcke („Meine Aufgaben“):** keine Vorschläge mehr der 5 Familien, die die Warteschlange doppeln (`auto:ln`, `auto:beleg`, `auto:dok`, `auto:anfrage`, `auto:unbest`); „Rechnung fehlt“ und „Kosten-Anomalie“ bleiben.
- Kein Name, kein Status, keine Abwesenheit verlässt den Server — nur Regel-Codes. **Lohn: kein Bezug.** Kein neues Recht, keine Tabelle, kein DELETE.

## Grenzen

- Eine Familie, deren Glocken der **Server** führt (`waechterUhr`, `serverFuehrt`), wird hier nicht berührt: dort schweigt der Client-Wächter ohnehin; der Server-Wächter bräuchte dieselbe Regel (offener Punkt).
- `beleg_fehlt` ist ein Gesamtfall (Zahl): er steht für alle offenen Belege; die Konzept-Vorsicht (T2 §2.4) wird hier durch die Funktion des Inhabers getragen, nicht durch einen Abgleich je Beleg.

## Beweise

- `src/modules/tagesbericht/__tests__/vorrat-ruhe-pglite.test.js` — Server (AUS, Pforte, Inhaber heute, Zeile der GF, archiviert, Lohn, Rechte, Hin/Rück/Wieder-hin).
- `src/modules/tagesbericht/__tests__/vorrat-ruhe.test.jsx` — Client (AUS = dieselben Objekte, nur Verwalter-Glocken, Vorschläge, Verdrahtung).

## Einschalten / Rückweg

1. Migration `20261126110000` (nach C1-a und D1) auf Staging, dann Produktion (M8 allein); Code in Produktion.
2. `update public.app_config set value = value || '{"tagesbericht:vorrat_ruhe":"an"}'::jsonb where key = 'read_from';` — Sonde und `ETAT-CIBLE.json` im selben Zug.
3. Rückweg: derselbe Befehl mit `"aus"`. Wirkung im Client nach höchstens 15 Minuten (Abfrage) bzw. 5 Minuten (Karte); nichts wird gelöscht.
