# Koordination Stand (geführt vom RELAIS, Konto 3)

Letzter Lauf: 28.10.2026 23:09Z. Keine Secrets in dieser Datei.

## ⚠ Konto 2 nicht verfügbar (ab ~22:27Z, ca. 2 h 14 min)
- Ersatz ist **alleiniger Leitstand**. Entscheide trifft weiter nur Koordinator-1 ([6482267301](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6482267301)).
- Kein Agent von Konto 2 wird weitergeführt oder dupliziert. Konto 3 setzt auf den gepushten Köpfen auf.
- Neue Agenten auf Konto 3:
  - **K3-TRAIN** ersetzt EXT-14 und EXT-50 und übernimmt `ext/train-r355` @ `4b34efa37` (#19).
  - **K3-BOOT** ersetzt EXT-27 und EXT-52, setzt auf `fix/r355-boot` @ `651232438` auf (#35).
  - **PRÜFER-3/4** übernehmen die Gegenproben von EXT-45.
- Erinnerungen an den „Leitstand“ gehen jetzt an Ersatz.
- **Zu beachten:** Wenn Konto 2 zurückkommt, dürfen EXT-14 und EXT-27 nicht parallel zu K3-TRAIN bzw. K3-BOOT pushen.

## Offene FRAGEN
| Seit | Von → an | Punkt | Link |
|---|---|---|---|
| – | – | keine offen. Die FRAGE zu EXT-27 und dem Warm-Budget ist um 22:20Z beantwortet: Die Zahl ist ungültig, nicht rot. EXT-52 korrigiert ([6482135498](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6482135498)) | |

## Kreuzungen
- 20:50Z zwei Besitzer EXT-30…50: **erledigt** um 20:53Z durch [6480429804](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480429804). 6480356590 ist aufgehoben.
- 21:07Z **Ersatz wieder aktiv** (Inhaber „desarchive ersatz“, ~21:05Z) gegen [6480444229](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480444229) („Ersatz geschlossen, Koordinator-2 einzige Schatten-Sitzung“). Gemeldet: 6480707524. **Erledigt** 21:08Z durch [6480730424](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480730424): Ersatz ist die einzige Koordinator-Sitzung auf Konto 3 (Leitstand-3, übernimmt bei ÜBERGABE), Koordinator-2 archiviert. Dem Ersatz um 21:27Z per Nachricht zugestellt.
- 21:42Z **K3-LUECKE (Konto 3) gegen EXT-33 (Konto 2)**: E01 `587cbf34d` ist schon im Train, S03 `9aa049c5c` liegt auf #41. Der Leitstand hat das gemeldet (6481398901), dem Ersatz um 21:45Z zugestellt. **Erledigt** 22:01Z ([6481765939](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6481765939) Punkt 6): E01 und S03 werden nicht neu gebaut, nur echte „fehlt“-Zeilen aus der Tabelle von K3-AUDIT (#38 6482022365).
- 22:00Z **O01 doppelt gebaut:** EXT-52 `d6927fc1e` (#35 6481701318) und K3-WARM `abae207f3` (#35 6481696932). Gemeldet 6481736910. **Erledigt** 22:01Z (6481765939 Punkt 1): Der SW-Precache kommt nicht in 3.5.5, K3-WARM baut nur `NETZ_FRIST_MS`. Den Merge `6550b9742` durch EXT-27 hat der Koordinator um 22:02Z zurückgewiesen (#35 6481790337). EXT-27 hat ihn zurückgenommen (`651232438`).
- 22:01Z R8 ist zu früh gelaufen, auf Staging lag noch 3.5.4.1. Das Ergebnis zählt nur als Vorher-Stand. Regel: Ein Rn startet nur auf „STAGING FREI 3.5.5 <SHA>“ des Deploy-Agenten und prüft zuerst den Build (#19 6481793281).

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
- 21:59Z EXT-51: nur den eigenen Commit cherry-picken, den Zweig nicht mergen (6481731218). Im Train als `b216b8bfb`.
- 22:01Z `ma_schlank`: EXT-52 baut die MA-Inhalte, K3-MA baut nur die parallelen Lesewellen, kein zweiter Einstieg (6481765939 Punkt 2).
- 22:10Z Keine halben MA-Inhalte in 3.5.5. In 3.5.5 kommen die Schale hinter `ma_schlank`, der Routen-Fix `d0667ecf3`, die Brotli-Bänke u. a. ([6481945654](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6481945654)).
- 22:19Z **Inhaber:** Die MA-Oberfläche wird erst **nach 3.5.5** aus `App.jsx` herausgelöst. In 3.5.5 kommen die Schale hinter `ma_schlank` (Prod AUS), der Routen-Fix und die parallelen Lesewellen. Die Zeilenregel 22520 gilt weiter ([6482119818](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6482119818)).
- 22:21Z K3-LUECKE P20 `fc76d0401` wird nur mit gemessenem Gewinn angenommen ([6482162846](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6482162846)). Die Gegenprobe macht PRÜFER-3 oder PRÜFER-4.
- 22:35Z Parallele MA-Lesewellen (K3-MA): **nicht in 3.5.5**, Gewinn nur 0,3–0,6 s ([6482436401](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6482436401)).
- 22:42Z Alle 7 Punkte von Konto 2 liegen bei Konto 3 ([6482574821](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6482574821)).
- 22:49Z K3-LUECKE P20 `fc76d0401`: **nicht in 3.5.5**, kein Gewinn über das Rauschen hinaus ([6482704046](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6482704046)).
- Ältere Entscheide: siehe `KOORDINATOR-UEBERGABE.md`.

## Angenommen (21:13Z)
- EXT-27 `26ab5a1fe` (nicht der Kopf `e1c15b02b`) · EXT-15 `774928bcc`, `acdb9c3b0`, `5554a88ab`.
- EXT-15 `6404a4397` + `717ac5de0`: PRÜFER-3 meldet grün (#25 6481188991). Pflicht im Staging-Build.
- 21:50Z EXT-51 `ba0981fca` ANGENOMMEN, per Cherry-pick im Train.
- 22:01Z EXT-33 S03 `9aa049c5c` ANGENOMMEN, gemergt als `b5b1d0429`. EXT-38 `17a835df3` ANGENOMMEN, Merge erst nach dem Fix von EXT-32.
- 22:16Z EXT-15 `663673d78` ANGENOMMEN (PRÜFER-3 grün). EXT-15 ist archiviert.
- 22:43Z EXT-24 `95500f029` ANGENOMMEN (PRÜFER-4 grün). K3-TRAIN mergt, EXT-51 ist schon per Cherry-pick drin ([6482604101](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6482604101)).
- 21:38Z EXT-28 B1 `4eeef5384` ANGENOMMEN (PRÜFER-4 grün, 6481312763). EXT-28 ist archiviert.

## RENDUs (offen, warten auf Annahme, Merge durch K3-TRAIN)
| Los | SHA | Prüfer | Link |
|---|---|---|---|
| EXT-27/52 | K3-BOOT RENDU `4f1e2e03f` (23:07Z) | PRÜFER-4 | [#35 6483029656](https://github.com/Wilyjames/josan-app/pull/35#issuecomment-6483029656) |
| EXT-32 | `c4dbcd7c5` **ROT** (`echtzeitKarte.js` nicht neu erzeugt). Ein K3-Fixer ist beauftragt ([6482972060](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6482972060)) | PRÜFER-3 | [#39 6481969428](https://github.com/Wilyjames/josan-app/pull/39#issuecomment-6481969428) |
| EXT-38 | `17a835df3` (angenommen, Merge nach EXT-32) | PRÜFER-3 | #39 |
| EXT-34 | `1c3fd8d56` | PRÜFER-4, Last 2/3/4 | [#42 6482156546](https://github.com/Wilyjames/josan-app/pull/42#issuecomment-6482156546) |
| K3-WARM | `abae207f3`, RENDU zu (b) fehlt noch | – | #35 |

## Train
- `ext/train-r355` @ `4b34efa37`, Besitzer jetzt **K3-TRAIN** (`session_01CJuqpnvc95xw76GMgc2drP`, seit 22:39Z). Bis 23:09Z gibt es keinen neuen Push. EXT-24 (angenommen 22:43Z) ist noch nicht gemergt. Danach 8 Shards auf Konto 3 („SHARD-355 i/8“ auf #19), dann „3.5.5 FERTIG <SHA>“ mit den Migrationen.

## Zeitplan 3.5.5
- **Neu** (6482267301): RENDU-Schluss 23:15Z · Schluss-Kopf von K3-TRAIN und 8 Shards ~23:30Z · FERTIG → Staging ~00:00Z · Retest R1–R8 automatisch bis ~00:30Z · Inhaber-OK → Prod ~01:15Z.
