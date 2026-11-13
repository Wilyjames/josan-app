# Schalter `ui:barrierefrei` (M3.css37b, 13.11.2026 — T31 Rest, Zug 38)

## Worum es geht
- 55 `<label className="lbl">` standen NEBEN ihrem Feld (nicht darum) : der Screenreader las nur « Eingabe »,
  ein Klick auf die Beschriftung setzte den Cursor nicht ins Feld.
- Die Monatszeile im Lohn (`LohnBereich.jsx`, `lohn.monat-zeile`) öffnete nur mit der Maus.

## Schalter
- `app_config.read_from["ui:barrierefrei"] = "an"` → EIN.
- fehlt / jeder andere Wert → AUS (Standard) : alle Helfer geben `{}` → das HTML ist Byte für Byte wie heute.
- Einziger Leser : `barrierefreiAn()` in `src/modules/gemeinsam/barrierefrei.js`.

## Was EIN ändert (nur Attribute, keine Daten, kein Recht, keine Lesung)
- `bezug(id)` : `htmlFor` an der Beschriftung, `id` am Feld — 15 Paare in 6 Dateien (Kraftstoff-Anfrage, Leitstand,
  Revision, sonstige Anträge, Verwaltung, Fuhrpark). Gruppen-Beschriftungen ohne Feld direkt danach : nicht berührt.
- `klickZeile(fn)` : Lohn-Monatszeile mit `role="button"`, `tabIndex=0`, Enter/Leertaste = Klick (nur auf der Zeile selbst).
- Nicht hier : der MA-Plan (`t36/e1-maplan-gleicher-text` pinnt die Funktion Byte für Byte auf App.jsx — 5 Beschriftungen,
  2 Fenster, 2 « × » warten auf ein OUI zur Pinne) ; die 25 Beschriftungen in App.jsx (Token nötig) ; Sprechblasen und Hintergründe (keine Zeilen).

## Wer gewinnt / verliert was
Niemand verliert etwas. Tastatur- und Screenreader-Nutzer gewinnen ; Mausnutzer sehen keinen Unterschied.

## Bänke
- `src/modules/gemeinsam/__tests__/t31-barrierefrei.test.jsx` (AUS → `{}`, EIN → Attribute, Enter/Leertaste, Quelle).

## Rückweg
`update public.app_config set value = value - 'ui:barrierefrei' where key='read_from'` (Cache 5 min, kein Deploy).
