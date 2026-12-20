# `netz:profil_verteilung_1207` — Schalter `netz:profil_verteilung_1207` — Profil-Verteilung v2 (Los 3 « Profil »)

> **Stand 08.12.2026:** v2 ist in Prod übernommen (Version 1, 243 Elemente). Die Karte trägt jetzt den Vorschlag **v3**
> (« Profil-Verteilung (v3) ») — siehe Abschnitt **v3** unten (Weg, Liste, was am Bildschirm bleibt).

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

---

# v3 — Profil-Verteilung v3 (08.12.2026, M3-V3)

Branche `m3/profil-verteilung-v3-1208` (Basis Prod `426dd05961`: Los 3 übernommen, **Version 1, 243 Elemente**; Sockel
`20261207210500`). **Derselbe Schlüssel** `netz:profil_verteilung_1207` (in Prod AN), **dieselbe Karte**, dieselbe Tabelle der
Versionen, derselbe Stapel. Begründung: v3 ist nur ein neuer Vorschlag derselben Karte; ein neuer Schlüssel ergäbe einen zweiten
Stapel auf denselben Modellen und brächte das « Byte für Byte » von Zurücknehmen in Gefahr. AUS (Schlüssel fehlt): wie bisher —
Karte nicht montiert, jede Funktion 55000.

Migrationen (in dieser Reihenfolge, nur durch M3, Staging dann Prod):
1. `20261208000500_netz_teile_lohn_darf_audit.sql` — Lohn-Wache: die feste Liste `netz_teile_lohn_darf` (Los 2) **plus drei
   Einträge** (Ablauf + Fingerabdruck Funktion|Titel, nie die Stelle): Austritt 1 « Personalwesen: Kündigung und Austrittsdatum
   erfassen » → Verwaltung; Neueinstellung 1 « Personalwesen: Vertrag erstellen » → Verwaltung; Projekt-Controlling 2 « Ist-Stunden
   und Einsätze je Projekt bestätigen » → Einsatzleitung. Gilt sofort (ohne eigenen Schlüssel, wie die Liste von Los 2), schreibt
   kein Modell. Inverse `supabase/rollback/20261208000500_netz_teile_lohn_darf_audit_inverse.sql` (55000, solange ein Modell einen
   der drei Einträge nutzt).
2. `20261208000700_netz_profil_verteilung_v3.sql` — der Vorschlag v3: `src/modules/tagesbericht/profilVerteilungV3.json`, wörtlich
   in `netz_profil_verteilung_liste()` (die Bank vergleicht). Neu definiert werden nur die Liste und der Richter
   (`netz_profil_verteilung_zustand`: Präfix « v3: », Zustand « von », Grund « warum »); lesen / übernehmen / zurücknehmen
   unverändert. Schreibt kein Modell. Inverse `supabase/rollback/20261208000700_netz_profil_verteilung_v3_inverse.sql` (55000
   unter Schlüssel AN oder solange eine v3-Version gilt; gibt die Liste v2 und den Richter von Los 3 Byte für Byte zurück).
   Zuerst diese Inverse, dann die von 000500.

## Der Vorschlag v3 = Delta nach v2 (20 Schritte, 17 Abläufe)
Jeder Schritt trägt seine Identität (Funktion + Titel, aus der Prod-Kopie nach Version 1) **und** seinen erwarteten Stand « von »
(= was v2 gesetzt hat, oder nichts). Ist ein Schritt inzwischen von Hand anders → « anders », wird **nicht** überschrieben.
Entscheidungen des Audits der 53 Abläufe (07.12 abends, § B):

| Ablauf · Schritt | vorher (v2) | v3 |
|---|---|---|
| Nichtkonformität · 3 Wirksamkeit prüfen | EL | QM (vier Augen) |
| Nichtkonformität · 4 Abschluss | QM | Teile: QM « dokumentieren » + TL « schließen » |
| Monatsabschluss · 7 Lohnjournal an StB | VW | LB |
| Strafzettel · 1 scannen und erfassen | VW | Teile: VW « scannen » + FP « erfassen » |
| Strafzettel · 4 Anhörungsbogen | VW | FP |
| Material nicht erhalten · 4 Kostenbeteiligung | LB | VW — **gesperrt** (siehe unten) |
| Fahrzeug nehmen · 4 Tankkarte | KS | FP |
| Tankbeleg fehlt · 2 Fahrten bestätigen | EL | KS |
| Offene Ausgangsrechnung · 3 (Teil b Unterschrift) | Teile LN + EL | LN |
| Arbeitsunfall · 1 | Teile TL + EL | EL (Teil TL entfällt) |
| Wochenplan · 5 Schichtverfolgung | LN | EL |
| Schicht-Tausch · 4 Schichtverfolgung | LN | EL |
| Neuer Auftrag · 1 Angebot, Machbarkeit | Teile PM + EL | PM |
| USt/BWA · 3 Ausgangsrechnungen in Lexoffice | AD | LN |
| Jahresabschluss · 4 Konten abstimmen | AD | VW |
| Finanzamt · 2 Unterlagen für den StB | AD | VW |
| Finanzamt · 5 Steuerzahlung | AD | VW |
| Austritt · 1 Kündigung erfassen | — (Lohn-Wache) | Teile: LB « Kündigung und Austrittsdatum erfassen » + VW « Personalakte » (Wunsch « LB + VW ») |
| Neueinstellung · 1 Vertrag | LB | VW |
| Projekt-Controlling · 2 Ist-Stunden | — (Lohn-Wache) | EL |

Zähler der Karte: 17 Abläufe · 17 Schritte mit Profil · 3 mit Teilen · **19 anwendbar** · 1 gesperrt.
**Nicht machbar ohne weitere Entscheidung:** Material nicht erhalten · 4 → Verwaltung. Der Schritt ist ein Lohn-Schritt (Funktion
`personal_lohn`, Klasse « paie »); Verwaltung steht für ihn nicht auf der festen Liste, und die drei freigegebenen Einträge
umfassen ihn nicht. Der Server zeigt ihn « gesperrt » und übernimmt ihn nicht. Soll er gehen: ein vierter Eintrag (eigene
Migration, gleiche Form wie 000500), danach genügt ein zweites « Übernehmen » (neue Version).

## Weg für die Eigentümerin
**Digitaler Zwilling › Abläufe › Cockpit › Karte « Profil-Verteilung (v3) » › « Vorschlag lesen » › « Übernehmen (19) »**
(nur Geschäftsführung, Recht der Steuerung). Ergebnis: Version 2 (19 Schritte in 16 Abläufen). Zurück: in « Übernommene
Versionen » bei Version 2 « Zurücknehmen » → die Abläufe sind wieder genau wie nach v2 (Version 1); danach wäre Version 1 an der
Reihe (Stapel). Laufende Abläufe behalten ihre Kopie; neue Abläufe starten mit den neuen Profilen.

## Bleibt am Bildschirm Ablaufvorlagen (Geschäftsführung, « Bearbeiten ») — NICHT im Klick
Warum nicht im Klick: der Klick ändert nur Profil und Teile (Gurt 22023). Der **Titel** ist die Identität des Schritts (Lohn-Wache,
Einstufung/Schutzklasse per Fingerabdruck, Erkennung durch die Verteilungen); eine **neue Nummerierung** oder ein
**Zusammenlegen** würde laufende Ketten (Schritt n → n + 1) treffen. Erst prüfen, dass im Ablauf nichts offen ist.
1. Titel mit « (außerhalb der App) » (Lexoffice / Kontoführung / Steuerberater, kein Bildschirm; « Erledigt » mit Nachweis):
   Tankbeleg 3 · Unterkunft 7 · Unterkunft-Auszug 4 · Fahrzeug 5 · Fahrzeugschaden 6 · Auslagen 4 · Eingangsrechnung 1 ·
   Materialbestellung 4 · Mietmaterial 5 · Nachtrag 7 · Storno 5 und 6 · Vom Einsatz zur Rechnung 7 und 8 · USt/BWA 3 ·
   Jahresabschluss 4 und 5 · Finanzamt 2 und 5 · Tankbeleg 4 · Tankbeleg fehlt 5 · Unterkunft-Auszug 5 und die Schritte
   « Zahlung erfassen » beim Administrator (Auslagen 5, Eingangsrechnung 3, Fahrzeug 6, Fahrzeugschaden 7, Materialbestellung 6,
   Strafzettel 6, Unterkunft 8, Offene Ausgangsrechnung 1 und 4).
   **Nicht umbenennen:** Monatsabschluss · 6 « Kontoführung: Lohnzahlungen anweisen und abgleichen », Monatsabschluss · 7
   « Steuerberater: Lohnjournal übermitteln » und Vorschuss · 2 « Kontoführung: Vorschuss auszahlen und erfassen » — die Lohn-Wache
   erkennt sie am Titel; umbenannt würde die Tür ihr Profil ablehnen (Monatsabschluss · 7: sobald v3 zurückgenommen ist und
   das Profil wieder Verwaltung heißt).
2. Neuer Auftrag · 1: Titel « Angebot vorbereiten; Annahme durch GF » (das Profil PM kommt mit v3).
3. Reihenfolge: Nichtkonformität · 5 vor · 4; Neueinstellung · 2 (Stammdaten) vor · 1 (Vertrag).
4. Zusammenlegen: Mietmaterial 3 + 4; Unterkunft 6 in 5; Vom Einsatz zur Rechnung 1 (Teil b « Schichtverfolgung abschließen ») + 2;
   Eingangsrechnung 1 + 2.
   Achtung Stapel: eine Änderung am Bildschirm an einem von v3 berührten Ablauf macht « Zurücknehmen » der v3 unmöglich (PT409,
   der Stand hat sich geändert) — erst entscheiden, ob v3 bleibt, dann am Bildschirm ändern.

## Bänke v3
`src/modules/tagesbericht/__tests__/netz-profil-verteilung-v3-1208-pglite.test.js` (v2 erst übernommen = Version 1 wie in Prod,
dann die zwei Migrationen; Vorschlag = Datei; « von » = Stand v2 und Prod-Kopie
`fixtures/ablaeufe-prod-20261207-nach-v1.json`; alle anderen Rümpfe = Basis; Richter auf der Liste v2 = Richter von Los 3;
55000; 42501; 19 anwendbar + 1 gesperrt; PT409; « anders »; Lohn; Teile AUS; Übernehmen → Version 2; Zurücknehmen v3 → Stand
v1 Byte für Byte, dann v1 → Ausgang; Inversen) · `profil-verteilung-v3-1208.test.jsx` (Karte: Text « v3 », Zähler, Aufrufe).
