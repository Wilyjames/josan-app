# RETEST Zeiterfassung (3.5.2) — Staging, 28.10.2026 ca. 15:30–15:48 UTC

Auftrag: Koordinator PR #20 (Kommentare 6470198141, 6473032052), über den Leitstand.
Staging-Einstieg `assets/index-CItgFA_d.js`; ein lokaler Build von 7ad87f96b ergibt `index-B9n8FY29.js` → Staging läuft NICHT exakt auf 7ad87f96b.

## Vorbedingung: ein Testkonto, das HEUTE Sakra ist
Die Sakra-Ansicht der Zeiterfassung (`data-anker="ma-sakra-zeit"`) erscheint nur für den Mitarbeiter,
der laut Wochenplan heute (28.10.) Sakra seines Blocks ist (`sakraHeute`, MaPlan).
- chefin › Cockpit: 12 Zeilen mit « ⭐ Sakra » heute — keine davon ist ein Testkonto (VT2609 m01–m15).
- chefin › Cockpit/Wochenplan KW 44: keines der 15 VT2609-Testkonten steht im Plan.
- p-rolle-mitarbeiter › Plan KW 44: « 0 Einsätze · 0:00 h », keine Sakra-Karte.
→ Kein Konto mit Zugangsdaten in der Umgebung ist heute Sakra. Plan nicht umgebaut, nichts angelegt.

## Ergebnis
- (1) Sakra trägt Ist-Zeit eines Kollegen derselben Schicht ein: NICHT MÖGLICH (kein Testkonto ist heute Sakra).
- (2) dasselbe für MA einer anderen Baustelle → abgelehnt: NICHT MÖGLICH (gleiche Ursache).
- (3) lohn korrigiert den Eintrag: NICHT MÖGLICH (kein Eintrag aus (1)); fremde Einträge nicht verändert.
  Nur lesend geprüft, lohn › Lohn-Monat › Zeiterfassung: Spalten PERSON · PLAN · IST (SAKRA/TEAM) · IST (LOHN-MANAGER) · ABWEICHUNG · ABRECHNUNG (LOHN-MANAGER) · …
  → Soll · Ist (Sakra) · Ist (Lohn) nebeneinander: OK (`03-lohn-zeiterfassung-tabellenkopf-desktop.png`). Chips « geprüft » in den gesetzten Kästen: 0.

Keine Fehlermeldung, kein HTTP-Fehler beobachtet; Logins diesmal ohne Hänger.
Skripte: `scripts/retest35/zeit/`.

---

# RETEST Zeiterfassung (voll) — Freigabe Koordinator PR #20 6473675726 Punkt 2 · 16:10–16:15 UTC

Ziel: als Dispo-Rolle (einsatzleiter) einen Test-Einsatz « RETEST 3.5.2 Sakra » auf einer VT2609-Test-Baustelle, KW 44, heute oder morgen, anlegen.
- Wochenplan KW 44 (einsatzleiter): 19 Zeilen, keine VT2609-Baustelle darunter.
- « ＋ Baustelle » am heutigen Tag (Mi 28.10) und am morgigen (Do 29.10): kein Dialog, Hinweis
  « Oktober 2026 — Monat abgeschlossen: keine Änderung mehr möglich. » (`01-einsatzleiter-wochenplan-heute-gesperrt-desktop.png`, nur der Hinweis).
- Die Sakra-Ansicht gilt nur für den HEUTIGEN Tag (`sakraHeute`) → ein Einsatz an einem späteren, offenen Tag (ab 01.11.) macht heute niemanden zum Sakra.
→ Kein Einsatz angelegt; der Monatsabschluss wurde nicht angetastet. (1)–(3) bleiben NICHT MÖGLICH.
Beobachtung: Beim Öffnen des Wochenplans und den zwei Plus-Klicks gingen `app_state_praefix_marken` ×2 und `PATCH app_state` ×1 heraus (Inhalt nicht gelesen).
