# Schalter Lohn L14 / L15 (M1.ba-03, 11.11.2026) — Runbook für A

Zweig `m1/ba-03-paie-1111`. Drei Verhaltens-Schalter in `src/modules/lohn/nachweis.js` : 1 und 2 sind **Lohnbetrag**, 3 (L19) ist nur Druck.
Sie schließen die BLOQUANTEN L14 und L15 aus `docs/AUDIT-1111/lohn.md` (M2.audit-lohn, Zweig `m2/audit-lohn-1111`).
**Nur A schaltet.** Zuerst Staging, dann Prod mit dem OK des Inhabers. Keine Migration, kein `role_permissions`.

Ort : `public.app_config`, Zeile `key = 'read_from'`, Eintrag `"<schlüssel>"`, gelesen durch `schalterAn()` (`src/data/backendFlag.js`).
Nur `"an"` schaltet EIN. Fehlt der Eintrag oder steht etwas anderes darin, gilt AUS, also das Verhalten von heute.

| # | Schlüssel | AUS (heute) | `"an"` | Bank |
|---|---|---|---|---|
| 1 | `lohn:nachweis_zuschlag_vertrag_tag` | Wechselt der Vertrag im Monat zu `_oz`, gilt der Vertrag vom Monatsende : der Nachweis setzt die Zuschläge der Tage davor auf 0 €, die Lohnzeile zahlt sie | Der Vertrag des TAGES entscheidet je Zeile (`zuschlaegeErlaubt(ma, sd, tag)`, lib/vertrag.js L-M9) : Nachweis = Lohn | `ba03-l14-l15-nachweis-schalter` (L14) |
| 2 | `lohn:nachweis_feiertag_unbezahlte_schicht` | Eine Schicht, die der Lohn nicht zählt (`lohnZaehltNicht`), am Feiertag löscht den bezahlten Feiertag (Vollzeit, Baustelle) | Diese Schicht ist kein gearbeiteter Tag : der Feiertag bleibt (8 h, LN-ABGLEICH) ; eine BEZAHLTE Schicht bleibt Arbeit (Fall ①, kein Doppelgeld) | `ba03-l14-l15-nachweis-schalter` (L15) |
| 3 | `lohn:nachweis_pause_gelebt` (L19, MAJEURE) | Die gedruckte Pause = Uhrzeit-Spanne − netto : in der Nacht der Zeitumstellung (24./25.10.) −0,5 h | Pause = gelebte Spanne − netto (wie `netMinutes`) : 0,5 h ; normale Nächte unverändert. Druck/Anzeige, kein Lohnbetrag | `ba03-l19-pause-zeitumstellung` |

Bank : `TZ=Europe/Berlin npx vitest run src/modules/lohn/__tests__/ba03-l14-l15-nachweis-schalter.test.js`.
Sie prüft AUS (Verhalten von heute) und `"an"` (Sollverhalten). Die `.rouge`-Bänke von M2 (`l14-…`, `l15-…`) setzen den Schalter nicht und bleiben deshalb rot, solange AUS gilt.

Vor dem Umlegen, nur lesend : einen offenen Monat in der App ansehen (Nachweis eines Test-MA mit Vertragswechsel im Monat bzw. mit Feiertag) und die Summen notieren. Geschlossene Monate ändern sich nicht : der Nachweis liest seine Fotos.

Umlegen : `update public.app_config set value = value || '{"<schlüssel>": "an"}'::jsonb where key = 'read_from';`
Zurück : `update public.app_config set value = value - '<schlüssel>' where key = 'read_from';` (wirkt in ≤ 5 min).
