# Koordination Stand (geführt vom RELAIS, Konto 3)

Letzter Lauf: 29.10.2026 04:54Z. Keine Secrets in dieser Datei.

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
| 23:11Z | Ersatz → Koordinator | ext13 misst nicht mehr absolut, sondern „Differenz Tür − KV-Referenz“. Bewusst annehmen oder ablehnen? Nicht ausdrücklich beantwortet, `1c3fd8d56` ist aber angenommen. Erinnert 23:43Z (6483649286) | [#20 6483105930](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6483105930) |

## Kreuzungen
- 20:50Z zwei Besitzer EXT-30…50: **erledigt** um 20:53Z durch [6480429804](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480429804). 6480356590 ist aufgehoben.
- 21:07Z **Ersatz wieder aktiv** (Inhaber „desarchive ersatz“, ~21:05Z) gegen [6480444229](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480444229) („Ersatz geschlossen, Koordinator-2 einzige Schatten-Sitzung“). Gemeldet: 6480707524. **Erledigt** 21:08Z durch [6480730424](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6480730424): Ersatz ist die einzige Koordinator-Sitzung auf Konto 3 (Leitstand-3, übernimmt bei ÜBERGABE), Koordinator-2 archiviert. Dem Ersatz um 21:27Z per Nachricht zugestellt.
- 21:42Z **K3-LUECKE (Konto 3) gegen EXT-33 (Konto 2)**: E01 `587cbf34d` ist schon im Train, S03 `9aa049c5c` liegt auf #41. Der Leitstand hat das gemeldet (6481398901), dem Ersatz um 21:45Z zugestellt. **Erledigt** 22:01Z ([6481765939](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6481765939) Punkt 6): E01 und S03 werden nicht neu gebaut, nur echte „fehlt“-Zeilen aus der Tabelle von K3-AUDIT (#38 6482022365).
- 22:00Z **O01 doppelt gebaut:** EXT-52 `d6927fc1e` (#35 6481701318) und K3-WARM `abae207f3` (#35 6481696932). Gemeldet 6481736910. **Erledigt** 22:01Z (6481765939 Punkt 1): Der SW-Precache kommt nicht in 3.5.5, K3-WARM baut nur `NETZ_FRIST_MS`. Den Merge `6550b9742` durch EXT-27 hat der Koordinator um 22:02Z zurückgewiesen (#35 6481790337). EXT-27 hat ihn zurückgenommen (`651232438`).
- 22:01Z R8 ist zu früh gelaufen, auf Staging lag noch 3.5.4.1. Das Ergebnis zählt nur als Vorher-Stand. Regel: Ein Rn startet nur auf „STAGING FREI 3.5.5 <SHA>“ des Deploy-Agenten und prüft zuerst den Build (#19 6481793281).
- 23:43Z PRÜFER-4 prüft K3-WARM `baa5c70e4` (#35 6483631014), obwohl K3-WARM gestoppt und die Gegenprobe abgesagt ist (6483405441, 6483557874). Gemeldet 6483649286. **Erledigt** 23:44Z: Die Prüfung zählt als Vorabprüfung für nach 3.5.5, `baa5c70e4` kommt nicht in 3.5.5 ([6483680158](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6483680158)).
- 00:33Z **SHA für FERTIG uneindeutig:** Kopf ist `35195cdd2` (00:29Z, Koordinator-Sitzung, nicht angekündigt). Prüfung von K3-TRAIN und Migrationsliste beziehen sich auf `696731392` (6484400944). Gemeldet [6484483252](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6484483252). **Erledigt:** Ersatz hat um 00:38Z geklärt, dass es nur eine Testdatei ist (6484576757). Der Koordinator hat den neuen Kopf `96462dfc0` um 00:46Z angekündigt, die Gegenprobe über alle Bänke läuft ([6484710174](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6484710174)).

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
- 23:09Z EXT-34 `1c3fd8d56` ANGENOMMEN mit Vorbehalt ext19 ④. Flake-Regel für die Shards: Ist nur ext19 ④ rot, läuft die Datei einmal allein nach. Ist sie dann grün, wird sie als Flake vermerkt, ist sie rot, stoppt FERTIG ([6483095328](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6483095328)). K3-FIX-EXT34 `0767670b4` kommt nur, wenn PRÜFER-4 bis 23:45Z grün meldet.
- 23:20Z K3-WARM: (a) nein, (b) ja (`NETZ_FRIST_MS` 1500). RENDU bis 23:45Z, sonst nicht in 3.5.5. **Schluss-Kopf von K3-TRAIN spätestens 23:50Z**, danach 8 Shards ([6483262740](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6483262740)).
- 23:28Z **Inhaber „lance la version finale“: SCHLUSS-KOPF JETZT.** Es kommen nur EXT-34, EXT-32, EXT-38 und Boot hinein. K3-WARM (b) und K3-FIX-EXT34 sind gestoppt und nicht in 3.5.5 ([#19 6483405175](https://github.com/Wilyjames/josan-app/pull/19#issuecomment-6483405175)). Der RELAIS hat das um 23:30Z wörtlich an K3-TRAIN und PRÜFER-3 zugestellt.
- 23:33Z Abkürzung: `fix/r355-k3-ext32` @ `003ee6bb4` ist ein Fast-Forward mit EXT-32 und EXT-38 ([#19 6483504599](https://github.com/Wilyjames/josan-app/pull/19#issuecomment-6483504599)). 23:39Z ANGENOMMEN, PRÜFER-3 grün, test:db 815/815 ([#19 6483596379](https://github.com/Wilyjames/josan-app/pull/19#issuecomment-6483596379)). Die Flake-Regel gilt auch für `lauf4/modelle-im-journal`.
- 23:44Z **SCHLUSS-KOPF FREIGEGEBEN `e170be4cc`**. Keine weiteren Merges. 8 Shards mit Nachlauf-Regel ([#19 6483685439](https://github.com/Wilyjames/josan-app/pull/19#issuecomment-6483685439)).
- 00:00Z Die 6 roten Dateien sind veraltete Aussagen, keine Regression. Der **Koordinator selbst** hat den neuen Kopf `d6e4528ae` gepusht (nur Bänke und eine Klassenzeile für `schreib_quittungen`). K3-FIX-CSS und K3-FIX-S03 sind gestoppt, `fix/r355-k3-s03` wird nicht gemergt ([#19 6483955150](https://github.com/Wilyjames/josan-app/pull/19#issuecomment-6483955150), [#20 6483964390](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6483964390)).
- 00:22Z Shard 1 und 6 (rot auf `e170be4cc`: `profile.test.js`/Gate-Sweep, design.schrift-einheitlich/MaSchlank) hat der Koordinator behoben, Kopf `696731392` ([6484314814](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6484314814)). Die Shards konnten wegen fehlender Rechte nicht posten, Ersatz meldet für sie (#19 6484300759).
- 01:00Z **3.5.5 FERTIG `96462dfc0`**: 8/8 Shards grün, Gegenprobe 213/213, test:db 815/815, Manifest 0, 11 Migrationen ([#19 6484914922](https://github.com/Wilyjames/josan-app/pull/19#issuecomment-6484914922)).
- 01:03Z **STAGING FREI 3.5.5 `96462dfc0`**, Client `index-WJnUQkjn.js`, alle 11 Migrationen eingespielt ([#19 6484964807](https://github.com/Wilyjames/josan-app/pull/19#issuecomment-6484964807)). Der SHA stimmt mit FERTIG und dem Train-Kopf überein. R1–R8 starten jetzt automatisch.
- Ältere Entscheide: siehe `KOORDINATOR-UEBERGABE.md`.

## Angenommen (21:13Z)
- EXT-27 `26ab5a1fe` (nicht der Kopf `e1c15b02b`) · EXT-15 `774928bcc`, `acdb9c3b0`, `5554a88ab`.
- EXT-15 `6404a4397` + `717ac5de0`: PRÜFER-3 meldet grün (#25 6481188991). Pflicht im Staging-Build.
- 21:50Z EXT-51 `ba0981fca` ANGENOMMEN, per Cherry-pick im Train.
- 22:01Z EXT-33 S03 `9aa049c5c` ANGENOMMEN, gemergt als `b5b1d0429`. EXT-38 `17a835df3` ANGENOMMEN, Merge erst nach dem Fix von EXT-32.
- 22:16Z EXT-15 `663673d78` ANGENOMMEN (PRÜFER-3 grün). EXT-15 ist archiviert.
- 22:43Z EXT-24 `95500f029` ANGENOMMEN (PRÜFER-4 grün). K3-TRAIN mergt, EXT-51 ist schon per Cherry-pick drin ([6482604101](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6482604101)).
- 23:17Z EXT-32 `fix/r355-k3-ext32` @ `4210bd2f1` ANGENOMMEN, danach EXT-38 `17a835df3` ([6483217419](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6483217419)).
- 23:23Z Boot `fix/r355-boot` @ `4f1e2e03f` ANGENOMMEN, PRÜFER-4 grün ([6483325156](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6483325156)).
- 23:10Z EXT-24 im Train (`795670db1`).
- 21:38Z EXT-28 B1 `4eeef5384` ANGENOMMEN (PRÜFER-4 grün, 6481312763). EXT-28 ist archiviert.

## Shards 3.5.5 (Stand 00:34Z)
- 2/3/8 grün auf `e170be4cc`. 4/5/7 grün auf `d6e4528ae` (lokal). Die Fixes für 1 und 6 sind in `696731392`, ein Neulauf von 1/6 ist auf GitHub nicht belegt.
- Migrationen (Ersatz, 6484400944), **11** in Deploy-Reihenfolge: 311000, 340000, 350000, 350100, 360100, 390000, 390100, 390200, 391000, 400000, 400100 (Präfix `20261030`).

## Retest 3.5.5 auf Staging `96462dfc0` (Stand 01:23Z)
- R1, R2, R4 und R8 haben den Auto-Start verpasst. Ersatz hat sie um 01:12Z angestoßen ([#20 6485091616](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6485091616)).
- Berichte auf #19, alle mit Build `index-WJnUQkjn` geprüft: R1 lohn (01:16Z), R3 MA/PTR (01:18Z), R5 Papierkorb (01:18Z), R6 Lesen schreibt nie (01:16Z), R7 Schalter (01:21Z), R8 Sicht (01:16Z). **Es fehlen R2 und R4.**
- `schnell-pruefen` grün: 15 Rollen, 0× 42501, 0× http≥400 (#19 6485076261).
- Freigaben des Koordinators, nur VT2609-Testdaten:
  - R1 darf den Monat 2026-10 Büro wieder öffnen (6485183426).
  - R4 legt KW 45 an, danach läuft R5 nochmal (6485208768).
  - R8 prüft das Dossier mit einer anderen Rolle (6485187673).
  - R7 klärt „Anlegen“, die Zeile fehlt, möglicherweise ein stilles Scheitern, vor Prod (6485248734).
- MA-Boot auf Staging: warm mit `ma_schlank` AN langsamer als AUS. K3-BOOT baut einen Fix-Zweig, der **nicht** in den Train kommt ([#35 6485009356](https://github.com/Wilyjames/josan-app/pull/35#issuecomment-6485009356)).

### Blocker vor Prod (Stand 02:15Z)
- **B2 Stundenlohn (lohn/master):** BEHOBEN in `bde402c14`, Kopf `fix/r355-k3-buero` @ `8fdae1bb1` (Merge auf `52ca19c96`). PRÜFER-4 meldet GRÜN: Bank ohne Fix 2/8 rot, mit Fix 8/8 grün ([#20 6485972543](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6485972543), [6485981849](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6485981849)).
- **B1 master Anlegen:** Befundbericht in 6485864418. Der Koordinator hat um 02:06Z (c) angeordnet: Der Datums-Rückfall in `bueroWaiseFinden` wird gestrichen, ein fremder Grundlohn wird nie übernommen. Das gehört in 3.5.5 ([6485888791](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6485888791)). RENDU (b)+(c) `cf3c2b602` um 02:20Z (Merge auf `5b10d3e13`, [6486099529](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6486099529)). PRÜFER-4 meldet um 02:35Z grün (6486318322). **Im Train als `dde4696a7`.**
- Retest:
  - R2 Handy hat berichtet (#19 6485898334). Der J-Knopf über `.notfall` ist im Train behoben (`5b10d3e13`), nachgemessen wird auf dem nächsten Staging-Kopf.
  - R4 🟢, die Kollisions-Garde ⚪ kommt in die Nacharbeit. KW 45 ist bereit. R5 meldet im Nachtrag (#19 6486102220), dass „wiederhergestellt“ im Verlauf fehlte. Behoben im Train `919ac7397`.
  - R8 Dossier ⚪.
- 02:13Z Trailer `Co-Authored-By: Claude <Name>` ist **kein Regelverstoß**. Gemeint sind Modell-Kennungen (`claude-…`), es wird nichts umgeschrieben ([6485990769](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6485990769)).

## Train
- `ext/train-r355` @ **`eb0bc4953`** (03:07Z, LIENS-LAUF-4 neu erzeugt → Shard 5 grün) ← `adce026ec` ← `169ff58d6` ← `dde4696a7`.
- **3.5.5 FERTIG `eb0bc4953`** um 03:10Z, ersetzt `96462dfc0` (#19 6486826936). **STAGING FREI 3.5.5 `eb0bc4953`** um 03:13Z, Client `index-DWUcNFue.js`, keine neue Migration (#19 6486868540).
- **Stand 13:45Z:** Dokumentenrettung-Folgefrage wird bearbeitet: `fix/doku-aktuell-eine-regel` ROT bei PRÜFER-5 (1 Befund), Koordinator präzisiert die Regel (Variante a: `nachfuehren` bleibt bei höchster Nummer der Kette). Kurze Zuständigkeits-Verwirrung PRÜFER-5/6 selbst in <2 min vom Koordinator „ENDGÜLTIG" geklärt, kein Crossing nötig.
- **Stand 13:18Z:**
  - **r357 GRÜN gemeldet** (`c7e0a2b6c`, Basis r356-Schluss `084010fd5`, in Prod), PRÜFER-5 (6497317449), nur gelesen/lokal.
  - **Dokumentenrettung in Prod abgeschlossen** (#43, Inhaber-Entscheid): geretteter Sicherungsstand liegt neben nachgearbeiteten Fassungen → **45 doppelte `version`-Nummern in 6 Ketten** (`state:dokumente`), gewollt so vom Inhaber. PRÜFER-5 analysiert nur lesend (Bank, keine Daten geändert), ob das CAS-je-Fiche (seit r356 in Prod) oder Spiegel/Papierkorb etwas bricht. Noch keine Aussage, Fragen an Deploy-Agent offen.
  - Kein Crossing, Analyse ist angefordert und läuft kontrolliert.
- **Stand 12:49Z:** r356 `c0f9c6a22`, r357 `aba2c4823` (Shard 5/8 gegengeprüft, 0 rot). Prüfer gleichen sich ab, keine Doppelprüfung. Kein Crossing.
- **Stand 12:19Z:** Tempo lässt leicht nach, PRÜFER-6/8 melden FREI (Warteschlangen leer). ext/train-r357 weiter grün gemergt. Kein Crossing.
- **Stand 11:52Z:** (Kurzfassung)
  - Beide Trains schreiten fort: `ext/train-r357` @ `31b163b06`, mergt laufend PRÜFER-bestätigte Stände aus r356 und eigene Deltas. Kombinationsbugs weiter zügig gefixt (liens-dyn-import GRÜN, Z-Verlauf-Bank GRÜN, F2-Dateien RLS-Fund behoben).
  - **K3-D2 bekommt letzten kleinen Auftrag** (Last-Flake-Bank papierkorb-plan ⑨) vor dem Archivieren — normales Auslaufen, kein Crossing.
  - Kein Crossing.
- **Stand 11:29Z:** (Kurzfassung)
  - **ext/train-r357 bestätigt als nächster Train** (nach r356), läuft parallel mit weiteren Merges (`d5b5193e5`). Beide Trains laufen gleichzeitig, saubere Zuordnung je Zweig/Prüfer.
  - **Ersatz macht Gesundheitsprüfung** der K3-Sitzungen, archiviert fertige (K3-F2-STATISTIK: Arbeit in beiden Trains grün, sauber beendet).
  - K4-F2-LEGACY volle Suite grün (43256 Tests). Weitere Shard-Kombinationsbugs identifiziert und zugewiesen (lohnkosten-Schlüssel-Pin).
  - Kein Crossing.
- **Stand 11:12Z:** (ENDSPURT, sehr hohes Tempo, Kurzfassung)
  - **Train r356 Shard-Integration:** mehrere Kombinations-Bugs gefunden (nur beim Zusammenspiel zweier Zweige rot, einzeln jeweils grün): NETZ_FRIST_MS-Pin (K4-alt-warm vs. Train), `addB`-Zusammenspiel K4-DUPLIKAT × K4-PLUS, `liens.test.js`-Generatoren. Jeweils sauber zugewiesen (PRÜFER-4/8, K4) und in Arbeit.
  - **Prüfer-Umverteilung ohne Doppelarbeit:** `ef7457a88` (Kollision) geht von PRÜFER-4 an PRÜFER-6, PRÜFER-4 gibt seine Rohwerte weiter statt ein eigenes Urteil zu fällen — explizit vermieden, dass beide urteilen.
  - **Neuer Zweig `ext/train-r357`** (K3-TRAIN-357) sichtbar, Zweck noch unklar — beobachten, ob es sich um eine neue Runde oder nur Vorbereitung handelt.
  - Kein Crossing, Koordinator löst jede Blockade selbst mit klarer Zuweisung.
- **Stand 10:48Z:** (Kurzfassung)
  - **Noch mehr Prüfer (Inhaber-Auftrag):** PRÜFER-6, PRÜFER-7 (Konto 3), PRÜFER-8 (Konto 4) neu dazu. Neue Prüfer-Aufteilung angekündigt (6494587013).
  - **Verlauf (Z) Vorbau erlaubt, Schalter bleibt zu:** K3-F2-PLANUNG hat `ext/z-verlauf` @ `0f9f6bee6` gebaut (P15 `event_log`/`verlauf_seite`, kein neuer kv4-Spiegel). Ausdrücklich **nichts ausführen, nichts schalten** — Übernahme und `read_from.verlauf=tables` bleiben Prod-Schritte mit Inhaber-OK. Kein Widerspruch zur „Z zuletzt"-Regel.
  - K3-TRAIN FRAGE zu `47848ac8f` (rot, aber additiv) sofort beantwortet: bleibt im Train, Nachtrag kommt später gebündelt.
  - Train zweiter Schub läuft, mehrere GRÜN nachgemergt, kein Konflikt.
  - Kein Crossing.
- **Stand 10:29Z:** (Kurzfassung)
  - **Monitor-Fix umgesetzt von allen ~14 Agenten:** gleitendes 15-min-Fenster statt festem Start, kein `--paginate`, Fehler ins Log statt verschluckt.
  - **Überschneidung selbst erkannt und geregelt** (Koordinator, 6494132012): K4-BANK-FLAKE und `fix/k4-alt-ext34` @ `0acab28f1` ändern dieselbe Testdatei `ext19/dokumente-schrumpf-wache-pglite.test.js`. Anweisung: K4-BANK-FLAKE rebast auf `0acab28f1`, meldet im RENDU ob seine Änderung die von ext34 ersetzt. Kein Crossing-Eingriff nötig.
  - **BLOQUÉ K4-ALTZWEIGE (`fix/k4-alt-luecke`) gelöst** <20 min: Weg (a) erlaubt, mit Auflage (Bank wartet auf beobachtbares Ereignis, kein reines Timing).
  - K3-D2 CAS grün, K3-DOMAENEN zieht PRÜFER-5-Befunde auf `ext/domaenen-ef` nach (ein Delta-Commit).
  - Kein weiteres Crossing.
- **Stand 10:12Z:** (hohes Tempo weiter, Kurzfassung)
  - **Monitor-Korrektur:** Agenten sahen bisher nur Koordinator-Kommentare, nicht PRÜFER-Urteile. Alle haben ihren Monitor auf `**Koordinator` + `**PRÜFER` + eigener Zweigname umgestellt.
  - **K3-D2 CAS-Fix GRÜN:** `dae820586` behebt beide PRÜFER-4-Befunde, bestätigt.
  - **Train-Shards 3/4/5 echt ROT** (kein Last-Flake), 4 offene Punkte: K3-KOLLISION-SPUR (Pin-Zahl, Klassenfrage), F1/monatsabschluss (referenz/betrieb), K3-FIX-BEISEITE (①). Train `317208c2c` wartet, bis diese behoben sind; Shards 6–8 laufen noch.
  - **Konto 4:** Mehrere RENDUs grün (K4-BUERO-NAME Einladung, K4-PLUS Doppelklick Schritt 1). **BLOQUÉ K4-ALTZWEIGE gelöst** in <5 min durch Koordinator: `schreib_quittungen` bleibt `system` (Prod-Migration schon eingespielt, nicht rückwirkend ändern), `fix/k4-alt-s03` wird nicht übernommen.
  - Kein Crossing, alles läuft über Koordinator/PRÜFER-4/5 normal ab.
- **Stand 09:53Z:** (sehr hohes Tempo, ~12+ Agenten, nur Kurzfassung)
  - **Train-Shard 1/8 ROT, kein Flake** (`317208c2c`): veralteter Bank-Pin nach einem Fix, K3-FIX-BEISEITE zieht nach, dann PRÜFER-Grün, dann Nachmerge. Andere Shards laufen weiter, kein Blocker für den Rest.
  - **K3-D2 CAS-je-Fiche `2f14e07cc` ROT bei PRÜFER-4**, zwei kleine Befunde (Delta-Verlust-Fall, Rückweg-Reihenfolge), Fix angefordert, sonst alle anderen Proben grün.
  - **Mehrfachprüfung vermieden:** PRÜFER-5 bricht eigene Prüfung ab, da PRÜFER-4 F2-UNTERKUNFT schon grün hatte — Doppelarbeit selbst erkannt und gestoppt.
  - Alles andere (K3-F2-*, K4-Subagenten, Paket D Rest) läuft normal weiter, kein Crossing.
- **Stand 09:35Z:**
  - **PROD-STAND korrigiert:** 47 von 49 Domänen laufen schon auf `tables` ([#36 6493118864](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6493118864)). Nur noch offen: **dokumente** (D2, in Arbeit) und **tankbelegzuordnung** (Staging `tables`, Prod wartet auf Inhaber-OK).
  - **Paket D, Rest:** Migration `20261031020000` in Prod eingespielt (09:35Z). Nach `historie`: kv4 grün (11/11), aber **2 hängende Zeilen ohne KV-Gegenstück** bleiben offen (nur Audit-Historie, App liest sie nicht). K3-STORAGE liefert Werkzeug+Bank, **ANGENOMMEN** (6493096420).
  - **Massive Erweiterung (Inhaber: „mehr Opus-5.5-Agenten"):** Neu auf Konto 3: **K3-TRAIN** (merged Grün-Stände nach `ext/train-r356`, Kopf `317208c2c`), **PRÜFER-5** (zweiter Prüfer, Lastausgleich mit PRÜFER-4), **K3-F2-PLANUNG**, **K3-F2-STATISTIK**, **K3-F2-UNTERKUNFT** (bauen Paket F2 nach `docs/EXT-DOMAENEN-EF.md` §3, je eigener Migrationsbereich 092x/093x/094x). Auf Konto 4: Leitstand **K4** plus Subagenten (K4-BUERO-NAME, K4-DUPLIKAT-KOLLISION, K4-F2-DATEIEN, K4-F2-LEGACY, K4-ALTZWEIGE), Kanal #43.
  - **Wichtiger Fund K4:** Kollisions-Sicherung hält nicht bei zwei Geräten gleichzeitig (`fix/k4-duplikat-zwei-geraete` @ `957627cc`, 4/6 Fälle rot). Fix-Plan angenommen. **Abgrenzung zu K3-KOLLISION-SPUR geklärt:** Die Spur ändert nur Zählung/RPC-Antworten, nicht `dupB`/Schreibweg — keine Überlappung ([#43 6493119295](https://github.com/Wilyjames/josan-app/pull/43#issuecomment-6493119295)).
  - **Rechte-Grundsatz bekräftigt:** Heutige Rechte-Regel (flexibel, App gibt Standard) geht älteren Vorbehalten vor, bei mehreren in Code/Server gefundenen festen Rollenbindungen.
  - Kein Crossing beobachtet, Lastverteilung und Abgrenzungen laufen sauber über den Koordinator.
- **Stand 09:18Z (Kadenz zurück auf 15 min):**
  - **kaskaden-Frage GELÖST.** K3-STORAGE (6492738857): Zahlen auf Staging waren erwartet — das Journal wurde seit der Migration nicht nachgeschrieben, die nächste Journal-Schreibung heilt das von selbst. Werkzeug `historie-vorschau`/`historie` auf `fix/spiegel-kaskaden-material` @ `5bc5133cb`, nur lesend/Skript, kein App-Code, keine Migration, `role_permissions` unberührt. PRÜFER-4 prüft das Delta. **Prod-Migration `20261031020000` kann weiterlaufen**, sobald PRÜFER-4 grün ist.
  - **Alle 6 Agenten bestätigt**, arbeiten im neuen Selbstbedienungs-Protokoll (#36, ANGENOMMEN-Meldungen 09:12–09:16Z): K3-STORAGE (weiter mit Lesemodus `storage` für file), K3-D2 (CAS je Fiche), K3-DOMAENEN (F0-Liste 33 Domänen „nur Schalter" angenommen, weiter mit notifv2), K3-FIX-BEISEITE (zwei weitere feste Rollenbindungen behoben: `75a3fdc13`, PRÜFER-4-Gegenprobe läuft), K3-KOLLISION-SPUR (Migrationsnummer korrigiert auf `20261031090000` @ `7bc2c075c`), PRÜFER-4 (Warteschlange abgearbeitet).
  - **Ersatz überwacht nur noch** (Punkt 5 der neuen Regel): prüft alle 6 Sitzungen auf Lauf, Monitor, Modell Opus 5.5, Usage; meldet Störungen auf #20.
  - **RELAIS-Rolle unverändert:** Ersatz hatte RELAIS zum „nur noch überwachen" gezählt, das stand aber nicht im Koordinator-Kommentar selbst. Auf Inhaber-Wort bleibt RELAIS bei Kreuzungen + Stand-Datei, Kadenz zurück auf 15 min.
- **Stand 09:11Z (Storage-Kadenz 5 min):**
  - **NEUE KOMMUNIKATION (Inhaber-Wunsch, zu langsam bisher):** Ab jetzt holt sich jeder Konto-3/4-Agent seine Aufträge **selbst** per Monitor-Werkzeug auf #36/#20/#43, statt über Ersatz weiterzugeben ([#20 6492591062](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6492591062)). RELAIS-Rolle (Kreuzungen, Stand-Datei) bleibt unverändert.
  - **kaskaden-Frage jetzt Priorität 1 für K3-STORAGE**, ausdrücklich zugewiesen ([#20 6492572997](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6492572997)), RELAIS-Erinnerung 6492593657 um 09:09Z. **Noch unbeantwortet.** Prod bleibt angehalten.
  - **Prod-SYNC** (#20 6492463766): S1, A, B, C live, 9/13 tables. Paket D: kv4 in Prod abgeglichen (conf2 94/94, conf 55/55, kaskade_journal 11/11, material 26/26), Lese-Umstellung der 4 läuft. Migration `20261031020000` bleibt in Prod angehalten bis kaskaden-Frage geklärt.
  - **K3-FIX-BEISEITE:** `e444bd76a` (Kraftstoff-Felder über Rechte-Tabelle), PRÜFER-4-Gegenprobe läuft sofort. Zwei weitere feste Rollenbindungen (`App.jsx:14985`, `:4355`) zum Umstellen freigegeben.
  - **K3-KOLLISION-SPUR RENDU** `99d4dbc3a`: Migrationsnummer falsch (vor S1-Migrationen) — Korrektur auf `20261031090000` angewiesen, eigener Bereich `0900xx`.
- **Stand 08:56Z (Storage-Kadenz 5 min):**
  - **OFFEN, wichtig:** Migration `20261031020000` (Paket D, Schritt 1) auf Staging zeigt bei `kaskaden` ein unerwartetes Ergebnis: vorher kv 12/tab 19/fehlt 0/abw 0, **nachher kv 21/tab 19/fehlt 8/abweichend 1** ([#36 6492194091](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6492194091)). **Prod ist angehalten, Migration dort noch nicht eingespielt.** Frage an K3-STORAGE (PRÜFER-4 liest mit): Historien-Abgleich danach, ist fehlt/abweichend auf Staging erwartet, Risiko für kv4/KV? Antwort offen.
  - D2-K1-Fix `5d69867cf` angenommen.
  - **K3-FIX-BEISEITE:** PRÜFER-4 GRÜN für `df6314044`. Neue Folgeaufträge im selben Commit wie `kraftstoff.bearbeiten`: `App.jsx:12463 canParam` fest im Code (Rechte-Regel ③ verletzt) auf `rechtOderStandard`/`stammGruppeDarf` umstellen; „Kopieren" bei großen Blobs begrenzen.
  - **K3-DOMAENEN** `f08d036d0`: PRÜFER-4 prüft, Migration `lohnsaetze_form` additiv, keine Schreib-Policy, alter Spiegel bleibt unverändert zuerst, dann kv4.
- **Stand 08:49Z (Storage-Kadenz 5 min):**
  - **PROD-FORTSCHRITT:** S1, A, B und C sind **live** auf Prod — 9 von 13 Lese-Domänen jetzt auf `tables`, Abweichung 0 ([#36 6492157205](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6492157205)). Paket D: `vorschau` stimmt exakt mit 89/53/9/26 überein, `ändern`/`entfernen` sind 0; Deploy-Agent fragt den Inhaber.
  - **Rechte-Maßstab:** Zweig `abzug/prod-role-permissions` @ `85caef48e`, Datei `docs/abzug/prod-role-permissions.tsv` (1826 Zeilen, Stand 08:44Z), **nie gemergt**, nur Referenz für PRÜFER-4 bei jeder Rechte-Migration.
  - **D2-K1 behoben:** Kette ohne KV-Rückfall bei leerem Spiegel. Fix `5d69867cf` (auf `a6c42195a`), PRÜFER-4 **GRÜN** ([#36 6492141263](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6492141263), 6492173503).
  - **K3-DOMAENEN RENDU** `f08d036d0` (Bestandsaufnahme §1): 143 Schlüssel/Familien, 79 ohne Tabellenweg. notifv2 wird in Plan E aufgenommen (Rang 3 der Kollisionen), Reihenfolge E = notifv2→lohnsaetze→praesenz→dossiers. **Schreiben je Eintrag (CAS) für E freigegeben.**
  - **K3-FIX-BEISEITE:** RENDU `df6314044` (Papierkorb-Meldung „Kopieren" für unbemerkt beiseitegelegte Einträge). Zusatzfund: `App.jsx:12463` bindet `kraftstoff`-Parameter fest an Rollenliste statt `role_permissions` — **Fix freigegeben**, eigener Commit auf `fix/beiseite-verweigert`.
  - **Konto 4 (Leitstand K4) angeschlossen, Kanal #43:** übernimmt 5 Altlasten parallel (lesende Tabs, master/chefin-Schreibversuche, doppelter Name, Duplizier-Kollision 2 Geräte, Zeitbank ext19 ④). **Konto 3 macht diese Punkte nicht**, bleibt bei Storage/Domänen (#36) ([#20 6492036917](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6492036917)).
  - K3-KOLLISION-SPUR läuft (`session_01CJuqpmkZsrg5D2AnsBKjbq`), Schalter `kollision_spur` Standard AUS, `role_permissions` unberührt.
- **Stand 08:41Z (Storage-Kadenz 5 min):**
  - **PRÜFER-4 GRÜN für Paket D** `f76efc8d0` ([#36 6491911604](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6491911604)): nur Skript + Test, kein App-Code, keine Migration, keine Rechte-Zeile. Beide Teile von D (kaskaden/material-Fix, kv4-Abgleich-Werkzeug) angenommen.
  - **K3-D2 RENDU `a6c42195a`** (`ext/d2-dokumente`, Basis `ext/storage-s1` @ `439cca276`, [#36 6491979056](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6491979056)): Befund `dokument_lesen` las bei `kv_spiegel_an` den Spiegel ohne Lese-Schalter/Rückfall — in Prod S1 (`c845f8548`) ruft aber kein Client-Code diese Funktion, also ohne Wirkung dort. Koordinator bestätigt (6492010247) und gibt **zwei weitere Punkte frei**: CAS je Fiche bei `dokument_setzen`/`dokumente_entfernen` statt Version des ganzen Schlüssels, als eigene Commits auf `ext/d2-dokumente`.
- **Stand 08:33Z (Storage-Kadenz 5 min):**
  - **PRÜFER-4 GRÜN für `a796b4ceb`** (kaskaden/material-Fix, [#36 6491822710](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6491822710)), Gegenprobe für `f76efc8d0` läuft jetzt.
  - **Punkt D geklärt:** Zwei verschiedene Sichten verglichen zwei verschiedene Tabellenpaare. `kvs_*_paritaet` prüft die alten Spiegel-Tabellen (voll, auf 0). `kv4_paritaet` prüft die kv4-Tabellen, aus denen die App liest — die sind seit 27.10. leer. Kein Datenverlust, nur ein schmales Abgleich-Werkzeug nötig, `fix/spiegel-kaskaden-material` @ **`f76efc8d0`** (auf `a796b4ceb`, [#36 6491829067](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6491829067)). Nichts in Prod geschrieben.
  - **Sechster Agent:** **K3-KOLLISION-SPUR** (Opus 5.5, Start über Ersatz) auf `ext/kollision-spur` von `ext/kollision-messung` @ `d69772552`. Baut Tabelle + RPC für die Kollisions-Spur, Inhaber-OK „oui" ~08:30Z ([#20 6491754570](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6491754570)).
- **Stand 08:26Z (Storage-Kadenz 5 min):**
  - **Modell-Tabelle bestätigt** ([#20 6491707770](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6491707770)): K3-STORAGE, K3-FIX-BEISEITE, K3-D2, K3-DOMAENEN, PRÜFER-4, Ersatz/Leitstand-3 alle auf Opus 5.5. **RELAIS (diese Sitzung) bleibt auf Sonnet 5**, Ersatz kann das nicht selbst umstellen, legt es dem Inhaber vor. Auf Inhaber-Wort hier: RELAIS bleibt vorerst auf Sonnet 5.
  - **kaskaden/material RENDU:** Prod-Umstellung auf Tabellen ist sicher. Ein echter, aber nur historischer Fehler bei kaskaden ist behoben auf `fix/spiegel-kaskaden-material` @ `a796b4ceb` (Basis `de20c45fb`), Gegenprobe PRÜFER-4 läuft ([#36 6491635648](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6491635648), 6491661422).
  - **Priorität jetzt: Punkt D** (kv4-Lücke bestaetigungen/_v1/kaskaden/material) vor der Kollisions-Messung, K3-STORAGE arbeitet daran.
  - **Kollisions-Messung RENDU:** `ext/kollision-messung` @ `d69772552` (Basis `de20c45fb`), nur Code/Lesung. Rangliste angenommen, mit **Ausnahme Verlauf (Z) bleibt zuletzt**, auch beim bloßen Schalter. `notifv2` neu in Paket E: Reihenfolge E = notifv2 → lohnsaetze → praesenz → dossiers ([#36 6491728180](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6491728180), 6491737900). K3-DOMAENEN übernimmt diese Reihenfolge.
- **Stand 08:19Z (Storage-Kadenz 5 min):**
  - **Modell-Wechsel (Inhaber-Entscheid):** Alle Konto-3-Agenten laufen ab jetzt auf **Opus 5.5**, nicht mehr Fable 5.1 ([#20 6491501632](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6491501632)). K3-D2 hatte sich wegen Klausel 548 (nur Opus/Sonnet 5, nie 5.5) selbst gemeldet ([#36 6491586531](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6491586531)) — durch den Inhaber-Entscheid erledigt.
  - **K3-D2** `session_01CJuqpoS6vi7fF9SXg32u3B` (Opus 5.5) auf `ext/d2-dokumente` von `ext/storage-s1` @ `439cca276`. **K3-DOMAENEN** `session_01CJuqpknTSqLWPnEcr7ZqZq` (Opus 5.5) auf `ext/domaenen-ef` von `de20c45fb` ([#20 6491499107](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6491499107)).
  - **RECHTE-REGEL korrigiert** (ersetzt die erste Fassung 6491588186): Ein **neues** Recht darf per Migration als Standard an passende Rollen vergeben werden (steht im `rechte_katalog`, Inhaber kann es danach ändern). Ein **bestehendes** Recht wird nie neu vergeben, entzogen oder zurückgesetzt, auch nicht per `on conflict do nothing` (Beispiel: QM −14 vom 29.10 05:54Z bleibt). PRÜFER-4 prüft jede `role_permissions`-Migration gegen den Prod-Abzug ([#20 6491613069](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6491613069)).
- **Stand 08:12Z (Storage-Kadenz 5 min):**
  - **Fund in Prod (D):** `kv4_paritaet` (exakte Lese-Parität vor dem Schalten) zeigt Lücken in Tabellen gegenüber KV, die `kvs_*_paritaet` nicht zeigt: bestaetigungen 89 fehlen, bestaetigungen_v1 53, kaskaden 9, material 26. Auf Staging war das vor dem Schalten mit kv4 abgeglichen, in Prod fehlt dieser Abgleich ([#36 6491325710](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6491325710), [6491376466](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6491376466)). Die anderen 9 Domänen grün. K3-STORAGE klärt das als Punkt D.
  - **`ext/storage-s1` @ `439cca276`:** PRÜFER-4-Nachträge gepusht (Bank ⑥ + Doku-Checkliste §6.4, [6491365944](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6491365944)).
  - **Inhaber will Tempo, alle Pakete parallel** ([#20 6491415913](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6491415913)): S1, A/B/C (9 Lese-Domänen prod-bereit), D (kv4-Abgleich), S2 (Fotos, kein neuer Code), D2 (dokumente), E (dossiers/lohnsaetze/plan:praesenz), F (Rest), Z (Verlauf zuletzt).
  - **Zwei neue Agenten angekündigt** (Fable 5.1, Start über Ersatz): **K3-D2** auf `ext/d2-dokumente` (Basis `ext/storage-s1` @ `439cca276`) für D2; **K3-DOMAENEN** auf `ext/domaenen-ef` (Basis `de20c45fb`) für E/F-Bestandsaufnahme und E-Bau. Session-IDs stehen noch aus.
  - Aktive Sitzungen bestätigt (#20 6491294549): K3-STORAGE, K3-FIX-BEISEITE (neu, Fable 5.1, `fix/beiseite-verweigert`), PRÜFER-4. 41 andere Sitzungen auf Inhaber-Wort archiviert. `fix/r355-k3-*` bleibt ungemergt, erst nach Storage, je eigenem OK.
- **Stand 07:59Z (Storage-Kadenz 5 min):**
  - **PRÜFER-4 GRÜN für Fix `c845f8548`** ([#36 6491132409](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6491132409)). Deploy-Agent baut Staging neu.
  - **Retest `dual` auf Staging GRÜN**, Build `c845f8548` = `index-_5upTyiX.js` ([#36 6491236017](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6491236017)): 16/16 ohne Wiederholen, 0 Abweichungen. Als Nächstes legt der Deploy-Agent dem Inhaber Prod `dateien_file=dual` vor.
  - **Kollisions-Messung (Inhaber-Wunsch):** erste Prod-Zahlen (nur lesend, 7 Tage): 4309 automatisch zusammengeführt (kein Verlust), 706 Kollisions-Abbrüche ohne Verlust, 4 `beiseitegelegt` wegen `verweigert` (Rechte, nicht Kollision), 3 davon offen.
  - **Aufteilung:** Neuer Agent **K3-FIX-BEISEITE** (Fable 5.1, von Ersatz gestartet) auf `fix/beiseite-verweigert` behebt `beiseitegelegt`/`verweigert`, RENDU auf #36, Gegenprobe PRÜFER-4. **K3-STORAGE** bleibt bei den PRÜFER-4-Nachträgen auf `ext/storage-s1` und der Kollisions-Messung auf `ext/kollision-messung` (Punkt 3, `beiseitegelegt` je Schlüssel/Grund).
  - **Neue Regel:** Jede Migration, die `role_permissions` berührt, geht immer durch PRÜFER-4.
  - Koordinator-Sync an Ersatz/RELAIS auf #20 ([6491225884](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6491225884)): keine ÜBERGABE, führt weiter.
- **Stand 07:48Z:**
  - **Ursache belegt:** CDN-Cache (`cf-cache-status: HIT`), `download()` liefert nach Überschreiben bis zu 6× das alte Objekt ([#36 6490911203](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6490911203)).
  - **Fix** auf `ext/storage-s1` @ **`c845f8548`** (ein Commit auf `510fd6a06`): `dateienSpeicher.js` signiert bei Wechsel der Empreinte neu. `kv` und `dual` sonst unberührt.
  - **Gegenprobe läuft:** PRÜFER-4, Auftrag [#36 6490921447](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6490921447), nur lesen/lokal, kein Push, kein Deploy, kein Schalter.
- **Stand 07:30Z:**
  - **Retest `dual` S1 auf Staging ROT**, gelaufen mit `retest-dual.mjs` @ `5d8dcc557` ([#36 6490567720](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6490567720)).
    - dual #1: 13/16; dual #2: 8/16. Nach dem Überschreiben liefert der Download den **vorigen** Wert.
    - Rückweg `kv`: 16/16 grün.
    - Serverseitig konvergiert die Parität auf 0.
  - **Auftrag an K3-STORAGE** ([#36 6490580620](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6490580620)): Ursache belegen (CDN-Cache, Lesepfad oder Timing) und auf `ext/storage-s1` beheben. Im Modus `dual` ist der Fehler harmlos, vor dem Modus `storage` muss er behoben sein. Der Schalter bleibt auf Staging `dual`.
- **Stand 07:13Z:**
  - **STAGING S1 `5fd0f8774` bereit** 06:49Z, Client `index-CLxIivnW.js`. Ohne Schalter: schnell-pruefen grün, Parität file 219/219, foto 2/2 ([#36 6490118279](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6490118279)).
  - **Inhaber-OK in der Deploy-Sitzung:** Auf Staging steht `read_from.dateien_file=dual`, `dateien_foto` bleibt `kv`, an Prod ist nichts geändert ([#36 6490161947](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6490161947)). Für `dateien_file` gibt es keinen UI-Knopf, das kommt später als eigener Punkt.
  - `ext/storage-s1` @ **`510fd6a06`**: Erlaubnisliste nur für Staging ← `5d8dcc557` (Skript `retest-dual.mjs` und Plan S2). Beides angekündigt (#36 6490321310, 6490421620).
  - Den Retest `dual` und den Rückweg `--modus kv` lässt der **Deploy-Agent** laufen, nicht K3-STORAGE; der Koordinator hat seinen Auftrag von 07:00 so korrigiert ([6490356555](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6490356555)). Danach prüft PRÜFER-4 die Zahlen gegen. Plan S2 ist angenommen, an `foto` passiert nichts, bevor Prod `dual` grün ist.
- **Stand 06:54Z:**
  - **PRÜFER-4 GRÜN** für S1 `5fd0f8774` ([#36 6489896690](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6489896690)). **Angenommen.**
  - S1 geht an den Deploy-Agenten, **nur Staging**: Migrationen, schnell-pruefen, Messung nur lesend, **kein Schalter**. `dateien_file=dual` erst nach Inhaber-OK in der Deploy-Sitzung ([#36 6489932017](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6489932017)).
  - K3-STORAGE bereitet vor, nur lokal oder auf `ext/storage-s1`: das Retest-Skript `dual` (16 Rollen, Parität, Rückweg `kv`) und den Plan S2 (foto).
- **Stand 06:36Z:**
  - Koordinator still von 05:20Z bis 06:20Z, erinnert um 06:19Z (6489510309). **Keine ÜBERGABE:** „Ich führe weiter“ ([6489536521](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6489536521)).
  - **RENDU S1** K3-STORAGE: `ext/storage-s1` @ **`5fd0f8774`** ← `1fbf4baba` ← `64d97b97f`, von `de20c45fb`. Migrationen `20261031010000` und `…010100` ([#36 6489563612](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6489563612)).
  - **Gegenprobe:** PRÜFER-4 `session_01CJuqppZTixcBoDu9WTCUFu` prüft, Auftrag [#36 6489593274](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6489593274), Urteil auf #36 (#20 6489573029, 6489665084). K3-STORAGE wartet.
- **Stand 05:27Z:**
  - **3.5.5 IST LIVE** auf Prod, `de20c45fb`, Client `index-CaC1xiJ8.js`, ~05:08Z. 11 Migrationen angewendet, Regel (ii) vom Inhaber bestätigt (#19 6488599681, [#20 6488609849](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6488609849)). Die Sperre ist aufgehoben. Liste nach 3.5.5: jeder Punkt braucht ein eigenes Inhaber-OK.
  - **Punkt 1 Storage S1:** **K3-STORAGE** `session_01CJuqpkwMEZNqgQQtVUBxKD` (Konto 3), Zweig `ext/storage-s1` von `de20c45fb`. Auftrag [#36 6488691272](https://github.com/Wilyjames/josan-app/pull/36#issuecomment-6488691272), RENDU auf #36. Gegenprobe macht PRÜFER-4 (archiviert, wird zum RENDU geholt). Nur S1, Standard AUS (#20 6488691550, 6488764758).
  - Kreuzung: R2-Nachlauf um 05:21Z nach dem Retest-Ende, nur lesend. Gemeldet [6488779796](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6488779796). **Erledigt** 05:57Z: Der Lauf war ein Rest des Anstoßes von 04:50Z, hat nur gelesen, die Sitzung ist archiviert. Auf Konto 3 läuft nur K3-STORAGE ([6489198671](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6489198671)). Stand 06:01Z: `ext/storage-s1` noch nicht gepusht, kein RENDU.
- **Stand 05:09Z:**
  - Beleg 8/8 für FERTIG `de20c45fb` nachgereicht ([#20 6488288100](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6488288100)): 2/8 allein 2× grün (Last-Flake), 5/8 lokal 455/455. 6488272176 **erledigt**.
  - R1 und R7 Nachlauf auf `DZI0GDk5` grün (#19 6488287033, 6488298541). Retest R1–R8 abgeschlossen (#19 6488315023).
  - Ersatz legt dem Inhaber Regeländerung (ii) `47367ff2c`, Vertrag (B) und Restliste vor ([#20 6488438449](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6488438449)).
  - **PROD-DEPLOY 3.5.5 `de20c45fb` läuft** (Inhaber-OK in der Deploy-Sitzung, [#20 6488455282](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6488455282)). Bis zur Meldung: keine Schreibläufe, keine neuen Agenten, keine Pushes auf `ext/train-r355`.
- **Stand 04:54Z:**
  - Train `de20c45fb` (04:36Z) ← `2037411a0` (kontrollen, Shard 7) ← `e880f1ebc`. **3.5.5 FERTIG `de20c45fb`** um 04:42Z, **STAGING FREI `de20c45fb`** um 04:43Z, Client `index-DZI0GDk5.js`, keine Migration (#19 6488144192, 6488155401). Nachläufe R1 und R7 laufen.
  - Shards auf `e880f1ebc`: 1, 3, 4, 8 grün. 6 und 7 sind durch die neuen Köpfe behoben. **2/8 ROT**: Zeitbank Papierkorb, +7,6 ms bei < 5 ms, kein Nachlauf belegt. **5/8 ohne Bericht.** Gemeldet [6488272176](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6488272176) (FERTIG ohne belegte 8/8). Offen.
  - Vorher (04:34Z):
  - **Train `e880f1ebc`** (04:20Z) = `a1fce9932` + K3-FIX-BUERO bis `3c478b1de` (PRÜFER-4 grün für ii, ii′ und d, 6487776946) + Register ([#20 6487826644](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6487826644)).
  - Shards auf `e880f1ebc`: Der Koordinator lässt sie lokal laufen, Konto 3 seit 04:26Z mit 8 neuen Sitzungen (6487927725). **7/8 ROT** um 04:33Z: `lauf4/kontrollen.test.js:367` (Gate Sweep Wortlaut 541, #19 6488014485).
  - K3-FIX-BUERO auf `fix/r355-k3-buero`: (d) Journal blockiert nicht mehr `7c761000a`, (ii′) leeres Foto → Monat gilt als geschlossen `3c478b1de` (Entscheid 6487651717). PRÜFER-4 meldet (ii) `47367ff2c` grün (6487639224), die Gegenprobe für (d)/(ii′) steht aus. Noch nicht im Train.
  - **K3-FIX-DOK:** Der Befund ist **alt, kein Regress**. In 3.5.5 wird nichts gebaut, das Thema kommt auf die Liste nach 3.5.5 ([#20 6487625581](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6487625581)).
  - R2 Nachlauf auf `a1fce9932` (#19 6487767266).
  - Train `a1fce9932` (03:42Z, (B) + LIENS) auf Staging als **Zwischenstand**, `index-CC0wNEPb.js`, ausdrücklich kein Prod-Kandidat (#19 6487377172).
  - **B1 (a): R7 Nachlauf 2 🟢**. Die Fiche steht nach ~4 s, das Anlegen dauert aber 22–25 s ohne Anzeige, weil auf 4–5 Verlauf-Zyklen gewartet wird. Das geht als Auftrag an K3-FIX-BUERO ([#20 6487502757](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6487502757)).
  - **R1 Schritt 5:** (i) 0 h ließ sich lokal nicht nachstellen. **(ii) `47367ff2c` ist eine Regeländerung beim geschlossenen Monat**, angenommen vorbehaltlich PRÜFER-4. Der Koordinator legt sie dem Inhaber **vor dem Prod-OK ausdrücklich vor** ([6487372373](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6487372373)).
  - Vorher:
  - **B1 (a) master Büro-Anlegen:** K3-FIX-BUERO konnte die Ursache (A) lokal nicht nachstellen. Gebaut ist (B) als Rückfall: Die Fiche wird zuerst geschrieben, dazu kommen Meldung und Zeitlimit (`fix/r355-k3-buero` @ `7751b248a`, #20 6487159955). Vom Koordinator angenommen, vorbehaltlich PRÜFER-4 ([6487174362](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6487174362)).
  - **Neu R1 Schritt 5:** Büro-Test zeigt 0 h / 0,00 €, obwohl alles validiert ist. Das übernimmt K3-FIX-BUERO als nächsten Auftrag (6487055393).
  - **Neu Punkt 2/3 (Realtime → `dokSetzen`, fremde Dokumente):** **K3-FIX-DOK** `session_01CJuqpoZ4sf3HmMxzUjzbuf` auf `fix/r355-k3-dok`, gestartet 03:36Z (6487191374). Er arbeitet getrennt von K3-FIX-BUERO und stimmt sich mit ihm ab, das ist keine Kreuzung.
  - Nachläufe auf `DWUcNFue`: R1 überwiegend grün, Stundenlohn mit „gilt ab“ ok (#19 6487032102). R5-Nachlauf auf #19 6487032715.

## Zeitplan 3.5.5
- **Prod 3.5.5 `de20c45fb` live seit ~05:08Z.** Danach Liste nach 3.5.5, Punkt 1 (Storage S1) läuft seit 05:25Z.
