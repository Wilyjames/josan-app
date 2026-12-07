# Schalter `netz:profil_verteilung_1207` — Profil-Verteilung v2 (Los 3 « Profil »)

07.12.2026, M3-P3 (Branche `m3/profil-verteilung-1207`, Basis Prod `4de960805e` = Los 1 + Los 2). `read_from`, Server **und**
Client lesen ihn. Standard **AUS** (Schlüssel fehlt). Migration `20261207120700_netz_profil_verteilung.sql`, Inverse
`supabase/rollback/20261207120700_netz_profil_verteilung_inverse.sql`. Vorschlag (versioniert, lesbar):
`src/modules/tagesbericht/profilVerteilungV2.json` — in der Migration wörtlich enthalten (`netz_profil_verteilung_liste()`, die Bank
vergleicht beides).

Auftrag der Eigentümerin (07.12): « active la Verteilung des Abläufe selon le nouveau modèle, que tous les profils reçoivent leur
part d'Ablauf ». Regeln: nichts fest eintragen (die Migration schreibt **kein** Modell), M3 handelt nie unter dem Konto einer Person.
Darum wie die Verteilung T16: ein fester Vorschlag, den die Geschäftsführung liest und **mit einem Klick** von ihrem Konto übernimmt,
mit Spur und Zurücknehmen.

## Der Vorschlag (Tableau v2 + Entscheidungen vom 07.12)
- 53 Abläufe, 251 Schritte: **213 Schritte mit Profil** (der Zähler der Karte zählt den neuen Schritt nicht mit), **29 Schritte mit parallelen Teilen**, **1 neuer Schritt**
  (Neueinstellung · 6 « Konto in der App einrichten » → Administrator, Funktion `buchhaltung`, Frist 2) — zusammen 243 Elemente.
- Entscheidungen 07.12: Urlaub 1 und 3 = Verwaltung + Teamleiter (Teile); « Rechnung schreiben » (Baustellenende 3, Storno 4,
  Vom Einsatz 4) = LN-Management + Projektmanager (Teile); Unterkunft-Problem 3 « Schaden oder Mangel dokumentieren » → Verwaltung.
- Codes → Profile (Los 1): EL einsatzleiter, TL teamleiter, LN lnb, KS kraftstoff, UK unterkunft, FG fahrgemeinschaft, FP fuhrpark,
  MW material, VW verwaltung, LB lohn, PM projektmanager, QM qm, ST statistiker, AD master. Die GF führt keinen Teil aus.
- Ein Schritt wird an seiner **Identität** erkannt (Funktion + Titel, wie die Lohn-Wache von Los 2), nie an seiner Stelle; bekannt
  sind die Identitäten des Katalogs 1204, des Prod-Exports vom 28.11 und des Stands nach der Verteilung T16.
- **Nicht anwendbar** (nie geschrieben, in der Karte mit Grund):
  - Lohn-Wache (Profil nicht auf der festen Liste): Krankmeldung 1 (TL + VW + EL), Austritt 1 (LB + VW), Austritt 7 (VW),
    Monatsabschluss 1 (LB + EL + LN), Neueinstellung 2 (VW), Projekt-Controlling 2 (LB + EL), Tankbeleg fehlt 3 (KS);
  - Vier Augen: Sicherungsplan 1 und 2 (ein Profil kann « eine andere Person » nicht ausdrücken; bleiben bei ihren Funktionen).
  - Hinweis: Material nicht erhalten · 5 trägt im Tableau die Notiz « Schutz Lohn → Schutz Geld » — diese Verteilung setzt nur das
    Profil (Materialwirtschaft), die Einstufung bleibt eine Entscheidung im Cockpit.
  - Hinweis: « Sicherungsplan blockiert die Planung nicht » ist eine Abhängigkeit, kein Profil — diese Verteilung ändert sie nicht.

## AUS (fehlt, « aus », « AN », « true », leer, Leser defekt)
Die App von vorher, **Byte für Byte**:
- Server: jede Funktion `netz_profil_verteilung_*` wirft 55000 vor jedem Lesen; keine bestehende Funktion ist neu definiert
  (md5 aller Rümpfe des Schemas `public` mit = ohne Migration: `0950f40f2220459cb2f142e43f1f5943`); die Migration ändert kein
  Modell (Modelle md5 `11bee2c076e1366a6e94bdffca38c35c` vor = nach erneutem Einspielen).
- Client: die Karte wird nicht montiert; die 8 Bildschirme (Leitung Abläufe / Cockpit / Cockpit voll, Büro; mit und ohne T16)
  = Basis `4de960805e` (`src/modules/tagesbericht/__tests__/fixtures/profil-verteilung-1207-aus.json`, UTC = Europe/Berlin).

## AN (« an », mit `netz:profil_empfang_1206`; für Teile auch `netz:profil_teile_1206`)
Weg am Bildschirm: **Digitaler Zwilling › Abläufe › Cockpit › Karte « Profil-Verteilung (v2) » › « Vorschlag lesen »**
(nur Geschäftsführung, mit dem Recht der Steuerung — dieselbe Stelle wie « Verteilung übernehmen »).
- « Vorschlag lesen »: Zähler, je Ablauf jeder Schritt vorher → nachher und sein Zustand (anwendbar, schon so, gesperrt, nicht
  anwendbar mit Grund), die Liste « Nicht anwendbar », Hinweise, die Versionen.
- « Übernehmen (n) »: ein Aufruf; der Server schreibt alles Anwendbare in einer Transaktion durch die unveränderte Tür
  `tagesbericht_ablauf_schreiben` (feste Profilliste, Lohn-Wache, nie Profil + Teile). Ein von Hand gesetztes Profil wird **nicht**
  überschrieben (« belegt »). Gelesener Stand veraltet → PT409. Zweiter Klick: keine neue Version (« Nichts mehr zu übernehmen »).
  Spur: `netz_profil_verteilung_versionen` (wer = auth.uid(), wann, Elemente, Abläufe vorher/nachher).
- Niveaus unverändert (ganzer Katalog × 4 Aktionen vor = nach: `81ff328d38bd8fe0e2d9cf4d2ebd0891`; Lohn/Geld ≤ 1).
- Laufende Abläufe behalten ihre Kopie; neue Abläufe starten mit den Profilen.

## Zurück
1. In der Karte bei der letzten noch geltenden Version « Zurücknehmen » (Versionen werden wie ein Stapel zurückgenommen: v2, dann v1) (Schlüssel noch AN): die Modelle sind wieder Byte für Byte wie vorher
   (der Server prüft das selbst, sonst bricht er ab). Hat jemand ein berührtes Modell inzwischen geändert → PT409, dann von Hand.
2. Schlüssel `netz:profil_verteilung_1207` AUS → Karte weg, Funktionen 55000.
3. Nur falls nötig: die Inverse (55000, solange der Schlüssel AN ist oder eine übernommene Version gilt). Die Tabelle mit ihrer
   Spur bleibt.
Achtung: Nach « Übernehmen » lässt sich die Verteilung T16 für die berührten Abläufe nicht mehr « Zurücksetzen » (PT409, ihr Stand
hat sich geändert) — erst hier zurücknehmen.

## Bänke
`src/modules/tagesbericht/__tests__/netz-profil-verteilung-1207-pglite.test.js` (Server: Vorschlag = Datei, Rechte, AUS-md5,
42501, Lesen, Übernehmen auf den echten Modellen, Niveaus, Idempotenz, Zurücknehmen Byte für Byte, Stand nach T16, PT409,
« belegt », Lohn, Inverse) · `profil-verteilung-1207-aus.test.jsx` (Client AUS-md5 gegen die Basis) ·
`profil-verteilung-1207.test.jsx` (Schlüssel, Karte, Aufrufe).
