# K4 · Kapitel 15 « Fuhrpark und Fahrzeugverwaltung » — Katalog (Phase A)

- Quelle: `beschreibung.txt` Z. 714–745 · Basis `ad11ace5f` · Zweig `test/cockpit-k4-k15`
- Bank: `src/__tests__/cockpit/k4-k15-fuhrpark-und-fahrzeugverwaltung.test.js` — Lauf: 15 grün, EXIT 0
- Pfade relativ zu `src/modules/fuhrpark/`, wenn nicht anders angegeben.

| Kxx.n | Aussage (kurz) | Rolle/Profil | Bildschirm | Handlung | Erwartung | Code (Datei:Zeile) | Bank | Ergebnis | Befund |
|---|---|---|---|---|---|---|---|---|---|
| K15.1 | Fahrzeugakte: Kennzeichen, Typ, Verbrauch, Status, TÜV, ADAC | Fuhrpark | Fuhrpark › + Fahrzeug | Fahrzeug anlegen | Pflicht Kennzeichen, eindeutig, Großschrift; Verbrauch je Typ | `logic.js:20`, `logic.js:266`, `repository.js:238-262` | K15.1 | GRÜN | — |
| K15.2 | Werkstatt/Blockierungen beeinflussen Nutzbarkeit | Fuhrpark | Fahrzeugliste | Status setzen | TÜV abgelaufen sperrt; Werkstatt/stillgelegt warnt | `logic.js:97`, `logic.js:230` | K15.2 | GRÜN | — |
| K15.2b | Übernahme eines Werkstatt-Fahrzeugs | MA | QR › Protokoll-Sheet | Selbstabholung | unklar | `repository.js:1233-1238` | K15.2b | FRAGE | Übernahme geht heute durch (Ist-Stand in der Bank festgehalten) |
| K15.3 | Zuordnung zeitbezogen, ohne Überschneidung | Fuhrpark | Fahrzeug › Perioden | Periode anlegen | Überschneidung abgewiesen; Bis ≥ Von | `logic.js:374`, `logic.js:404` | K15.3 | GRÜN | — |
| K15.4 | Übergabeprotokoll Übernahme/Rückgabe mit Zustand | MA / Fuhrpark | Protokoll-Sheet | Protokoll speichern | Zustand Pflicht, km nicht rückwärts, Fahrzeug dem MA zugeordnet | `logic.js:1044`, `repository.js:1224` | K15.4 | GRÜN | — |
| K15.5 | Unterschrift im Gerät oder Papierfassung | MA / Fuhrpark | Protokoll-Sheet / Dokumente | unterschreiben / Scan anhängen | ohne Unterschrift abgewiesen; Papier erscheint beim MA | `logic.js:1061`, `logic.js:1334`, `repository.js:1074` | K15.5 | GRÜN | — |
| K15.6 | QR-Zugang identifiziert Fahrzeug | MA | `?fz=<id>` | QR scannen | Protokoll-Sheet des Fahrzeugs öffnet | `logic.js:130-134`, `components/FahrzeugProtokollSheet.jsx` | K15.6 | GRÜN | Quellwache |
| K15.7 | Führerschein bei Übernahme geprüft | MA | Protokoll-Sheet | Übernahme | abgelaufen/fehlend abgewiesen | `repository.js:1236-1237` | K15.7 | GRÜN | — |
| K15.8 | Kontrollen/Wartungen/Fälligkeiten in Übersichten | Fuhrpark | Fuhrpark-Übersicht | — | TÜV-Stufen 60/30/7, fällige Fahrzeuge gelistet | `logic.js:77`, `logic.js:574`, `logic.js:1110` | K15.8 | GRÜN | — |
| K15.9 | Schäden/Pannen/Unfälle/Reparaturen mit Fahrzeugbezug | MA / Fuhrpark | Panne melden / Ereignisse | melden | Fahrzeug Pflicht, Ereignis am Fahrzeug | `logic.js:590`, `logic.js:629`, `repository.js:1401` | K15.9 | GRÜN | — |
| K15.10 | Versicherung und ADAC mit Vertragsangaben | Fuhrpark | Fahrzeug › Versicherung | speichern | Versicherungsnummer Pflicht; ADAC-Nummer gespeichert | `repository.js:785-805`, `repository.js:257-260` | K15.10 | GRÜN | — |
| K15.11 | Fahrzeugpostfach: Zulassung, Versicherung, TÜV, Rechnung, Protokoll | Fuhrpark | Fahrzeug › Dokumente | hochladen | 5 Arten angenommen; Datei Pflicht | `repository.js:1074` | K15.11 | GRÜN | — |
| K15.12 | Steuer/Leasing/Versicherung/Reparatur = Kostenbasis | Fuhrpark | Fahrzeug › Kfz-Kosten | Kosten erfassen | Summen je Art; negativer Betrag abgewiesen | `logic.js:662-700` | K15.12 | GRÜN | — |
| K15.13 | Controlling nutzt Fahrzeugkosten, Akte bleibt | Inhaber | Statistik | — | Kosten übernommen, Akte unverändert | `statistik/sammler.js:401` | K15.13 | GRÜN | — |
| K15.14 | Rekonstruierte Fahrten gekennzeichnet | Fuhrpark | Fahrten je Fahrzeug | — | Plan + genehmigte Anfragen, eingereichte nicht; Hinweis „Rekonstruiert“ | `logic.js:724-790`, `components/FuhrparkBereich.jsx:1941` | K15.14 | GRÜN | — |

## FRAGEN (wörtlich)

1. **K15.2b** — Darf ein Mitarbeiter ein Fahrzeug mit Status *Werkstatt* oder *stillgelegt* per Übergabeprotokoll/QR-Selbstabholung übernehmen? Heute geht das durch, gesperrt sind nur TÜV abgelaufen und Führerschein (`modules/fuhrpark/repository.js:1233-1238`). Die Zuordnung eines Werkstatt-Fahrzeugs ist laut Inhaber-Entscheid n°418 erlaubt (mit Warnung) — gilt das auch für die Übernahme, oder soll sie wie bei Fahrgemeinschaft/Fahrt (`fahrgemeinschaft/logic.js:208`) abgewiesen werden?

## Schirm-Ablauf (Phase B, nicht ausgeführt)

- **Desktop · Fuhrpark:** + Fahrzeug (Kennzeichen doppelt → Fehler) › Perioden (Überschneidung → Fehler) › Versicherung (ohne Nummer → Fehler) › Kfz-Kosten (Summen je Art) › Dokumente (5 Arten) › Fahrten je Fahrzeug (Hinweis „Rekonstruiert aus dem Einsatzplan“).
- **390 px · MA:** QR `?fz=<id>` › Protokoll-Sheet › Übernahme mit Unterschrift; Führerschein abgelaufen → Ablehnung; Panne melden → Ereignis am Fahrzeug.
