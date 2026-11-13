# Schalter Zeitbefund L25 (M1.ba-03b, 12.11.2026) — Runbook für A

Zweig `m1/ba-03-paie-1111`. Ein Schalter. Er schließt die MAJEURE L25 aus `docs/AUDIT-1111/lohn.md` (M2.audit-lohn ; altes BUGS-947 L16 A.2/LL480 = S6).
**Nur A schaltet.** Zuerst Staging, dann Prod. Keine Migration. Ort, Umlegen und Zurück wie in `docs/schalter/lohn-ba03-l14-l15.md`.

| Schlüssel | Datei | AUS (heute) | `"an"` | Art | Bank |
|---|---|---|---|---|---|
| `zeitbefund:ist_folgt_person` | src/modules/zeitbefund/adapter.js (`istGehoertZu`), leser.js (`istFuer`) | Die Ist-Zeit hängt an der KACHEL (positionelle id, lib/woche.js:827) : wird die Kachel einer anderen Person gegeben, bekommt diese die Ist-Zeit der vorigen (bezahlt 660 statt 480 min) | Eine Ist-Zeit mit maId/Name (saveIst schreibt beide) gilt nur für diese Person ; eine alte Ist-Zeit ohne Namen wird wie bisher gelesen | **Lohnbetrag** (Minuten) | `src/modules/zeitbefund/__tests__/ba03-l25-ist-folgt-person` |

Vor dem Einschalten : im Staging einen Monat mit umbesetzten Kacheln vor/nach vergleichen (Lohn-Monat, Nachweis, DATEV) — wer seine Ist-Zeit verliert, fällt auf den Plan zurück. Die Bank prüft AUS (Verhalten von heute) und `"an"`.
