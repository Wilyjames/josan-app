# Koordination Stand (geführt vom RELAIS, Konto 3)

Letzter Lauf: 28.10.2026 22:01Z. Keine Secrets in dieser Datei.

## Offene FRAGEN
| Seit | Von → an | Punkt | Link |
|---|---|---|---|
| 21:42Z | Leitstand → Koordinator | K3-LUECKE: E01/S03 nicht neu bauen? Annahme EXT-33 S03 `9aa049c5c`, EXT-38 `17a835df3`. Erinnert 22:00Z | [#20 6481398901](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6481398901) |
| 21:58Z | EXT-14 → Koordinator | Der Merge von EXT-51 `ba0981fca` bringt 7 nicht angenommene EXT-24-Commits mit | [#19 6481700616](https://github.com/Wilyjames/josan-app/pull/19#issuecomment-6481700616) |
| 22:00Z | RELAIS → Koordinator | O01 doppelt: welcher Stand kommt in den Train? | [#20 6481736910](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6481736910) |

## Kreuzungen
- 20:50Z zwei Besitzer EXT-30…50: **erledigt** um 20:53Z durch [6480429804](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480429804). 6480356590 ist aufgehoben.
- 21:07Z **Ersatz wieder aktiv** (Inhaber „desarchive ersatz“, ~21:05Z) gegen [6480444229](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480444229) („Ersatz geschlossen, Koordinator-2 einzige Schatten-Sitzung“). Gemeldet: 6480707524. **Erledigt** 21:08Z durch [6480730424](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480730424): Ersatz ist die einzige Koordinator-Sitzung auf Konto 3 (Leitstand-3, übernimmt bei ÜBERGABE), Koordinator-2 archiviert. Dem Ersatz um 21:27Z per Nachricht zugestellt.
- 21:42Z **K3-LUECKE (Konto 3) gegen EXT-33 (Konto 2)**: E01 `587cbf34d` ist schon im Train, S03 `9aa049c5c` liegt auf #41. Der Leitstand hat das gemeldet (6481398901), dem Ersatz um 21:45Z zugestellt. Entscheid des Koordinators steht aus. K3-LUECKE startet erst nach K3-AUDIT (22:15Z).
- 22:00Z **O01 doppelt gebaut:** EXT-52 `d6927fc1e` (#35 6481701318) und K3-WARM `abae207f3` (#35 6481696932). Gemeldet 6481736910. Offen.

## Entscheide (seit Übergabe 20:45Z)
- 20:38Z EXT-32 P15 (b): A, nicht bauen ([#39 6480138692](https://github.com/Wilyjames/josan-app/pull/39#issuecomment-6480138692)).
- 20:45Z Inhaber-Regel „jeder korrigiert seine Fehler sofort“, an 31 Sessions verteilt (#20 6480324308).
- 20:53Z **Bis zur ÜBERGABE entscheidet nur Koordinator-1**, auch für EXT-30…50 ([6480429804](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480429804)).
- 21:03Z Konto 3 startet eigene Agenten. Koordinator-2 = **Leitstand-3**: Retest R1–R8 (START erst auf Wort des Koordinators nach Staging), Prüfer 3/4 sofort für EXT-15, 25, 27, 28, 51, 52; EXT-44/45 behalten den Rest ([6480624112](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480624112)). Briefs von Koordinator-2 sind keine Kreuzung. Kreuzung = Konto 2 und 3 starten dasselbe.
- 21:08Z **Ersatz = Leitstand-3** auf Konto 3 und übernimmt bei ÜBERGABE (6480730424).
- 21:12Z MA-Boot: Weg (a) hinter `ma_schlank`, Prod AUS, Staging AN, RENDU 23:00Z, Nachmerge ([#35 6480818359](https://github.com/Wilyjames/josan-app/pull/35#issuecomment-6480818359)).
- 21:13Z EXT-27 `nachfuehren` ohne `lies()`: JA, RENDU 22:30Z. EXT-28 D2: nicht jetzt. R5 von Konto 3 erst nach dem Deploy. Dashboards-Reset und „🗑 Baustelle“ werden nicht angefasst ([6480827831](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480827831)).
- 21:22Z Annahme EXT-32 `278803332` **AUSGESETZT**: 3 Bänke rot, EXT-32 reaktiviert ([6481003160](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6481003160)).
- 21:30Z EXT-52 `ma_schlank`: so weit wie seriös möglich, Schalter AUS, Fallback auf die volle App ([6481151131](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6481151131)).
- 21:33Z WORTLAUT-ABDECKUNG.md: Entscheid A. Nur die Kette von EXT-14 erzeugt und committet sie ([6481217562](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6481217562)).
- 21:36Z Konto 3 startet K3-AUDIT (#38, bis 22:15Z), K3-WARM (O01, #35), K3-MA (#35) und K3-LUECKE (#41) ([6481274498](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6481274498)).
- 21:40Z R1–R8 starten automatisch, sobald auf #19 „STAGING FREI 3.5.5 <SHA>“ steht. Nur gezielte Läufe ([6481354211](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6481354211)).
- 21:45Z Retest nach Rollen geteilt (R1–R8), Skripte von Konto 2. Die Zuordnung Thema → Rn hat Ersatz um 21:51Z geliefert (6481574398). Festlegungen für den START (6481522666): Testwoche KW 45, Baustelle „RETEST 3.5.5“ in VT2609, R6 = einsatzleiter.
- 21:56Z R1 lohn, Schritt 7 „Büro-Monat schließen“: auf Staging freigegeben (schließen und wieder öffnen). EXT-15 macht Schritt 3 und die Feldsperre bis 22:45Z für lohn erreichbar ([6481659753](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6481659753)).
- Ältere Entscheide: siehe `KOORDINATOR-UEBERGABE.md`.

## Angenommen (21:13Z)
- EXT-27 `26ab5a1fe` (nicht der Kopf `e1c15b02b`) · EXT-15 `774928bcc`, `acdb9c3b0`, `5554a88ab`.
- EXT-15 `6404a4397` + `717ac5de0`: PRÜFER-3 meldet grün (#25 6481188991). Pflicht im Staging-Build.
- 21:50Z EXT-51 `ba0981fca` ANGENOMMEN (6481555114). Zum Merge siehe die FRAGE von EXT-14.
- 21:38Z EXT-28 B1 `4eeef5384` ANGENOMMEN (PRÜFER-4 grün, 6481312763). EXT-28 ist archiviert.

## RENDUs (offen)
| Los | SHA | Zeit | Link |
|---|---|---|---|
| EXT-52 | `d6927fc1e` RENDU 2 | 21:57Z | [#35 6481686279](https://github.com/Wilyjames/josan-app/pull/35#issuecomment-6481686279) |
| EXT-33 | `9aa049c5c` S03, EXT-44 grün, Annahme erbeten | 21:02Z | [#41 6480602141](https://github.com/Wilyjames/josan-app/pull/41#issuecomment-6480602141) |
| EXT-34 | `025ca4fe4`, liegt bei EXT-45 | 21:29Z | [#42 6481130476](https://github.com/Wilyjames/josan-app/pull/42#issuecomment-6481130476) |
| EXT-27 | `3c713bc71` Nachtrag 3 (lies) | 21:56Z | [#35 6481666761](https://github.com/Wilyjames/josan-app/pull/35#issuecomment-6481666761) |
| K3-WARM | `abae207f3` | 21:57Z | [#35 6481696932](https://github.com/Wilyjames/josan-app/pull/35#issuecomment-6481696932) |
| EXT-32 | Fix `1fdd5048a`, breite Gegenprobe läuft | 21:22Z | [#39 6480429386](https://github.com/Wilyjames/josan-app/pull/39#issuecomment-6480429386) |
| EXT-38 | `17a835df3`, EXT-45 grün, Annahme erbeten, Merge nach EXT-32 | 20:53Z | [#39 6480442520](https://github.com/Wilyjames/josan-app/pull/39#issuecomment-6480442520) |
| frühere | 6404a4397, aa7115e17, 442ab75ee, dd0bb74e1 u. a. | | siehe Übergabe |

## Train
- `ext/train-r355` @ `4bd9b4006`. Laut R8 fehlen im Kopf noch `schreib_quittung`, `chat:bilanz` und `ma_schlank`. EXT-14 meldet `74c976c75` grün: gezielt 1409/1411, test:db 801. Die Shards laufen erst auf dem Schluss-Kopf.

## Zeitplan 3.5.5
- **Neu** (6481274498): RENDU der späten Lose 23:00Z · Train 16 Shards ~23:15Z · Staging ~23:45Z · Retest R1–R8 bis ~00:30Z · Inhaber-OK, dann Prod ~01:00Z.
