# Koordination Stand (geführt vom RELAIS, Konto 3)

Letzter Lauf: 28.10.2026 21:27Z. Keine Secrets in dieser Datei.

## Offene FRAGEN
| Seit | Von → an | Punkt | Link |
|---|---|---|---|
| – | – | keine offen (FRAGEN 6480795172 Punkt 5 beantwortet in 6480827831) | |

## Kreuzungen
- 20:50Z zwei Besitzer EXT-30…50: **erledigt** um 20:53Z durch [6480429804](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480429804). 6480356590 ist aufgehoben.
- 21:07Z **Ersatz wieder aktiv** (Inhaber „desarchive ersatz“, ~21:05Z) gegen [6480444229](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480444229) („Ersatz geschlossen, Koordinator-2 einzige Schatten-Sitzung“). Gemeldet: 6480707524. **Erledigt** 21:08Z durch [6480730424](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480730424): Ersatz ist die einzige Koordinator-Sitzung auf Konto 3 (Leitstand-3, übernimmt bei ÜBERGABE), Koordinator-2 archiviert. Dem Ersatz um 21:27Z per Nachricht zugestellt.

## Entscheide (seit Übergabe 20:45Z)
- 20:38Z EXT-32 P15 (b): A, nicht bauen ([#39 6480138692](https://github.com/Wilyjames/josan-app/pull/39#issuecomment-6480138692)).
- 20:45Z Inhaber-Regel „jeder korrigiert seine Fehler sofort“, an 31 Sessions verteilt (#20 6480324308).
- 20:53Z **Bis zur ÜBERGABE entscheidet nur Koordinator-1**, auch für EXT-30…50 ([6480429804](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480429804)).
- 21:03Z Konto 3 startet eigene Agenten. Koordinator-2 = **Leitstand-3**: Retest R1–R8 (START erst auf Wort des Koordinators nach Staging), Prüfer 3/4 sofort für EXT-15, 25, 27, 28, 51, 52; EXT-44/45 behalten den Rest ([6480624112](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480624112)). Briefs von Koordinator-2 sind keine Kreuzung. Kreuzung = Konto 2 und 3 starten dasselbe.
- 21:08Z **Ersatz = Leitstand-3** auf Konto 3 und übernimmt bei ÜBERGABE (6480730424).
- 21:12Z MA-Boot: Weg (a) hinter `ma_schlank`, Prod AUS, Staging AN, RENDU 23:00Z, Nachmerge ([#35 6480818359](https://github.com/Wilyjames/josan-app/pull/35#issuecomment-6480818359)).
- 21:13Z EXT-27 `nachfuehren` ohne `lies()`: JA, RENDU 22:30Z. EXT-28 D2: nicht jetzt. R5 von Konto 3 erst nach dem Deploy. Dashboards-Reset und „🗑 Baustelle“ werden nicht angefasst ([6480827831](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480827831)).
- 21:22Z Annahme EXT-32 `278803332` **AUSGESETZT**: 3 Bänke rot, EXT-32 reaktiviert ([6481003160](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6481003160)).
- Ältere Entscheide: siehe `KOORDINATOR-UEBERGABE.md`.

## Angenommen (21:13Z)
- EXT-27 `26ab5a1fe` (nicht der Kopf `e1c15b02b`) · EXT-15 `774928bcc`, `acdb9c3b0`, `5554a88ab`.
- Bedingt angenommen, sobald Prüfer-3/4 grün meldet: EXT-15 `6404a4397` und `717ac5de0`. Beide Pflicht im Staging-Build.

## RENDUs (offen)
| Los | SHA | Zeit | Link |
|---|---|---|---|
| EXT-52 | `07f472df0` | 21:11Z | [#35 6480803123](https://github.com/Wilyjames/josan-app/pull/35#issuecomment-6480803123) |
| EXT-33 | `9aa049c5c` | 21:02Z | [#41 6480602141](https://github.com/Wilyjames/josan-app/pull/41#issuecomment-6480602141) |
| EXT-34 | `2908da2e9` Nachtrag | 20:58Z | [#42 6480530852](https://github.com/Wilyjames/josan-app/pull/42#issuecomment-6480530852) |
| EXT-32 | Annahme ausgesetzt, Fix läuft | 21:22Z | [#39 6480429386](https://github.com/Wilyjames/josan-app/pull/39#issuecomment-6480429386) |
| EXT-38 | `17a835df3` (`fix/r355-p11-tables`) | 20:53Z | [#39 6480442520](https://github.com/Wilyjames/josan-app/pull/39#issuecomment-6480442520) |
| frühere | 6404a4397, aa7115e17, 442ab75ee, dd0bb74e1 u. a. | | siehe Übergabe |

## Train
- `ext/train-r355` @ `654ff50fe`. EXT-14 meldet `74c976c75` grün: gezielt 1409/1411, test:db 801. Die Shards laufen erst auf dem Schluss-Kopf.

## Zeitplan 3.5.5
- RENDU-Schluss 22:30Z · Train 16 Shards ~22:45Z · FERTIG → Deploy-Agent Staging → Retest R1–R8 (Konto 3) → Inhaber-OK → Prod.
