# Schalter `ui:barrierefrei` (M3.css37b, 13.11.2026 — T31 Rest, Zug 38)

## Worum es geht
- 55 `<label className="lbl">` standen NEBEN ihrem Feld (nicht darum) : der Screenreader las nur « Eingabe »,
  ein Klick auf die Beschriftung setzte den Cursor nicht ins Feld.
- Die Monatszeile im Lohn (`LohnBereich.jsx`, `lohn.monat-zeile`) öffnete nur mit der Maus.
- Die zwei Fenster im MA-Plan (« Leistungsnachweis hochladen », « Problem melden ») hatten weder Rolle noch Namen ;
  ihre « × » keinen Namen.

## Schalter
- `app_config.read_from["ui:barrierefrei"] = "an"` → EIN.
- fehlt / jeder andere Wert → AUS (Standard) : alle Helfer geben `{}` → das HTML ist Byte für Byte wie heute.
- Einziger Leser : `barrierefreiAn()` in `src/modules/gemeinsam/barrierefrei.js`.

## Was EIN ändert (nur Attribute, keine Daten, kein Recht, keine Lesung)
- `bezug(id)` : `htmlFor` an der Beschriftung, `id` am Feld — 20 Paare in 7 Dateien (Kraftstoff-Anfrage, Leitstand,
  Revision, MA-Plan, sonstige Anträge, Verwaltung, Fuhrpark). Gruppen-Beschriftungen ohne Feld direkt danach : nicht berührt.
- `klickZeile(fn)` : Lohn-Monatszeile mit `role="button"`, `tabIndex=0`, Enter/Leertaste = Klick (nur auf der Zeile selbst).
- `fenster(name)` / `schliessen()` : MA-Plan-Fenster mit `role="dialog"`, `aria-modal`, Name, Fokus, Tab bleibt im Fenster
  (`src/lib/dialogFokus.js`, gelesen von M2.s-lib37 …wsx3) ; « × » heißt « Schließen ».
- Nicht hier : die 25 Beschriftungen in App.jsx (Token nötig) ; Sprechblasen und Hintergründe (keine Zeilen).

## Wer gewinnt / verliert was
Niemand verliert etwas. Tastatur- und Screenreader-Nutzer gewinnen ; Mausnutzer sehen keinen Unterschied.

## Bänke
- `src/modules/gemeinsam/__tests__/t31-barrierefrei.test.jsx` (AUS → `{}`, EIN → Attribute, Enter/Leertaste, Quelle).
- `src/lib/dialogFokus.js` ist die Datei aus T31 (m3/t31-37-1113), Byte für Byte ; ihre Bank kommt mit T31.

## Rückweg
`update public.app_config set value = value - 'ui:barrierefrei' where key='read_from'` (Cache 5 min, kein Deploy).
