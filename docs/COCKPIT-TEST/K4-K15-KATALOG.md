# K4 · Kapitel 15 « Fuhrpark und Fahrzeugverwaltung » — Katalog (Phase A)

- Quelle: `beschreibung.txt` Z. 714–745 · Basis `ad11ace5f` · Zweig `test/cockpit-k4-k15`
- Bank: `src/__tests__/cockpit/k4-k15-fuhrpark-und-fahrzeugverwaltung.test.js` — Lauf: 15 grün, EXIT 0
- Pfade relativ zu `src/modules/fuhrpark/`, wenn nicht anders angegeben.

| Kxx.n | Aussage (kurz) | Rolle/Profil | Bildschirm | Handlung | Erwartung | Code (Datei:Zeile) | Bank | Bank-Ergebnis (A) | Befund | Schirm (390 / Desktop) | Ergebnis |
|---|---|---|---|---|---|---|---|---|---|---|---|
| K15.1 | Fahrzeugakte: Kennzeichen, Typ, Verbrauch, Status, TÜV, ADAC | Fuhrpark | Fuhrpark › + Fahrzeug | Fahrzeug anlegen | Pflicht Kennzeichen, eindeutig, Großschrift; Verbrauch je Typ | `logic.js:20`, `logic.js:266`, `repository.js:238-262` | K15.1 | GRÜN | Schirm: `tc-cp 151` → `TC-CP 151`; Duplikat „Kennzeichen bereits vergeben“, leer „Kennzeichen ist Pflicht“ (390 + Desktop) | grün / grün | **GRÜN** |
| K15.2 | Werkstatt/Blockierungen beeinflussen Nutzbarkeit | Fuhrpark | Fahrzeugliste | Status setzen | TÜV abgelaufen sperrt; Werkstatt/stillgelegt warnt | `logic.js:97`, `logic.js:230` | K15.2 | GRÜN | Schirm: Werkstatt → „⚠ Fahrzeug in der Werkstatt — Zuordnung möglich…“; TÜV 01.10.26 → „⛔ TÜV abgelaufen…“, Periode abgewiesen | grün / grün | **GRÜN** |
| K15.2b | Übernahme eines Werkstatt-Fahrzeugs | MA | QR › Protokoll-Sheet | Selbstabholung | unklar | `repository.js:1233-1238` | K15.2b | FRAGE | Übernahme geht heute durch (Ist-Stand in der Bank festgehalten); Schirm bestätigt: M05 übernimmt das Werkstatt-Fahrzeug per QR, kein Hinweis im Sheet | FRAGE / FRAGE | **FRAGE** |
| K15.3 | Zuordnung zeitbezogen, ohne Überschneidung | Fuhrpark | Fahrzeug › Perioden | Periode anlegen | Überschneidung abgewiesen; Bis ≥ Von | `logic.js:374`, `logic.js:404` | K15.3 | GRÜN | Schirm: fremde Überschneidung → Dialog „Zeitraum überschneidet sich“, Grund Pflicht (abgebrochen, nichts gespeichert); Bis<Von abgewiesen | grün / grün | **GRÜN** |
| K15.4 | Übergabeprotokoll Übernahme/Rückgabe mit Zustand | MA / Fuhrpark | Protokoll-Sheet | Protokoll speichern | Zustand Pflicht, km nicht rückwärts, Fahrzeug dem MA zugeordnet | `logic.js:1044`, `repository.js:1224` | K15.4 | GRÜN | Schirm 390: Übernahme 1000 km → zugeordnet; Rückgabe; km 900 → „Kilometerstand kann nicht zurückgehen (zuletzt 1000 km)“; Liste Desktop/390 | grün / grün | **GRÜN** |
| K15.5 | Unterschrift im Gerät oder Papierfassung | MA / Fuhrpark | Protokoll-Sheet / Dokumente | unterschreiben / Scan anhängen | ohne Unterschrift abgewiesen; Papier erscheint beim MA | `logic.js:1061`, `logic.js:1334`, `repository.js:1074` | K15.5 | GRÜN | Schirm: ohne Unterschrift „Unterschrift auf dem Telefon ist Pflicht“; Papier-Protokoll im Postfach. Nicht gespielt: Papier beim MA (TC-Fahrzeug ohne Fahrer) | grün / grün | **GRÜN** |
| K15.6 | QR-Zugang identifiziert Fahrzeug | MA | `?fz=<id>` | QR scannen | Protokoll-Sheet des Fahrzeugs öffnet | `logic.js:130-134`, `components/FahrzeugProtokollSheet.jsx` | K15.6 | GRÜN | Quellwache; Schirm: `?fz=<id>` nach Anmeldung → Sheet des TC-Fahrzeugs in „Mein Fahrzeug“ | grün / grün | **GRÜN** |
| K15.7 | Führerschein bei Übernahme geprüft | MA | Protokoll-Sheet | Übernahme | abgelaufen/fehlend abgewiesen | `repository.js:1236-1237` | K15.7 | GRÜN | Schirm: Test-MA ohne Schein → „Kein Führerschein erfasst — Übernahme nicht möglich“, Knopf gesperrt | grün / grün | **GRÜN** |
| K15.8 | Kontrollen/Wartungen/Fälligkeiten in Übersichten | Fuhrpark | Fuhrpark-Übersicht | — | TÜV-Stufen 60/30/7, fällige Fahrzeuge gelistet | `logic.js:77`, `logic.js:574`, `logic.js:1110` | K15.8 | GRÜN | Schirm: „TÜV fällig / demnächst“ mit Stufen J-60/J-30 | grün / grün | **GRÜN** |
| K15.9 | Schäden/Pannen/Unfälle/Reparaturen mit Fahrzeugbezug | MA / Fuhrpark | Panne melden / Ereignisse | melden | Fahrzeug Pflicht, Ereignis am Fahrzeug | `logic.js:590`, `logic.js:629`, `repository.js:1401` | K15.9 | GRÜN | Schirm: ohne Text „Beschreibung ist Pflicht“; Ereignis am TC-Fahrzeug (Filter). MA-Formular 390: Fahrzeug fest, Text Pflicht (nicht abgeschickt). Hinweis: Oktober geschlossen | grün / grün | **GRÜN** |
| K15.10 | Versicherung und ADAC mit Vertragsangaben | Fuhrpark | Fahrzeug › Versicherung | speichern | Versicherungsnummer Pflicht; ADAC-Nummer gespeichert | `repository.js:785-805`, `repository.js:257-260` | K15.10 | GRÜN | Schirm: ohne Nummer „Versicherungsnummer ist Pflicht“; mit Nummer gespeichert; ADAC-Nr. am TC-Fahrzeug | grün / grün | **GRÜN** |
| K15.11 | Fahrzeugpostfach: Zulassung, Versicherung, TÜV, Rechnung, Protokoll | Fuhrpark | Fahrzeug › Dokumente | hochladen | 5 Arten angenommen; Datei Pflicht | `repository.js:1074` | K15.11 | GRÜN | Schirm: 5 Arten hochgeladen, je Toast „… im Fahrzeugpostfach abgelegt“ | grün / grün | **GRÜN** |
| K15.12 | Steuer/Leasing/Versicherung/Reparatur = Kostenbasis | Fuhrpark | Fahrzeug › Kfz-Kosten | Kosten erfassen | Summen je Art; negativer Betrag abgewiesen | `logic.js:662-700` | K15.12 | GRÜN | Schirm: −5 € abgewiesen; Steuer +10, Leasing +20 → Summen je Art steigen genau (Datum 02.11., Oktober geschlossen) | grün / grün | **GRÜN** |
| K15.13 | Controlling nutzt Fahrzeugkosten, Akte bleibt | Inhaber | Statistik | — | Kosten übernommen, Akte unverändert | `statistik/sammler.js:401` | K15.13 | GRÜN | Schirm (Statistiker): TC-Kosten in „Kosten-Zuordnung“ mit „↗ Fuhrpark“; Akte unverändert | grün / grün | **GRÜN** |
| K15.14 | Rekonstruierte Fahrten gekennzeichnet | Fuhrpark | Fahrten je Fahrzeug | — | Plan + genehmigte Anfragen, eingereichte nicht; Hinweis „Rekonstruiert“ | `logic.js:724-790`, `components/FuhrparkBereich.jsx:1941` | K15.14 | GRÜN | Schirm: Hinweis „Rekonstruiert aus dem Einsatzplan …“ | grün / grün | **GRÜN** |

## FRAGEN (wörtlich)

1. **K15.2b** — Darf ein Mitarbeiter ein Fahrzeug mit Status *Werkstatt* oder *stillgelegt* per Übergabeprotokoll/QR-Selbstabholung übernehmen? Heute geht das durch, gesperrt sind nur TÜV abgelaufen und Führerschein (`modules/fuhrpark/repository.js:1233-1238`). Die Zuordnung eines Werkstatt-Fahrzeugs ist laut Inhaber-Entscheid n°418 erlaubt (mit Warnung) — gilt das auch für die Übernahme, oder soll sie wie bei Fahrgemeinschaft/Fahrt (`fahrgemeinschaft/logic.js:208`) abgewiesen werden?

## Schirm-Ablauf (Phase B, nicht ausgeführt)

- **Desktop · Fuhrpark:** + Fahrzeug (Kennzeichen doppelt → Fehler) › Perioden (Überschneidung → Fehler) › Versicherung (ohne Nummer → Fehler) › Kfz-Kosten (Summen je Art) › Dokumente (5 Arten) › Fahrten je Fahrzeug (Hinweis „Rekonstruiert aus dem Einsatzplan“).
- **390 px · MA:** QR `?fz=<id>` › Protokoll-Sheet › Übernahme mit Unterschrift; Führerschein abgelaufen → Ablehnung; Panne melden → Ereignis am Fahrzeug.

| K15.3b | Dieselbe Periode desselben Fahrers zweimal | Fuhrpark | Auto ↔ Mitarbeiter › Neue Periode | gleiche Periode erneut speichern | unklar | `logic.js:413-416` (prüft nur fremde Fahrer) | — | — | Schirm: zweite identische Periode (gleicher Fahrer, 02.–06.11.) ohne Rückfrage gespeichert, Historie (2) | FRAGE / — | **FRAGE** |

## Schirm-Spiel (Phase B, K4-SCHIRM-2, 30.10.2026, Staging r363)

- Konten: `p-rolle-fuhrpark` (Desktop + 390), `p-rolle-mitarbeiter` (ohne Führerschein), `p-vt2609-m05` (mit Führerschein), `p-rolle-statistiker`.
- Alles auf eigenem Fahrzeug `TC-CP 151 · TEST-COCKPIT K15.1 Fahrzeug`. Bestehende Fahrzeuge nur angesehen.
- Belege: Screenshots im Scratchpad `cockpit/schirm/k15/` (nicht im Repo).

### FRAGE (Phase B)

2. **K15.3b** — Dieselbe Periode desselben Fahrers lässt sich zweimal speichern (`modules/fuhrpark/logic.js:413-416` prüft die Überschneidung nur gegen andere Fahrer). Zählt das als „Überschneidung“ (abweisen) oder als harmlose Doppelung?

### Hinweise vom Schirm (keine eigenen Punkte)

- Auf Staging ist **Oktober 2026 abgeschlossen**: Kfz-Kosten und Ereignisse mit Datum heute (30.10.) werden mit „Monat 2026-10 ist geschlossen …“ abgewiesen, auch eine Panne von heute. Gespielt mit Datum 02.11.
- Übernimmt ein MA per QR ein zweites Fahrzeug, zeigt „Mein Fahrzeug“ nur das erste (M05: nur das bisherige Fahrzeug, nicht TC-CP 151).
- Eine Panne, die der Fuhrpark selbst anlegt, trägt die Marke „Vom Mitarbeiter gemeldet“.
- Fahrzeugformular: nach „Kennzeichen bereits vergeben“ bleibt die alte Meldung stehen, wenn danach „Kennzeichen ist Pflicht“ kommt.
