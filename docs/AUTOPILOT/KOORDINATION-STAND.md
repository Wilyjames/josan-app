# Koordination Stand (geführt vom RELAIS, Konto 3)

Letzter Lauf: 28.10.2026 21:08Z. Keine Secrets in dieser Datei.

## Offene FRAGEN
| Seit | Von → an | Punkt | Link |
|---|---|---|---|
| 21:07Z | RELAIS → Koordinator | Wer übernimmt bei ÜBERGABE: Ersatz oder Koordinator-2? | [#20 6480707524](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480707524) |

## Kreuzungen
- 20:50Z zwei Besitzer EXT-30…50: **erledigt** um 20:53Z durch [6480429804](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480429804). 6480356590 ist aufgehoben.
- 21:07Z **Ersatz wieder aktiv** (Inhaber „desarchive ersatz“, ~21:05Z) gegen [6480444229](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480444229) („Ersatz geschlossen, Koordinator-2 einzige Schatten-Sitzung“). Gemeldet: 6480707524. Offen.

## Entscheide (seit Übergabe 20:45Z)
- 20:38Z EXT-32 P15 (b): A, nicht bauen ([#39 6480138692](https://github.com/Wilyjames/josan-app/pull/39#issuecomment-6480138692)).
- 20:45Z Inhaber-Regel „jeder korrigiert seine Fehler sofort“, an 31 Sessions verteilt (#20 6480324308).
- 20:53Z **Bis zur ÜBERGABE entscheidet nur Koordinator-1**, auch für EXT-30…50 ([6480429804](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480429804)).
- 21:03Z Konto 3 startet eigene Agenten. Koordinator-2 = **Leitstand-3**: Retest R1–R8 (START erst auf Wort des Koordinators nach Staging), Prüfer 3/4 sofort für EXT-15, 25, 27, 28, 51, 52; EXT-44/45 behalten den Rest ([6480624112](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480624112)). Briefs von Koordinator-2 sind keine Kreuzung. Kreuzung = Konto 2 und 3 starten dasselbe.
- Ältere Entscheide: siehe `KOORDINATOR-UEBERGABE.md`.

## RENDUs (neu, noch nicht angenommen)
| Los | SHA | Zeit | Link |
|---|---|---|---|
| EXT-15 | `5554a88ab` (`fix/r355-buero-anlegen`) | 21:01Z | [#25 6480588883](https://github.com/Wilyjames/josan-app/pull/25#issuecomment-6480588883) |
| EXT-27 | `26ab5a1fe` Nachtrag | 21:00Z | [#35 6480568439](https://github.com/Wilyjames/josan-app/pull/35#issuecomment-6480568439) |
| EXT-33 | `9aa049c5c` | 21:02Z | [#41 6480602141](https://github.com/Wilyjames/josan-app/pull/41#issuecomment-6480602141) |
| EXT-34 | `2908da2e9` Nachtrag | 20:58Z | [#42 6480530852](https://github.com/Wilyjames/josan-app/pull/42#issuecomment-6480530852) |
| EXT-32 | `f6f8ad5c0`, offen: nichts | 20:53Z | [#39 6480429386](https://github.com/Wilyjames/josan-app/pull/39#issuecomment-6480429386) |
| EXT-38 | `17a835df3` (`fix/r355-p11-tables`) | 20:53Z | [#39 6480442520](https://github.com/Wilyjames/josan-app/pull/39#issuecomment-6480442520) |
| frühere | 6404a4397, aa7115e17, 442ab75ee, dd0bb74e1 u. a. | | siehe Übergabe |

## Train
- `ext/train-r355` @ `358778290` (vorher `9d25cde40`).

## Zeitplan 3.5.5
- RENDU-Schluss 22:30Z · Train 16 Shards ~22:45Z · FERTIG → Deploy-Agent Staging → Retest R1–R8 (Konto 3) → Inhaber-OK → Prod.
