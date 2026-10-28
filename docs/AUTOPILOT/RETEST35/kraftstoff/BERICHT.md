# RETEST 3.5 · Teil B · Kreislauf 2 « Kraftstoff » — Ziel-SHA `6553202c3`

Staging: https://josan-app-staging.josan-cockpit.workers.dev (nur diese Adresse). Hell, Desktop 1280 / Telefon 390, Playwright/Chromium.
Konten: `p-rolle-kraftstoff`, Mitarbeiter `p-vt2609-m07` (Kamil Nowak); Passwort nur aus dem Environment.

**Ergebnis: OK** (3 Prüfpunkte grün, 4 Nebenbeobachtungen ohne Fehler im Prüfumfang).

## Version
- Die Worker-Version `491b1039` ist im Client nicht sichtbar.
- Der lokale `npm run build` auf `6553202c3` erzeugt `index-DJD5nVPU.js`, und genau diesen Einstiegs-Chunk liefert Staging aus (`/` → `/assets/index-DJD5nVPU.js`). Staging = Ziel-SHA.

## Schritte

| # | Rolle · Gerät | Schritt | Erwartet | Gesehen | Beleg |
|---|---|---|---|---|---|
| 1 | mitarbeiter m07 · 390 | Kraftstoff-Anfrage „⛽ Anfrage senden“ (Schicht 03.11.26 „RETEST35 Bestätigung“, 79,83 €) | 1 Schreibvorgang auf `state:fuelreq`, kein 409 | genau 1 × `rpc/app_state_eigen_schreiben` 200, 0 × 409; danach Glocke (`glocke_senden`) und 2 Verlauf-Einträge | `k2-01-ma-telefon-vor-senden.png`, `k2-02-ma-telefon-nach-senden.png` |
| 2 | kraftstoff · 1280 | Leitstand öffnen | 0 Schreibvorgänge | 0 | `k2-03-kraftstoff-desktop-anfrage.png` |
| 3 | kraftstoff · 1280 | „Annehmen & senden“ → „Ja, freigeben“ (Notiz RETEST35) | 1 Schreibvorgang auf `state:fuelreq` | genau 1 × `PATCH state:fuelreq` (version=305) 200, kein Null-Zeilen-PATCH; danach Glocke, `dokumentregister_zeiger`, 3 Verlauf-Einträge | `k2-04-…-vor-freigabe.png`, `k2-05-…-nach-freigabe.png` |
| 4 | mitarbeiter m07 · 390 | Tankbeleg (Bild RETEST35) hochladen, OCR, „Beleg senden“ | Beleg erkannt, 1 Schreibvorgang auf `state:fuelreq` | OCR „Erkannt: 79,83 €“; 1 × `app_state_eigen_schreiben` 200; Baustelle „RETEST35 Bestätigung“ war vorbelegt → `state:tankbelegzuordnung` 1 × geschrieben | `k2-07-ma-telefon-beleg-vor-senden.png`, `k2-08-…-nach-senden.png` |
| 5 | kraftstoff · 1280 + 390 | Reiter „🛠 Zuordnung“ (K3) | automatisch erkannter + freigegebener Beleg heißt „automatisch zugeordnet“ | RETEST35-Beleg unter ZUGEORDNET (32): **„🔗 AUTOMATISCH ZUGEORDNET“**, nicht „manuell“; die 31 Altzeilen bleiben „MANUELL ZUGEORDNET“; Öffnen = 0 Schreibvorgänge; 0 pageerror | `k2-06-kraftstoff-desktop-zuordnung.png`, `k2-06-kraftstoff-telefon-zuordnung.png` |

## Grenze von Punkt 5
- Gespielt wurde der Weg, auf dem der Mitarbeiter beim Einreichen die Baustelle der Anfrage übernimmt (`modus: automatisch`).
- Der zweite K3-Weg aus EXT-02b ist auf Staging **nicht** gespielt: `belegAutoZuordnen` → `status: vorschlag` → Freigabe im LN-Management.
  - Die Freigabe (`tankbelegZuordnungFreigeben`, LnManagementView) gehört nicht zu den Rollen dieses Kreislaufs.
  - Auf dem Beleg war schon eine Zuordnung gesetzt, also gibt es keinen Vorschlag.
  - Abgedeckt nur durch die Bank `ext02b-k3-die-freigegebene-erkennung-bleibt-automatisch`.

## Nebenbeobachtungen (kein Befund im Prüfumfang)
1. **Lohnmonat 2026-10 ist auf Staging abgeschlossen.** Jede Anfrage mit Schicht im Oktober und jede „Fahrt außerhalb des Plans“ (Monat = heute) wird abgelehnt: „Monat 2026-10 ist abgeschlossen — zuerst den Monat wieder öffnen“. Das ist gewollt (`monatsTor`), dabei gibt es 0 Schreibvorgänge. Deshalb wurde eine bestätigte November-Schicht genommen. Von m01–m12 hatte nur m07 eine (die Schicht „RETEST35 Bestätigung“ aus Kreislauf 4).
2. **m01 einmalig „Kein Mitarbeiter-Datensatz“** nach dem Login, während parallel ein kraftstoff-Login lief. Die Logins davor und danach waren normal, nicht reproduziert (`k2-neben-ma-telefon-kein-mitarbeiter-datensatz.png`).
3. **Telefon 390:** Das Abzeichen „⚠ STAGING · TEST“ liegt über dem Reiter „Anträge“ unten rechts; Klicks treffen das Abzeichen. Betrifft nur Staging (`k2-neben-ma-telefon-abzeichen-ueber-antraege.png`).
4. **Nebenschreibvorgänge:**
   - Jeder Verlauf-Eintrag kostet 4 PATCH (`eventlog`, `eventlog_stand`, `eventlog_archiv_tag_…`, `eventlog_archiv_stand`) + 1 `rpc/verlauf_anhaengen`.
   - Senden und Freigeben schreiben zusätzlich `state:notifv2`.
   - `state:fuelreq` selbst wird je Geste genau einmal geschrieben.

## Testdaten (RETEST35)
- Anfrage von Kamil Nowak (m07): Schicht „RETEST35 Bestätigung“ 03.11.26, freigegeben 79,83 € mit Notiz „RETEST35 Freigabe Kreislauf 2“.
- Tankbeleg mit Bemerkung „RETEST35 Tankbeleg Kreislauf 2“.
- Nichts gelöscht.

Skripte: `scripts/retest35/kraftstoff/` (`lib.mjs`, `spiel.mjs`, `freigeben.mjs`, `beleg.mjs`, `zuordnung.mjs`).
