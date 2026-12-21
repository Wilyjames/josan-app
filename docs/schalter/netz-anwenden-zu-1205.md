# Schalter `zwilling:schritt_steuerung_1204` (Los 32) — der direkte Weg `netz_steuerung_anwenden` nur mit Endbedingungen aus dem Katalog

05.12.2026, M40-NZ (Los 32, Antwort 32 von M3). Migration `20261205100800_netz_steuerung_anwenden_zu.sql`, Inverse
`supabase/rollback/20261205100800_netz_steuerung_anwenden_zu_inverse.sql` (nie automatisch). Derselbe Schlüssel wie T8
(`20261204201000_netz_schritt_steuerung.sql`, Fiche `zwilling-schritt-steuerung-1204.md`). Standard AUS (Schlüssel fehlt).

## Was der Schalter hier tut
- **AUS**: `netz_steuerung_anwenden` ist der Körper aus `20261201003700` – byte-gleich.
- **AN**: Jede Endbedingung in `werte.schritt_ende`, die **neu oder geändert** ist, muss genau die Bedingung des Katalogs für
  diesen Schritt sein (`{ quelle: <Katalog>, wenn: "da" }`), sonst 22023: „Endbedingung nicht im Katalog für diesen Schritt — nur
  die Bedingungen des Katalogs“. Entfernen bleibt erlaubt; eine unveränderte Endbedingung blockiert nichts.
- Der Katalog wird aus der Funktion von T8 gelesen (`netz_schritt_steuerung_ende_katalog`), keine Kopie. Fehlt sie, ist der
  Katalog leer: jede neue Endbedingung wird verweigert.
- Nicht betroffen: `netz_steuerung_zurueck` und `netz_echt_fortsetzen` (sie stellen einen schon gelebten Stand wieder her).

## Einschalten
Erst nach T8 und dem GO von M3: `read_from["zwilling:schritt_steuerung_1204"] = "an"` (schaltet zugleich T8 ein).
Banc: `src/lib/zwilling/__tests__/netz-anwenden-zu-1205-pglite.test.js`.
