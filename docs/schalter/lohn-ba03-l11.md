# Schalter Lohn L11 (M1.ba-03, 12.11.2026) — Runbook für A

Zweig `m1/ba-03-paie-1111`. Ein Schalter in `src/modules/lohn/abzugVerfuegbar.js`. Er schließt die MAJEURE L11 aus `docs/AUDIT-1111/lohn.md` (M2.audit-lohn).
**Nur A schaltet.** Zuerst Staging, dann Prod. Keine Migration.

| Schlüssel | AUS (heute) | `"an"` | Bank |
|---|---|---|---|
| `lohn:abzug_verfuegbar_altformat` | Ein Vorschuss im ALTEN Format (`status: "abgezogen"`, `abzugMonat`/`abzugBetrag`, ohne `abzuege[]`), den der Lohn einbehält, mindert das „verfügbar“ nicht : derselbe Betrag kann ein zweites Mal abgezogen werden | Das „verfügbar“ liest beide Formate wie `logic.js#abzuegeJeMitarbeiter` (1000 − 400 = 600) | `src/modules/lohn/__tests__/ba03-l11-abzug-verfuegbar-altformat.test.js` |

Der Schalter ändert keinen Lohnbetrag. Er ändert nur die Obergrenze eines neuen Abzugs : ein Abzug, der den Rest übersteigt, wird abgewiesen.
Ort, Umlegen und Zurück wie in `docs/schalter/lohn-ba03-l14-l15.md` (`public.app_config`, `read_from`).
