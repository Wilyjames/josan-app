# K4 · Kapitel 14 — Fahrgemeinschaften und Wegeplanung · Prüfkatalog (Phase A)

Quelle: `docs/COCKPIT-TEST/beschreibung.txt` Z. 670–703. Basis `ad11ace5f` (Prod r363). Alle Personen und Orte sind erfunden.
Bank: `src/__tests__/cockpit/k4-k14-fahrgemeinschaften-und-wegeplanung.test.js`, ein `it` je Punkt. Lauf: 14 grün, 2 erwartet rot (`it.fails`), EXIT 0.

| Kxx.n | Aussage (kurz) | Rolle/Profil | Bildschirm | Handlung | Erwartung | Code (Datei:Zeile) | Bank | Ergebnis | Befund |
|---|---|---|---|---|---|---|---|---|---|
| K14.1 | Vorschläge berücksichtigen Schichten, zeitliche Nähe, Startpunkte, Richtung, Umwege und Plätze | Fahrgemeinschaft, EL | Fahrgemeinschaft › Vorschläge | Tag/Baustelle analysieren | Gruppen je Zeitfenster; Richtung über den Umweg; nie mehr Mitfahrer als Plätze | `modules/fahrgemeinschaft/logic.js:838`, `:433`, `:766`, `:1032` | K14.1 | GRÜN | Die Richtung ist kein eigenes Merkmal, sie ergibt sich aus dem Umweg (§6.6) |
| K14.2 | Ein aktiver Unterkunftsort ist Startpunkt vor der Wohnadresse | — | Vorschläge | — | quelle „unterkunft“ im Belegungszeitraum, sonst „wohnort“ | `logic.js:673` | K14.2 | GRÜN | — |
| K14.3 | Änderungen an Plan oder Unterkunft ergeben andere Vorschläge | EL | Vorschläge; bestätigte FG | Plan ändern | neuer Startpunkt; eine bestätigte FG meldet „nicht mehr aktuell“ | `logic.js:1180` | K14.3 | GRÜN | — |
| K14.4 | Ein Vorschlag zeigt Begründung und geschätzte Einsparung | EL | Vorschlagskarte | — | Score-Gründe; km/L/€; ohne Daten null statt erfundener Zahl | `logic.js:776`, `:800` | K14.4 | GRÜN | — |
| K14.5 | Berechtigte bestätigen oder lehnen mit Grund ab | EL vs. Statistiker | Vorschlagskarte | Bestätigen/Ablehnen | Ablehnung ohne Grund abgewiesen; ohne Recht „Keine Berechtigung“ | `repository.js:810`, `:1453-1457` (torWache) | K14.5 | GRÜN | — |
| K14.6 | Eine manuelle Zusammenstellung ist möglich | EL | Fahrten › + Fahrt | anlegen, einsteigen | Fahrt angelegt, Mitfahrer dabei | `repository.js:116` | K14.6 | GRÜN | — |
| K14.7 | Erst die bestätigte Zusammenstellung ist eine Festlegung | EL, MA | Vorschläge; MA-Ansicht | bestätigen | Stufe „vorschlag“ ≠ „mitfahrer“; mit unbestätigten Schichten keine Bestätigung | `repository.js:752`, `logic.js:1449` | K14.7 | GRÜN | — |
| K14.8 | Sichten für doppelte Fahrten, leere Plätze, Umwege und Konflikte mit Kraftstoffanfragen | EL, Kraftstoff | „Nicht optimierte Fahrten“ | — | Zusammenlegen, Leerfahrt, doppelt, Kraftstoff-Konflikt | `logic.js:115-183`, `:1371`, `components/FgNichtOptimiert.jsx` | K14.8 | GRÜN | — |
| K14.9 | Fahrer, Fahrzeug und Plätze passen zusammen (Vorschlag/Bestätigung) | EL | Bestätigen | — | Plätze ≥ Mitfahrer; Fahrzeug in Werkstatt gesperrt; Fahrer ohne Schein abgewiesen | `logic.js:1517`, `repository.js:80` | K14.9 | GRÜN | — |
| K14.9b | Manuelle Fahrt: nicht mehr Plätze als das Fahrzeug Sitze hat | EL | Fahrten › + Fahrt | Fahrzeug mit 4 Sitzen, Plätze 8 | Ablehnung | `repository.js:142` | K14.9b (`it.fails`) | ROT | Wird angenommen; `plaetze` wird nie gegen `sitzplaetze` geprüft. Aufwand S. Auch `fix/k3-fg-ma` @ 3ab809ed8 (`plaetzeVorgabe`) lässt eine ausdrücklich höhere Zahl stehen. Empfehlung: dort mitnehmen, kein Parallelzweig (gleiche Zeile) |
| K14.9c | Plätze nicht unter die Zahl der Mitfahrer senken | EL | Fahrt bearbeiten | Plätze 3 → 1 bei 2 Mitfahrern | Ablehnung | `repository.js:193` (Prüfung nur beim Fahrzeugwechsel) | K14.9c (`it.fails`) | ROT | **ROT auf Prod, Fix in `fix/k3-fg-ma` @ 3ab809ed8** (07-B-02, `aendern` prüft die Überbelegung) |
| K14.10 | Eine günstige Variante ohne Voraussetzungen wird nicht vorgeschlagen | — | Vorschläge | abgelaufener Schein / Werkstatt | kein Vorschlag, Gruppe unter „ohne Fahrer“ | `logic.js:960-980` | K14.10 | GRÜN | — |
| K14.11 | Der Fuhrpark liefert Zustand und Plätze | Fuhrpark | — | Sitze 2 | Vorschlag mit 2 Plätzen und Kennzeichen | `logic.js:399`, `:960-972` | K14.11 | GRÜN | — |
| K14.12 | Kraftstoffdaten erlauben die wirtschaftliche Betrachtung | — | Vorschlag; Statistik | Verbrauch des Fahrzeugs | Liter/€ aus Verbrauch und Preis | `logic.js:776` | K14.12 | GRÜN | — |
| K14.13 | MA sehen die eigene FG ohne fremde Wohnadressen | MA | MA › Heute/Fahrt | bestätigte FG | gespeichert ohne `start`; Vorschläge für MA serverseitig verborgen | `repository.js:788`, `supabase/migrations/20261029180700_r35_ma_fahrgemeinschaft_nachzug.sql:163` | K14.13 | GRÜN | — |
| K14.14 | Vorgeschlagene und bestätigte Einsparung sind getrennt | Statistik | FG › Statistik | — | Vorschläge nur gezählt; bestätigt = geschätzt; durchgeführt = real | `logic.js:1472` | K14.14 | GRÜN | — |

## Schirm-Ablauf (Phase B, noch NICHT ausgeführt)
- **Desktop, Fahrgemeinschaft/EL:** Fahrgemeinschaft › Tag und Baustelle › Vorschläge (Score-Gründe, km/L/€) › Bestätigen; zweite Karte › Ablehnen ohne Grund (Meldung) und mit Grund (K14.1/4/5/7).
- **Desktop:** Fahrten › „+ Fahrt“ mit Fahrzeug (4 Sitze) und Plätzen 8 (K14.9b); Fahrt bearbeiten, Plätze unter die Zahl der Mitfahrer (K14.9c); „Nicht optimierte Fahrten“ (K14.8).
- **390 px, MA:** Heute › Karte Fahrgemeinschaft: Fahrer und Mitfahrer mit Namen, keine fremden Adressen (K14.13).
