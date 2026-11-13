# Schalter `read_from["verwaltung:kosten_archiviert"]` — Kosten auf eine archivierte Baustelle buchen (T09)

M1.ba-02, 12.11.2026. Keine Migration. Nur Frontend.
Code: `src/modules/verwaltung/kostenArchiv.js` und `VerwaltungBereich.jsx` (KostenTab).
Bank: `src/modules/verwaltung/__tests__/ba02-t09-kosten-archivierte-baustelle.test.js` (ohne den Fix rot, mit dem Fix grün).

## Was der Schalter tut

Die Schlussrechnung (Container, Unterkunft) kommt oft erst nach dem Archivieren. Heute zeigt das Formular „Kosten“ der Verwaltung nur nicht archivierte Baustellen. Zum Buchen musste man die Baustelle zurückholen.

| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"an"` (**Standard: AUS**) | Genau wie heute: keine Checkbox, nur aktive Baustellen. |
| `"an"` | Über dem Feld „Baustelle“: Checkbox „auch archivierte“, dazu eine Suche. Archivierte Baustellen stehen in der Liste mit „· archiviert“. Ist eine archivierte gewählt, zeigt das Formular das Abzeichen „archiviert“. |

Die Buchung holt die Baustelle NICHT zurück: Das Formular schreibt nur die Kosten, nie die Stammdaten (`baustellenArchiv` bleibt unverändert). Die Rentabilität (Nachkalkulation) filtert das Archiv nicht und zählt den Betrag direkt auf diese Baustelle.

## Umlegen (A, nach dem Beweis)

`read_from["verwaltung:kosten_archiviert"] = "an"` in `app_config`. Der Cache liest alle 5 Minuten neu; kein Deploy nötig. Lokaler Test: `v2:read_from` im Browser.

## Zurück

Wert entfernen (oder auf etwas anderes als `"an"` setzen). Schon gebuchte Kosten bleiben, wie sie sind.
