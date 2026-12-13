# Die zwölf Fähigkeiten des Zwillings — Schirm für Schirm, belegt

FICHIER ENGENDRÉ par `scripts/zwilling/faehigkeiten-liste.mjs` depuis
`src/modules/zwillingRegler/verhalten/faehigkeiten.js` — ne pas éditer à la main (`--check` : code 1 si périmé).
Banc : `src/modules/zwillingRegler/__tests__/faehigkeiten-1213.test.js` (chaque ✓ est vérifié fichier par fichier).

✓ = belegt (Bande unter `zwilling:modul_band_1213`, Verhalten unter `zwilling:modul_verhalten_1213`) · `·` = geplant
oder nicht anwendbar. Im Zweifel steht `·`.

## Die zwölf Fähigkeiten (Konzept § 5)

1. **Sehen** — Ein lebendiger Stand dessen, was man ansieht
2. **Verstehen** — Die Ursachenkette einer Abweichung („Warum?“)
3. **Ablauf prüfen** — Jeder reale Ablauf gegen sein Modell: Schritt fehlt, Schritt verspätet
4. **Vorhersagen** — Die kommenden Wochen berechnet
5. **Auffälliges erkennen** — Was aus dem Plan oder der Gewohnheit fällt
6. **Empfehlen** — Die beste Aktion auf dem Schirm, auf dem man ist
7. **Simulieren** — Die Wirkung vor dem Speichern („Was wäre wenn?“)
8. **Optimieren** — Die beste Variante unter allen
9. **Handeln** — Führt aus, nach der gewährten Autonomiestufe
10. **Nachvollziehen** — Nachspielen und belegen: der Faden des Objekts, wer wann was wusste
11. **Lernen** — Korrigiert Schwellen, bewahrt Lektionen („Erfahrung“)
12. **Antworten & Üben** — „Frage an Josan“ und Üben auf einer Kopie

## Matrix je Bereich

### Planung

| Schirm | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | Σ |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `plan` Einsatzsteuerung · Wochenplan | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | ✓ | ✓ | ½ | 10 |
| `unbest` Bestätigung | ✓ | ✓ | ✓ | ✓ | · | ✓ | ✓ | ✓ | · | ✓ | ✓ | ½ | 9 |
| `bestaetigungen` Bestätigung | ✓ | ✓ | ✓ | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 7 |
| `durchfuehrung` Durchführung · Zeitbefund | ✓ | ✓ | · | · | ✓ | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `abwesenheiten` Abwesenheit | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 5 |
| `urlaubverw` Abwesenheit | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 5 |
| `antr` Anträge | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | ✓ | ½ | 6 |
| `wa` Bestätigung · Planversand | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 5 |
| `msgs` Dispoteam | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 5 |

### Abläufe & Koordination

| Schirm | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | Σ |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `koord` Koordination | ✓ | ✓ | ✓ | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `todos` Aufgaben | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 5 |
| `todosall` Aufgaben | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 5 |
| `berichte` Berichte | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 5 |

### LN & Projekte

| Schirm | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | Σ |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `ln` Leistungsnachweise | ✓ | ✓ | ✓ | ✓ | · | ✓ | ✓ | · | ✓ | ✓ | · | ½ | 8 |
| `postfach` LN-Postfach | ✓ | ✓ | ✓ | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `projekte` Projekte | ✓ | ✓ | · | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | · | ½ | 7 |

### Geld

| Schirm | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | Σ |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `fuel` Kraftstoff | ✓ | ✓ | · | · | ✓ | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `lohn` Lohn (Lohnschutz) | ✓ | ✓ | · | · | · | ✓ | · | · | · | · | · | ½ | 3 |
| `lohnauto` Lohn (Lohnschutz) | ✓ | ✓ | · | · | · | ✓ | · | · | · | · | · | ½ | 3 |
| `lohnmonat` Lohn (Lohnschutz) | ✓ | ✓ | · | · | · | ✓ | · | · | · | · | · | ½ | 3 |
| `loehne` Lohn (Lohnschutz) | ✓ | ✓ | · | · | · | ✓ | · | · | · | · | · | ½ | 3 |
| `finanzen` Statistik | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `rentab` Statistik | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `statzuord` Statistik | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 5 |
| `statkosten` Statistik | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `kosten` Statistik | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `defizit` Statistik | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 5 |
| `quartal` Statistik | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | · | · | ½ | 5 |
| `monat` Statistik | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | · | · | ½ | 5 |
| `bilanz` Bilanz | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 5 |

### Ressourcen

| Schirm | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | Σ |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `fzliste` Fuhrpark | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `fzzuord` Fuhrpark | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `fzprotokoll` Fuhrpark | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `fzpostfach` Fuhrpark | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 5 |
| `fzfuehrerschein` Fuhrpark | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `fzadac` Fuhrpark | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `fzwartung` Fuhrpark | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `fzereignis` Fuhrpark | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `fzfahrten` Fuhrpark | ✓ | ✓ | · | · | ✓ | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `fzversicherung` Fuhrpark | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `fzkosten` Fuhrpark | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `fahrgemeinschaft` Fahrgemeinschaft | ✓ | ✓ | · | · | · | ✓ | ✓ | ✓ | · | ✓ | · | ½ | 6 |
| `material` Material | ✓ | ✓ | ✓ | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 7 |
| `matverfolgung` Material | ✓ | ✓ | ✓ | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `unterkunft` Unterkunft | ✓ | ✓ | · | · | ✓ | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |

### Verwaltung & Konformität

| Schirm | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | Σ |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `stamm` Stammdaten | ✓ | ✓ | ✓ | ✓ | · | ✓ | ✓ | · | · | · | · | ½ | 6 |
| `dokumente` Pflichten · Nachweise | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `schulungen` Schulungen | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `psakleidung` PSA | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | · | · | ½ | 5 |
| `medizinisch` Vorsorge | ✓ | ✓ | · | ✓ | · | ✓ | ✓ | · | · | · | · | ½ | 5 |
| `datencenter` Datencenter | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | · | · | ½ | 4 |
| `auditmappe` Audit | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 5 |
| `abweichungen` Abweichungen | ✓ | ✓ | · | · | ✓ | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `qmcockpit` QM | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 5 |
| `ueberwachung` Überwachung | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | ✓ | · | ½ | 5 |
| `dokumentation` Dokumentation | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | · | · | ½ | 4 |
| `notation` Notation | ✓ | ✓ | · | · | ✓ | ✓ | · | · | · | ✓ | · | ½ | 5 |
| `verlauf` Verlauf | ✓ | ✓ | · | · | · | ✓ | · | · | · | ✓ | · | ½ | 4 |
| `speicher` Papierkorb | ✓ | ✓ | ✓ | · | · | ✓ | · | · | · | · | · | ½ | 4 |

### Kommunikation & Smart

| Schirm | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | Σ |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `diagnose` Diagnose | ✓ | ✓ | · | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | · | ½ | 7 |

### Leitung

| Schirm | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | Σ |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `cockpit` Cockpit | ✓ | ✓ | · | · | ✓ | ✓ | ✓ | ✓ | · | ✓ | · | ½ | 7 |
| `gfcockpit` Cockpit | ✓ | ✓ | · | · | ✓ | ✓ | ✓ | · | · | ✓ | · | ½ | 6 |
| `ziele` Ziele | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | · | · | ½ | 4 |

### Zwilling

| Schirm | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | Σ |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `lage` Lage (ohne Bande) | · | · | · | · | · | · | · | · | · | · | · | · | 0 |
| `entscheidungen` Kompass (ohne Bande) | · | · | · | · | · | · | · | · | · | · | · | · | 0 |
| `assistent` Josan (ohne Bande) | · | · | · | · | · | · | · | · | · | · | · | · | 0 |
| `konto` Mein Konto (ohne Bande) | · | · | · | · | · | · | · | · | · | · | · | · | 0 |
| `showroom` Showroom (ohne Bande) | · | · | · | · | · | · | · | · | · | · | · | · | 0 |
| `mein_zwilling` Mein Zwilling (ohne Bande) | · | · | · | · | · | · | · | · | · | · | · | · | 0 |
| `tagesbericht` Mein Tagesbericht (ohne Bande) | · | · | · | · | · | · | · | · | · | · | · | · | 0 |
| `tagesberichte_team` Digitaler Zwilling (ohne Bande) | · | · | · | · | · | · | · | · | · | · | · | · | 0 |
| `tagesbericht_stand` Tagesbericht · Stand (ohne Bande) | · | · | · | · | · | · | · | · | · | · | · | · | 0 |

## Summen

63 Schirme mit Bande (die 9 Zwilling-Ansichten ohne Bande zählen hier nicht), 351 belegte Felder.

| Nr. | Fähigkeit | Schirme ✓ |
|:-:|---|:-:|
| 1 | Sehen | 63 / 63 |
| 2 | Verstehen | 63 / 63 |
| 3 | Ablauf prüfen | 10 / 63 |
| 4 | Vorhersagen | 27 / 63 |
| 5 | Auffälliges erkennen | 11 / 63 |
| 6 | Empfehlen | 63 / 63 |
| 7 | Simulieren | 56 / 63 |
| 8 | Optimieren | 4 / 63 |
| 9 | Handeln | 1 / 63 |
| 10 | Nachvollziehen | 50 / 63 |
| 11 | Lernen | 3 / 63 |
| 12 | Antworten & Üben | 0 / 63 (+ 63 ½) |

Schirme mit den wenigsten Fähigkeiten (3): `lohn`, `lohnauto`, `lohnmonat`, `loehne`.

## Legende und Quellen

- **½** — halb belegt, zählt nicht als ✓: 12 Antworten & Üben — „Frage an Josan“ (AssistentFrage) steht im Josan-Tiroir jedes Schirms
  (`src/modules/smart/components/JosanTiroir.jsx`, für Profile mit Assistent); Üben auf einer Kopie ist nicht belegt (Entscheid Z1, 13.12).

- **1 Sehen, 2 Verstehen, 6 Empfehlen** — auf jedem Schirm mit Bande: Stand und „Zuerst“ (`src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx`),
  „Warum?“ (`warumKette`, `src/modules/zwillingRegler/etape5/gesten.js`). Lohnschirme: nur der Fortschritt, „Warum?“ ohne erstes Ereignis.
- **7 Simulieren** — „Was wäre wenn?“ der Bande, wo `modulKarte.simulator` gesetzt ist (Knopf nur, wenn das Profil den
  Simulator erreicht); die Wirkungsvorschau (`src/modules/zwillingRegler/etape5/ImpaktVorschau.jsx`) auf `plan` (Plan senden, `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx`), `unbest` (Rückmeldung erfassen, `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx`), `antr` (Schichttausch, `src/modules/antraege/components/SonstigeAntraegeBereich.jsx`); dazu Verhalten mit Wirkung vor der Entscheidung.
- **10 Nachvollziehen** — „Verbunden“ der Bande, wo `modulKarte.faden` nicht leer ist (nie auf Lohnschirmen); dazu Verhalten
  des Verlaufs und festgehaltene Vorhersagen.
- **11 Lernen** — nur die Lektion aus der Erfahrung in der Wirkungsvorschau (Gedächtnis); dass der Zwilling seine Schwellen
  selbst korrigiert, ist auf keinem Schirm belegt.
- **3, 4, 5, 8** — nur aus Verhalten (`codiert: true`, Register `src/modules/zwillingRegler/verhalten/register.js`), Tabelle unten.
- **9 Handeln** — nur `ln`: „Unterschrift anfordern“ (Regel ln_unterschrift_fehlt, Katalogzeile ebf8ef5cfe, offenes
  LN-Postfach) und „LN anfordern“ — nur die erste Anforderung (Regel ln_fehlt, Katalogzeile ba5bb34441, offener Zeitraum-Schirm)
  laufen selbst ab Stufe 3 der Katalogzeile der Aktion (eine Hand, Anker art='band'), einmal, im Verlauf, mit Rückgängig.
  Sonst geplant: die beste Aktion öffnet nur ihre Stelle (`verhalten/bandHandeln.js`, Schalter zwilling:band_handeln_1213).
- **12 Antworten & Üben** — überall geplant: „Frage an Josan“ steht im Josan-Knopf der App-Hülle, Üben auf einer Kopie ist
  nicht belegt.
- Verhalten, die auf einem Schirm montiert sind, ohne dass seine Phrase sie ankündigt: `unbest`: `abwesenheit_ersatz`, `aushang_vor_schicht`.

## Verhalten → Fähigkeiten

| Verhalten | Fähigkeiten | Begründung (aus der Regel) | Regel | Schirme |
|---|:-:|---|---|---|
| `abwesenheit_ersatz` | 7, 8 | ersatzBefund: Ersatz mit gleicher Funktion vorgeschlagen, mit gemessener Wirkung (freie Stunden, Nachweis, Fahrt, Bett) vor der Entscheidung | `src/modules/zwillingRegler/verhalten/alarmZwilling.js` | `unbest` |
| `antr_tausch_vorschuss` | 7 | antrBefund rechnet die Wirkung des Tauschs vor der Entscheidung (tauschImpakt: Stunden, schließt/öffnet Fälle) | `src/modules/zwillingRegler/verhalten/appZwilling.js` | `antr` |
| `aufgabe_abweichung` | 3, 6 | koordAufgabenBefund: Abweichung ohne Aufgabe (Schritt fehlt) vorgeschlagen, Abnahme vorgeschlagen, wenn der Fakt verschwunden ist | `src/modules/zwillingRegler/verhalten/qmZwilling.js` | `koord` |
| `aufgaben_wirkung` | 6 | aufgabenReiheBefund reiht offene Aufgaben nach der Wirkung ihrer Abweichung | `src/modules/zwillingRegler/verhalten/qmZwilling.js` | `todosall` |
| `aushang_vor_schicht` | 3 | Aushang ohne Lesebestätigung vor der Schicht gemeldet (Schritt fehlt) | `src/modules/zwillingRegler/verhalten/aushangVorSchicht.js` | `unbest` |
| `berichte_ursachenkette` | 2 | berichteBefund: Bericht → Aufgabe → was sie blockiert → wer sie trägt | `src/modules/zwillingRegler/verhalten/leitungZwilling.js` | `berichte` |
| `bestaetigung_akte_risiko` | 3, 4 | bestaetigungBefund liest dieselbe Risikoregel (risikoBild): Vorhersage und fehlende Zusage bis Montag | `src/modules/zwillingRegler/verhalten/personalZwilling.js` | `bestaetigungen` |
| `bestaetigung_erinnerung` | 6 | erinnerungsPlan schlägt den Zeitpunkt der Erinnerung nach der gewohnten Antwortzeit vor; der Versand bleibt beim Menschen | `src/modules/zwillingRegler/verhalten/erinnerungZeitpunkt.js` | `wa` |
| `bestaetigung_risiko` | 3, 4 | risikoBild sagt aus den Antwortgewohnheiten (8 Wochen) voraus, wer nicht bestätigt; meldet Schichten, deren Zusage bis Montag fehlt (Schritt verspätet) | `src/modules/zwillingRegler/verhalten/bestaetigungRisiko.js` | `unbest` |
| `bilanz_verhindert` | 10 | verhindertBefund belegt aus Momentaufnahme und Verlauf, welcher Fall vor Schichtbeginn geschlossen wurde | `src/modules/zwillingRegler/verhalten/appZwilling.js` | `bilanz` |
| `cockpit_stundenkette` | 5, 8 | kettenBefund nennt die Ausnahmen der Stundenkette; CockpitKette zeigt Ersatz nach Wirkung für die Ausfälle | `src/modules/zwillingRegler/verhalten/leitungZwilling.js` | `cockpit` |
| `datencenter_eingang_objekt` | 6 | datencenterBefund schlägt die offene Anfrage vor, die das Dokument erfüllt; geschlossen wird auf Knopfdruck | `src/modules/zwillingRegler/verhalten/alarmZwilling.js` | `datencenter` |
| `defizit_ursache_kette` | 2 | defizitUrsache sucht die Ursache in der Kette Plan → Einsatz → Kosten → Rechnung | `src/modules/zwillingRegler/verhalten/geldZwilling.js` | `defizit` |
| `diagnose_gesundheit` | 5 | diagnoseBefund: veraltete Messungen und Fehler der letzten 24 Stunden | `src/modules/zwillingRegler/verhalten/diagnoseZwilling.js` | `diagnose` |
| `diagnose_vorhersage` | 4, 10 | wochenVorhersage hält die Vorhersage mit Datum und Urheber fest und legt sie nach dem Sonntag gegen das Ist (wer wann was wusste) | `src/modules/zwillingRegler/verhalten/vorhersageZwilling.js` | `diagnose` |
| `dokumentation_objekt` | — | Dokumentation an ihrem Objekt — keine weitere Fähigkeit belegt | `src/modules/zwillingRegler/verhalten/alarmZwilling.js` | `dokumentation` |
| `durchfuehrung_abgleich` | 5, 6 | durchfuehrungAbgleich zeigt nur Widersprüche Plan gegen Ist; Übereinstimmendes wird zur Feststellung vorgeschlagen | `src/modules/zwillingRegler/verhalten/planIstAbgleich.js` | `durchfuehrung` |
| `fahrgemeinschaft_plan` | 8 | fahrgemeinschaftBefund stellt den besten Kompromiss der Kilometer unter den offenen Vorschlägen an die Spitze und nennt zu neu bildende Gruppen | `src/modules/zwillingRegler/verhalten/fahrgemeinschaftZwilling.js` | `fahrgemeinschaft` |
| `finanzen_wirtschaftlichkeit` | 4 | wirtschaftBefund: Wirtschaftlichkeit je Baustelle gemessen und vorhergesagt | `src/modules/zwillingRegler/verhalten/geldZwilling.js` | `finanzen` |
| `fuhrpark_eingang_fahrzeug` | — | Eingänge an ihrem Fahrzeug zugeordnet — keine weitere Fähigkeit belegt | `src/modules/zwillingRegler/verhalten/fuhrparkGeldZwilling.js` | `fzpostfach` |
| `fuhrpark_fahrten_plan` | 5 | fzFahrtenBefund: erfasste Fahrten gegen den Plan, Abweichungen gemeldet | `src/modules/zwillingRegler/verhalten/fuhrparkGeldZwilling.js` | `fzfahrten` |
| `fuhrpark_kosten_prognose` | 4 | fzKostenBefund: Kosten je Fahrzeug gemessen und vorhergesagt | `src/modules/zwillingRegler/verhalten/fuhrparkGeldZwilling.js` | `fzkosten` |
| `fuhrpark_plan` | 4, 6 | fuhrparkLage schlägt das Fahrzeug aus dem Plan vor und prüft TÜV, Führerschein und Versicherung gegen die künftigen Schichten | `src/modules/zwillingRegler/verhalten/fuhrparkZwilling.js` | `fzliste`, `fzzuord`, `fzprotokoll`, `fzfuehrerschein`, `fzadac`, `fzwartung`, `fzereignis`, `fzversicherung` |
| `gf_kette` | 5 | GfKette: der Leitstand im Zahlen-Cockpit — die Kette der Stunde und ihre Ausnahmen, nach Stunden geordnet | `src/modules/zwillingRegler/verhalten/GfKette.jsx` | `gfcockpit` |
| `kontrolle_risiko` | 6 | kontrollRisikoBefund reiht die Baustellen nach gemessenem Risiko: Kontrolle zuerst dort | `src/modules/zwillingRegler/verhalten/qmZwilling.js` | `qmcockpit`, `ueberwachung` |
| `kosten_je_baustelle_prognose` | 4 | kostenBefund: Kosten je Einsatztag × geplante Einsatztage | `src/modules/zwillingRegler/verhalten/geldZwilling.js` | `statkosten`, `kosten` |
| `kosten_zuordnung_vorschlag` | 6 | zuordnungBefund: offene Kosten-Zuordnungen vorgeschlagen | `src/modules/zwillingRegler/verhalten/geldZwilling.js` | `statzuord` |
| `kraftstoff_plan` | 5, 6 | anfrageGegenPlan: Abweichung der Anfrage zur geplanten Fahrt und Verbrauch gegen das Fahrzeug; geprüfte Belege zum Versand an Lexoffice vorgeschlagen | `src/modules/zwillingRegler/verhalten/kraftstoffZwilling.js` | `fuel` |
| `ln_postfach_erwartet` | 3, 6 | lnBefund (Postfach): erwartete LN, die noch nicht da sind (Schritt verspätet), mit dem Zeitpunkt zum Nachfassen | `src/modules/zwillingRegler/verhalten/lnZwilling.js` | `postfach` |
| `ln_vorbereitet_geprueft` | 3, 4, 6 | vorVersandPruefen nennt, was vor dem Versand fehlt (Auftragsnummer, Funktionen, Unterschrift); ruecklaufGewohnheit sagt den Rücklauf voraus; Nachfassen zum richtigen Zeitpunkt | `src/modules/zwillingRegler/verhalten/lnZwilling.js` | `ln` |
| `mappe_ursache` | 2 | mappeUrsacheBefund: jede Abweichung mit ihrer Ursache (fünf Warum) und dem Glied der Nachweiskette | `src/modules/zwillingRegler/verhalten/qmZwilling.js` | `auditmappe` |
| `material_bestand` | 3, 4 | planFaktor × tagesVerbrauch sagt voraus, wann der Mindestbestand unterschritten wird; fällige Rückgaben am Baustellenende, die älteste zuerst (Schritt verspätet) | `src/modules/zwillingRegler/verhalten/materialZwilling.js` | `material` |
| `material_rueckgaben` | 3 | materialBefund (nur Rückgaben): überfällige Rückgaben am Baustellenende zuerst (Schritt verspätet) | `src/modules/zwillingRegler/verhalten/materialZwilling.js` | `matverfolgung` |
| `meine_aufgaben_wirkung` | 6 | meineAufgabenBefund reiht die eigenen Aufgaben nach Wirkung | `src/modules/zwillingRegler/verhalten/aufgabenZwilling.js` | `todos` |
| `msgs_anfragen_wirkung` | 6 | msgsBefund reiht offene Anfragen nach der Wirkung ihrer nächsten Schicht | `src/modules/zwillingRegler/verhalten/msgsZwilling.js` | `msgs` |
| `nachricht_aufgabe` | 6 | anfrageAufgabe schlägt die Aufgabe vor; angelegt wird sie erst auf Klick (keine Autonomiestufe) | `src/modules/zwillingRegler/verhalten/aufgabenZwilling.js` | `msgs` |
| `nachweis_gegen_plan` | 4 | nachweisBefund: jeder Nachweis gegen den Tag seiner künftigen Schicht, bevor er abläuft | `src/modules/zwillingRegler/verhalten/personalZwilling.js` | `dokumente` |
| `nk_wirksamkeit` | 5 | wiederkehr: dieselbe Abweichung am selben Objekt nach der gemeldeten Maßnahme wiedergekommen | `src/modules/zwillingRegler/verhalten/qmZwilling.js` | `abweichungen` |
| `notation_fakten` | 5, 10 | NotationFakten zeigt die offenen und geschlossenen Fakten der Schicht mit Frist und Regel (erste_am, letzte_am, geschlossen_am) | `src/modules/zwillingRegler/verhalten/NotationZwilling.jsx` | `notation` |
| `periode_prognose` | 4 | periodeBefund: Stunden gemessen und bis zum Ende der Periode aus dem Plan vorhergesagt | `src/modules/zwillingRegler/verhalten/periodeZwilling.js` | `quartal`, `monat` |
| `plan_abdeckung` | 4 | abdeckungBefund: Abdeckung der nächsten Wochen, Bedarf gegen einsetzbare Personen | `src/modules/zwillingRegler/verhalten/appZwilling.js` | `plan` |
| `plan_ablauf` | 3 | planAblaufBefund prüft die nächste Woche gegen das Modell (angelegt, besetzt, gesendet, zugesagt): Schritt fehlt; verspätet nur die Zusage nach BESTAETIGUNG_FRIST_H oder der Frist plan_bestaetigt | `src/modules/zwillingRegler/verhalten/planZwilling.js` | `plan` |
| `plan_auffaellig` | 5 | planAuffaelligBefund vergleicht die geplanten Stunden je Baustelle und je Person mit dem Median der letzten 8 Wochen (Schwellen genannt); ohne Gewohnheit nicht gemessen | `src/modules/zwillingRegler/verhalten/planZwilling.js` | `plan` |
| `plan_ersatz_wirkung` | 6, 8 | ersatzNachWirkung: für jeden Ausfall die drei Vorschläge des Servers, nach Wirkung gereiht | `src/modules/zwillingRegler/verhalten/ersatzNachWirkung.js` | `plan` |
| `projekte_huelle` | 4, 5, 6 | projekteBefund sagt die LV-Hülle bis zum Ende voraus, meldet Funktionen außerhalb des LV (funktionAusserhalbLv) und schlägt den Nachtrag rechtzeitig vor | `src/modules/zwillingRegler/verhalten/projekteZwilling.js` | `projekte` |
| `psa_vor_schicht` | 4 | psaBefund: Quittung gegen den Tag der künftigen Schicht, Lager unter Mindestbestand | `src/modules/zwillingRegler/verhalten/personalZwilling.js` | `psakleidung` |
| `speicher_belege` | 3 | speicherBefund: kein Beleg vor seiner Prüfung freigegeben (Reihenfolge der Schritte) | `src/modules/zwillingRegler/verhalten/gedaechtnisZwilling.js` | `speicher` |
| `stamm_nachweis_ein_austritt` | 3, 4 | stammBefund: Nachweise gegen den künftigen Plan; Eintritt mit offener Aufnahme (Schritt fehlt) | `src/modules/zwillingRegler/verhalten/personalZwilling.js` | `stamm` |
| `tagesbericht_ist_checkin` | — | Ist-Zeiten und Check-in sind Inhalt des vorbelegten Berichts — keine eigene Fähigkeit | `src/modules/zwillingRegler/verhalten/TagesberichtZwilling.jsx` | `berichte` |
| `tagesbericht_vorbelegt` | 6 | tagesberichtBefund schlägt den Text des Tages vor; übernommen wird er auf Klick | `src/modules/zwillingRegler/verhalten/aufgabenZwilling.js` | `berichte` |
| `unterkunft_plan` | 5 | unterkunftBefund meldet bezahltes leeres Bett, Buchung ohne Plan und Überbelegung; der Vergleich Unterkunft/Tankgeld ist NICHT diese Regel | `src/modules/zwillingRegler/verhalten/unterkunftZwilling.js` | `unterkunft` |
| `unterweisung_vor_schicht` | 4 | unterweisungBefund: abgelaufene Unterweisung vor der künftigen Schicht | `src/modules/zwillingRegler/verhalten/personalZwilling.js` | `schulungen` |
| `urlaub_wirkung` | 6, 7 | urlaubBefund: Schichten und Stunden des Antrags im Plan vor der Entscheidung, mögliche Vertretungen und Optionen | `src/modules/zwillingRegler/verhalten/personalZwilling.js` | `abwesenheiten`, `urlaubverw` |
| `verlauf_gedaechtnis` | 10 | verlaufBefund: Spur eines Objekts nachspielen, Einträge ohne Urheber belegen | `src/modules/zwillingRegler/verhalten/gedaechtnisZwilling.js` | `verlauf` |
| `verlauf_rueckgaengig` | 10 | rueckwegBefund: der Rückweg einer Verlaufsspur (Papierkorb, Rücknahme), mit Rückfrage — keine selbstständige Ausführung | `src/modules/zwillingRegler/verhalten/rueckwegZwilling.js` | `verlauf` |
| `vorsorge_vor_schicht` | 4 | Fällige Vorsorge gegen den Tag der künftigen Schicht (nur Datum) | `src/modules/zwillingRegler/verhalten/personalZwilling.js` | `medizinisch` |
| `wirtschaftlichkeit_prognose` | 4 | wirtschaftBefund: gemessen und vorhergesagt | `src/modules/zwillingRegler/verhalten/geldZwilling.js` | `rentab` |
| `zeitbefund_abgleich` | 5, 6 | zeitbefundAbgleich: Plan, Präsenz, Check-in, LN und gemeldete Stunden abgeglichen, nur Abweichungen; Freigabe vorgeschlagen | `src/modules/zwillingRegler/verhalten/planIstAbgleich.js` | `durchfuehrung` |
| `ziele_ist` | — | zielIst misst das Ist; das zeigt schon die Bande (Sehen) — keine weitere Fähigkeit belegt | `src/modules/zwillingRegler/verhalten/zieleZwilling.js` | `ziele` |
