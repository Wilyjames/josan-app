# ERGEBNIS K4 · K28 (Phase A + Phase B)

| Punkte | Bank grün | Schirm grün | GRÜN (beides) | ROT | FRAGE | n/a | blockiert |
|---|---|---|---|---|---|---|---|
| 14 | 14 | 10 | 10 | 0 | 0 | 4 | 0 |

- Bank `src/__tests__/cockpit/k4-k28-einfuehrung.test.js`: EXIT=0 (14/14); Mutationsprobe K28.13 EXIT=1 (Phase A).
- Schirm (Phase B, Staging r363, 390 px und Desktop): K28.1–K28.7, K28.9–K28.11 grün.
- n/a (Schreibverbot): K28.8 (globale Demo schalten), K28.12, K28.13, K28.14 (Wiederherstellen). Gespielt bis vor den letzten Klick.
- Übungswelt (K28.5): Ein Nachweis wurde in der Übung gespeichert. In der ganzen Übungsphase ging kein schreibender Aufruf an den Server.
- Hinweis K28.11: Der Download dauert auf Staging etwa 190 s (592 Leseaufrufe). Am Schirm steht dabei nur „Backup wird erstellt …“. Die Spur ist designgemäß (`src/lib/backup.js:859`): eine Verlauf-Zeile und eine Glocke je Download, hier zwei Downloads (390 und Desktop).

## Questions au propriétaire
- Aucune pour K28.
