# ln:versand_vorschau_voll_1212 — LN-Versand: die Vorschau zeigt die ganze E-Mail

M3, 12.12.2026. Frage der Eigentümerin: « dans la Vorschau on voit tout ? même les pièces jointes ? »
Bisher: « Vorschau mit echtem LN » zeigte nur Betreff + Text (+ abgewiesene Nummern).

## Schlüssel
`app_config.read_from["ln:versand_vorschau_voll_1212"] = "an"` — EIN Schlüssel, gelesen von der App (`schalterAn`) **und** von der
Edge-Funktion `ln-mail` (Aktion `vorschau`). Absent / `aus` / `true` / `""` = AUS = gestern, byteidentisch (Bildschirm und Edge-Antwort).
Zurück: Wert entfernen (Cache der App: ≤ 5 min; Edge: sofort).

## Was AN zeigt (LN-Versand → Projekt → Standardnachricht → « Vorschau mit echtem LN »)
Eine E-Mail-Karte: Zeitraum + KW, Status (« Bereit zum Versand » / « Nichts würde gesendet »), **Betreff**, **Von** (mit Grund:
Ihre Adresse / zuständig / Vertretung), **An**, **CC**, **BCC**, **Text**, **Anhänge** (eine Karte je PDF: Dateiname genau wie in der
E-Mail, LN-Nummer, Tag; « Öffnen » öffnet den Freigabe-PDF, den der Versand anhängt; Größe erscheint nach dem Öffnen) und
**« Nicht in dieser E-Mail »**: LN des Zeitraums, die nicht hinausgehen, mit Grund (ohne Nummer, ohne Unterschrift, blockiert +
Ursache, nicht freigegeben, bereits gesendet / läuft / fehlgeschlagen, A-Nummer mehrdeutig / andere Variante). Nichts wird gesendet.

## Eine Funktion für Versand und Vorschau
`src/modules/projekte/lnVersand/lnVersandAnhaenge.js` (rein, ohne Import):
`anhangName` (aus kern.js verschoben, dort re-exportiert), `anhangListe` (die Anhänge eines Auftrags: Name, LN, Version, `datei_id`),
`versandReihenfolge` (Reihenfolge von `versandVorbereiten`), `vorschauAufteilen` (Anhänge + nicht gesendete LN mit Grund).
`index.ts › versenden` hängt `K.anhangListe(a.lns)` an — dieselbe Liste, die die Vorschau zeigt. PDF = `file:<datei_id>`
(app_state, Rückfall Bucket `kv-dateien`), in der App gelesen über `getFile` / `useDateiAnsicht` → `DateiVorschau` (keine neue Policy).

## Edge `ln-mail` — GEÄNDERT, rückwärtskompatibel, NICHT deployt
- AUS: Antwort `vorschau` unverändert (Banc gegen die Edge der Basis 4ad2536993, 4 AUS-Formen, inkl. `senden`).
- AN: zusätzliche Felder, alte Felder unverändert: `voll: true`, `vorschau.absender_grund`, `vorschau.anhaenge[]`, `nicht_gesendet[]`.
  Unter `ln:mail_signatur_pflicht_1204` liest die Vorschau die Unterschriften wie der Versand (`signiertLesen`, nur Lesen).
- `senden` / `erneut` / `faellig`: Verhalten identisch (Namen aus derselben Funktion, Unterschriften-Lesen in eine Hilfsfunktion gezogen).
- App AN + alte Edge: dieselbe Funktion rechnet Anhänge aus der alten Antwort; « Öffnen » deaktiviert mit Hinweis.

Deploy (M3, staging zuerst), wie in `docs/schalter/ln-mail-einrichtung-1204.md` Schritt 2:
`npx supabase functions deploy ln-mail --project-ref <REF> --no-verify-jwt --use-api`

## Bänke (UTC und Europe/Berlin)
- `__tests__/ln-versand-vorschau-voll-1212-schirm.test.jsx` — AUS md5 = Basis (8 Renderings × 4 Formen), AN alle Teile, alte Edge, Fehler, Laden.
- `__tests__/ln-versand-vorschau-voll-1212-pglite.test.js` — PGlite + Graph simuliert: Vorschau-Anhänge = was `senden` anhängt (Namen,
  Reihenfolge, Bytes = file:<datei_id>, Empfänger, Betreff, Text, Absender); Gründe; AUS = Edge der Basis.
- `__tests__/ln-versand-vorschau-voll-1212-browser.test.js` — Chromium, echter ProjekteBereich: 1440, Spalte 930, 390 × hell/dunkel/OS-dunkel;
  « Öffnen » öffnet den PDF; ≥ 44 px, ≤ 2 Schriftstärken, kein Überlauf. `CAPTURES=<dir>` schreibt die Bilder.
