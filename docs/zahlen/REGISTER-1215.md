# Register der Zahlen des Zwillings — 15.12.2026 (Z · ZAHLEN 1215)

Erzeugt von `scripts/zahlen-register-1215.mjs` (nicht von Hand ändern). Basis reprise/train-1215 @2cfbe7e8a3, Zweig reprise/z4-1215 (auf reprise/k8c-1215 @2de138471b).

- Welt : src/__tests__/zahlen-1215/welt.js (W1, W1L, W2, W4 übernommen ; W3, W5–W12 neu) — alle Daten erfunden
- Uhr : Bänke mit fester Uhr (vi.setSystemTime), je einmal TZ=UTC und TZ=Europe/Berlin ; die Gold-Anzeige ist in beiden gleich
- Schlüssel : Zug : Karte der Prod (karte-prod-1215.json, 01:45Z) + hotfix:machbarkeit_paar_1215, hotfix:lesbar_1215, hotfix:regler_messung_1215 (À POSER) + hotfix:zahlen_1215 (ce couloir) ; „prod_heute“ : was die Prod-Karte heute zeigt, wenn es abweicht
- Kopf : auf diesem Zweig sind alle 84 Zahlen richtig : die 11 „falsch“ (Prod heute) bestehen wartet-auf-korrektur.test.js, Z-ROB-14 besteht z-zahlen-k1014-1215.test.jsx

**84 Zahlen** · **73 richtig** (mit den Schlüsseln des Zugs ; davon 16 heute in der Prod noch falsch) · **11 falsch** (warten auf ihre Korrektur).

## Zahlen

| id | Schirm | Gold (UTC = Berlin) | Rechnung | Basis · Einheit · Zeitraum | Korr. | Stand | Bank |
|---|---|---|---|---|---|---|---|
| Z-KET-01 | Zwilling › Kette | 1.052 Std. | KW 49 : A 20×8 + 4×5 (Sa storniert) + B 15×8 + C 15×8 + D 8×8,6 = 160 + 20 + 120 + 120 + 68,8 = 488,8 ; KW 50 : A 22×8 + B 15×8 + C 15×8 + D 10×8 + E 8×8,4 = 176 + 120 + 120 + 80 + 67,2 = 563,2 ; 488,8 + 563,2 = 1.052 | alle beauftragten Stunden der Fenster (aus Wochenplan) · Std. · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | 8 | richtig | zahlen-1215.test.js › Z-KET-01 |
| Z-KET-02 | Zwilling › Kette | 1.032 Std. − 20 Std. | 1.052 − 4×5 (Samstag KW 49 storniert) = 1.032 ; Verlust 20 | Beauftragt 1.052 · Std. · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | — | richtig | zahlen-1215.test.js › Z-KET-02 |
| Z-KET-03 | Zwilling › Kette | 964,8 Std. − 67,2 Std. | 1.032 − 8×8,4 (Baustelle E, KW 50, zwei Personen nicht bestätigt) = 964,8 ; Verlust 67,2 | Geplant 1.032 · Std. · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | — | richtig | zahlen-1215.test.js › Z-KET-03 |
| Z-KET-04 | Zwilling › Kette | 472 Std. + 492,8 Std. noch nicht erfasst | belegt durch LN : KW 49 A 160 + B 120 + C (120 − Fr abgelehnt 3×8 = 24) = 376 ; KW 50 A Mo–Mi 3×4×8 = 96 → 472 ; offen 964,8 − 472 = 492,8 (kein Verlust) | Bestätigt 964,8 · Std. · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | 13 | richtig | zahlen-1215.test.js › Z-KET-04 |
| Z-KET-05 | Zwilling › Kette | 472 Std. · bis „Nachgewiesen“ · 44,9 % | LN akzeptiert/unterschrieben = 472 ; 472 / 1.052 = 44,87 % → 44,9 % | Beauftragt 1.052, bis „Nachgewiesen“ · Std. und % · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | 8 | richtig | zahlen-1215.test.js › Z-KET-05 |
| Z-KET-06 | Zwilling › Kette | 87,2 Std. · 8,3 % der beauftragten Stunden | Verluste 20 (Geplant) + 67,2 (Bestätigt) = 87,2 ; 87,2 / 1.052 = 8,29 % → 8,3 % ; die 492,8 offenen Std. sind kein Verlust | Beauftragt 1.052 · Std. und % · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | 8 | richtig | zahlen-1215.test.js › Z-KET-06 |
| Z-KET-07 | Zwilling › Kette | Engpass: Bestätigt (− 67,2 Std.) | größter Verlust : Bestätigt 67,2 > Geplant 20 > sonst 0 | Verlust je Glied · Std. · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | 8 | richtig | zahlen-1215.test.js › Z-KET-07 |
| Z-KET-08 | Zwilling › Kette | Zeitraum: KW 49–50 · 30.11.–13.12.2026 | Montag KW 49 = 30.11.2026 bis heute So 13.12.2026 | Fenster der Kette · Datum · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | 8 | richtig | zahlen-1215.test.js › Z-KET-08 |
| Z-KET-09 | Zwilling › Kette | Stand 08:14 Uhr | 07:14Z = 08:14 Uhr in Berlin (MEZ, UTC+1) ; in UTC und in Berlin gleich geschrieben | Lesezeit · Uhr (Berlin) · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | — | richtig | zahlen-1215.test.js › Z-KET-09 |
| Z-KET-10 | Zwilling › Kette | 64 Std. · 2 Fälle | Einweisung fehlt : KW 51 A Mo + Di, je 4 Personen × 8 = 32 → 64 Std. ; 2 Fälle | geplante Schichten der nächsten 4 Wochen · Std. und Fälle · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | — | richtig | zahlen-1215.test.js › Z-KET-10 |
| Z-KET-11 | Zwilling › Kette | 24 Std. · 1 Fall | TÜV läuft ab : KW 52 C Mi, 3 Personen × 8 = 24 Std. ; 1 Fall | geplante Schichten der nächsten 4 Wochen · Std. und Fälle · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | — | richtig | zahlen-1215.test.js › Z-KET-11 |
| Z-KET-12 | Zwilling › Kette | 3 Fälle | 3 Kraftstoff-Belege offen (Fälle, keine Stunden) | Kraftstoff-Belege · Fälle · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | — | richtig | zahlen-1215.test.js › Z-KET-12 |
| Z-KET-13 | Zwilling › Kette | 128 Schichten geprüft | 4 Wochen × (A 5 Tage × 4 + C 4 Tage × 3 = 32) = 128 | geplante Schichten der nächsten 4 Wochen · Schichten · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | — | richtig | zahlen-1215.test.js › Z-KET-13 |
| Z-KET-14 | Zwilling › Kette | noch nicht erfasst · 964,8 Std. | Freigabe nicht gelesen → nicht erfasst ; offen = Bestätigt 964,8 (keine falsche 0) | Bestätigt 964,8 · Std. · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | — | richtig | zahlen-1215.test.js › Z-KET-14 |
| Z-KET-15 | Zwilling › Kette | nicht gemessen | Bilanz ohne Quelle → nicht gemessen (keine falsche 0) | — · — · KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin) | — | richtig | zahlen-1215.test.js › Z-KET-15 |
| Z-ZIE-01 | Zwilling › Ziele (Kette der Stunde) | 91,7 % der Stunden ohne Verlust, bis „Nachgewiesen“ · 964,8 von 1.052 Std · KW 49–50 | 1.052 − 20 − 67,2 = 964,8 ohne Verlust ; 964,8 / 1.052 = 91,71 % ; letztes gemessenes Glied : Nachgewiesen (Freigegeben, Bilanz ohne Messung) | Beauftragt 1.052, bis „Nachgewiesen“ · % · KW 49–50 · 30.11.–13.12.2026 | 8 | richtig | zahlen-1215.test.js › Z-ZIE-01 |
| Z-ZIE-02 | Zwilling › Ziele (Kette der Stunde) | Engpass ist „Bestätigt“ (− 67,2 Std.) | größter Verlust : Bestätigt 67,2 | Verlust je Glied · Std. · KW 49–50 · 30.11.–13.12.2026 | 8 | richtig | zahlen-1215.test.js › Z-ZIE-02 |
| Z-ZIE-03 | Zwilling › Ziele (Kette der Stunde) | 87,2 Std. verloren gegangen | 20 + 67,2 = 87,2 | Beauftragt 1.052 · Std. · KW 49–50 · 30.11.–13.12.2026 | 8 | richtig | zahlen-1215.test.js › Z-ZIE-03 |
| Z-ZIE-04 | Zwilling › Ziele (Kette der Stunde) | 1.032 Std. · 98,1 % | 1.032 / 1.052 = 98,10 % | Beauftragt 1.052 · Std. und % · KW 49–50 · 30.11.–13.12.2026 | — | richtig | zahlen-1215.test.js › Z-ZIE-04 |
| Z-ZIE-05 | Zwilling › Ziele (Kette der Stunde) | 472 Std. · 44,9 % · + 492,8 Std. noch nicht erfasst | 472 / 1.052 = 44,87 % ; offen 964,8 − 472 = 492,8 | Beauftragt 1.052 · Std. und % · KW 49–50 · 30.11.–13.12.2026 | 13 | richtig | zahlen-1215.test.js › Z-ZIE-05 |
| Z-LEI-01 | Leitstand › Lage | 0 % in der Bilanz · 0 von 563,2 Std. in der Bilanz · KW 50 | Bilanz KW 50 = 0 (nichts abgerechnet) ; 0 / 563,2 = 0 % | Beauftragt KW 50 = 563,2, bis Bilanz · % · KW 50 · Mo 07.12.–Sa 12.12.2026 (geschlossene Tage ; heute So 13.12.) | 8 | richtig (Zug) — Prod heute : 0 % nachgewiesen am Ende der Kette (ohne Basis und KW) | zahlen-1215.test.js › Z-LEI-01 |
| Z-LEI-12 | Leitstand › Lage | 563,2 Std. zu prüfen. | Korrektur 13 : was nicht in der Bilanz ist, ist zu prüfen, nie verloren : 563,2 − 0 = 563,2 | Beauftragt KW 50 = 563,2 ; Bilanz 0 · Std. · KW 50 · Mo 07.12.–Sa 12.12.2026 (geschlossene Tage ; heute So 13.12.) | 8, 13 | richtig (Zug) — Prod heute : „Durchgeführt“ verliert die meisten Stunden: − 40 Std. (falsch : Bestätigt verliert 67,2) | zahlen-1215.test.js › Z-LEI-12 |
| Z-LEI-13 | Leitstand › Lage | Stunden zu prüfen 563,2 Stunden · Hier hängt es gerade: Durchführung 107,2 Std. unter dem Soll von „Durchgeführt“ | Kachel : 563,2 − 0 (Bilanz) = 563,2 ; Engpass Durchgeführt : 563,2 − 456 = 107,2 | Beauftragt KW 50 = 563,2 ; Bilanz 0 ; Durchgeführt unter Soll · Stunden · KW 50 · Mo 07.12.–Sa 12.12.2026 (geschlossene Tage ; heute So 13.12.) | 8, 13 | richtig (Zug) — Prod heute : 107 Stunden (auf ganze Stunden gerundet ; dieselbe Seite schreibt 107,2 Std.) — mit Korrektur 13 ohne diesen Schlüssel : „563 Stunden“ neben „0 von 563,2 Std.“ | zahlen-1215.test.js › Z-LEI-13 |
| Z-LEI-02 | Leitstand › Lage | 563,2 Std. | A 22×8 + B 15×8 + C 15×8 + D 10×8 + E 8×8,4 = 176 + 120 + 120 + 80 + 67,2 = 563,2 | aus Wochenplan, KW 50 · Std. · KW 50 · Mo 07.12.–Sa 12.12.2026 (geschlossene Tage ; heute So 13.12.) | — | richtig | zahlen-1215.test.js › Z-LEI-02 |
| Z-LEI-03 | Leitstand › Lage | 496 Std. − 67,2 Std. | 563,2 − E 8×8,4 = 496 | Beauftragt 563,2 · Std. · KW 50 · Mo 07.12.–Sa 12.12.2026 (geschlossene Tage ; heute So 13.12.) | — | richtig | zahlen-1215.test.js › Z-LEI-03 |
| Z-LEI-04 | Leitstand › Lage | 280 Std. erfasst · − 40 Std. · 176 Std. offen | Ist : A Mo–Do 16×8 = 128 − A Mi 3 nicht durchgeführt 24 + A Fr anwesend 4×8 = 32 + B Mo–Do (12 − 2)×8 = 80 + D Mo–Do 8×8 = 64 → 280 ; Verlust A Mi 24 + B Di 16 = 40 ; offen 496 − 280 − 40 = 176 | Bestätigt 496 · Std. · KW 50 · Mo 07.12.–Sa 12.12.2026 (geschlossene Tage ; heute So 13.12.) | 13 | richtig | zahlen-1215.test.js › Z-LEI-04 |
| Z-LEI-05 | Leitstand › Lage | 72 Std. · 384 Std. offen | LN unterschrieben A Mo–Mi 3×4×8 = 96 − A Mi 3×8 = 24 → 72 ; offen 456 − 72 = 384 | Durchgeführt (wirksam 456) · Std. · KW 50 · Mo 07.12.–Sa 12.12.2026 (geschlossene Tage ; heute So 13.12.) | — | richtig | zahlen-1215.test.js › Z-LEI-05 |
| Z-LEI-06 | Leitstand › Lage | 0 Std. · 456 Std. offen | keine Bilanz in KW 50 : 0 ; offen 456 | Nachgewiesen · Std. · KW 50 · Mo 07.12.–Sa 12.12.2026 (geschlossene Tage ; heute So 13.12.) | — | richtig | zahlen-1215.test.js › Z-LEI-06 |
| Z-LEI-07 | Leitstand › Lage | Kachel „Stunden zu prüfen“ 563,2 Std. | Korrektur 13 : 563,2 beauftragt − 0 in der Bilanz = 563,2 zu prüfen (vorher : 67,2 + 40 = 107,2 „Lücke“) | Beauftragt 563,2 ; Bilanz 0 · Std. · KW 50 · Mo 07.12.–Sa 12.12.2026 (geschlossene Tage ; heute So 13.12.) | 8, 13 | richtig | zahlen-1215.test.js › Z-LEI-07 |
| Z-LEI-08 | Leitstand › Lage | Engpass Durchgeführt · 107,2 Std. unter dem Soll von „Durchgeführt“ | Soll Durchgeführt = Beauftragt 563,2 ; wirksam 456 → 563,2 − 456 = 107,2 unter Soll | Soll je Glied (100 % der Vorstufe) · Std. · KW 50 · Mo 07.12.–Sa 12.12.2026 (geschlossene Tage ; heute So 13.12.) | 8, 13 | richtig | zahlen-1215.test.js › Z-LEI-08 |
| Z-LEI-09 | Leitstand › Lage | KW 49: 12 % | Bilanz KW 49 = LV-Abruf 60 Std. (Projekt Nord, 03.12.) ; 60 / 488,8 = 12,27 % → 12 % | Beauftragt KW 49 = 488,8, bis Bilanz · % · KW 50 · Mo 07.12.–Sa 12.12.2026 (geschlossene Tage ; heute So 13.12.) | 8 | richtig | zahlen-1215.test.js › Z-LEI-09 |
| Z-LEI-10 | Leitstand › Lage | Einsatzleitung 100 % · 107,2 Std. | die ganze Lücke 107,2 liegt bei der Einsatzleitung : 107,2 / 107,2 = 100 % | Lücke 107,2 · % und Std. · KW 50 · Mo 07.12.–Sa 12.12.2026 (geschlossene Tage ; heute So 13.12.) | — | richtig | zahlen-1215.test.js › Z-LEI-10 |
| Z-REG-04 | Leitstand › Regelkreis schließt die Lücke | „Durchgeführt“ liegt 107,2 Std. unter seinem Soll. | wie Z-LEI-08 : 563,2 − 456 = 107,2 | Soll des Engpass-Glieds · Std. · KW 50 · Mo 07.12.–Sa 12.12.2026 | 10 | richtig | zahlen-1215.test.js › Z-REG-04 |
| Z-ABL-01 | Regler › Ziele › Abläufe | 83,1 % fristgerecht · 71 Schritte, 12 zu spät | 42 + 18 + 11 = 71 Schritte ; 5 + 6 + 1 = 12 zu spät ; 59 / 71 = 83,10 % | alle Schritte der 3 aktiven Abläufe, 28 Tage · % · letzte 28 Tage (Stand 13.12.2026) | — | richtig | zahlen-1215.test.js › Z-ABL-01 |
| Z-ABL-02 | Regler › Ziele › Abläufe | 2 unter Soll | Abwesenheit 88,1 < 90 ; Tankkontrolle 66,7 < 95 ; Fahrzeug 90,9 ≥ 90 | aktive Abläufe · Abläufe · letzte 28 Tage (Stand 13.12.2026) | — | richtig | zahlen-1215.test.js › Z-ABL-02 |
| Z-ABL-03 | Regler › Ziele › Abläufe | 88,1 % · −1,9 Pkt. · Soll 90 % | 37 / 42 = 88,10 % ; Soll 90 (Ausgangswert) ; 88,1 − 90 = −1,9 | 42 Schritte · % und Pkt. · letzte 28 Tage (Stand 13.12.2026) | — | richtig | zahlen-1215.test.js › Z-ABL-03 |
| Z-ABL-04 | Regler › Ziele › Abläufe | 66,7 % · −28,3 Pkt. · Soll 95 % | 12 / 18 = 66,67 % ; Soll 95 (Leitung) ; 66,7 − 95 = −28,3 | 18 Schritte · % und Pkt. · letzte 28 Tage (Stand 13.12.2026) | — | richtig | zahlen-1215.test.js › Z-ABL-04 |
| Z-ABL-05 | Regler › Ziele › Abläufe | 90,9 % · +0,9 Pkt. · Soll 90 % | 10 / 11 = 90,91 % ; 90,9 − 90 = +0,9 | 11 Schritte · % und Pkt. · letzte 28 Tage (Stand 13.12.2026) | — | richtig | zahlen-1215.test.js › Z-ABL-05 |
| Z-ABL-06 | Regler › Ziele › Abläufe | erreichbar 77,3 % | beste 4 Wochen 80, 78, 76, 75 → 309 / 4 = 77,25 → 77,3 | 12 Wochen · % · letzte 28 Tage (Stand 13.12.2026) | — | richtig | zahlen-1215.test.js › Z-ABL-06 |
| Z-ABL-07 | Regler › Ziele › Abläufe | −3,5 Pkt. | letzte 4 Wochen (69, 72, 66, 67) = 68,5 ; davor (72, 70, 75, 71) = 72 ; 68,5 − 72 = −3,5 | 8 Wochen · Pkt. · letzte 28 Tage (Stand 13.12.2026) | — | richtig | zahlen-1215.test.js › Z-ABL-07 |
| Z-ABL-08 | Regler › Ziele › Abläufe | Frist für „Belege abgleichen“ auf 5 Werktage statt 3 Werktage: 88,9 % fristgerecht (+22,2 Pkt.) | 5 Werktage : 2 von 18 zu spät → 16 / 18 = 88,89 % ; 88,9 − 66,7 = +22,2 | 18 Schritte, neu gespielt · % und Pkt. · letzte 28 Tage (Stand 13.12.2026) | — | richtig | zahlen-1215.test.js › Z-ABL-08 |
| Z-ABL-09 | Regler › Ziele › Abläufe | 23 Abläufe ohne Schritte in den letzten 4 Wochen | 26 Modelle − 3 aktive = 23 | 26 Abläufe · Abläufe · letzte 28 Tage (Stand 13.12.2026) | — | richtig | zahlen-1215.test.js › Z-ABL-09 |
| Z-REG-01 | Regler › Selbstständigkeit (Vorschau) | 661 Aktionen dürfen von allein laufen (eingestellt) · 104 bleiben bei dir: deine Zeilen, Projekte, Lohn | eingestellt 661 ; bleiben 104 (Lohn 14 + Projekte 40 + eigene 50) | Katalog 765 = 661 + 104 · Aktionen · heute (Einstellung, keine Woche) | 12 | richtig (Zug) — Prod heute : 661 Aktionen laufen von allein · 104 bleiben bei dir: deine Zeilen, Projekte, Lohn | zahlen-1215.test.js › Z-REG-01 |
| Z-REG-03 | Regler › Szenario › Frist | 5 zu spät → 0 · +11,9 Pkt. | Schritt 2 mit 4 Tagen : 0 von 42 zu spät ; 100 − 88,1 = +11,9 | 42 Schritte, neu gespielt · Schritte und Pkt. · letzte 28 Tage, neu gespielt | — | richtig | zahlen-1215.test.js › Z-REG-03 |
| Z-MAB-01 | Einsatzsteuerung › Woche prüfen (Machbarkeit) | 1 Posten fehlt · 2 offen | A und B je 1 SI in derselben Nacht ; nur X → X deckt 1 Posten ; 2 − 1 = 1 fehlt | Posten der Woche · Posten · KW 52 · Mo 21.12.2026, Nacht 22:00–06:00 | 1 | richtig (Zug) — Prod heute : [2, 0, null] : „keine Lücke“ — X zweimal gezählt | zahlen-1215.test.js › Z-MAB-01 |
| Z-MAB-02 | Einsatzsteuerung › Woche prüfen (Machbarkeit) | 1 Posten fehlt · 2 offen | A SI, B SA, selbe Stunden ; X hat beide Scheine, arbeitet aber nur einmal → 1 fehlt | Posten der Woche · Posten · KW 52 · Mo 21.12.2026, Nacht 22:00–06:00 | 1 | richtig (Zug) — Prod heute : [2, 0, null] : „keine Lücke“ — X zweimal gezählt | zahlen-1215.test.js › Z-MAB-02 |
| Z-MAB-03 | Einsatzsteuerung › Woche prüfen (Machbarkeit) | 2 Posten fehlen · 1 Kasten | 1 Kasten mit 3 SI, nur X → 3 − 1 = 2 fehlen, 1 Kasten mit Lücke | Posten der Woche · Posten und Kästen · KW 52 · Mo 21.12.2026, Nacht 22:00–06:00 | 1 | richtig (Zug) — Prod heute : [3, 1, null] | zahlen-1215.test.js › Z-MAB-03 |
| Z-MAB-04 | Einsatzsteuerung › Woche prüfen (Machbarkeit) | 2 Posten fehlen · 2 Kästen | 3 Kästen mit je 1 SI, nur X → 3 − 1 = 2 fehlen, 2 Kästen mit Lücke | Posten der Woche · Posten und Kästen · KW 52 · Mo 21.12.2026, Nacht 22:00–06:00 | 1 | richtig (Zug) — Prod heute : [3, 0, null] : „keine Lücke“ | zahlen-1215.test.js › Z-MAB-04 |
| Z-MAB-09 | Einsatzsteuerung › Woche prüfen (Machbarkeit) | 0 Posten fehlen · umgekehrt 0 | A SI, B SA ; X (SI + SA), Y (SI) → Y auf A, X auf B : 0 fehlen ; in umgekehrter Reihenfolge ebenso | Posten der Woche · Posten · KW 52 · Mo 21.12.2026, Nacht 22:00–06:00 | 1 | richtig (Zug) — Prod heute : [2, null, 2, null] | zahlen-1215.test.js › Z-MAB-09 |
| Z-MAB-05 | Zwilling › Machbarkeit eines Auftrags (Unterkunft, Material) | 1 von 5 Nächten · 4 Nächte fehlen | Buchung 12.10.–12.10. (eine Nacht, eine Person) → Nacht 12.10. belegt, 13.–16.10. nicht ; 5 − 1 = 4 | 5 Nächte · Nächte · Nächte 12.–16.10.2026 | 2 | richtig (Zug) — Prod heute : „gebucht“ : der ganze Aufenthalt gedeckt | zahlen-1215.test.js › Z-MAB-05 |
| Z-MAB-06 | Zwilling › Machbarkeit eines Auftrags (Unterkunft, Material) | 20 Personen-Nächte · 1 gedeckt · 19 offen | Funktionen 1 + 2 + 1 = 4 Personen × 5 Nächte = 20 ; 1 Bett in der Nacht 12.10. → 1 gedeckt ; 20 − 1 = 19 | 4 Personen × 5 Nächte · Personen-Nächte · Nächte 12.–16.10.2026 | 2 | richtig (Zug) — Prod heute : keine Zählung je Person und Nacht | zahlen-1215.test.js › Z-MAB-06 |
| Z-MAB-07 | Zwilling › Machbarkeit eines Auftrags (Unterkunft, Material) | 4 gebraucht, 2 frei — 2 fehlen (je Nacht) | zwei Zeilen „Funkgerät 2“ → 4 gebraucht ; Bestand 2 → 2 fehlen in jeder der 5 Nächte | Bestand 2 je Nacht · Stück je Nacht · Nächte 12.–16.10.2026 | 3 | richtig (Zug) — Prod heute : Material in allen Nächten verfügbar | zahlen-1215.test.js › Z-MAB-07 |
| Z-ABD-01 | Zwilling › Vorausblick › Abdeckung je KW | −1 · Posten fehlt · Bedarf 2 · SI | Bedarf 2 SI am Mo ; Kapazität 1 (X einmal je Tag) ; 2 − 1 = 1 | Personen je Tag (Bedarf und Kapazität) · Personen-Tage · KW 52 · 21.–27.12.2026 | 1, 7 | richtig | zahlen-1215.test.js › Z-ABD-01 |
| Z-ABD-02 | Zwilling › Vorausblick › Abdeckung je KW | −1 · Posten fehlt · Bedarf 2 · SA | Bedarf SI 1 + SA 1 = 2 ; X zählt einmal → Kapazität 1 ; 1 fehlt | Personen je Tag · Personen-Tage · KW 52 · 21.–27.12.2026 | 1, 7 | richtig (Zug) — Prod heute : 2 · verfügbar · Bedarf 2 (X in SI und SA gezählt) | zahlen-1215.test.js › Z-ABD-02 |
| Z-ABD-03 | Zwilling › Vorausblick › Abdeckung je KW | −2 · Posten fehlen · Bedarf 3 · SI | Bedarf 3, Kapazität 1 → 2 | Personen je Tag · Personen-Tage · KW 52 · 21.–27.12.2026 | 1, 7 | richtig | zahlen-1215.test.js › Z-ABD-03 |
| Z-ABD-04 | Zwilling › Vorausblick › Abdeckung je KW | −2 · Posten fehlen · Bedarf 3 · SI | Bedarf 3, Kapazität 1 → 2 | Personen je Tag · Personen-Tage · KW 52 · 21.–27.12.2026 | 1, 7 | richtig | zahlen-1215.test.js › Z-ABD-04 |
| Z-VO2-01 | Zwilling › Vorausblick › Machbarkeit je KW | 1 · Posten fehlt · 2 offen · in 1 Block | A und B, nur X → 1 Kasten ohne Person = 1 fehlender Posten ; 2 offen | Kästen mit Lücke ; offene Posten · Posten · KW 52 · 21.–27.12.2026 | 1, 7 | richtig (Zug) — Prod heute : 2 · offen · machbar | zahlen-1215.test.js › Z-VO2-01 |
| Z-VO2-02 | Zwilling › Vorausblick › Machbarkeit je KW | 2 Posten fehlen · 3 offen | 1 Kasten mit 3 SI, nur X → 2 Posten fehlen (Abdeckung −2) | fehlende Posten (wie Abdeckung) · Posten · KW 52 · 21.–27.12.2026 | 7 | **falsch** — heute : 1 · Lücke · 3 offen (zählt Kästen) → Korrektur 7 (reprise/k713-1215) | wartet-auf-korrektur.test.js › Z-VO2-02 |
| Z-VO2-03 | Zwilling › Vorausblick › Machbarkeit je KW | 2 Posten fehlen · 3 offen | 3 Kästen mit je 1 SI, nur X → 2 Posten fehlen (Abdeckung −2) | fehlende Posten (wie Abdeckung) · Posten · KW 52 · 21.–27.12.2026 | 7 | **falsch** — heute : 2 · Lücken · 3 offen (zählt Kästen ; Zahl zufällig gleich) → Korrektur 7 (reprise/k713-1215) | wartet-auf-korrektur.test.js › Z-VO2-03 |
| Z-NBS-01 | Regler › Vergleich › Neue Baustelle | 0 von 2 Schichten gemeinsam deckbar · 0 von 16 Std. | A nur Mo frei, B nur Di frei → kein gemeinsamer Tag ; 0 von 2 ; 0 × 8 von 16 | 2 Personen × 1 Tag × 8 Std. · Schichten und Std. · KW 52 · Mo 21.–Fr 25.12.2026 | 5 | richtig | zahlen-1215.test.js › Z-NBS-01 |
| Z-NBS-02 | Regler › Vergleich › Neue Baustelle | 2 Personentage (nur Hinweis) | A Mo + B Di = 2 Personentage — kein Team | freie Tage · Personentage · KW 52 · Mo 21.–Fr 25.12.2026 | 5 | richtig | zahlen-1215.test.js › Z-NBS-02 |
| Z-NBS-03 | Regler › Vergleich › Neue Baustelle | 2 deckbar · 1 gemeinsamer Tag (21.12.) | A und B beide Mo 21.12. frei → 2 deckbar, 1 gemeinsamer Tag | 2 Personen × 1 Tag · Schichten und Tage · KW 52 · Mo 21.–Fr 25.12.2026 | 5 | richtig | zahlen-1215.test.js › Z-NBS-03 |
| Z-BED-01 | Leitstand › Was die Arbeit blockiert (Bedingungen) | 8 Std. · 2 offen · 2 Blockaden auf 1 Schicht | 1 Schicht 8 Std., blockiert durch Unterkunft und Material → 8 Std. (nicht 16) | Schichten mit Blockade · Std. · Schicht Mi 16.12.2026 | 6 | richtig | zahlen-1215.test.js › Z-BED-01 |
| Z-BED-02 | Leitstand › Was die Arbeit blockiert (Bedingungen) | Unterkunft 8 Std. · Material 8 Std. | jede Bedingung trägt dieselbe Schicht : 8 und 8 (werden nicht addiert) | je Bedingung · Std. · Schicht Mi 16.12.2026 | 6 | richtig | zahlen-1215.test.js › Z-BED-02 |
| Z-BED-03 | Leitstand › Was die Arbeit blockiert (Bedingungen) | 8 Std. · 1 offen · 1 Blockade auf 1 Schicht | zwei gleiche Unterkunft-Meldungen auf derselben Schicht → 1 Blockade, 8 Std. | Schichten mit Blockade · Std. · Schicht Mi 16.12.2026 | 6 | richtig | zahlen-1215.test.js › Z-BED-03 |
| Z-WIR-01 | Leitstand › Kette › „hängt zusammen mit“ | Nachgewiesen nicht als Wirkung angezeigt · r = −1 über 4 gemeinsame Wochen | Bestätigt S2–S5 = 90, 75, 90, 75 ; Nachgewiesen S2–S5 = 35, 60, 35, 60 → r = −1 über 4 Wochen (nach Position wäre es +1) | gemeinsame Wochen (gleicher Montag) · r · 6 Wochen, Mo 02.11.–Mo 07.12.2026 | 4 | richtig | zahlen-1215.test.js › Z-WIR-01 |
| Z-WIR-02 | Leitstand › Kette › „hängt zusammen mit“ | Nachgewiesen nicht als Wirkung angezeigt · r = −1 über 4 gemeinsame Wochen | dieselben Zeilen in umgekehrter Reihenfolge → dasselbe | gemeinsame Wochen (gleicher Montag) · r · 6 Wochen, Mo 02.11.–Mo 07.12.2026 | 4 | richtig | zahlen-1215.test.js › Z-WIR-02 |
| Z-TEAM-01 | Digitaler Zwilling › Kalender (Berichte des Teams) | 24 % der Soll-Tage erfasst · 43 von 176 Soll-Tagen bis heute · 16 Personen | 16 × 11 = 176 ; 43 erfasst ; 43 / 176 = 24,43 % → 24 % | 16 Personen × 11 Arbeitstage = 176 fällige Tage (mit heute) · Tage und % · Dezember 2026, 01.–15.12. (heute Di 15.12.) | 11 | richtig | zahlen-1215.test.js › Z-TEAM-01 |
| Z-TEAM-02 | Digitaler Zwilling › Kalender (Berichte des Teams) | 133 offene Tage | 176 − 43 = 133 | 176 fällige Tage · Tage · Dezember 2026, 01.–15.12. (heute Di 15.12.) | 11 | richtig | zahlen-1215.test.js › Z-TEAM-02 |
| Z-TEAM-03 | Digitaler Zwilling › Kalender (Berichte des Teams) | 117 Tage überfällig · 16 heute noch offen | Soll 01.–15.12. : 16 × 11 Arbeitstage = 176 ; alle 43 Berichte vor heute ; fällig bis Mo 14.12. : 16 × 10 = 160 ; 160 − 43 = 117 überfällig ; heute 16 noch offen (117 + 16 = 133) | fällig bis gestern 160 ; heute 16 · Tage · Dezember 2026, 01.–15.12. (heute Di 15.12.) | 11 | richtig (Zug) — Prod heute : 133 Lücken (die 16 von heute als Lücke gezählt) | zahlen-1215.test.js › Z-TEAM-03 |
| Z-TEAM-04 | Digitaler Zwilling › Kalender (Berichte des Teams) | Stunden nicht gemessen | 43 Tage erfasst, keiner mit Uhrzeit (ohne Zeit 43) → Stunden unbekannt, nicht 0 | 43 erfasste Tage, davon 0 mit Uhrzeit · Std. · Dezember 2026, 01.–15.12. (heute Di 15.12.) | Z | richtig (Zug) — Prod heute : 0 h (falsche Null) | zahlen-1215.test.js › Z-TEAM-04 |
| Z-MZ-01 | Mein Zwilling › Fokus | 4 offen · 1 überfällig · 1 heute · 2 diese Woche | Frist 14.12. überfällig ; 15.12. heute ; 18.12. diese Woche (+ heute) = 2 ; 22.12. später ; zusammen 4 | deine Aufgaben · Aufgaben · heute Di 15.12.2026 und diese Woche (KW 51) | 11 | richtig | zahlen-1215.test.js › Z-MZ-01 |
| Z-KRA-01 | Zwilling › Vorausblick › Kraftstoff je KW | unbekannt · 0 von 7 Fahrten mit Betrag | 7 Fahrten ohne Betrag → Summe unbekannt (nicht 0,00 €) | 7 Fahrten, 0 mit Betrag · € · KW 52 · 21.–27.12.2026 | 9 | **falsch** — heute : 0,00 € · 120 km · 10 l · teilweise erfasst · 0 von 7 Fahrten mit Betrag → Korrektur 9 (reprise/k8912-1215) | wartet-auf-korrektur.test.js › Z-KRA-01 |
| Z-KRA-02 | Zwilling › Vorausblick › Kraftstoff je KW | unbekannt · bekannt 21,50 € aus 2 Fahrten · 7 ohne Betrag | 1 Fahrt 0,00 € (echte Null) + 1 Fahrt 21,50 € = 21,50 € bekannt ; 7 ohne Betrag → Gesamt unbekannt | 9 Fahrten, 2 mit Betrag · € · KW 52 · 21.–27.12.2026 | 9 | **falsch** — heute : 21,50 € · 160 km · 13 l · teilweise erfasst · 2 von 9 Fahrten mit Betrag → Korrektur 9 (reprise/k8912-1215) | wartet-auf-korrektur.test.js › Z-KRA-02 |
| Z-MON-01 | Leitstand › Lage (am Montag) | 280,5 Std. geplant · 211,5 Std. bestätigt | G 15 × 8,5 = 127,5 ; W 9 × 8 = 72 ; B 9 × 9 (06:00–15:45 − 45 Min.) = 81 → 280,5 ; nicht bestätigt G 6 × 8,5 = 51 + B 2 × 9 = 18 = 69 → 211,5 | aus Wochenplan, Mo 14.12. · Std. · KW 51 · Mo 14.12.2026 (geschlossener Tag ; heute Di 15.12.) | 13 | richtig | zahlen-1215.test.js › Z-MON-01 |
| Z-MON-02 | Leitstand › Lage (am Montag) | 75,4 % bestätigt | 211,5 / 280,5 = 75,40 % | Beauftragt 280,5 · % · KW 51 · Mo 14.12.2026 (geschlossener Tag ; heute Di 15.12.) | 13 | richtig | zahlen-1215.test.js › Z-MON-02 |
| Z-MON-03 | Leitstand › Lage (am Montag) | nicht gemessen | Ist, Anwesenheit, Durchführung gelesen und leer → nicht gemessen (keine falsche 0) | — · — · KW 51 · Mo 14.12.2026 (geschlossener Tag ; heute Di 15.12.) | 13 | richtig | zahlen-1215.test.js › Z-MON-03 |
| Z-MON-04 | Leitstand › Lage (am Montag) | Stunden zu prüfen 69 Std. · Engpass: 69 Std. unter dem Soll von „Bestätigt“ | 280,5 − 211,5 = 69 noch nicht bestätigt — zu prüfen, kein endgültiger Verlust | Beauftragt 280,5 · Std. · KW 51 · Mo 14.12.2026 (geschlossener Tag ; heute Di 15.12.) | 13 | **falsch** — heute : Lücke 69 Std. „beauftragt, aber nicht bis zum Ende der Kette“ ; Engpass Bestätigt „69 Std. unter Soll“ → Korrektur 13 (reprise/k713b-1215) | wartet-auf-korrektur.test.js › Z-MON-04 |
| Z-LEI-11 | Leitstand › Lage | 0 % in der Bilanz · 0 von 563,2 Std. in der Bilanz · KW 50 | wie Z-LEI-01, mit dem letzten Glied beim Namen (die Ziele sagen „Nachgewiesen“, KW 49–50) | Beauftragt KW 50 = 563,2, bis Bilanz · % · KW 50 · Mo 07.12.–Sa 12.12.2026 (geschlossene Tage ; heute So 13.12.) | 8 | **falsch** — heute : „0 % nachgewiesen am Ende der Kette“ (letztes Glied nicht genannt ; „nachgewiesen“ ist auch der Name von Glied 5) → Korrektur 8 (reprise/k8912-1215) | wartet-auf-korrektur.test.js › Z-LEI-11 |
| Z-REG-02 | Regler › Selbstständigkeit (Vorschau) | 765 Katalogeinträge, heute 0 ausgeführt | 661 + 104 = 765 ; Spur von heute gelesen (autopilot, automatisch_heute = 0) → 0 ausgeführt ; Spur unlesbar : „heute: nicht gelesen“ ; noch nicht gelesen : keine Tageszahl — nie 0 | Katalog · Einträge und Ausführungen · heute (Einstellung, keine Woche) | 12 | **falsch** — heute : 661 Aktionen dürfen von allein laufen (eingestellt) · 104 bleiben bei dir … → Korrektur 12 (reprise/k8912-1215) | wartet-auf-korrektur.test.js › Z-REG-02 |
| Z-REG-05 | Leitstand › Regelkreis schließt die Lücke | Lücke 107,2 → 50 Std. · Hebel geöffnet, Ausführung nicht belegt — kein Gewinn angerechnet | die Lücke sinkt ohne Spur einer Ausführung → kein „Wirkt“ für den Hebel | Lücke beim Start 107,2 ; danach 50 · Std. · KW 50 · Mo 07.12.–Sa 12.12.2026 | 10 | **falsch** — heute : Marke „Wirkt“ (der Hebel bekommt den Gewinn) → Korrektur 10 (reprise/k1014-1215) | wartet-auf-korrektur.test.js › Z-REG-05 |
| Z-MAB-08 | Einsatzsteuerung › Woche prüfen (Ruhezeit) | 1 Posten fehlt (Ruhezeit 8 Std. < 11 Std.) | X So 27.12. 22:00–Mo 06:00 (KW 52), dann Mo 28.12. 14:00 (KW 53) : 8 Std. Ruhe < 11 → X darf B nicht → 1 fehlt | Ruhezeit 11 Std. über die Wochengrenze · Posten · So 27.12. / Mo 28.12.2026 ; Nächte 24./25.10.2026 und 27./28.03.2027 | 15 | **falsch** — heute : 0 fehlen („die Ruhezeit wird innerhalb der Kalenderwoche geprüft“) → Korrektur 15 (reprise/k15-1215) | wartet-auf-korrektur.test.js › Z-MAB-08 |
| Z-DST-01 | Einsatzsteuerung › Woche prüfen (Ruhezeit) | 9 Std. (24./25.10.) · 7 Std. (27./28.03.) | Rückstellung 03:00 → 02:00 : 8 + 1 = 9 ; Umstellung 02:00 → 03:00 : 8 − 1 = 7 | Nacht 22:00–06:00 · Std. · So 27.12. / Mo 28.12.2026 ; Nächte 24./25.10.2026 und 27./28.03.2027 | 15 | **falsch** — heute : 8 und 8 (Uhrzeit ohne Zeitzone gelesen) → Korrektur 15 (reprise/k15-1215) | wartet-auf-korrektur.test.js › Z-DST-01 |
| Z-ROB-14 | alle Wochen-Ansichten (Kette, Lage, Vorausblick) | 287 Std. unter „21.12.“ — nie 312 Std. ; während des Lesens „wird gelesen“ | KW 51 (312 Std.) antwortet erst nach KW 52 (287 Std.) → unter „21.12.“ gilt nur die Antwort von KW 52 : 287 ; die späte Antwort 312 wird verworfen | die angezeigte Woche · Std. · Wechsel KW 51 (Mo 14.12.2026) → KW 52 (Mo 21.12.2026) während der Rechnung | 14 | **falsch** — heute : 312 Std. unter „21.12.“ (späte Antwort von KW 51) → Korrektur 14 (reprise/k1014-1215) | src/modules/zwillingRegler/__tests__/z-zahlen-k1014-1215.test.jsx › Z-ROB-14 (reprise/k1014-1215 @08de2a0641) |

## Motor je Zeile

| id | Komponente | Motor | Welt |
|---|---|---|---|
| Z-KET-01 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-KET-02 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-KET-03 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-KET-04 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-KET-05 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-KET-06 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-KET-07 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-KET-08 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-KET-09 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-KET-10 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-KET-11 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-KET-12 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-KET-13 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-KET-14 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-KET-15 | src/modules/zwillingRegler/kettePremium/KettePremium.jsx | src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen | W1 (hotfix-kette-1213.welt.js) |
| Z-ZIE-01 | src/modules/zwillingRegler/reglerPremium/KettenZielBand.jsx + ZielePremium (Held) | src/modules/zwillingRegler/reglerPremium/modell.js#ketteZiele, gesamtziel | W1 (hotfix-kette-1213.welt.js) |
| Z-ZIE-02 | src/modules/zwillingRegler/reglerPremium/KettenZielBand.jsx + ZielePremium (Held) | src/modules/zwillingRegler/reglerPremium/modell.js#ketteZiele, gesamtziel | W1 (hotfix-kette-1213.welt.js) |
| Z-ZIE-03 | src/modules/zwillingRegler/reglerPremium/KettenZielBand.jsx + ZielePremium (Held) | src/modules/zwillingRegler/reglerPremium/modell.js#ketteZiele, gesamtziel | W1 (hotfix-kette-1213.welt.js) |
| Z-ZIE-04 | src/modules/zwillingRegler/reglerPremium/KettenZielBand.jsx + ZielePremium (Held) | src/modules/zwillingRegler/reglerPremium/modell.js#ketteZiele, gesamtziel | W1 (hotfix-kette-1213.welt.js) |
| Z-ZIE-05 | src/modules/zwillingRegler/reglerPremium/KettenZielBand.jsx + ZielePremium (Held) | src/modules/zwillingRegler/reglerPremium/modell.js#ketteZiele, gesamtziel | W1 (hotfix-kette-1213.welt.js) |
| Z-LEI-01 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen, heldSatz | W1L (kette-im-leitstand-1214.welt.js) |
| Z-LEI-12 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen, heldSatz | W1L (kette-im-leitstand-1214.welt.js) |
| Z-LEI-13 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen, heldSatz | W1L (kette-im-leitstand-1214.welt.js) |
| Z-LEI-02 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen, heldSatz | W1L (kette-im-leitstand-1214.welt.js) |
| Z-LEI-03 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen, heldSatz | W1L (kette-im-leitstand-1214.welt.js) |
| Z-LEI-04 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen, heldSatz | W1L (kette-im-leitstand-1214.welt.js) |
| Z-LEI-05 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen, heldSatz | W1L (kette-im-leitstand-1214.welt.js) |
| Z-LEI-06 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen, heldSatz | W1L (kette-im-leitstand-1214.welt.js) |
| Z-LEI-07 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen, heldSatz | W1L (kette-im-leitstand-1214.welt.js) |
| Z-LEI-08 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen, heldSatz | W1L (kette-im-leitstand-1214.welt.js) |
| Z-LEI-09 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen, heldSatz | W1L (kette-im-leitstand-1214.welt.js) |
| Z-LEI-10 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen, heldSatz | W1L (kette-im-leitstand-1214.welt.js) |
| Z-REG-04 | src/modules/zwillingRegler/q1Konzept/RegelSchleife.jsx | src/modules/zwillingRegler/q1Konzept/regelschleife.js#schleifeSchritt, schleifeStarten | W1L |
| Z-ABL-01 | src/modules/zwillingRegler/reglerPremium (AblaufZiele) | src/modules/zwillingRegler/reglerPremium/modell.js#ablaufZiele, gesamtziel | W2 (hotfix-regler-1213.welt.js) |
| Z-ABL-02 | src/modules/zwillingRegler/reglerPremium (AblaufZiele) | src/modules/zwillingRegler/reglerPremium/modell.js#ablaufZiele, gesamtziel | W2 (hotfix-regler-1213.welt.js) |
| Z-ABL-03 | src/modules/zwillingRegler/reglerPremium (AblaufZiele) | src/modules/zwillingRegler/reglerPremium/modell.js#ablaufZiele, gesamtziel | W2 (hotfix-regler-1213.welt.js) |
| Z-ABL-04 | src/modules/zwillingRegler/reglerPremium (AblaufZiele) | src/modules/zwillingRegler/reglerPremium/modell.js#ablaufZiele, gesamtziel | W2 (hotfix-regler-1213.welt.js) |
| Z-ABL-05 | src/modules/zwillingRegler/reglerPremium (AblaufZiele) | src/modules/zwillingRegler/reglerPremium/modell.js#ablaufZiele, gesamtziel | W2 (hotfix-regler-1213.welt.js) |
| Z-ABL-06 | src/modules/zwillingRegler/reglerPremium (AblaufZiele) | src/modules/zwillingRegler/reglerPremium/modell.js#ablaufZiele, gesamtziel | W2 (hotfix-regler-1213.welt.js) |
| Z-ABL-07 | src/modules/zwillingRegler/reglerPremium (AblaufZiele) | src/modules/zwillingRegler/reglerPremium/modell.js#ablaufZiele, gesamtziel | W2 (hotfix-regler-1213.welt.js) |
| Z-ABL-08 | src/modules/zwillingRegler/reglerPremium (AblaufZiele) | src/modules/zwillingRegler/reglerPremium/modell.js#ablaufZiele, gesamtziel | W2 (hotfix-regler-1213.welt.js) |
| Z-ABL-09 | src/modules/zwillingRegler/reglerPremium (AblaufZiele) | src/modules/zwillingRegler/reglerPremium/modell.js#ablaufZiele, gesamtziel | W2 (hotfix-regler-1213.welt.js) |
| Z-REG-01 | src/modules/zwillingRegler/selbst (Vorschau) | src/modules/zwillingRegler/selbst/selbst.js#vorschauSatz | 661 / 104 (Konzept V2, R56) |
| Z-REG-03 | src/modules/zwillingRegler/reglerPremium (Fristvergleich) | src/modules/zwillingRegler/reglerPremium/modell.js#fristVergleich | W2 |
| Z-MAB-01 | src/modules/einsatzsteuerung (Woche prüfen) | src/modules/einsatzsteuerung/wochePruefen.js#wochePruefen (+ src/lib/zwilling/paar1215.js) | W3 |
| Z-MAB-02 | src/modules/einsatzsteuerung (Woche prüfen) | src/modules/einsatzsteuerung/wochePruefen.js#wochePruefen (+ src/lib/zwilling/paar1215.js) | W3 |
| Z-MAB-03 | src/modules/einsatzsteuerung (Woche prüfen) | src/modules/einsatzsteuerung/wochePruefen.js#wochePruefen (+ src/lib/zwilling/paar1215.js) | W3 |
| Z-MAB-04 | src/modules/einsatzsteuerung (Woche prüfen) | src/modules/einsatzsteuerung/wochePruefen.js#wochePruefen (+ src/lib/zwilling/paar1215.js) | W3 |
| Z-MAB-09 | src/modules/einsatzsteuerung (Woche prüfen) | src/modules/einsatzsteuerung/wochePruefen.js#wochePruefen (+ src/lib/zwilling/paar1215.js) | W3 |
| Z-MAB-05 | src/modules/zwillingRegler (Machbarkeit) | src/lib/zwilling/machbarkeit.js#machbarkeit (+ paar1215.js#unterkunftNaechte, Material je Nacht) | W4 (Musterstadt, _musterstadt-welt.js) |
| Z-MAB-06 | src/modules/zwillingRegler (Machbarkeit) | src/lib/zwilling/machbarkeit.js#machbarkeit (+ paar1215.js#unterkunftNaechte, Material je Nacht) | W4 (Musterstadt, _musterstadt-welt.js) |
| Z-MAB-07 | src/modules/zwillingRegler (Machbarkeit) | src/lib/zwilling/machbarkeit.js#machbarkeit (+ paar1215.js#unterkunftNaechte, Material je Nacht) | W4 (Musterstadt, _musterstadt-welt.js) |
| Z-ABD-01 | src/modules/zwillingRegler/premium/VorausblickPremium.jsx (l. 46–50, „Deckung je KW“ ; zwilling:premium_ueberall_1213 an in der Prod) | src/lib/bedarfsprognose.js#bedarfsprognose + src/modules/zwillingRegler/etape6/vorausblick.js#abdeckung4Wochen | W3 |
| Z-ABD-02 | src/modules/zwillingRegler/premium/VorausblickPremium.jsx (l. 46–50, „Deckung je KW“ ; zwilling:premium_ueberall_1213 an in der Prod) | src/lib/bedarfsprognose.js#bedarfsprognose + src/modules/zwillingRegler/etape6/vorausblick.js#abdeckung4Wochen | W3 |
| Z-ABD-03 | src/modules/zwillingRegler/premium/VorausblickPremium.jsx (l. 46–50, „Deckung je KW“ ; zwilling:premium_ueberall_1213 an in der Prod) | src/lib/bedarfsprognose.js#bedarfsprognose + src/modules/zwillingRegler/etape6/vorausblick.js#abdeckung4Wochen | W3 |
| Z-ABD-04 | src/modules/zwillingRegler/premium/VorausblickPremium.jsx (l. 46–50, „Deckung je KW“ ; zwilling:premium_ueberall_1213 an in der Prod) | src/lib/bedarfsprognose.js#bedarfsprognose + src/modules/zwillingRegler/etape6/vorausblick.js#abdeckung4Wochen | W3 |
| Z-VO2-01 | src/modules/zwillingRegler/q3/VorausO2.jsx | src/modules/zwillingRegler/q3/vorausO2.js#machbarkeitJeKw, machbarkeitKachel | W3 |
| Z-VO2-02 | src/modules/zwillingRegler/q3/VorausO2.jsx | src/modules/zwillingRegler/q3/vorausO2.js#machbarkeitJeKw, machbarkeitKachel | W3 |
| Z-VO2-03 | src/modules/zwillingRegler/q3/VorausO2.jsx | src/modules/zwillingRegler/q3/vorausO2.js#machbarkeitJeKw, machbarkeitKachel | W3 |
| Z-NBS-01 | src/modules/zwillingRegler/q2 (Neue Baustelle) | src/modules/zwillingRegler/q2/neueBaustelle.js#neueBaustelleSimulieren | W5 |
| Z-NBS-02 | src/modules/zwillingRegler/q2 (Neue Baustelle) | src/modules/zwillingRegler/q2/neueBaustelle.js#neueBaustelleSimulieren | W5 |
| Z-NBS-03 | src/modules/zwillingRegler/q2 (Neue Baustelle) | src/modules/zwillingRegler/q2/neueBaustelle.js#neueBaustelleSimulieren | W5 |
| Z-BED-01 | src/modules/zwillingRegler/premium/kachelHf1214.jsx | src/modules/zwillingRegler/stundenKette.js#bedingungenMessen + leitstand/ausnahmen.js#zustandKacheln | W6 |
| Z-BED-02 | src/modules/zwillingRegler/premium/kachelHf1214.jsx | src/modules/zwillingRegler/stundenKette.js#bedingungenMessen + leitstand/ausnahmen.js#zustandKacheln | W6 |
| Z-BED-03 | src/modules/zwillingRegler/premium/kachelHf1214.jsx | src/modules/zwillingRegler/stundenKette.js#bedingungenMessen + leitstand/ausnahmen.js#zustandKacheln | W6 |
| Z-WIR-01 | src/modules/zwillingRegler/ketteReste1214/KetteResteKarte.jsx (WirkungZeilen) | src/modules/zwillingRegler/q6/wirkung.js#wirkungGemessen, korrelation + q6/wirkungDatum.js#gemeinsam | W7 |
| Z-WIR-02 | src/modules/zwillingRegler/ketteReste1214/KetteResteKarte.jsx (WirkungZeilen) | src/modules/zwillingRegler/q6/wirkung.js#wirkungGemessen, korrelation + q6/wirkungDatum.js#gemeinsam | W7 |
| Z-TEAM-01 | src/modules/tagesbericht/components/DigZwLage.jsx | src/modules/tagesbericht/logic.js#teamKennzahlen + digzwLage.js#kalenderLage | W8 |
| Z-TEAM-02 | src/modules/tagesbericht/components/DigZwLage.jsx | src/modules/tagesbericht/logic.js#teamKennzahlen + digzwLage.js#kalenderLage | W8 |
| Z-TEAM-03 | src/modules/tagesbericht/components/DigZwLage.jsx | src/modules/tagesbericht/logic.js#teamKennzahlen + digzwLage.js#kalenderLage | W8 |
| Z-TEAM-04 | src/modules/tagesbericht/components/DigZwLage.jsx | src/modules/tagesbericht/logic.js#teamKennzahlen + digzwLage.js#kalenderLage | W8 |
| Z-MZ-01 | src/modules/tagesbericht (Mein Zwilling) | src/modules/tagesbericht/meinZwillingFokus.js#fokusEintraege, fokusZahlen | W9 |
| Z-KRA-01 | src/modules/zwillingRegler/q3/VorausO2.jsx (Kraftstoff) | src/modules/zwillingRegler/q3/vorausO2.js#kraftstoffJeKw, kraftstoffKachel | W10 |
| Z-KRA-02 | src/modules/zwillingRegler/q3/VorausO2.jsx (Kraftstoff) | src/modules/zwillingRegler/q3/vorausO2.js#kraftstoffJeKw, kraftstoffKachel | W10 |
| Z-MON-01 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen | W11 |
| Z-MON-02 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen | W11 |
| Z-MON-03 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen | W11 |
| Z-MON-04 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen | W11 |
| Z-LEI-11 | src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx | src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen, heldSatz | W1L (kette-im-leitstand-1214.welt.js) |
| Z-REG-02 | src/modules/zwillingRegler/selbst (Vorschau) | src/modules/zwillingRegler/selbst/selbst.js#vorschauSatz | 661 / 104 (Konzept V2, R56) |
| Z-REG-05 | src/modules/zwillingRegler/q1Konzept/RegelSchleife.jsx | src/modules/zwillingRegler/q1Konzept/regelschleife.js#schleifeSchritt, schleifeStarten | W1L |
| Z-MAB-08 | src/modules/einsatzsteuerung (Woche prüfen) | src/modules/einsatzsteuerung/wochePruefen.js#wochePruefen + src/lib/zwilling/paar1215.js#zeitfenster | W12 |
| Z-DST-01 | src/modules/einsatzsteuerung (Woche prüfen) | src/modules/einsatzsteuerung/wochePruefen.js#wochePruefen + src/lib/zwilling/paar1215.js#zeitfenster | W12 |
| Z-ROB-14 | die Ansichten, die eine Woche nachladen (Kette : useStundenKetteDaten) | src/modules/zwillingRegler/stundenKetteLaden.js#useStundenKetteDaten (+ src/lib/hotfixPeriode1215.js, reprise/k1014-1215) | KW 51 = 312 Std., KW 52 = 287 Std. (erfunden) |

## Kohärenz zwischen den Schirmen

| id | gleich? | was | Werte | Erklärt der Schirm warum? | Korr. | Bank |
|---|---|---|---|---|---|---|
| K-01 | ja | Beauftragt KW 49–50 | Kette 1.052 = Ziele (Basis) 1.052 | — | — | koharenz-1215.test.js › K-01 |
| K-02 | ja | Lücke KW 49–50 | Kette 87,2 = Ziele 87,2 | — | — | koharenz-1215.test.js › K-02 |
| K-03 | ja | Engpass KW 49–50 | Kette Bestätigt − 67,2 = Ziele Bestätigt − 67,2 | — | — | koharenz-1215.test.js › K-03 |
| K-04 | ja | Durchgeführt KW 49–50 | Kette 472 = Ziele 472 (+ 492,8 offen) | — | — | koharenz-1215.test.js › K-04 |
| K-05 | ja | Lücke KW 50 unter Soll | Engpass Durchgeführt 107,2 zu prüfen = Regelkreis 107,2 = Gewicht Einsatzleitung 107,2 | — | — | koharenz-1215.test.js › K-05 |
| K-06 | ja | Beauftragt je Woche | Lage KW 50 563,2 + Lage-Vorwoche KW 49 488,8 = Kette 1.052 | — | — | koharenz-1215.test.js › K-06 |
| K-07 | ja | fehlende Posten KW 52 (Zug) | Machbarkeit fehlen = Abdeckung Defizit in 4 Welten (1, 1, 2, 2) | — | — | koharenz-1215.test.js › K-07 |
| K-08 | ja | Bedingungen | Kachel 8 Std. = jede Bedingung 8 Std. (nie 16) | — | — | koharenz-1215.test.js › K-08 |
| E1 | **nein** | Anteil der Stunden bis zum Ende | Ziele 91,7 % (ohne Verlust, bis „Nachgewiesen“, KW 49–50) · Kette 44,9 % (angekommen, bis „Nachgewiesen“, KW 49–50) · Lage 0 % (bis Bilanz, KW 50) | ja mit Korrektur 8 (reprise/k8912b-1215) : die Lage nennt KW, Basis und ihr letztes Glied („0 % in der Bilanz · 0 von 563,2 Std. in der Bilanz · KW 50“) ; ohne : „nachgewiesen am Ende der Kette“ | 8 | src/__tests__/zahlen-1215/wartet-auf-korrektur.test.js › E1 |
| E2 | **nein** | Engpass | Kette/Ziele : Bestätigt − 67,2 (größter Verlust, KW 49–50) · Lage : Durchgeführt − 107,2 unter Soll (KW 50) | ja : die Kette der Lage sagt „Engpass: 4. Durchgeführt · 107,2 Std. unter dem Soll von „Durchgeführt““ und zeigt KW 50 ; ohne Korrektur 13 sagt der Held es mit hotfix:zahlen_1215 („liegt am weitesten unter seinem Soll“) — in der Prod heute falsch („verliert die meisten Stunden: − 40“, Z-LEI-12) | 8 | koharenz-1215.test.js › E2 |
| E3 | **nein** | Lücke | Kette 87,2 (KW 49–50) · Lage 107,2 (KW 50) | ja : verschiedene Fenster, beide genannt (Kette „Zeitraum: KW 49–50“ ; Lage „KW 50 · 07.12.–13.12.“ und „· KW 50“ an der Kachel) | — | koharenz-1215.test.js › E3 |
| E6 | **nein** | Lücke KW 50 auf derselben Seite | Lage-Kachel 563 Stunden · daneben „0 von 563,2 Std. in der Bilanz“ (mit Korrektur 13 ; vorher 107 neben − 107,2) | nein (Rundung) — mit hotfix:zahlen_1215 : eine Dezimale überall (563,2 Stunden ; Z-LEI-13) | — | koharenz-1215.test.js › E6 |
| E4 | **nein** | was in KW 52 fehlt (1 Kasten × 3 SI) | Vorausblick-Machbarkeit 1 (Kasten) · Woche prüfen 2 Posten · Abdeckung −2 (Personen) | ja mit Korrektur 7 (reprise/k8912b-1215) : die Kachel zählt Posten und sagt es („2 · Posten fehlen · 3 offen“) | 7 | src/__tests__/zahlen-1215/wartet-auf-korrektur.test.js › E4 |
| E5 | ja | Einheit der Abdeckung | Deckung je KW −2 · Posten fehlen · Bedarf 3 · SI = Woche prüfen 2 Posten (ein Tag) | ja mit Korrektur 7 (hotfix:abdeckung_nenner_1215) : die Kachel nennt ihre Einheit (Posten) und den Bedarf | 7 | zahlen-1215.test.js › Z-ABD-03 |
| E7 | ja | „zu prüfen“ auf derselben Lage (KW 50) | nur Held und Kachel : 563,2 Std. zu prüfen (0 von 563,2 Std. in der Bilanz) ; „Hier hängt es gerade“, Engpass, Gewicht : 107,2 Std. unter dem Soll von „Durchgeführt“ | ja mit Korrektur 13 (reprise/k713b-1215) : ein Wort, eine Menge ; jede Zahl nennt ihre Basis | 13 | koharenz-1215.test.js › E7 |
| E8 | ja | Durchgeführt, Nachgewiesen und Bilanz KW 50 auf derselben Lage | Kette der Stunde 280 / 72 / 0 Std. = „Jeder Schritt im Vergleich zum Ziel“ 280 / 72 / 0 von 563,2 Std (49,7 % / 12,8 % / 0 %), das nicht Erfasste daneben (176 / 384 / 456 Std.) | ja (Korrektur 8, K8c — reprise/k8c-1215) : beide zählen gleich ; die offenen Stunden stehen getrennt da („noch nicht erfasst“) ; das Ziel nennt seine Herkunft („aus bekannten Fristen“, „Startwert des Konzepts“) | 8 | koharenz-1215.test.js › E8 |

## Abnahme : die 6 Tests der Revue

| Test | wo |
|---|---|
| Revue 1 (SI/SA, eine Person X) | Z-MAB-02, Z-ABD-02 (zahlen-1215.test.js) ; src/__tests__/machbarkeit-paar-1215/paar.test.jsx |
| Revue 2 (Neue Baustelle, freie Tage ≠ Team) | Z-NBS-01..03 ; src/modules/zwillingRegler/q2/__tests__/neue-baustelle-paar-1215.test.js |
| Revue 3 (Unterkunft Nacht für Nacht) | Z-MAB-05, Z-MAB-06 ; src/__tests__/machbarkeit-paar-1215/paar.test.jsx |
| Revue 4 (8 Std. werden nicht 16) | Z-BED-01..03 ; src/modules/zwillingRegler/leitstand/__tests__/hotfix-stunden-einmal-1215.test.js |
| Revue 5 (Korrelation nach Datum) | Z-WIR-01, Z-WIR-02 ; src/modules/zwillingRegler/__tests__/wirkung-datum-1215.test.jsx |
| Revue 6 (Material : Zeilen je Artikel und Nacht) | Z-MAB-07 ; src/__tests__/machbarkeit-paar-1215/paar.test.jsx |

## Abnahme : R01–R60 (Konzept V2, Kap. 18)

| R | wo |
|---|---|
| R01 | teilweise : 1 Posten fehlt (Z-MAB-01) ; zwei Abwägungen nicht gezeigt |
| R02 | fehlt (kein Zahlenwert dieses Registers) |
| R03 | Z-NBS-02 (zahlen-1215.test.js) |
| R04 | Z-MAB-08 (wartet-auf-korrektur.test.js) |
| R05 | Z-DST-01 (wartet-auf-korrektur.test.js) |
| R06 | teilweise : 20 / 1 / 19 (Z-MAB-06) |
| R07 | fehlt : Unterkunftspreis über 90 Nächte nicht im Register |
| R08 | fehlt (kein Zahlenwert dieses Registers) |
| R09 | fehlt (kein Zahlenwert dieses Registers) |
| R10 | teilweise : 8 Std. statt 16, eine Bedingung allein (Z-BED-01..03) ; Schicht von 16 Std. fehlt |
| R11 | fehlt (kein Zahlenwert dieses Registers) |
| R12 | fehlt : Kostenvarianten P0/P1/P2 — nicht in der App (kein Machbarkeitsmotor, Entscheidung der Eigentümerin) |
| R13 | fehlt : wie R12 |
| R14 | fehlt (kein Zahlenwert dieses Registers) |
| R15 | fehlt (kein Zahlenwert dieses Registers) |
| R16 | fehlt (kein Zahlenwert dieses Registers) |
| R17 | fehlt (kein Zahlenwert dieses Registers) |
| R18 | fehlt (kein Zahlenwert dieses Registers) |
| R19 | fehlt : wie R12 |
| R20 | fehlt (kein Zahlenwert dieses Registers) |
| R21 | Z-REG-05 (wartet-auf-korrektur.test.js) |
| R22 | fehlt (kein Zahlenwert dieses Registers) |
| R23 | fehlt (kein Zahlenwert dieses Registers) |
| R24 | fehlt (kein Zahlenwert dieses Registers) |
| R25 | fehlt (kein Zahlenwert dieses Registers) |
| R26 | fehlt : „Alles erledigt“ mit geteilter Liste — Korrektur 11 (AUTO-KOMM), c42684a020 deckt nur ungelesene Quellen |
| R27 | Z-KET-04, Z-MON-03 (zahlen-1215.test.js) |
| R28 | ja mit hotfix:periode_jeton_1215 : 287 Std. unter „21.12.“, nie 312 (Z-ROB-14, Banc z-zahlen-k1014-1215.test.jsx, reprise/k1014-1215) |
| R29 | fehlt (kein Zahlenwert dieses Registers) |
| R30 | fehlt (kein Zahlenwert dieses Registers) |
| R31 | fehlt (kein Zahlenwert dieses Registers) |
| R32 | fehlt (kein Zahlenwert dieses Registers) |
| R33 | fehlt (kein Zahlenwert dieses Registers) |
| R34 | fehlt (kein Zahlenwert dieses Registers) |
| R35 | fehlt (kein Zahlenwert dieses Registers) |
| R36 | fehlt (kein Zahlenwert dieses Registers) |
| R37 | Z-MAB-02, Z-ABD-02 (zahlen-1215.test.js) |
| R38 | Z-MAB-09 (zahlen-1215.test.js) |
| R39 | Z-MAB-03, Z-MAB-04, Z-ABD-03, Z-ABD-04, Z-VO2-01, Z-VO2-02, Z-VO2-03 (wartet-auf-korrektur.test.js) |
| R40 | Z-NBS-01, Z-NBS-02 (zahlen-1215.test.js) |
| R41 | teilweise : Montag möglich (Z-NBS-03) ; Einschränkung auf Dienstag fehlt |
| R42 | teilweise : 1 von 5 Nächten (Z-MAB-05) ; „Aufenthalt endet am Anreisetag“ fehlt (Korrektur 2, reprise/v234-1215) |
| R43 | fehlt (Korrektur 2 : Doppelbett, Stornierung — reprise/v234-1215) |
| R44 | Z-BED-01, Z-BED-02, Z-BED-03 (zahlen-1215.test.js) |
| R45 | fehlt (kein Zahlenwert dieses Registers) |
| R46 | Z-WIR-01, Z-WIR-02 (zahlen-1215.test.js) |
| R47 | teilweise : src/modules/zwillingRegler/__tests__/wirkung-datum-1215.test.jsx ; Null, Lücke, konstante Reihe fehlen (Korrektur 4, reprise/v234-1215) |
| R48 | teilweise : zwei Zeilen → 2 fehlen (Z-MAB-07) ; Wiederholung mit gleicher Kennung fehlt (Korrektur 3, reprise/v234-1215) |
| R49 | fehlt (kein Zahlenwert dieses Registers) |
| R50 | fehlt (kein Zahlenwert dieses Registers) |
| R51 | Z-MON-01, Z-MON-02, Z-MON-04 (wartet-auf-korrektur.test.js) |
| R52 | Z-KET-05, Z-ZIE-01, Z-LEI-01, Z-LEI-11 (wartet-auf-korrektur.test.js) |
| R53 | Z-TEAM-01, Z-TEAM-02, Z-TEAM-03 (zahlen-1215.test.js) |
| R54 | Z-KRA-01, Z-KRA-02 (wartet-auf-korrektur.test.js) |
| R55 | teilweise : nicht gemessen statt 0 (Z-MON-03) ; Werte 100, 96, 90, 82 aus Kap. 13 fehlen |
| R56 | Z-REG-01, Z-REG-02 (wartet-auf-korrektur.test.js) |
| R57 | fehlt (kein Zahlenwert dieses Registers) |
| R58 | fehlt (kein Zahlenwert dieses Registers) |
| R59 | fehlt (kein Zahlenwert dieses Registers) |
| R60 | fehlt : wie R12 |
