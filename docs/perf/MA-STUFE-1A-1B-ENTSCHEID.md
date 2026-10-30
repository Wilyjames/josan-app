# MA-Weg schneller: Entscheid Stufe 1a / 1b

K4 (Leitstand) · 30.10.2026 · Basis r363 `ad11ace5f` (Prod) · Auftrag: Übergabe Abschnitt 5, Entscheid des Inhabers vom 29.10. (#43 6509712276: „danach entscheidet der Inhaber über Stufe 1a/1b, je nach gemessenem Gewinn“). Alle Zeiten sind **lokal gemessen, kein Prod-Wert** (Boot-Bank: RTT 150 ms, 1,5 MB/s, 390 px mit CPU ×4).

## 1. Frage an den Inhaber

Soll K4 die MA-Oberfläche jetzt aus `App.jsx` herauslösen, nur als Umzug (1a, ≈ 1 Tag, ohne Boot-Gewinn) oder mit eigener MA-Wurzel (1a + 1b, ≈ 3 Tage, Kern aller Rollen), oder beides zurückstellen, bis Ladewelle und `geteilt`-Schnitt gemessen sind?

## 2. Die beiden Optionen

| | **Option 1a: Umzug** | **Option 1b: eigene MA-Wurzel (setzt 1a voraus)** |
|---|---|---|
| Was sich ändert | MA-Block (2671 Zeilen, 41 Bindungen) und 10 Bausteine ziehen nach `src/ma/oberflaeche/`. `App.jsx` importiert sie zurück und wird ≈ 2700 Zeilen kürzer. Das Verhalten bleibt gleich. | Die Wurzel-Maschine (Ladewelle, Echtzeit, Abgleich, Schreiber) wird als `useAppKern` herausgelöst, dazu der Rahmen. Eine MA-Wurzel nutzt beides. Schalter `ma_oberflaeche` (Standard AUS), Chunk-Gruppe `ma`. Der MA lädt dann `App-*.js` nicht mehr. |
| Gewinn | **0 ms beim Boot.** `App.jsx` importiert denselben Code zurück, der MA lädt dieselben Chunks (Bestandsaufnahme #43 6507817093). | **≈ 500 von ≈ 2124 KB gz, ≈ 0,6–0,9 s, grob geschätzt, nicht gemessen** (#43 6507817093). Die 37 Anfragen in 7–8 Wellen bleiben, weil die Ladewelle dieselbe ist. |
| Risiko | Mittel. 339 Bänke lesen `App.jsx` als Text; jede, die einen Satz aus dem Block zitiert, wird rot. Register mit Zeilenbezug (`kontrollen`, `tor-*.json`, Leser-Anker, LIENS) über die Generatoren nachziehen. Braucht eine **Ausnahme des Inhabers** von der Regel „App.jsx 22520 Zeilen“. | **Hoch.** Der Umzug berührt den Kern **aller 16 Rollen**, auch bei Schalter AUS (gleicher Code, aber umgezogen). Schreibwege (`frischerWert`, `spiegelSchreiben`, CAS-Folge) dürfen sich nicht verdoppeln. Dazu kommen Chunk-Reihenfolge und TDZ (Audit 34, Risiken). |
| Aufwand | ≈ 1 Tag + Prüfer ≈ 1 h | ≈ 1,5–2 Tage zusätzlich, also ≈ 3 Tage mit 1a, + 2 Prüfer, voller vitest-Lauf |
| Löst NICHT | Keine Boot-Zeit, keine Anfrage weniger. Ist allein reine Aufräumarbeit. | Nicht die Ladewelle (37 Anfragen), nicht den warmen Start (dort fehlen Bytes kaum, es fehlen Wellen). Beide lösen nicht: Schrift 9 px am Telefon (Audit 36 Nr. 1), Karte „Josan denkt mit“ auf jedem Reiter (Audit 36 Nr. 2), keinen Wochenplan offline nach Kaltstart unter `tables` (Audit 35 Nr. 1), die zwei Lade-Skelette in „Anträge“ (Audit 37 Nr. 3). |

## 3. Gemessene Fakten: MA-Boot heute gegen das Ziel ≤ 3 s warm / ≤ 5 s kalt

| Messung (Prod-Stand, lokal) | Wert | Ziel | Quelle |
|---|---|---|---|
| MA 390 px kalt, Median | **4,7–5,3 s** (5,3 · 5,3 · 4,68 · 4,89) | ≤ 5 s: **knapp, in 2 von 4 Messungen rot** | Audits 01, 03, 04; PRÜFER-24 |
| MA Desktop kalt | 3,7–3,8 s | ≤ 5 s: grün | Audits 01, 03, 04 |
| MA 390 px warm | ≈ 3,5–4,2 s, **nur geschätzt** (die Bank misst warm nicht) | ≤ 3 s: **voraussichtlich rot** | Audit 01 |
| MA 390 px, Slow 4G | 13,7 s | – | Audit 01 |
| Statisches JS / Anfragen | 2044 KB gz · 37 Anfragen in 7–8 Wellen · lange Tasks 1,0–1,5 s | – | Audits 01, 03 |
| Letzter Schritt `perf/ma-weg-direkt` @ `0580990cb` (in Prod seit r362) | `geteilt` −82 KB gz; MA/390 **−70 ms** (PRÜFER-24: 4961 → 4888) bzw. **−270 ms** (K3: 5148 → 4878). Beide Werte liegen im Rauschen der Bank (5,1–5,4 s). | – | #43 6511563880, #36 6511403894 |

**Lesart:** Auf 390 px fehlen kalt bis ≈ 0,3 s, warm ≈ 0,5–1,2 s. Warm entfällt der JS-Download; dann zählen die Wellen (8 × RTT plus Pausen) und das Parsen. Ein reiner Bytes-Hebel hilft dort wenig.

## 4. K4-Empfehlung

**Jetzt weder 1a noch 1b. Zuerst die größeren und billigeren Hebel, dann neu messen, dann 1a + 1b nur zusammen und nur, wenn das Ziel noch verfehlt ist.**

Gründe:
1. **1a allein kostet einen Tag, bringt 0 ms** und bricht Bänke und Register. Es kollidiert außerdem mit den laufenden Zweigen, die `App.jsx` und `vite.config.js` berühren.
2. **Die größeren Hebel liegen außerhalb von `App.jsx`** (Audit 34; Schätzungen, nicht gemessen):
   - **Ladewelle** (`perf/boot-ladewelle`, in Arbeit): `rechte.js` in den Start-Chunk (heute ≈ 0,8 s Pause, weil auf `geteilt` gewartet wird), Eigen-Schlüssel direkt per RPC (8 → 6 Wellen, 37 → ≈ 31 Anfragen, ≈ 0,3–0,45 s) und doppelte Lesungen weg (−2). **Das ist der einzige Hebel, der auf den warmen Start wirkt.**
   - **`geteilt`-Schnitt:** `geteilt-spaet` (≈ 200 KB), `handbuchIndex` faul (≈ 33 KB), 15 Schirme, LN und Demo faul. Der MA spart ≈ **360–410 KB gz**, fast so viel wie 1b (≈ 500 KB), ohne Wurzel-Umzug. `vendor-start` und `styles` als eigene Gruppen sparen warm nach jedem Deploy ≈ 140–280 KB.
   - **D2** (`perf/d2-dokumente-tables`, in Arbeit): Der Boot lädt `state:dokumente` nicht mehr voll (Egress beim Boot ≈ 23–25 % von kv, gemessen nur für master; für den MA nicht gemessen). Das hilft vor allem Egress und Dispo-Rollen.
3. **Wie sie sich kombinieren:**
   - Ladewelle und D2 sind unabhängig von 1a/1b und addieren sich zu jeder Option.
   - Der `geteilt`-Schnitt **überlappt** mit 1b: Nach dem Schnitt bleibt für 1b im Wesentlichen nur noch der `App`-Chunk (≈ 390 KB gz) samt dessen Parse-Zeit.
   - 1a ist nur als Vorstufe von 1b sinnvoll.
4. **Für den Mitarbeiter spürbar und billig** (je S, zusammen ≈ 1 Tag): Telefon-Schriftstufe (Audit 36 Nr. 1), Karte „Josan denkt mit“ nur auf „Heute“ (36 Nr. 2), Wochenplan offline aus der Gerätekopie (35 Nr. 1), Anträge-Skelette (37 Nr. 3).

## 5. Was nach jeder Antwort passiert

- **„Zurückstellen“ (Empfehlung):**
  - K4 liefert `perf/boot-ladewelle` und `perf/d2-dokumente-tables` (laufen schon) und einen neuen Zweig `perf/geteilt-schnitt` (Audit 34 B, F, G) vom aktuellen Train-Kopf, je mit Bank und K4-Prüfer.
  - K3-TRAIN nimmt sie in r365. Die Shards lässt der Koordinator laufen.
  - Danach misst K4 MA/390 kalt und warm (die Bank bekommt dafür einen Warm-Lauf) und legt diesen Text mit Zahlen erneut vor.
  - K4-MA-OBERFLAECHE ruht bei `feat/ma-oberflaeche` @ `4e108e481` (nur Doku).
- **„1a“:**
  - K4-MA-OBERFLAECHE setzt `feat/ma-oberflaeche` auf den aktuellen Train-Kopf und baut den Umzug (≈ 1 Tag).
  - Nötig: Ausnahme des Inhabers für die Zeilenzahl von `App.jsx`, Bänke umstellen, Register über die Generatoren.
  - Ein K4-Prüfer prüft. Dann folgt ein **eigener Train** nach Ladewelle und `geteilt`-Schnitt, nicht parallel dazu, weil dieselben Dateien betroffen sind.
- **„1a + 1b“:**
  - Wie 1a, danach 1b auf demselben Zweig (≈ 3 Tage gesamt).
  - Schalter `ma_oberflaeche` bleibt AUS. Dazu kommen Bundle- und Netz-Nachweis, der volle vitest-Lauf und **zwei** unabhängige K4-Prüfer, weil der Kern aller Rollen betroffen ist.
  - K3-TRAIN baut einen eigenen Train. Einschalten zuerst auf Staging; in Prod nur auf Entscheid des Inhabers.
