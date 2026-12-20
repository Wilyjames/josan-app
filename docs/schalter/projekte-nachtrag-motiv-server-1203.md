# Schalter `projekte:nachtrag_motiv_server_1203` — Grund einer Ablehnung / Stornierung am Server

03.12.2026, M11 (NACHTRAG-MODELL-1203, Revue M3 Punkt 8, Branche `m11/nachtrag-modell-1203`). Migration
`20261203004200_nachtrag_motiv_server.sql`, Inverse `supabase/rollback/20261203004200_nachtrag_motiv_server_inverse.sql`
(nie automatisch). Standard AUS (Schlüssel fehlt). Server-Schlüssel (`read_from`), kein Client-Schalter.

## Was AN tut
Garde `trg_18f_nachtrag_motiv_server` (BEFORE INSERT/UPDATE auf `app_state`, `state:nachtraege` / `demo:state:nachtraege`):
ein Nachtrag, dessen Status zu **abgelehnt** oder **storniert** WIRD (von jedem Status, auch neu angelegt), braucht als
letzte Zeile im `verlauf` eine nicht leere `notiz` — sonst **23514** « Eine Ablehnung/Stornierung braucht ihren Grund ».
Dieselbe Regel wie die Befehlsprüfung `nachtragEinreichen` (n°115, AUD-D14-005), jetzt auch am Server.

Nicht geprüft: Status unverändert (ein altes « abgelehnt » ohne Grund wird nie neu beurteilt), Rückzug, Service,
unlesbarer Wert. Schneller Weg: weder « abgelehnt » noch « storniert » im neuen Wert → nichts wird gelesen.

## Bestandsaufnahme vor dem Einschalten (an M3, 03.12)
Einziger Schreiber eines Status: `projekteRepository.nachtragStatus` (schreibt immer eine Verlaufszeile mit `notiz`).
Aufrufer nach abgelehnt/storniert: Befehl `nachtragEinreichen` (Grund Pflicht), Geste des Nachtrag-Modells (Grund
Pflicht). `nachtragAbrechnen` → abgerechnet, Demo-Welt → eingereicht. Keine Edge-Funktion, keine Migration schreibt
diese Status.

## AUS
Die Garde tut nichts (erste Zeile nach dem Gleichheitstest).

## Zurück
Schlüssel AUS (sofort). Inverse: verweigert 55000 unter dem Schlüssel; entfernt `trg_18f` und die 2 Funktionen.

## Bänke
- `src/modules/projekte/__tests__/nachtrag-motiv-server-pglite.test.js` (AN: Ablehnung / Storno ohne Grund → 23514,
  mit Grund → durch; neu als abgelehnt → 23514; andere Schreibvorgänge unberührt; Service nicht geprüft. AUS: durch.
  Inverse 55000 / Entfernen). `M11_MOTIV_OHNE=1` → rot.
