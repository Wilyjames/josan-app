# Schalter `kraftstoff:lexoffice_tick_trocken_1206` (Server) — kein Leeraufruf alle 5 Minuten für wartende Testläufe

06.12.2026, M10-L (Mission 21 Punkt 7; Audit der Kreisläufe vom 04.12, Team B, weitergegebener Befund B2 T5).
Branche `m10/b-transmis-lexoffice-1206`. **Standard AUS** (fehlt in `read_from`). Migration
`supabase/migrations/20261206100700_kraftstoff_lexoffice_tick_trocken.sql`, Inverse
`supabase/rollback/20261206100700_kraftstoff_lexoffice_tick_trocken_inverse.sql` (nie automatisch). Keine Edge, kein Client.
Wirkt nur, wenn `kraftstoff:lexoffice_1201` AN ist (sonst antwortet der Tick „aus“).

## Befund
`kraftstoff_lexoffice_ticken` (20261201005100, Z. 455–458) ruft die Edge Function auf, sobald eine Zeile `wartet`/`fehler`
fällig ist. Eine Zeile `wartet` mit `trocken_am` (erneut freigegebener Testlauf, D4) nimmt `kraftstoff_lexoffice_holen`
im Modus TROCKEN (kein Lexoffice-Schlüssel) **nie** (005150 Z. 169): der Tick ruft die Edge alle 5 Minuten ins Leere, ohne Ende.

## Was der Schalter tut
- **AUS:** `kraftstoff_lexoffice_ticken` wie 20261201005100.
- **AN:** sind die **einzigen** fälligen Zeilen solche wartenden Testläufe (keine Zeile ohne `trocken_am`, keine, die
  `holen` in jedem Modus aufräumt: zurückgezogen ohne Voucher → `verworfen`, 8 Versuche → `aufgegeben`) **und** zeigt nichts
  einen echten Modus in der letzten Stunde (keine Zeile mit versuchtem POST oder Versand, die seit 60 min berührt wurde),
  ruft der Tick höchstens **einmal pro Stunde** (Rückgabe `testlauf_wartet`, nichts geschrieben). Der Modus der Edge
  (Schlüssel in ihrer Umgebung oder in der App) ist am Server nicht lesbar: der stündliche Aufruf prüft ihn. Nimmt ein
  echter Aufruf Zeilen (`post_versucht`), gilt sofort wieder der 5-Minuten-Takt.

Gelesen von: dem Körper von `public.kraftstoff_lexoffice_ticken()` (Schlüssel einmal gelesen). Zeile in
`docs/schalter/ETAT-CIBLE.json`.

## Garde, Inverse
Migration: 42883 ohne die Funktion; 55000 bei unbekanntem Körper (weder 005100 noch dieser). Wiederholbar. Kein DELETE,
keine Daten gelesen oder geschrieben. Inverse: 55000 solange der Schlüssel AN ist oder der Körper nicht die Marke trägt;
sonst Körper von 005100 byte-gleich (vor 005100⁻¹ spielen).

## Bank
`src/__tests__/m10-b-transmis-1206/lexoffice-tick-trocken-pglite.test.js` (pg_net und Vault als Attrappen, die Aufrufe
zählen) — Zeuge (Körper 005100): Aufruf alle 5 min, `holen(…, 'trocken')` nimmt nichts; AUS = dieselben Antworten in allen
Lagen; AN = ein Aufruf pro Stunde, 5-Minuten-Takt bei anderer Arbeit oder Zeichen eines echten Modus; Garde, Inverse.
Rot auf 4673161e5a, grün danach (UTC und Europe/Berlin).

## Einschalten / Zurück
Migration posieren, dann `read_from["kraftstoff:lexoffice_tick_trocken_1206"] = "an"` (M3, nach GO). Zurück: Schlüssel
entfernen oder `"aus"`.
