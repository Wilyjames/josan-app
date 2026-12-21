# `netz:audit_fix_1208` — Schalter `netz:audit_fix_1208` — Audit Dispo/Verwaltung 08.12: neue Gesten (Bestätigung vor « Übernehmen »)

08.12.2026, M3 (Los `m3/dispo-verw-fix-1208`). **Nur Client-Schlüssel**, keine Migration, daher keine Zeile in
`ETAT-CIBLE.json`. Standard AUS (Schlüssel fehlt). Nur « an » schaltet ein; fehlend, « aus », unlesbare Karte: AUS.
Code: `src/modules/tagesbericht/auditFix1208.js`.

## Was AN zeigt
- Profil-Verteilung (v3) im Cockpit: « Übernehmen » fragt vorher nach (« N Schritte — jetzt übernehmen? »). Abbrechen
  schreibt nichts.
- Mein digitaler Zwilling (Tagesbericht), Lesefehler: « konnte nicht gelesen werden » ohne das rohe Wort des Servers in
  Klammern, dazu « Erneut laden » (liest neu).

## Was nicht hinter dem Schlüssel liegt
Die echten Fehler des Audits (eine gefallene Lesung wird als « nicht gelesen » mit « Erneut laden » gesagt statt als leere
Liste oder 0 €; Reihenfolge der Schreibungen im Tausch, im Ablauf-Weitergeben und in der Bestätigung; das Datum der
Versionen in Berliner Tag TT.MM.JJJJ) gelten ohne Schlüssel.

## AUS
« Übernehmen » schreibt mit einem Klick, wie gestern ; Mein Zwilling zeigt den Lesefehler wie gestern (Byte für Byte,
Bank `mein-zwilling-premium-aus-1205`).
