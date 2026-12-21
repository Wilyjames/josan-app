# Schalter `lohn_grundlage_ausgleich` — der Ausgleich eines wieder geöffneten Monats in der Lohn-Grundlage

LOT C · 11.11.2026 · F1 (aus LOT K 5 ⑦) · keine Migration.

## Worum es geht

Die Unteransicht „Lohn-Monat / Lohn-Grundlage“ der Disposition (legacy/App.jsx) rechnet den Monat **ohne** den Ausgleich eines wieder geöffneten Vormonats. Auf der Welt der Bank (Oktober wieder geöffnet, bezahlt 1 000,00 €, neu gerechnet 1 120,00 €) zeigt sie für November **630,00 €**, während der Lohn-Monat **750,00 €** bezahlt.

## Zwei Stellungen

`app_config.read_from["lohn_grundlage_ausgleich"] = "ein"`

| Zustand | Unteransicht |
|---|---|
| fehlt / anderer Wert (**Standard, AUS**) | wie heute, bytegleich (630,00 €) ; keine zusätzliche Abfrage |
| `"ein"` | dasselbe Brutto wie der Lohn-Monat (750,00 €) : derselbe Bauer (`lohnAusgleichBauer`), dieselben Cache-Schlüssel |

Es ändert sich **keine Lohnregel** und **kein gespeicherter Betrag** : nur, welche Zahl diese Ansicht (und ihr CSV / DATEV „Lohn-Grundlage“, die aus derselben Rechnung entstehen) zeigt.

## Einschalten / Zurück

- Einschalten : den Wert `"ein"` setzen (Entscheidung des Inhabers). Wirkt beim nächsten Lesen der Konfiguration (Cache 5 Minuten).
- Zurück : den Wert entfernen.

Bank : `src/__tests__/lot-c-app-1111/f1-grundlage-ausgleich-schalter.test.js` (beide Stellungen).
