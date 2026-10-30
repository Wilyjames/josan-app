# MA-Weg schneller: Entscheid Stufe 1a / 1b

K4 (Leitstand) · 30.10.2026 · Basis r363 `ad11ace5f` (Prod) · Auftrag: Übergabe Abschnitt 5, Entscheid des Inhabers vom 29.10. (#43 6509712276: „danach entscheidet der Inhaber über Stufe 1a/1b, je nach gemessenem Gewinn“). Alle Zeiten sind **lokal gemessen, kein Prod-Wert**.

## Kurz gesagt

Die Mitarbeiter-App braucht am Telefon heute beim ersten Start etwa 5 Sekunden. Das Ziel ist: höchstens 5 s beim ersten Start und höchstens 3 s, wenn die App schon einmal geladen war. Zu entscheiden ist, ob wir dafür jetzt den Mitarbeiter-Teil aus dem großen Programmteil der Disposition herauslösen. Variante 1a kostet ≈ 1 Tag und macht die App nicht schneller; sie bereitet aber spätere Einsparungen vor. Variante 1a + 1b kostet ≈ 3 Tage und bringt geschätzt 0,6–0,9 s, greift aber in den Start aller Rollen ein. **K4 empfiehlt: noch nicht.** Zuerst laufen drei billigere Arbeiten (weniger Server-Anfragen beim Start, kleinere Programmpakete, schlankere Dokumentenablage) und vier kleine Verbesserungen, die der Mitarbeiter sofort merkt (≈ 9–13 h). Danach messen wir neu und entscheiden dann über 1a + 1b.

**Begriffe:**
- **KB gz:** komprimierte Datenmenge, die das Telefon herunterlädt.
- **Chunk:** ein Programmpaket, das der Browser als Ganzes lädt.
- **Welle:** eine Runde Server-Anfragen, die auf die vorige warten muss. Jede Welle kostet mindestens eine Netz-Laufzeit.
- **kalt:** erster Start ohne Zwischenspeicher.
- **warm:** erneuter Start, das Programm liegt schon auf dem Gerät.

## 1. Frage an den Inhaber

Soll K4 die MA-Oberfläche jetzt aus `App.jsx` herauslösen, nur als Umzug (1a, ≈ 1 Tag, ohne Boot-Gewinn) oder mit eigener MA-Wurzel (1a + 1b, ≈ 3 Tage, betrifft den Start aller Rollen), oder beides zurückstellen, bis Ladewelle, Bundle-Schnitt und D2 gemessen sind?

## 2. Die beiden Optionen

| | **Option 1a: Umzug** | **Option 1b: eigene MA-Wurzel (setzt 1a voraus)** |
|---|---|---|
| Was sich ändert | Der MA-Block (2671 Zeilen) zieht mit 10 Bausteinen nach `src/ma/oberflaeche/`. `App.jsx` importiert ihn zurück und wird ≈ 2700 Zeilen kürzer. Das Verhalten bleibt gleich. | Die Start-Maschine der App (Laden, Echtzeit, Abgleich, Speichern) wird herausgelöst und vom MA mitbenutzt. Der MA lädt dann das Disposition-Paket `App` nicht mehr. Ein Schalter `ma_oberflaeche` steht zunächst auf AUS. |
| Gewinn | **0 ms beim Boot.** `App.jsx` importiert denselben Code zurück, der MA lädt dieselben Chunks (#43 6507817093). Erst 1a macht es aber möglich, `MaProfil` und `MaAntraege` erst bei Bedarf zu laden. Das ist der offene Teil von Auftrag 6509712276 (PRÜFER-24 Hinweis 1, #43 6511563880). Der Gewinn daraus ist nicht gemessen. | **≈ 500 von ≈ 2124 KB gz, ≈ 0,6–0,9 s, grob geschätzt, nicht gemessen** (#43 6507817093). Die 37 Server-Anfragen in 7–8 Wellen bleiben. |
| Risiko | Mittel. Viele Prüfbänke zitieren `App.jsx` wörtlich und müssen umgestellt werden. Nötig ist eine **Ausnahme des Inhabers** von der Regel „App.jsx 22520 Zeilen“. | **Hoch.** Der Start **aller 16 Rollen** ist betroffen, auch bei Schalter AUS (Details im Anhang). |
| Aufwand | ≈ 1 Tag + Prüfung ≈ 1 h | ≈ 1,5–2 Tage zusätzlich, also ≈ 3 Tage mit 1a, + 2 Prüfer |
| Löst NICHT | Keine Boot-Zeit, keine Anfrage weniger. | Nicht die Zahl der Wellen. Warm wirkt 1b nur über das kürzere Auswerten des Programms („Parsen“), nicht über den Download. |

**Beide lösen nicht:**
- Schrift 9 px am Telefon (Audit 36 Nr. 1);
- die Karte „Josan denkt mit“ auf jedem Reiter (Audit 36 Nr. 2);
- keinen Wochenplan offline nach einem Kaltstart (Audit 35 Nr. 1);
- die zwei Lade-Skelette in „Anträge“ (Audit 37 Nr. 3).

## 3. Gemessene Fakten: MA-Boot heute gegen das Ziel ≤ 3 s warm / ≤ 5 s kalt

| Messung (Prod-Stand, lokal) | Wert | Ziel | Quelle |
|---|---|---|---|
| MA 390 px kalt, Median | **4,7–5,3 s** (5,3 · 5,3 · 4,68 · 4,89) | ≤ 5 s: **knapp, in 2 von 4 Messungen rot** | Audits 01, 03, 04; PRÜFER-24 |
| MA Desktop kalt | 3,7–3,8 s | ≤ 5 s: grün | Audits 01, 03, 04 |
| MA 390 px warm | **geschätzt ≈ 2,5–4,2 s, unsicher** (Audit 01 ≈ 3,5–4,2; Audit 03 ≈ 4,0; Audit 04 ≈ 2,5–3). Die Bank misst warm nicht. | ≤ 3 s: eher verfehlt, nicht belegt | Audits 01, 03, 04 |
| MA 390 px, langsames Netz (Slow 4G) | 13,7 s | – | Audit 01 |
| Download / Anfragen | 2044 KB gz · 37 Anfragen in 7–8 Wellen | – | Audits 01, 03 |
| Letzter Schritt `perf/ma-weg-direkt` (in Prod seit r362) | `geteilt` −82 KB gz. MA/390 **−70 ms** (PRÜFER-24) bzw. **−270 ms** (K3). Beides liegt im Rauschen der Messung (5,1–5,4 s). | – | #43 6511563880, #36 6511403894 |

**Lesart:**
- Kalt fehlen auf 390 px bis ≈ 0,3 s (gemessen).
- Warm fehlen **geschätzt** ≈ 0,5–1,2 s (nach Audit 01; nach Audit 04 womöglich keine Lücke).
- Warm entfällt der Download. Dann zählen die Wellen und das Parsen.

## 4. K4-Empfehlung

**Jetzt weder 1a noch 1b. Zuerst die größeren und billigeren Hebel, dann neu messen (kalt und warm). Danach 1a + 1b nur zusammen und nur, wenn das Ziel dann noch verfehlt ist.**

Gründe:
1. **1a allein kostet einen Tag und bringt beim Start 0 ms.** Es berührt dieselben Dateien wie die laufenden Zweige.
2. **Die größeren Hebel liegen außerhalb von `App.jsx`.** Quelle ist Audit 34; die Werte sind Schätzungen, nicht gemessen.
   - **Ladewelle** (`perf/boot-ladewelle`, in Arbeit):
     - Rechte-Lesung früher (heute ≈ 0,8 s Pause);
     - 8 → 6 Wellen, 37 → ≈ 31 Anfragen, ≈ 0,3–0,45 s.
     - Das wirkt kalt und warm.
   - **Bundle-Schnitt** (`perf/bundle-geteilt`, in Arbeit):
     - Der MA spart **≈ 233 KB gz** (die geplanten Schritte B/F/G) **bis 360–410 KB gz** (Summe B–F aus Audit 34).
     - Das senkt auch das Parsen, also den warmen Start.
     - Schritt G spart warm nach jedem Deploy zusätzlich ≈ 140–280 KB.
   - **D2** (`perf/d2-dokumente-tables`, in Arbeit; Quelle `docs/schalter/d2.md`):
     - Der Start lädt die Dokumentenablage nicht mehr ganz. Die Datenmenge beim Start sinkt auf ≈ 23–25 % (gemessen nur für master, nicht für den MA).
     - Es wirkt erst, wenn der Schalter auf `tables` steht. Das braucht einen Deploy und das OK des Inhabers.
3. **Wie sich die Hebel kombinieren:**
   - Ladewelle und D2 sind unabhängig von 1a/1b und addieren sich zu jeder Option.
   - Der Bundle-Schnitt überlappt mit 1b. Danach bleibt für 1b im Wesentlichen das Paket `App`: ≈ 390 KB gz samt Parsen, eine eigene Schätzung von K4 aus der Chunk-Größe, nicht gemessen.
   - 1a lohnt sich als Vorstufe von 1b oder, um Profil und Anträge erst bei Bedarf zu laden.
4. **Für den Mitarbeiter spürbar und billig**, zusammen ≈ 9–13 h:
   - Telefon-Schrift (Audit 36 Nr. 1, 2–3 h);
   - Karte „Josan denkt mit“ nur auf „Heute“ (36 Nr. 2, 3–5 h);
   - Wochenplan offline (35 Nr. 1, 3–4 h);
   - Anträge-Skelette (37 Nr. 3, 1 h).

## 5. Was nach jeder Antwort passiert

- **„Zurückstellen“ (Empfehlung):**
  - K4 liefert `perf/boot-ladewelle`, `perf/bundle-geteilt` und `perf/d2-dokumente-tables` (alle in Arbeit), je mit Prüfbank und K4-Prüfer.
  - K3-TRAIN nimmt sie in r365. Der Koordinator lässt die Testläufe laufen.
  - Danach misst K4 kalt und warm und legt diesen Text mit Zahlen erneut vor.
  - Der Zweig `feat/ma-oberflaeche` ruht bei `4e108e481` (nur Doku).
- **„1a“:**
  - K4-MA-OBERFLAECHE setzt `feat/ma-oberflaeche` auf den aktuellen Train-Kopf und baut den Umzug (≈ 1 Tag).
  - Nötig ist die Ausnahme für die Zeilenzahl von `App.jsx`.
  - Ein K4-Prüfer prüft. Dann folgt ein **eigener Train** nach Ladewelle und Bundle-Schnitt, nicht parallel dazu.
- **„1a + 1b“:**
  - Wie 1a, danach 1b auf demselben Zweig (≈ 3 Tage gesamt).
  - Der Schalter bleibt AUS. Es prüfen **zwei** unabhängige K4-Prüfer.
  - K3-TRAIN baut einen eigenen Train. Eingeschaltet wird zuerst auf Staging, in Prod nur auf Entscheid des Inhabers.

## Anhang: Technik

- **Messung:**
  - `scripts/k4/boot-messung.mjs` in der Boot-Bank (erfundene Daten): RTT 150 ms, 1,5 MB/s, 390 px mit CPU ×4.
  - Die Bank misst nur kalt (leerer Kontext, kein Service Worker).
- **1a:**
  - 41 Bindungen ziehen um, darunter `MaPlan`, `MaProfil`, `MaStunden`, `MaChat`, `MaAntraege`, `AntragModal`, `FirstLogin`.
  - Dazu kommen die Bausteine `I`, `Sec`, `Empty`, `Avatar` u. a.
  - 339 Bankdateien lesen `App.jsx` als Text. Die Register mit Zeilenbezug (`kontrollen.mjs`, `tor-*.json`, Leser-Anker, LIENS) werden über die Generatoren nachgezogen.
- **1b:**
  - Die Wurzel-Maschine wird als `useAppKern` aus `App()` herausgelöst (≈ 800 von 1526 Zeilen, alle 16 Effekte), dazu der Rahmen (`OfflineLeiste`, `FrageHost`, Toasts).
  - Die Schreiber (`frischerWert`, `spiegelSchreiben`, Wochen-Entprellung, CAS-Folge der Stammdaten) dürfen keinen zweiten Schreibweg bekommen.
  - Hinzu kommen Chunk-Gruppe `ma`, Bundle- und Netz-Nachweis und ein voller vitest-Lauf.
  - Risiko: Werden Module zwischen Chunks verschoben, ändert sich die Ausführungsreihenfolge. Das kann TDZ-Fehler geben (Audit 34, Risiken).
- **Train:** Merge `--no-ff` durch K3-TRAIN, danach die 8 Shards des Koordinators und ein K4-Train-Prüfer.
