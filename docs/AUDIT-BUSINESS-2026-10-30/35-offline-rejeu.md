# 35 · Offline und Rejeu (Business-Audit 30.10.2026, K4)

- **Bereich:** Offline-Warteschlange (`ausstand:schreiben`), Rejeu in die Tabellen (`planung.js#rejeuInDieTabellen`), Service Worker, Konflikte (CAS, Version, `kollision_spur`), Sicht des Mitarbeiters ohne Netz.
- **Betroffene Rollen:** Mitarbeiter (MA) auf der Baustelle, in zweiter Linie Disposition und Planer (Plan-Schreiber).
- **Basis:** `ad11ace5f` (`ext/train-r363`), **nur lesend**.
- **Methode:** Code gelesen (`git show ad11ace5f:…`). Bestehende Bänke im Checkout `audit-basis` laufen lassen (9 Dateien, je ≤ 3 pro Lauf). Eine eigene Vitest-Sonde im Scratchpad gegen die echten Module mit gefälschtem Supabase-Client, ohne Browser.

## Urteil

**Mit Einschränkungen.**

- Was der MA in einer **laufenden** Sitzung offline erfasst, geht nicht verloren und wird nicht doppelt gesendet: Bestätigungen, Anträge, Kraftstoff, Chat. Die Warteschlange hält einen Wert pro Schlüssel, das Senden ist durch CAS geschützt, und eine Kollision wird mit Spur zusammengeführt.
- Startet der MA die App aber **ohne Netz neu**, sieht er keinen Wochenplan, obwohl die KV-Kopie auf dem Gerät liegt. Für die Disposition kommt eine nachgesendete Plan-Woche nicht zuverlässig in die Tabellen und nicht in die Folgedokumente.

### Die drei Fragen

1. **Offline arbeiten und später ohne Verlust und ohne Dubletten synchronisieren?**
   - *In einer offenen Sitzung:* ja. Pro Schlüssel zählt nur der letzte Wert (`storage.js:905-918`). Gesendet wird seriell pro Schlüssel mit der gelesenen Version (`erw`), Überholtes wird verworfen (`storage.js:1462`). Einträge eines anderen Kontos werden geparkt.
   - *Kaltstart ohne Netz:* nein. Der Plan fehlt (Befund 1).
   - *Grenzfälle mit Verlustrisiko:* volle Platte (Befund 6) und Plan-Rejeu (Befunde 2 bis 5).
   - *Fotos und Dateien* (`file:`/`foto:`) warten bewusst nicht in der Schlange (n°416, `storage.js:860`). Der Aufrufer bekommt den Fehler.
2. **Was passiert bei Konflikt?**
   - Der Rejeu sendet mit der gelesenen Version.
   - Bei einer Kollision läuft eine 3-Wege-Fusion gegen die Basis, sonst ein Zeilen-Vereinigen (`storage.js:2304-2357`).
   - Bei einem Feld, das auf beiden Seiten geändert wurde, gewinnt der jüngere Stand nach Uhrzeit. Die überschriebene Seite bleibt lokal oder im Verlauf (`ausstand_automatisch_zusammengefuehrt`). Ohne Spur wird nicht gesendet.
   - Abgelehnte Einträge und Einträge einer toten Sitzung warten auf „Prüfen & senden“.
   - `kollision_spur` ist nur ein Zähler bzw. Schalter (`backendFlag.js:63/72`) und ändert die Entscheidung nicht.
   - Für den Plan schützen die Tabellen-RPC mit Kasten-Fingerabdrücken und die Fusion in `writeWeekZusammengefuehrt`. Der Rejeu-Pfad umgeht diesen Schutz teilweise (Befund 5).
3. **Wird der Nutzer klar und auf Deutsch informiert?**
   - Für den MA im Banner meistens ja: „Kein Netz“, „n Änderungen warten — nichts geht verloren …“, „Prüfen & senden“, „Du siehst zuletzt geladene Daten.“, Papierkorb mit Pflicht-Grund.
   - Ausnahmen:
     - „nichts geht verloren“ steht auch dann da, wenn die Schlange nur im Speicher liegt (Befund 6).
     - Der Planer bekommt offline technischen englischen Text (Befund 7).
     - Ein gescheiterter Plan-Rejeu wird niemandem gesagt (Befund 3).

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `src/data/repositories/planung.js:520-524` (`tabellenLesen` → `wurf`), `:890-899` (`readWeek`), `:1292-1304` (`wochenLesen`) | Liest `read_from.planung = tables` (auch der Team-Standard, wenn `app_config` offline nicht lesbar ist), wirft `plan_woche_lesen` bei einem Netzfehler. Nur 42501 fällt auf die KV-Kopie zurück. Sonde: KV-Kopie vorhanden, RPC „Failed to fetch“ → `readWeek` wirft, `wochenLesen` → `[null]`. Die Bank `urgence-1410…test.js` ③ legt dieses Werfen sogar fest. Folge: Ein MA, der die App auf der Baustelle ohne Netz öffnet, sieht keine Woche und kann darum auch keine Schicht bestätigen. | Beim **Lesen** Netz- und Fristfehler (408, `TypeError`) wie den Rechte-Refus behandeln: KV-Spiegel liefern, mit dem Hinweis „Stand vom …“. Schreiben bleibt streng. Bank ③ anpassen. | S–M, 3–4 h |
| 2 | hoch | `src/data/repositories/planung.js:1360-1373` | `rejeuInDieTabellen` schreibt die Woche in die Tabellen, ruft aber `planGeschriebenMelden(tag)` nicht auf (anders als `wocheSchreiben:829` und `writeWeek:912`). Sonde: Rejeu `true`, Signale `0`. Damit leitet der planFolger (App.jsx:1368/1379) keine neue Dokumentfassung ab, denn `anlass:"laden"` legt nie eine an (`planFolger.js:240-242`). Auch `kastenUebernahmeNotieren` entfällt. | Nach erfolgreichem `tabellenSchreiben` `planGeschriebenMelden(tag)` rufen. Bank: Rejeu → Abonnent wird 1× gerufen. | S, 1 h |
| 3 | hoch | `src/lib/storage.js:1473` und `:1278` (`rejeuMelden`) | Der Eintrag wird **vor** dem Tabellen-Rejeu aus der Schlange genommen (`ausstandErledigt`). `rejeuInDieTabellen` läuft danach „fire and forget“, ein Fehler endet nur in `console.warn`. Sonde: Refus `kasten_geaendert` wirft, der Text „Beim nächsten Speichern wird zusammengeführt“ erreicht niemanden. Seit R3.4 repariert keine Lesung mehr (`abgleichBeimLesen`). Die Woche steht dann nur im KV, und alle Tabellen-Leser sehen den alten Stand ohne Hinweis. | Tabellen-Rejeu zum Teil des Erledigens machen (Eintrag erst danach entfernen) oder Fehler in `logSyncFehler` schreiben und als Banner zeigen. Bei einem Netzfehler erneut versuchen. | M, 4 h |
| 4 | mittel | `src/lib/storage.js:2354` | `if(!h.durch)rejeuMelden(key,json)`: Wenn eine zurückgehaltene Plan-Woche (Kollision oder Refus) später über das bedingte Senden **ohne** Fusion durchgeht (`h.durch`), wird `rejeuMelden` nicht gerufen. Die Woche kommt dann nur ins KV, nicht in die Tabellen. | `rejeuMelden(key, json)` auch im Fall `h.durch` aufrufen. | S, 1 h |
| 5 | mittel | `src/data/repositories/planung.js:1368-1370` | Der Rejeu liest die Tabellen unmittelbar vor dem Schreiben, wodurch `_gelesen` frisch gesetzt wird. Die Kasten-Fingerabdrücke von `plan_woche_schreiben` können darum nie ablehnen, und die (ggf. fusionierte) KV-Woche überschreibt die Tabellen ganz. Schutz bieten nur der KV-CAS davor und die Volumenregel `kvKopieIstAermer`. | Fingerabdrücke aus der Zeit der Erfassung mit in die Schlange geben oder vor dem Schreiben `planZusammenfuehren(basis, kv, tabellen)` anwenden. | M, 4–6 h |
| 6 | mittel | `src/components/OfflineLeiste.jsx:344`, `src/lib/storage.js:930-935/1350` | Ist `localStorage` voll, bleibt die Schlange nur im Speicher (`nurImSpeicher`), und ein Neuladen löscht sie. Gezeigt wird das nur in Diagnose/SystemLupe. Das MA-Banner sagt weiter „nichts geht verloren, sie werden automatisch gesendet“. Die IndexedDB-Schlange (`v2:outbox_idb`) ist standardmäßig aus und ein **gerätelokaler** Schalter. | Im Banner bei `nurImSpeicher` eine eigene rote Zeile zeigen („Gerätespeicher voll — nicht neu laden, erst senden“). Outbox-IDB als Team-Schalter einführen. | S, 2 h |
| 7 | mittel | `src/legacy/App.jsx:2384-2387`, `src/data/repositories/planung.js:478`, `src/lib/storage.js:333-334` | Planer offline (tables): `writeWeekZusammengefuehrt` scheitert schon beim Lesen. Der Toast zeigt `e.message` roh, etwa „plan_woche_lesen: TypeError: Failed to fetch“, also **englisch und technisch**. Die Eingabe kommt in keine Schlange (nur der Notar beim Verlassen der Seite legt etwas ab). | Netzfehler auf „Kein Netz — die Woche ist nicht gespeichert. Bitte Seite offen lassen, sie wird gesendet, sobald Netz da ist.“ abbilden. Ungesendete Woche in `wartend` zurücklegen. | S, 2–3 h |
| 8 | mittel | `public/sw.js` (KERN-Liste, Fetch-Handler) | Vorab geladen wird nur die Schale (index, Icons, Manifest). Lazy-Chunks kommen erst beim ersten Besuch in den Cache, offline gibt es sonst eine leere 504 (`ausCache`). Ein Bildschirm, den der MA seit dem letzten Deploy nicht online geöffnet hat (z. B. Anträge, Dokumente), lädt auf der Baustelle nicht. `chunkFehler.js` lädt offline zu Recht nicht neu. | Beim Build die Liste der MA-Chunks in den SW stempeln (wie `__BUILD__`, `scripts/sw-version.mjs`) und bei `install` vorladen. | M, 4 h |
| 9 | klein | `src/lib/unterwegs-mappe.js:232-246` | Die „Mappe für unterwegs“ gilt nur für den laufenden Tag, eine Kopie von gestern wird beim ersten Lesen gelöscht. Wer abends im Büro vorbereitet und morgens ohne Netz startet, sieht „Kein Netz, und auf diesem Gerät liegt keine Mappe von heute.“ | Folgetag mit vorbereiten (Schichten von heute und morgen). Löschung erst nach Ablauf des Folgetags. | M, 3 h |
| 10 | klein | `src/lib/storage.js:2315-2317` | „Jüngster gewinnt“ vergleicht die **Geräteuhr** (`eintrag.ts`) mit `updated_at` des Servers. Eine falsch gehende Handyuhr entscheidet den Feldkonflikt. | Server-Zeit des Lesens (`stand` beim Einreihen) statt `Date.now()` des Geräts nehmen. | S, 2 h |
| 11 | klein | `src/lib/storage.js:2580-2582`, `src/lib/outboxIdb.js:30` | Schreib-Quittung (Idempotenz per `intent`) und IDB-Outbox hängen an `localStorage`-Schaltern (`v2:schreib_quittung`, `v2:outbox_idb`). In Prod sind sie praktisch aus. Dubletten verhindern heute nur „ein Wert pro Schlüssel“ und der CAS, was für KV-Schlüssel ausreicht. | Als `app_config`-Schalter führen, wenn sie für Prod gedacht sind. | S, 1 h |

**Zählung:** blockierend 0 · hoch 3 · mittel 5 · klein 3.

**Positiv (geprüft):**
- Kontotrennung der Schlange (`ausstand:fremd`).
- Eine tote Sitzung wird angehalten und nicht wiederholt gesendet (n°339/404).
- Senden beim Start und bei `online` (n°166).
- Ein Abbruch mitten im Rejeu wird im Verlauf festgehalten (S89).
- Wartende Eingaben werden bei `sGet` angezeigt (S10).
- Notar beim Verlassen der Seite (`vormerkenWeek`).
- Bestätigungen schreiben den KV-Sidecar über `sSet` (in die Schlange), die RPC ist nur best-effort.
- Alle Banner-Texte sind deutsch.

## Fehlende Schirme (vollständig für den Bereich)

1. **Wochenplan offline für den MA:** Nach einem Kaltstart ohne Netz gibt es keine Wochenansicht aus der Gerätekopie (Befund 1). Nur die Tages-Mappe existiert.
2. **Plan-Rejeu-Status:** Kein Hinweis für Disposition oder Planer, dass eine nachgesendete Woche nicht in die Tabellen kam oder keine neue Dokumentfassung ausgelöst hat (Befunde 2, 3, 4). Der Journal-Eintrag ist nur über die Diagnose lesbar.
3. **Warnung „nur im Speicher“ im MA-Banner** (Befund 6). Heute steht sie nur in SystemLupe (Admin).
4. **Offline-Bereitschaft:** Keine Anzeige und keine Geste „für offline vorbereiten“ über die Tages-Mappe hinaus (welche Schirme oder Tage verfügbar sind; Befunde 8, 9).
5. **Planer offline:** Kein Zustand „Woche wartet auf Netz“ für Plan-Eingaben. Es gibt nur einen Fehler-Toast (Befund 7).

## Messungen (lokal gemessen, kein Prod-Wert)

- **Eigene Sonde** (Vitest im Scratchpad, echte Module, gefälschtes `supabase.rpc`, kein Browser):
  - `readWeek` bei `plan_woche_lesen` = Netzfehler und vorhandener KV-Kopie → **wirft** `plan_woche_lesen: TypeError: Failed to fetch`.
  - `wochenLesen([tag])` → `[null]`.
  - `rejeuInDieTabellen` → `true`, `planGeschriebenAbonnieren`-Signale **0**.
  - Refus `kasten_geaendert` im Rejeu → wirft, Signale 0.
- **Bestehende Bänke, alle grün:**
  - `r34-plan-ohne-read-repair`, `vt10f-g8-offline-queue-reconnect`, `ext31-p06-outbox-idb`: 18/18.
  - `agenten-r24-die-schale-die-offline-luegt`, `sw.cache-borne`, `r355-sw-netzfrist`: 34/34.
  - `agenten-bauB-abbruch-des-nachsendens`, `agenten-speicher-kollision-und-wiederherstellung`, `k4/planfolger-laden-keine-version`: 36/36.
  - **Keine Bank** prüft das Signal nach einem Rejeu, `rejeuMelden` bei `h.durch` oder das Lesen eines MA-Plans offline (die Bank `urgence-1410` ③ legt sogar das Gegenteil fest).
- **Build `audit-basis/dist`:**
  - 106 Dateien unter `assets/` (101 JS), 18 MB.
  - SW-Grenze `MAX_ASSETS = 120`.
  - Netzfrist bei Navigation 1500 ms, danach die gecachte Schale.
  - Der SW ist gestempelt (`BUILD` ≠ `__BUILD__`).
  - Update: `skipWaiting` beim Install, `postMessage neue-version` nur bei einem Update, alte `josan-cockpit-*`-Caches werden gelöscht. Der Cache-Name `josan-cockpit-v2` ist fest, darum begrenzt nur die Assets-Grenze die alten Chunks.

## Nicht geprüft / unsicher

- **Kein echter Browserlauf offline** (Playwright, DevTools-Offline): weder Kaltstart offline mit Auth/Session noch das Verhalten von iOS-Safari beim SW. Befund 1 ist aus Code und Sonde abgeleitet. Ob der Boot des MA offline überhaupt bis `wochenLesen` kommt, wurde nicht gemessen; scheitert er schon davor, wäre das schlimmer.
- **Signatur-Gesten unterwegs** (`unterwegs:gesten`, `unterwegs-sync.js`): nur der Kopf gelesen, ihr Rejeu und ihre Konflikte nicht im Detail.
- **Chat, Kraftstoff-Belege und Fotos offline:** nur der Grundsatz „Binärdaten warten nicht“ ist bestätigt, nicht die Meldung am jeweiligen Schirm.
- **Prod-Stand der Schalter** (`read_from.planung`, `kollision_spur`, `outbox_idb`, `schreib_quittung`): nicht gelesen (nur lesend, kein Prod-Zugriff). Der Team-Standard im Code ist `tables`.
- **Befund 5:** Die Wirkung hängt davon ab, wie oft eine Woche gleichzeitig in Tabellen und KV abweicht. Sie ist nicht gemessen.
- **Egress pro Schirm offline:** nicht gemessen.
