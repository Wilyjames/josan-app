# ERGEBNIS K4 · Kapitel 15 « Fuhrpark und Fahrzeugverwaltung » (Phase A + B)

- Basis `ad11ace5f` · Zweig `test/cockpit-k4-k15` · Staging r363 (josan-app-staging.josan-cockpit.workers.dev)
- Bank `src/__tests__/cockpit/k4-k15-fuhrpark-und-fahrzeugverwaltung.test.js`: 15 grün, EXIT 0 (Phase A, unverändert)
- Schirm: K4-SCHIRM-2, 30.10.2026, bei 390×844 und 1280×800

| Punkte | Bank grün | Schirm grün | GRÜN (beides) | ROT | FRAGE | n/a | blockiert |
|---|---|---|---|---|---|---|---|
| 16 (15 + K15.3b neu vom Schirm) | 14 | 14 | **14** | 0 | 2 | 0 | 0 |

- GRÜN (Bank + Schirm): K15.1, K15.2, K15.3, K15.4, K15.5, K15.6, K15.7, K15.8, K15.9, K15.10, K15.11, K15.12, K15.13, K15.14
- FRAGE: K15.2b (Phase A, am Schirm bestätigt), K15.3b (neu vom Schirm)
- K15.5: Teil „Papier erscheint beim MA“ nicht am Schirm gespielt (TC-Fahrzeug hatte keinen Fahrer, `maId` leer). Unterschrift-Pflicht und Papier-Ablage sind grün.

## FRAGE

- **K15.2b** — Übernahme eines Fahrzeugs mit Status *Werkstatt*/*stillgelegt* per Protokoll/QR geht heute durch (`modules/fuhrpark/repository.js:1233-1238`). Am Schirm bestätigt: VT2609-M05 übernimmt das Werkstatt-Fahrzeug TC-CP 151 per QR, ohne Hinweis im Sheet. Zulässig wie die Zuordnung (Entscheid n°418, mit Warnung) oder abweisen wie bei Fahrgemeinschaft (`fahrgemeinschaft/logic.js:208`)?
- **K15.3b** — Dieselbe Periode desselben Fahrers (gleiches Fahrzeug, gleiche Daten) lässt sich zweimal speichern; die Überschneidungsprüfung gilt nur gegen andere Fahrer (`modules/fuhrpark/logic.js:413-416`). Überschneidung oder harmlose Doppelung?

## ROT

- keine

## Hinweise vom Schirm

- Oktober 2026 ist auf Staging abgeschlossen: Kfz-Kosten und Ereignisse vom 30.10. werden abgewiesen („Monat 2026-10 ist geschlossen …“), auch eine Panne von heute. Gespielt mit Datum 02.11.
- Zweitwagen: „Mein Fahrzeug“ zeigt nur ein Fahrzeug, wenn ein MA per QR ein zweites übernimmt.
- Eine vom Fuhrpark angelegte Panne trägt die Marke „Vom Mitarbeiter gemeldet“.

## Questions au propriétaire

- **K15.2b** — Un salarié peut-il prendre en charge (protocole / QR libre-service) un véhicule au statut *Werkstatt* ou *stillgelegt* ? Aujourd'hui cela passe sans avertissement ; faut-il l'autoriser avec avertissement (comme l'affectation, décision n°418) ou le refuser (comme le covoiturage) ?
- **K15.3b** — La même période (même conducteur, même véhicule, mêmes dates) peut être enregistrée deux fois ; faut-il la refuser comme un chevauchement ou l'accepter comme un simple doublon ?

## TEST-COCKPIT-Einträge auf Staging (Phase B)

- 1 Fahrzeug (`TC-CP 151`, Status zuletzt Werkstatt, TÜV 30.06.27, ADAC-Nr. gesetzt)
- 2 Zuordnungs-Perioden (gleicher Fahrer, 02.–06.11.26)
- 4 Übergabe-Protokolle per QR (2 Übernahmen, 2 Rückgaben, Fahrzeug am Ende frei)
- 6 Postfach-Dokumente (5 Arten + 1 Papier-Protokoll, Datei `TEST-COCKPIT-K15.pdf`)
- 1 Versicherung, 2 Kfz-Kosten (10 € + 20 €, Datum 02.11.26), 1 Ereignis (Panne, 02.11.26)
