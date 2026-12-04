# Schalter `netz:schritt_ende_1204` (Server) und `zwilling:schritt_ende_1204` (Client) — das beobachtete Ende der Netz-Abläufe

04.12.2026, M10, Los T1 („der Faden ist gerissen“). Migrationen `20261204200400_netz_schritt_ende.sql` (neue Funktionen),
`20261204200410_netz_motor_t1.sql` (`netz_motor_ticken`, `netz_motor_fakt_da` neu definiert), `20261204200420_netz_lage_t1.sql`
(`tagesbericht_netz_lage` neu definiert). Beide Schalter Standard **AUS**. Inversen: `supabase/rollback/20261204200400_…`,
`…200410_…`, `…200420_…` (nie von selbst gespielt; Reihenfolge 200420 → 200410 → 200400; 55000 solange der Schalter „an“ ist).

## Warum
Ein Ablauf, den das Netz gestartet hat (`netz_motor_vorgaenge.herkunft = 'motor'`), hat kein Dossier. Er schloss nur über eine
Endbedingung aus `schritt_ende` (Einstellung `{}`, kein Bildschirm) oder wenn sein Signal verschwand (Schließung **ohne**
Weitergabe). Die 21 Endbedingungen des Katalogs (12 Glocken, 9 Kettenbedingungen) lagen nicht am Server; ein „melden“ auf Stufe 3
markierte nur den Vorschlag; das Ende des letzten Schritts startete nichts.

## Was der Schalter tut (Server, AN)
- **Endbedingung des Katalogs** (`netz_schritt_ende_katalog()`, gleich `KATALOG` aus `katalog.js`, Bank prüft jeden Schlüssel):
  gilt für Schritte, die das Netz gestartet hat, wenn `schritt_ende` für den Schritt nichts einstellt. Beobachtet → Schließung
  „fakt_da“ auf der Stufe des Motors (`netz_motor_aktion_anlegen` / `netz_motor_stufe`, unverändert).
- **Kettenbedingung** `bedingung:<kette>.<code>`: die Kette mit dem Objekt `k` + md5 (Konvention Los T2); erledigt → wahr,
  abgebrochen / nicht erledigt → falsch, keine Kette → **nicht gelesen** (nie geschlossen).
- **„melden“ empfangen** (Vorschlag `melden`, offen / angenommen / automatisch, nach dem Start) für diesen Schritt und dieses Objekt
  → dieselbe Schließung „fakt_da“. Auf Stufe 3 schließt damit „melden“ den Schritt wirklich.
- **„Erledigt“** (`netz_schritt_erledigt(vorgang)`): Träger des Schritts oder Leitung; 55000 bei Schalter AUS, Motor aus oder
  Testmodus; 42501 sonst. Eine Journalzeile `erledigt:vorgang:<id>:<ms>`, dann die bestehende Tür `netz_motor_ausfuehren`:
  Schritt zu, Weitergabe an den nächsten Schritt auf Stufe des Motors. Kein Dossier wird geschrieben.
- **Ende des Ablaufs**: letzter Schritt auf einen Fakt geschlossen → `netz_schritt_ende_fertig()` (30 Tage) → die Lage führt ihn
  als fertiges Dossier `funktion_folge:<modell>:<schlüssel>` (ein echtes Dossier mit derselben Id gewinnt) → die Edge-Funktion
  (unverändert) erzeugt den Fakt ENDE und die Vorschläge nach Verdrahtung und Stufe → der Motor startet ab Stufe 2
  (`netz_motor_fakt_da` `ende:` ist ohne Dossier wahr).
- **Geld** bleibt ≤ 1 (vorgeschlagen, nie ausgeführt), **Paie** wird nie verfolgt (`netz_motor_vorgang_oeffnen` → null). Keine
  Lohn-, Urlaubs-, Abwesenheits-, Zeitbefund- oder Stundenzettel-Tabelle wird gelesen.

## AUS
Server: jede neue RPC 55000; `netz_motor_ticken`, `netz_motor_fakt_da`, `tagesbericht_netz_lage` = gestern (Bank: md5 ohne die
Zeilen „-- lot T1“, gleiche Gesten auf dem Baum ohne die drei Migrationen). Client: kein Aufruf, Verlauf unverändert, keine Zeile.

## Client (`zwilling:schritt_ende_1204`, zusätzlich `tagesbericht:netz`)
`steuerungRepository.verlauf` hängt `schritt_ende_1204` (Antwort von `netz_schritt_ende_lesen`) an den Verlauf; die Karte
„Einstellung testen“ zeigt „Endbedingung: …“ für den gewählten Schritt (oder „nicht gelesen“). Beide Zwillinge spielen
„Erledigt“ als menschliche Geste nach; Schließungen auf eine Endbedingung kommen wie jede beobachtete Schließung aus dem Verlauf.

## Offen
- Die Taste „Erledigt“ für den Träger (Glocke / Liste der eigenen Schritte) ist nicht gebaut: RPC und `schrittErledigt()` liegen
  bereit.
- Weitergabe nach dem letzten Schritt: `netz_motor_ausfuehren` legt weiter eine Weitergabe an, die „hinfaellig“ wird (wie gestern).

Bänke: `src/lib/zwilling/__tests__/netz-schritt-ende-1204-pglite.test.js`,
`src/lib/zwilling/__tests__/zwilling-schritt-ende-1204-gleich-pglite.test.js`.
