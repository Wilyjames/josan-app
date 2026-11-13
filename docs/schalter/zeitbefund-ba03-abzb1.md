# Schalter Zeitbefund AB-ZB1 (M1.ba-03b, 12.11.2026) — Runbook für A

Zweig `m1/ba-03-paie-1111`. Ein Schalter. Gefunden im echten Geste des Lohnbüros (lokaler Banc, Profil lohn, 1440 px) : « eine falsche Stunde in der App korrigieren ».

| Schlüssel | Datei | AUS (heute) | `"an"` | Art | Bank |
|---|---|---|---|---|---|
| `zeitbefund:abrechnung_ohne_sid` | src/modules/zeitbefund/adapter.js (`mitZusatz`, `zusatzOhneSid`) | Die Abrechnung des Lohn-Managers (Zeiterfassung › Stunden abrechnen, z. B. 600 min) wird unter `s:<sid>|p:<Person>` gespeichert ; der Einsatz, den der Lohn liest, trägt keinen sid (lib/woche.js, F1). Der Lohn-Monat bleibt beim Ist (10:57 · 226,81 € statt 10:00 · 204,00 €) — die Abrechnung erreicht die Lohnzahlung nicht | Ohne genaue Identität : die EINE Zeile des Sidecars mit demselben Tag, derselben Person und derselben Kachel (weekTag, Block, Tag) ; bei zwei Kandidaten wird nichts geraten | **Lohnbetrag** (Minuten) | `src/modules/zeitbefund/__tests__/ba03-abzb1-abrechnung-ohne-sid` |

Gemessen im Banc mit Schalter AN : Lohn-Monat nach Neuladen 10:00 · 195,00 € + 9,00 € = 204,00 € ; Verlauf `zeitbefund_abgerechnet` 657 → 600, P-Rolle-Lohn, Zeitstempel.
Vor dem Einschalten : im Staging die Monate mit Abrechnungen des Lohn-Managers vorher/nachher vergleichen (Lohn-Monat, Nachweis, DATEV) — jede Zeile, die sich bewegt, ist eine Abrechnung, die bisher NICHT bezahlt wurde.
