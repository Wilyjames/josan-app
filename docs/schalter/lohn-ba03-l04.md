# Schalter Lohn L04 (M1.ba-03, 12.11.2026) — Runbook für A

Zweig `m1/ba-03-paie-1111`. Ein Schalter in `src/modules/lohn/buero.js`. Er schließt die MAJEURE L04 aus `docs/AUDIT-1111/lohn.md` (M2.audit-lohn).
**Nur A schaltet.** Zuerst Staging, dann Prod mit dem OK des Inhabers. Keine Migration. Ort, Umlegen und Zurück wie in `docs/schalter/lohn-ba03-l14-l15.md`.

| Schlüssel | AUS (heute) | `"an"` | Art | Bank |
|---|---|---|---|---|
| `lohn:buero_kondition_datiert` | Eine Büro-Kondition „ab 2026-11“ gilt für JEDEN Monat : der noch offene Oktober springt von 160 € (Stunden) auf 3 000 € (Fix) | `konditionSetzen` schreibt `abMonat`, die vorige Kondition bleibt in `frueher` ; Lohn-Monat und Kategorien lesen die Kondition DES Monats (`bueroKonditionAm`) | **Lohnbetrag** (Büro) | `ba03-l04-buero-kondition-datiert` |

Achtung, nur vorwärts : Konditionen, die VOR dem Umlegen gespeichert wurden, tragen kein `abMonat` und gelten weiter für jeden Monat, wie heute. Erst die nächste Änderung datiert sie.
Die Schirme (Büro-Personal, Büro-Tab) zeigen weiterhin die AKTUELLE Kondition.
