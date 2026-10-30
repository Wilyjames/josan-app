# Audit 20 · Rechte und Rollen: Was sieht jede der 16 Rollen, was fehlt ihr?

Stand 30.10.2026 · Basis `ext/train-r363` @ `ad11ace5f` (Prod) · K3-AUDIT-20 · nur lesend, kein Prod-Zugriff, keine echten Daten.
Quellen: `src/lib/roles.js` (DISPO_ALLOW, SCHREIB_BEREICHE, DROLE_START), `src/lib/rechteKatalog.js`, `src/lib/rechteModulKarte.js`, `src/lib/rechte.js`, `src/lib/rechteSpeicher.js`, `src/modules/rechte/*`, Migration `20261028030000_w4_rechte_einheit.sql`, `scripts/rechte/rollen-inventar.mjs`, Messung `scripts/k4/boot-messung.mjs` (lokal, Schein-Supabase).

## Kurzfassung

- Das Rechte-Modell ist in sich geschlossen: 16 Rollen, 182 Rechte im Code-Katalog (44 Sonder, 55 Schreiben, 68 Menüs, 15 Lesen), alle 68 Menüpunkte sind in `legacy/App.jsx` verdrahtet, kein Menü ohne Recht, keine Katalog-Zeile ohne Rolle. Jede Rolle landet auf der Lage und kommt mit einem Klick zu ihrem Fachschirm; 12 von 15 Dispo-Rollen können auf ihrem Fachschirm schreiben.
- Die tägliche Arbeit ist für jede Rolle **erreichbar**. Die Lücken liegen in der **Bedienung der Rechte selbst** und in ihrer **Aktualität**:
  1. Die Dispo-App rendert bei einer Rechte-Änderung nicht neu (kein Abonnement), und der Startschirm folgt der Code-Liste statt der Live-Tabelle.
  2. Die Rechte-Seite bietet Haken ohne Wirkung an: für die Rolle Mitarbeiter alle 68 Menüs und Module, die die MA-App nie liest, dazu `sonder.verdienst_eigen`, das nirgends gelesen wird. Die rund 100 Server-Rechte erscheinen nur mit ihrem technischen Namen.
  3. Egress: Jede Rechte-Änderung lässt **jeden** angemeldeten Client (auch jede Mitarbeiter-App) die ganze Tabelle `role_permissions` (~60 KB roh) neu lesen, einmal **je geänderter Zeile**.
- Boot (lokal gemessen, kalt, gedrosselte Leitung, Schein-Supabase): alle 16 Rollen unter 5 s bis bedienbar. Dispo-Rollen Desktop 3,5–4,1 s, 390 px 3,9–4,1 s; am langsamsten die Mitarbeiter-App auf 390 px mit 4,9 s. Warm nur geschätzt (≈ 1,6–2,8 s).

## Urteil

**Mit Einschränkungen.** Jede der 16 Rollen kann ihre tägliche Arbeit in Prod erledigen. Blockierend ist nichts. Eingeschränkt sind: (a) eine Rechte-Änderung des Inhabers wirkt in offenen Sitzungen erst nach einem zufälligen Neu-Rendern oder einem Neuladen; (b) die Rechte-Seite verspricht für Mitarbeiter und für ~100 Server-Rechte Wirkungen, die sie nicht erklärt oder nicht hat; (c) zwei Stellen binden ein Recht noch fest im Code an eine Rolle (gegen Regel 3 aus #20 6491613069).

Zähler: **blockierend 0 · hoch 1 · mittel 7 · klein 6**.

## Matrix 1 · Rolle → Umfang (Code-Standard)

Landung: jede Dispo-Rolle öffnet die **Lage** (`startAnsicht`, roles.js:650) und kommt mit einem Klick zum Fachschirm (`metierAnsicht`). „Fehlt“ = Menüpunkte (von 68), die die Rolle nicht sieht. Prod kann abweichen, wo der Inhaber Rechte umgestellt hat (z. B. QM −14 am 29.10). Den Prod-Abzug hat dieses Audit nicht gelesen.

| Rolle | Landung → Fachschirm | Menüs | Schreib-Bereiche | Sonderrechte | Lese-Blöcke | Menüs fehlen | Fachschirm schreibbar? |
|---|---|--:|--:|--:|--:|--:|---|
| Administrator (`master`) | lage → datencenter | 68 | 55 | 40 | 15 | 0 | ja |
| Geschäftsführung (`chefin`) | lage → gfcockpit | 67 | 55 | 35 | 15 | 1 | Übersicht ohne Schreiben |
| Teamleiter (`teamleiter`) | lage → koord | 36 | 28 | 17 | 14 | 32 | ja |
| Einsatzleitung (`einsatzleiter`) | lage → cockpit | 36 | 26 | 9 | 10 | 32 | Übersicht ohne Schreiben |
| Unterkunft (`unterkunft`) | lage → unterkunft | 17 | 12 | 1 | 7 | 51 | ja |
| Fahrgemeinschaft (`fahrgemeinschaft`) | lage → fahrgemeinschaft | 19 | 11 | 0 | 7 | 49 | ja |
| Statistiker (`statistiker`) | lage → rentab | 20 | 13 | 0 | 9 | 48 | Übersicht ohne Schreiben |
| Kraftstoff (`kraftstoff`) | lage → fuel | 26 | 12 | 3 | 7 | 42 | ja |
| Fuhrpark (`fuhrpark`) | lage → fzliste | 26 | 12 | 1 | 8 | 42 | ja |
| Verwaltung (`verwaltung`) | lage → dokumente | 27 | 15 | 6 | 7 | 41 | ja |
| Lohnbuchhaltung (`lohn`) | lage → lohnauto | 23 | 20 | 6 | 6 | 45 | ja |
| Materialwirtschaft (`material`) | lage → material | 16 | 12 | 0 | 7 | 52 | ja |
| LN-Management (`lnb`) | lage → ln | 16 | 15 | 4 | 8 | 52 | ja |
| Projektmanager (`projektmanager`) | lage → projekte | 16 | 13 | 0 | 7 | 52 | ja |
| Qualitätsmanagement (`qm`) | lage → postfach | 68 | 13 | 1 | 10 | 0 | nein (nur lesen) |
| Mitarbeiter (`mitarbeiter`) | eigene MA-App | 0 | 0 | 1 | 0 | 68 | – |

Die Mitarbeiter-App liest keine Dispo-Menüs (`ansichtenVon("mitarbeiter")` = [], roles.js:570). Ihr einziges Katalog-Recht ist `sonder.verdienst_eigen`, und das hat keine Oberfläche (Befund M3).

## Matrix 2 · Rolle × Schirm (Code-Standard)

**S** = sichtbar und nutzbar (die Rolle schreibt mindestens einen Bereich, den der Schirm laut `rechteModulKarte.js` schreibt) · **L** = sichtbar, nur lesen (oder ein reiner Übersichtsschirm) · **–** = fehlt.
Abkürzungen: Adm Administrator · GF Geschäftsführung · TL Teamleiter · EL Einsatzleitung · UK Unterkunft · FG Fahrgemeinschaft · Sta Statistiker · Kr Kraftstoff · Fp Fuhrpark · Vw Verwaltung · Lo Lohnbuchhaltung · Mat Materialwirtschaft · LN LN-Management · PM Projektmanager · QM Qualitätsmanagement · MA Mitarbeiter.

| Schirm (Gruppe) | Adm | GF | TL | EL | UK | FG | Sta | Kr | Fp | Vw | Lo | Mat | LN | PM | QM | MA |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Lage (Smart) | L | L | L | L | L | L | L | L | L | L | L | L | L | L | L | – |
| Josan-Assistent (Smart) | L | L | L | L | L | L | L | L | L | L | L | L | L | L | L | – |
| Entscheidungen (Smart) | S | S | – | – | – | – | – | – | – | – | – | – | – | – | L | – |
| Zahlen-Cockpit (Geschäftsführung) | L | L | – | – | – | – | – | – | – | – | – | – | – | – | L | – |
| Berichte (Geschäftsführung) | S | S | – | – | – | – | – | – | – | – | – | – | – | – | S | – |
| Koordination (Koordination) | S | S | S | – | – | – | – | – | – | – | – | – | – | – | S | – |
| Alle Aufgaben (Koordination) | S | S | S | – | – | – | – | – | – | – | – | – | – | – | S | – |
| Ziele (Koordination) | S | S | S | – | – | – | – | – | – | – | – | – | – | – | L | – |
| Überwachung (Koordination) | S | S | S | – | – | – | – | – | – | – | – | – | – | – | S | – |
| Cockpit (Steuerung) | L | L | L | L | – | – | – | – | – | – | – | – | – | – | L | – |
| Monat & Statistik (Steuerung) | S | S | L | S | L | L | L | L | L | L | L | L | L | L | L | – |
| Kosten & Erlöse (Steuerung) | L | L | L | – | – | – | L | – | – | – | – | – | – | – | L | – |
| Rentabilität je Baustelle (Statistik) | L | L | L | – | – | – | L | – | – | – | – | – | – | L | L | – |
| Kosten-Zuordnung (Statistik) | S | S | – | – | – | – | S | – | – | – | – | – | – | – | L | – |
| Kostenmodell (Statistik) | L | L | – | – | – | – | L | – | – | – | – | – | – | – | L | – |
| Wirtschaft (Statistik) | L | L | – | – | – | – | L | – | – | – | – | – | – | – | L | – |
| Wochenplan (Planung) | S | S | L | S | L | L | L | L | L | L | L | L | L | L | L | – |
| Wochen-Übersicht (Planung) | L | L | L | L | L | L | L | L | L | L | L | L | L | L | L | – |
| Wochenbilanz (Planung) | L | L | L | L | L | L | L | L | L | L | L | L | L | L | L | – |
| Baustellen-Postfach (Planung) | S | S | S | S | L | L | L | S | S | S | S | L | S | L | L | – |
| Datencenter (Planung) | S | S | S | S | L | L | L | S | S | S | S | L | S | L | L | – |
| Kraftstoff (Kraftstoff) | S | S | L | – | – | – | – | S | – | – | L | – | – | – | L | – |
| Material (Material) | S | S | L | S | – | – | – | – | – | – | – | S | – | – | L | – |
| Material-QR (Material) | S | S | L | S | – | – | – | – | – | – | – | S | – | – | L | – |
| Leistungsnachweise (Leistungsnachweise) | S | S | S | – | – | – | – | – | – | – | – | – | S | – | L | – |
| Notation & Stellungnahme (Planung) | S | S | L | S | – | – | – | – | – | – | – | – | – | – | L | – |
| WhatsApp (Kommunikation) | L | L | L | L | – | – | – | – | – | – | – | – | – | – | L | – |
| Bestätigungen (Kommunikation) | S | S | L | S | – | – | – | – | – | – | L | – | – | – | L | – |
| Durchführung (Kommunikation) | S | S | S | S | – | – | – | – | – | – | S | – | – | – | L | – |
| Mitteilungen (Kommunikation) | S | S | S | S | S | S | S | S | S | S | S | S | S | S | S | – |
| Anträge (Kommunikation) | S | S | S | S | – | – | – | – | – | S | S | – | – | – | L | – |
| Abwesenheiten (Kommunikation) | S | S | L | S | S | S | – | – | – | S | S | – | – | – | L | – |
| Meine Aufgaben (Koordination) | S | S | S | S | S | S | S | S | S | S | S | S | S | S | S | – |
| Unterkunft (Unterkunft & Fahrten) | S | S | L | S | S | L | – | – | – | S | – | – | – | – | L | – |
| Fahrgemeinschaft (Unterkunft & Fahrten) | S | S | L | S | L | S | – | – | S | – | – | – | – | – | L | – |
| Fahrzeugliste (Fuhrpark) | S | S | – | L | – | L | – | L | S | – | – | – | – | – | L | – |
| Auto ↔ Mitarbeiter (Fuhrpark) | S | S | – | L | – | L | – | L | S | – | – | – | – | – | L | – |
| Übergabe-Protokolle (Fuhrpark) | S | S | – | L | – | – | – | L | S | – | – | – | – | – | L | – |
| Fahrzeugpostfach (Fuhrpark) | S | S | – | L | – | – | – | L | S | – | – | – | – | – | L | – |
| Führerscheine (Fuhrpark) | S | S | – | L | – | – | – | L | S | – | – | – | – | – | L | – |
| ADAC (Fuhrpark) | S | S | – | L | – | – | – | L | S | – | – | – | – | – | L | – |
| TÜV & Wartung (Fuhrpark) | S | S | – | L | – | – | – | L | S | – | – | – | – | – | L | – |
| Ereignisse (Fuhrpark) | S | S | – | L | – | – | – | L | S | – | – | – | – | – | L | – |
| Fahrten je Fahrzeug (Fuhrpark) | S | S | – | L | – | – | – | L | S | – | – | – | – | – | L | – |
| Versicherung (Fuhrpark) | S | S | – | – | – | – | – | L | S | L | – | – | – | – | L | – |
| Kfz-Kosten (Fuhrpark) | S | S | – | – | – | – | – | L | S | L | – | – | – | – | L | – |
| Dokumente & Scheine (Personal & Kosten) | S | S | – | – | – | – | – | – | – | S | – | – | – | – | L | – |
| Schulungen (Personal & Kosten) | S | S | – | – | – | – | – | – | – | S | – | – | – | – | L | – |
| Urlaub (Personal & Kosten) | S | S | – | – | – | – | – | – | – | S | – | – | – | – | L | – |
| Bestätigungen (Personal) (Personal & Kosten) | S | S | – | – | – | – | – | – | – | S | – | – | – | – | L | – |
| Kosten (Personal & Kosten) | S | S | – | – | – | – | – | – | – | S | – | – | – | – | L | – |
| PSA & Kleidung (Personal & Kosten) | S | S | – | – | – | – | – | – | – | S | – | – | – | – | L | – |
| Medizin. Unterlagen (Personal & Kosten) | S | S | – | – | – | – | – | – | – | S | – | – | – | – | L | – |
| Lohn (automatisch) (Lohn) | S | S | – | L | – | – | – | – | – | – | S | – | – | – | L | – |
| Lohnabrechnungen (Lohn) | S | S | – | – | – | – | – | – | – | – | S | – | – | – | L | – |
| Lohn-Monat (Lohn) | S | S | – | – | – | – | – | – | – | – | S | – | – | – | L | – |
| Stundenlöhne (Lohn) | S | S | – | – | – | – | – | – | – | – | S | – | – | – | L | – |
| Speicher (System) | L | L | – | – | – | – | – | – | – | – | – | – | L | – | L | – |
| Stammdaten (Verwaltung) | S | S | S | L | – | – | – | – | – | S | – | – | – | – | L | – |
| Projekte & Nachträge (Projekte) | S | S | L | – | – | – | S | – | – | – | – | – | – | S | L | – |
| QM-Übersicht (Qualität) | S | S | – | – | – | – | – | – | – | – | – | – | – | – | S | – |
| Abweichungen & Maßnahmen (Qualität) | S | S | S | S | S | S | S | S | S | S | S | S | S | S | S | – |
| Audit-Mappe (Qualität) | S | S | – | – | – | – | – | – | – | – | – | – | – | – | S | – |
| Dokumentation (Protokoll) | S | S | S | S | S | S | S | S | S | S | S | S | S | S | S | – |
| Verlauf (wer hat was getan) (Protokoll) | S | S | S | – | – | – | – | – | – | – | – | – | – | – | L | – |
| System-Health (System) | L | – | – | – | – | – | – | – | – | – | – | – | – | – | L | – |
| Mein Konto (Team) | L | L | L | L | L | L | L | L | L | L | L | L | L | L | L | – |
| Showroom (Team) | L | L | L | L | L | L | L | L | L | L | L | L | L | L | L | – |


## Geschwindigkeit je Rolle

**Gemessen** lokal am 30.10.2026 mit `node scripts/k4/boot-messung.mjs --laeufe 2 --bloecke vor --neu-bauen`. Die Bank lief mit Schein-Supabase (PGlite, alle Migrationen, erfundene Welt der boot-bank, `app_state` 8,3 MB) und gedrosselter Leitung (Bank-Standard). „390“ = 390×844 mit CPU ×4. **Kalt** heißt: neuer Kontext je Lauf, kein Cache, kein Service Worker. Je (Rolle, Gerät) gab es einen verworfenen Vorlauf und 2 gezählte Läufe; angegeben ist der untere Median (min–max). Exit 0; „Bank-Schwelle verfehlt: nein“, keine Rolle über 5 s. Prod wurde nicht gemessen (Regel nur lesend, nur lokal).

| Rolle | Desktop Maske / Klick ms | Desktop bedienbar ms | Desktop Login→bedienbar | 390 Maske / Klick ms | 390 bedienbar ms | 390 Login→bedienbar | Supabase Requests / KB gz (Desktop) | Läufe |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| master | 1040 / 1993 | 3472 (3472–4275) | 1440 | 1173 / 1681 | 4277 (4277–4306) | 2542 | 20 / 76 | 2+2 |
| chefin | 1010 / 2303 | 3839 (3839–3987) | 1408 | 1201 / 1688 | 4088 (4088–5409) | 2224 | 20 / 76 | 2+2 |
| teamleiter | 1031 / 2308 | 3764 (3764–4222) | 1456 | 1161 / 1624 | 4055 (4055–4954) | 2358 | 23 / 77 | 2+2 |
| einsatzleiter | 1059 / 2249 | 3726 (3726–3748) | 1425 | 1170 / 1665 | 3922 (3922–4980) | 2076 | 21 / 76 | 2+2 |
| statistiker | 1042 / 2088 | 3576 (3576–4118) | 1481 | 1165 / 1617 | 3887 (3887–4011) | 2270 | 22 / 76 | 2+2 |
| kraftstoff | 1130 / 2107 | 3594 (3594–3919) | 1487 | 1115 / 1569 | 3960 (3960–4132) | 2391 | 21 / 76 | 2+2 |
| fuhrpark | 1084 / 2142 | 3622 (3622–3659) | 1470 | 1169 / 1615 | 3954 (3954–4945) | 2089 | 22 / 76 | 2+2 |
| verwaltung | 1040 / 2380 | 4032 (4032–4306) | 1652 | 1133 / 1593 | 4107 (4107–4148) | 2450 | 21 / 76 | 2+2 |
| lohn | 1079 / 2448 | 4076 (4076–4123) | 1514 | 1141 / 1622 | 3952 (3952–5473) | 2151 | 22 / 76 | 2+2 |
| material | 1031 / 2658 | 4131 (4131–4177) | 1473 | 1106 / 1483 | 3856 (3856–3939) | 2280 | 21 / 76 | 2+2 |
| lnb | 1034 / 2383 | 3807 (3807–4021) | 1424 | 1139 / 1594 | 3933 (3933–4026) | 2236 | 22 / 76 | 2+2 |
| projektmanager | 1042 / 2601 | 4095 (4095–4116) | 1475 | 1136 / 1466 | 3866 (3866–3918) | 2244 | 23 / 77 | 2+2 |
| unterkunft | 1022 / 2607 | 4057 (4057–4127) | 1450 | 1099 / 1537 | 3923 (3923–3924) | 2361 | 23 / 77 | 2+2 |
| fahrgemeinschaft | 1048 / 2485 | 4034 (4034–4125) | 1493 | 1108 / 1514 | 4094 (4094–4113) | 2490 | 22 / 76 | 2+2 |
| qm | 1038 / 2200 | 3695 (3695–3793) | 1495 | 1114 / 1433 | 3931 (3931–4071) | 2498 | 22 / 76 | 2+2 |
| mitarbeiter | 1023 / 1340 | 3698 (3698–3912) | 2358 | 1159 / 1401 | 4921 (4921–4933) | 3504 | 37 / 54 | 2+2 |

**Warm (Schätzung, nicht gemessen):** Die Bank misst nur kalt. Warm, also mit HTTP-Cache der ~1,96 MB gz statischen Bundles und ohne erneuten Login, entfällt der Bundle-Download. Bedienbar wäre dann etwa die Strecke „Login→bedienbar“ plus wenige hundert ms: **Desktop ≈ 1,6–2,0 s, 390 px ≈ 2,3–2,8 s, Mitarbeiter 390 px ≈ 3,5–4 s.** Das ist abgeleitet aus den Spalten oben, nicht gemessen.

**Lesart:** Alle 15 Dispo-Rollen liegen eng beieinander (Desktop 3,5–4,1 s, 390 px 3,9–4,1 s). Die Rechte-Menge einer Rolle ändert die Boot-Zeit kaum, weil alle dieselbe Tabelle `role_permissions` und dasselbe Kern-Bundle laden. Am langsamsten ist die **Mitarbeiter-App auf 390 px** (4,9 s bedienbar, 3,5 s nach dem Login, 37 Supabase-Requests gegen 21–23 bei den Dispo-Rollen). Sie liegt damit am nächsten an der 5-s-Schwelle. Die Ursache gehört zu Bereich 1/32; dieser Bericht vermerkt nur, dass die MA-App dabei auch die nicht gebrauchte Rechte-Tabelle lädt (M7).

## Rechte ohne Oberfläche · Oberflächen ohne Recht

| Prüfung | Ergebnis |
|---|---|
| Menüpunkt (68) ohne `ansicht.*`-Recht | 0 (alle 68 im Katalog, alle in `NAVG` bzw. Sondergruppen von `legacy/App.jsx` verdrahtet) |
| Menüpunkt ohne Eintrag in `MODUL_KARTE` | 0 |
| Katalog-Recht ohne Standard-Rolle | 0 |
| Sonderrecht (44), das der Client nie liest | **1**: `sonder.verdienst_eigen` (M3) |
| Schreib-Bereich (55) ohne Tor im Client | 0 (`audit_mappe` über `torWache`, auditMappe.js:389) |
| Server-Recht (in `hat_recht`/`authorize` der Migrationen) ohne Code-Katalog | 108 von 119. Sie stehen über `rechte_katalog` auf der Rechte-Seite, aber nur mit technischem Namen (M4). 67 davon nennt der Client nirgends: Sie wirken nur auf dem Server (RLS/RPC). |
| Haken auf der Rechte-Seite ohne Wirkung in der Oberfläche | Mitarbeiter: 68 Menüs + 55 Schreib-Bereiche + 15 Lese-Blöcke (M2); `sonder.verdienst_eigen` (M3) |
| Recht fest im Code an eine Rolle gebunden (Inventar `rollen-inventar.mjs`: tor 70, davon Admin-fest erlaubt) | Außerhalb der Admin-Regel: `koordination/logic.js:2037` (Teamleiter), `antraege/logic.js:323` (Rückfall für unbekannte Typen) (M5) |

## Befunde

### Hoch

**H1 · Die Dispo-App folgt einer Rechte-Änderung nicht.**
`src/legacy/App.jsx:4036` · Menü und Ansicht werden im Rendern aus `ansichtenVon()` berechnet. `App.jsx` abonniert `rechteAbonnieren` aber nirgends (grep: nur `RechteMatrix`, `ModuleJeProfil`, `planFolger.js`, `lohnkosten.js`). Ein entzogenes Menü bleibt also in offenen Sitzungen sichtbar, und ein neu gegebenes erscheint nicht, bis zufällig etwas anderes neu rendert. Dasselbe gilt für den ersten Boot: Das Menü steht zuerst nach Code-Standard, und die Live-Tabelle kommt erst mit dem nächsten Neu-Rendern an.
*Vorschlag:* In der Dispo-Wurzel `useSyncExternalStore(rechteAbonnieren, rechteStand)` (ein Zähler in `rechteSpeicher.js`). Banc: Rechte-Zeile per Realtime entziehen → Menüpunkt weg ohne Klick. *Aufwand:* S (2–3 h mit Banc).

### Mittel

**M1 · Der Startschirm folgt der Code-Liste, nicht der Live-Tabelle.**
`src/lib/roles.js:650` (`startAnsicht` liest `DISPO_ALLOW`) und `src/legacy/App.jsx:3797` (`ansicht: … menu.includes(ansicht) ? ansicht : start`). Nimmt der Inhaber einer Rolle `ansicht.lage` (oder ihren Fachschirm), rendert die App trotzdem diesen Schirm, obwohl er nicht im Menü steht. Der Schirm öffnet sich dann ohne Menü-Eintrag und ohne Rückweg im Menü, oder auf einen Server-Refus.
*Vorschlag:* `start = menu.includes(start) ? start : (menu[0] || "konto")`. *Aufwand:* XS (1 h mit Banc).

**M2 · Die Rechte-Seite bietet für die Rolle Mitarbeiter ~140 Haken ohne sichtbare Wirkung, und Menü-Haken koppeln dabei Server-Leserechte.**
`src/modules/rechte/RechteMatrix.jsx:18`, `src/modules/rechte/ModuleJeProfil.jsx:20` (beide mit `"mitarbeiter"`). Die MA-App liest keine Dispo-Menüs (`ansichtenVon` = [] für Nicht-Profile, roles.js:570). `rechte_setzen` koppelt aber `ansicht.<x>` an `ansicht_rechte` (Migration `20261028030000`:1561). Ein Haken „Menü: Wochenplan“ für Mitarbeiter gibt also allen Mitarbeiter-Konten `plan.select` auf dem Server. Am Bildschirm ändert sich dabei nichts.
*Vorschlag:* Für `mitarbeiter` die Arten `ansicht`/`schreiben`/`lesen.bilanz` ausblenden oder mit „wirkt nur auf dem Server, nicht in der Mitarbeiter-App“ kennzeichnen; in „Module je Profil“ Mitarbeiter herausnehmen. *Aufwand:* S.

**M3 · `sonder.verdienst_eigen` hat keine Oberfläche.**
`src/lib/rechteKatalog.js:91` · Der Client liest das Recht nirgends (nur ein Kommentar in roles.js:966). Die MA-App zeigt nie Euro-Beträge (`App.jsx:14251`: „Der Mitarbeiter sieht nur seine Netto-Arbeitsstunden — nie Geldbeträge“). Der Haken „Eigenen Verdienst in € sehen (Mitarbeiter-App)“ verspricht also eine Wirkung, die es nicht gibt.
*Vorschlag:* Entweder die Anzeige bauen oder in der Erklärung „noch ohne Oberfläche“ sagen. Das Recht bleibt (Regel 2). *Aufwand:* XS (Text) bzw. M (Anzeige).

**M4 · ~100 Server-Rechte stehen auf der Rechte-Seite nur als technischer Name.**
`supabase/migrations/20261028030000_w4_rechte_einheit.sql:1245` und Trigger `rechte_katalog_nachziehen` (:1282): `label = permission`, `gruppe = 'Datenbank'`, Erklärung „Datenbank-Recht (…)“. Der Inhaber sieht z. B. `ln.klaerung.antworten` oder `planungsfaelle.schreiben` ohne deutschen Satz. Er kann das Recht schalten, aber nicht wissen, was es tut.
*Vorschlag:* Eine reine Text-Migration auf `rechte_katalog` (`label`, `gruppe`, `erklaerung`). `role_permissions` bleibt unberührt, das ist mit der Rechte-Regel vereinbar. *Aufwand:* M (1 Tag Texte + Prüfer).

**M5 · Zwei Rechte sind noch fest im Code an Rollen gebunden (Regel 3).**
`src/modules/koordination/logic.js:2037`: `|| r === "teamleiter"`. Der Teamleiter kann jede Endabnahme aufheben, und die Rechte-Seite kann ihm das nicht nehmen. `src/modules/antraege/logic.js:323`: Für unbekannte Antragstypen ist der Rückfall fest `master`/`teamleiter`/`chefin`.
*Vorschlag:* Ein neues Recht `sonder.pruefung_aufheben` mit Standard `teamleiter` (neues Recht = Standard erlaubt, Regel 1); den Antrags-Rückfall auf `sonder.antrag_sonstige` legen. *Aufwand:* S.

**M6 · Drei Stellen regeln dieselben Rechte.**
`src/legacy/App.jsx:19257` (Schreibrechte-Tabelle mit Knopf „Standard“, :18488) und `:19279` (Alle Rechte + Module je Profil), alle drei untereinander in den Stammdaten. Auf 390 px ist das eine sehr lange Seite. Der Knopf „Standard“ setzt einen Bereich auf die Code-Liste zurück, auf der neuen Seite gibt es kein Gegenstück, und er schreibt ohne Rückfrage.
*Vorschlag:* Ein Menüpunkt „Rechte“ mit drei Reitern (Module · Alle Rechte · Schreibrechte); „Standard“ mit Bestätigung. *Aufwand:* M.

**M7 · Egress: Die Rechte-Tabelle geht an jeden Client, und bei einer Änderung je Zeile noch einmal.**
`src/lib/rechte.js:87` · `geaendert` liest bei **jedem** Realtime-Ereignis die ganze `role_permissions` (~60 KB roh, gz deutlich weniger; 2 Seiten parallel + `rechte_katalog`). Das geschieht ohne Entprellen, also einmal je geänderter Zeile. `rechteSetzen` liest danach zusätzlich selbst (rechte.js:105). `src/supabase.js:606` startet das für **jede** Sitzung, auch für die Mitarbeiter-App, die selbst kein `hatRecht` aufruft (grep `src/ma`: 0). Die RLS `role_permissions_select … using (true)` (`20260717000005_rls.sql:272`) gibt jedem Konto die ganze Tabelle.
Beispiel: „Module je Profil → Speichern“ mit 20 Änderungen erzeugt mit Kopplung leicht 40+ Zeilen-Ereignisse, also 40 volle Lesungen **je offenem Client** (roh ≈ 2,4 MB, über die Leitung gz ein Bruchteil). Dazu kommt bei jedem Login jeder Mitarbeiter-App ~60 KB, die dort nicht gebraucht werden. Das ist eine Schätzung aus dem Code; ich habe nicht in Prod gemessen.
*Vorschlag:* (1) `geaendert` 2 s entprellen und zusammenfassen; (2) `rechteSetzen` nicht selbst nachlesen, wenn Realtime steht; (3) in der MA-App `starteRechte` nicht starten, oder nur die Zeilen der eigenen Rollen lesen (`.in("rolle", aktuelle Rollen)`). *Aufwand:* S–M (½ Tag mit Banc).

### Klein

**K1 · Menü- und Rechte-Namen weichen ab.** `src/lib/rechteKatalog.js:41–42` gegen `src/legacy/App.jsx:3473`: „Dokumente & Scheine“ / „Dokumente & Befähigungen“, „Bestätigungen (Personal)“ / „Bestätigungen“. *Vorschlag:* Einen Namen nehmen. *Aufwand:* XS.

**K2 · Die Geschäftsführung heißt „voller Zugriff (wie Master)“, hat aber 9 Rechte weniger.** `src/lib/roles.js:62` · Es fehlen u. a. Führerscheine pflegen, Papierkorb, System-Health, Unterkunft-Suchaufgaben, Plan „mit Auto“, fehlendes Geld buchen und alle Postfächer. *Vorschlag:* Text „fast voller Zugriff“ oder die Liste nennen (die Rechte bleiben). *Aufwand:* XS.

**K3 · Der QM-Fachschirm ist nur lesbar.** `src/lib/roles.js:645` (`qm:"postfach"`, Klausel 287) · Die Arbeit des QM liegt in QM-Übersicht und Abweichungen. Die Lage führt aber auf das Baustellen-Postfach, das er nur lesen kann. *Vorschlag:* Den Inhaber fragen, ob `qmcockpit` Fachschirm wird. *Aufwand:* XS.

**K4 · Offline oder bei einem Lesefehler gilt wieder der Code-Standard.** `src/lib/rechteSpeicher.js:80` (`liveRollen` → null → Standard). Eine Rolle, der der Inhaber Menüs genommen hat (QM −14), sieht dann wieder alle 68, und jeder davon öffnet auf einen Server-Refus. *Vorschlag:* Die zuletzt gelesene Tabelle im `localStorage` halten und offline zuerst diese nehmen. *Aufwand:* S.

**K5 · Ein Hinweis ist irreführend.** `src/legacy/App.jsx:19279`: „die letzte Rolle eines Rechts … lassen sich nicht entfernen“. Der Administrator hält aber jedes Recht (Trigger `rechte_katalog_nachziehen`, Migration :1291), die Sperre greift deshalb nie. *Vorschlag:* „Der Administrator behält jedes Recht“. *Aufwand:* XS.

**K6 · Ein Schreib-Bereich heißt „Berichte lesen“.** `src/lib/roles.js:1475` · Er steht auf der Rechte-Seite unter „Schreiben“ mit dem Label „Berichte lesen“. *Vorschlag:* „Berichte verschicken/verwalten“, je nach Tor. *Aufwand:* XS.

## Datenfluss je Schirm (Rechte)

| Schirm / Moment | Liest | Schreibt | Egress (Schätzung aus Code) |
|---|---|---|---|
| Login, jede Rolle inkl. MA (`supabase.js:606`) | `role_permissions` (2 Seiten parallel, ~2000 Zeilen) + `rechte_katalog.recht` (Seiten) | – | ~60 KB roh (gz einige KB) + Katalog je Login |
| Realtime `rechte_rt`, jede Sitzung | je Ereignis wieder die ganze Tabelle | – | volle Tabelle × Zeilen-Ereignisse × offene Clients (M7) |
| Stammdaten → Alle Rechte (`RechteMatrix.jsx:34`) | `rechte_katalog` mit 7 Spalten inkl. Erklärung, bei jedem Öffnen | RPC `rechte_setzen` → `role_permissions` + `event_log` (`rechte.geaendert`) | Katalog ~30–40 KB je Öffnen; je Haken + 1 Nachlesen |
| Stammdaten → Module je Profil | wie oben, aus dem Speicher | RPC `rechte_setzen` (Sammel-Änderung) | siehe M7 |
| Stammdaten → Schreibrechte-Tabelle | Speicher | RPC `rechte_setzen` über `schreibListeSetzen` | wie oben |
| Jeder Fachschirm | Menü/Tore aus dem Speicher, kein eigener Rechte-Abruf | – | 0 |

## Fehlermeldungen, Offline, Texte

- Server-Refus von `rechte_setzen` sind deutsch und sprechend („Der Administrator behält jedes Recht.“, „Du würdest dich selbst aussperren …“) und werden als Toast gezeigt (`RechteMatrix.jsx:59`).
- Ist die Tabelle nicht geladen, steht ein deutscher Hinweis da („Standard aus dem Code … Änderungen erst nach dem Laden möglich.“), und die Haken sind wirkungslos. Das ist korrekt.
- Ohne Profil zeigt die App „Kein Profil hinterlegt — bitte bei der Disposition melden.“ und landet auf „Mein Konto“. Das ist kein Sackgassen-Fall.
- Offline siehe K4. Ein Fehler beim Lesen nimmt nie ein Recht weg (`rechte.js:78`).
- Alle sichtbaren Texte der Rechte-Seiten sind deutsch. Ausnahme sind die technischen Namen der Server-Rechte (M4) und die eingeblendeten Schlüssel `<code>{recht}</code>`, beides gewollt als Referenz.
