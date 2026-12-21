# Schalter `kraftstoff:lexoffice_ersetzt_pruefen_1206` (Server) — ersetzter Beleg nach möglichem Versand bleibt „in Lexoffice prüfen“

06.12.2026, M10-L (Mission 21 Punkt 6; Audit der Kreisläufe vom 04.12, Team B, weitergegebener Befund B2 T3).
Branche `m10/b-transmis-lexoffice-1206`. **Standard AUS** (fehlt in `read_from`). Migration
`supabase/migrations/20261206100500_kraftstoff_lexoffice_ersetzt_pruefen.sql`, Inverse
`supabase/rollback/20261206100500_kraftstoff_lexoffice_ersetzt_pruefen_inverse.sql` (nie automatisch). Keine Edge, kein Client.
Wirkt nur, wenn `kraftstoff:lexoffice_1201` AN ist (sonst entsteht keine Zeile).

## Befund
`kraftstoff_lexoffice_eintragen` (20261201005140, Z. 69–94): Tankbeleg gesendet (50 €, Beleg f-alt) → Prüfung wieder
geöffnet (Rückzug: Status bleibt, `zurueckgezogen_am` gesetzt, „Nicht mehr angenommen — in Lexoffice prüfen“) → mit einem
**anderen** Beleg über **denselben** Betrag erneut eingereicht → Prüfung: das Upsert löscht `zurueckgezogen_am`, Status und
Anhänge bleiben → grünes „an Lexoffice gesendet“, Lexware behält den abgelehnten Beleg, nichts fordert zur Prüfung auf.

## Was der Schalter tut
- **AUS:** `kraftstoff_lexoffice_eintragen` wie 20261201005140 (die Markierung wird bei der erneuten Prüfung gelöscht).
- **AN:** bei der erneuten Prüfung einer Zeile, deren POST abgegangen sein kann (`lexoffice_voucher_id` bekannt oder
  `post_versucht`), die weder `wartet_freigabe` noch `verworfen` ist, und deren Anhänge sich **unterscheiden** (ohne
  Reihenfolge verglichen), **bleibt** `zurueckgezogen_am`: die Plakette sagt weiter „Nicht mehr angenommen — in Lexoffice
  prüfen“. Bei Lexware wird nichts storniert oder neu gesendet (wie in 005130 gibt es keine Stornoregel). Gleiche Anhänge
  (derselbe Beleg erneut angenommen) oder nichts kann abgegangen sein (Testlauf; die erneute Freigabe nimmt die aktuellen
  Anhänge, N3): Markierung gelöscht wie gestern.

Gelesen von: dem Körper von `public.kraftstoff_lexoffice_eintragen(text, text, text, text, text, text[])` (Schlüssel einmal
gelesen). Zeile in `docs/schalter/ETAT-CIBLE.json`.

## Garde, Inverse
Migration: 42883 ohne die Funktion; 55000 bei unbekanntem Körper (weder 005140 noch dieser). Wiederholbar. Kein DELETE,
keine Daten gelesen oder geschrieben. Inverse: 55000 solange der Schlüssel AN ist oder der Körper nicht die Marke trägt;
sonst Körper von 005140 byte-gleich (vor 005140⁻¹ spielen).

## Bank
`src/__tests__/m10-b-transmis-1206/lexoffice-ersetzt-pruefen-pglite.test.js` — Zeuge (Körper 005140) zeigt den Fehler;
AUS = die Zeile von gestern Feld für Feld; AN = Markierung bleibt; gleiche Anhänge / Testlauf = wie gestern; Garde,
Inverse. Rot auf 4673161e5a, grün danach (UTC und Europe/Berlin).

## Einschalten / Zurück
Migration posieren, dann `read_from["kraftstoff:lexoffice_ersetzt_pruefen_1206"] = "an"` (M3, nach GO). Zurück: Schlüssel
entfernen oder `"aus"` (sofort wirksam, nächste Prüfung).
