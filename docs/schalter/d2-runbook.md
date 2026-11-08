# Runbook D2 · `read_from["kvs:dokumente"]` → `tables`

> K4-GPT-PERF-D2, Koordinator #43 6517876057 Punkt 5, Zweig `perf/d2-dokumente-tables`.
> **Dieses Dokument schaltet nichts.** Umlegen darf nur der Deploy-Agent, und nur mit OK des Inhabers.
> Refs stehen hier nur als `<Staging-Ref>` / `<Prod-Ref>`. Token, Passwörter und Konten kommen aus der Umgebung und werden nie ausgegeben.
> Hintergrund und Messung je Modus: `docs/schalter/d2.md`.

## 1. Was der Schalter tut (Kurzfassung)
- `kv` (Prod heute): jede Listenansicht, jedes geöffnete Dokument und jedes Echo einer fremden Schreibung liest die ganze Zeile `state:dokumente` (Prod ≈ 3,7 MB, auf dem Draht ≈ 4,4 MB; Staging 10,4 MB / 11,9 MB).
- `tables`: Listen lesen die Köpfe (`dokumente_koepfe_stand_lesen`, eine geteilte, versionierte Lesung), Einzelansichten lesen `dokument_lesen` / `dokument_kette_lesen` aus dem Spiegel `ausgangsdokumente` (bei Spiegel-Fehler Rückfall auf den KV in derselben Anfrage, Migration 20261031021000).
- Schreibwege (`ablage.js`, CAS auf `state:dokumente`) ändern sich mit dem Schalter **nie**. Rechte ändern sich nicht.

## 2. Vorbedingungen
Alle Punkte müssen erfüllt sein, zuerst auf Staging, dann auf Prod.

1. **Code im Ziel ausgerollt:** der Zug, der `perf/d2-dokumente-tables` enthält.
   - Ohne ihn lesen LN-Management (`ln/hooks.js`), das Formular „Abrechnung“ der Zeiterfassung, die Datencenter-Quelle `state:dokumente` und die Erfahrungs-Quellen mit LN unter `tables` weiter die ganze Zeile (Audit 33-egress M, 22-datencenter H1).
   - Prüfen: der ausgerollte Stand enthält `src/__tests__/schalter/d2-umgeher.test.jsx`.
2. **Spiegel an, Parität 0:**
   `node scripts/w2-kv/kv-spiegel.mjs paritaet dokumente --ref <Ref>` → fehlt = überzählig = abweichend = 0.
3. **Form gesetzt:**
   `node scripts/w4/lese-schalter.mjs status --dom dokumente --ref <Ref>` → `abweichend = form_fehlt = 0`.
4. **Paritätsprüfung vorher** (nur lesen, Abschnitt 4) → EXIT 0.
5. **Keine Schreibung in der Warteschlange gilt als Fehler:** solange ein Gerät eine Schreibung von `state:dokumente` in seiner Warteschlange hat, liest es absichtlich den Katalog (koepfe.js, maKatalog.js). Das ist richtig und kein Grund zum Rückweg.

**Keine Vorbedingung** (geprüft, nicht gekoppelt):
- 28-verlauf-audit H1 (unbegrenztes `verlaufListe()` unter `tables`) betrifft `read_from.verlauf`, nicht `kvs:dokumente`. Der D2-Schalter ändert keinen Verlauf-Leser. Er hängt nicht davon ab; die beiden Schalter nicht am selben Tag umlegen, damit eine Egress-Änderung zuzuordnen bleibt.
- 21-dokumentenablage F1/F4/F5 (Archiv, Rettungsketten, Nachführen archivierter Ketten) sind fachliche Regeln. Unter `tables` liest der Spiegel dieselben Fiches; die Befunde wirken in beiden Modi gleich und werden hier nicht behoben.

## 3. Umlegen (nur Deploy-Agent, je Ref)

### 3.1 Staging
1. Vorbedingungen 1–4 auf `<Staging-Ref>`.
2. dual, kurz halten (dual liest bei Einzelansichten Zeile **und** Tür, Sitzung ≈ 1,6× kv):
   `node scripts/w4/lese-schalter.mjs schalten --dom dokumente --modus dual --ref <Staging-Ref> --ja`
3. Nach ≥ 5 min (Browser lesen `read_from` alle 5 min, backendFlag.js) die 16 Rollen:
   `node scripts/w4-storage/retest-d2-dokumente.mjs --ref <Staging-Ref> --modus dual --paritaet` → EXIT 0, 0 Abweichungen.
4. `node scripts/w4/lese-schalter.mjs status --dom dokumente --ref <Staging-Ref>` → keine Zeile in `kv_lese_abweichungen` (Domäne dokumente).
5. tables:
   `node scripts/w4/lese-schalter.mjs schalten --dom dokumente --modus tables --ref <Staging-Ref> --ja`
   (wird abgelehnt, wenn seit dual eine Abweichung notiert ist).
6. Nach ≥ 5 min: `retest-d2-dokumente.mjs --ref <Staging-Ref> --modus tables --paritaet` → EXIT 0, `abweichend = 0`, `rueckfall = 0`; Paritätsprüfung nachher (Abschnitt 4).
7. Rundgang von Hand (eine Büro-Rolle, ein MA): LN-Management, LN-Postfach, Akte, LNW-Tab (Gruppe öffnen, Quittung), Zeiterfassung → Abrechnung (Beleg-Auswahl), Datencenter „Dokumente“, Dokumentation (Fiche + Kette), Suche. Jede Liste zeigt dieselben Einträge wie vor dem Umlegen.
8. Haltezeit: mindestens einen Arbeitstag auf Staging, bevor Prod angefragt wird.

### 3.2 Prod (nach OK des Inhabers, Abschnitt 6)
1. Vorbedingungen 1–4 auf `<Prod-Ref>` (Paritätsprüfung mit `--nur-lesen-prod`).
2. Ein ruhiges Fenster wählen (kein Zug, keine Massenschreibung); dual so kurz wie möglich (Ziel < 1 h):
   `node scripts/w4/lese-schalter.mjs schalten --dom dokumente --modus dual --ref <Prod-Ref> --ja`
3. Nach ≥ 5 min: `lese-schalter.mjs status --dom dokumente --ref <Prod-Ref>` → 0 Abweichungen. (`retest-d2-dokumente.mjs` läuft nie gegen Prod.)
4. `node scripts/w4/lese-schalter.mjs schalten --dom dokumente --modus tables --ref <Prod-Ref> --ja`
5. Nach ≥ 5 min: Paritätsprüfung nachher mit `--nur-lesen-prod`; `status` ohne neue Abweichung.
6. Beobachten: Supabase-Usage je Tag (Egress) am Folgetag gegen den Vortag; Fehlermeldungen „nicht gelesen“ in Postfach/Datencenter.

## 4. Paritätsprüfung (nur lesen)
```
node scripts/schalter/d2-pruefen.mjs --ref <Staging-Ref>
node scripts/schalter/d2-pruefen.mjs --ref <Prod-Ref> --nur-lesen-prod
```
- Env: `SUPABASE_ANON_KEY`, `KONTO_EMAIL`, `KONTO_PASSWORT` (ein App-Konto; nie als Argument, nie ausgegeben).
- Misst je Konto: Server-Modus, Bytes der Zeile, Bytes der Köpfe-Tür, `dokument_lesen` auf die erste Kopf-id (im Modus dual übersprungen, weil die Tür dort `kv_lese_abweichungen` schreibt).
- Erwartet: EXIT 0. `vorher` (Zeile), `nachher` (Köpfe) und `faktor` notieren (Staging 30.10, nur lesend: Zeile 11,9 MB auf dem Draht, Köpfe 3,9 MB).
- EXIT 1 = Befund (Tür fehlt, Köpfe leer, erste Kopf-id nicht lesbar) → nicht umlegen bzw. Rückweg.

## 5. Rückweg (immer erlaubt, ohne OK)
```
node scripts/w4/lese-schalter.mjs schalten --dom dokumente --modus kv --ref <Ref> --ja
```
- Wirkt in jedem Browser nach höchstens 5 min; der TanStack-Cache wird beim Wechsel der Karte geleert (queryClient.js `cacheQuelle`).
- Kein Datenverlust: geschrieben wird in jedem Modus nur `state:dokumente`.
- Auslöser: `d2-pruefen.mjs` EXIT 1; eine neue Zeile in `kv_lese_abweichungen`; eine Liste zeigt weniger Einträge als unter kv; `rueckfall > 0` im Retest; Meldung aus dem Betrieb.
- Danach: Befund an den Leitstand, Zeile `status` und Ausgabe von `d2-pruefen.mjs` (nur Zähler) beilegen.

## 6. Was der Inhaber freigeben muss
1. **Staging `dual` → `tables`** (Abschnitt 3.1), auch wenn Staging Testdaten trägt: der Schalter ist eine Lese-Umstellung für alle Konten.
2. **Prod `dual`** und **Prod `tables`** (Abschnitt 3.2), mit Zeitfenster.
3. Die Restposten unter `tables` (Abschnitt 7) als bekannt hinzunehmen, oder einen Folge-Lot dafür zu beauftragen.

## 7. Was unter `tables` bleibt (bekannt, nicht in diesem Zweig)
- **Echo einer fremden Schreibung:** liest unter `tables` die Köpfe ganz neu (eine geteilte, versionierte Lesung je Tab), keine Delta-Lesung. Ein Delta (`dokumente_koepfe_seit(version)`) braucht eine neue Server-Funktion samt Migration — kein billiger Fix, daher hier nicht gebaut (Audit 33-egress Befund 2, M 6–8 h).
- **Eigenes Speichern** leert den Puffer und liest Köpfe neu (33-egress Befund 5).
- **Leser des ganzen Katalogs beim Öffnen** (Inhalt nötig): PhaseC-Schirme (Checklisten, Kontrollen), Papierkorb, die Schreibwege in `ablage.js`, `nachweisPaketVorbereiten` (Nachweis-Paket), Kasten-Duplikat (`kastenNummern.js`). Sie sind nicht Teil des Boots; ein offener PhaseC-Schirm liest beim Echo weiter die Zeile.
- **Binärdateien `file:` → Objekt-Storage (P09):** nicht in diesem Zweig.
- **kv-Modus:** unverändert; die Delta-Lesung im kv (33-egress Befund 1, `dokumente_seit`) ist nicht gebaut.

## 8. Messung vorher / nachher (lokal, kein Prod-Wert)
- Boot: kein Gewinn zu erwarten. `state:dokumente` wird beim Boot in keiner Rolle ganz geladen (kv: 4 Rollen × 390/desktop, kalt und warm; tables: Probe master desktop kalt); die Büro-Rollen laden nach „bedienbar“ die Köpfe, in jedem Modus.
- Egress unter `tables` (PGlite, Welt 29.10, Zeile 3,8 MB): LN-Management, Datencenter und Zeiterfassung-Formular je 4,5 MB → 0,1 kB; je fremde Schreibung mit offenem LN-Management 5,9 → 1,4 MB; Büro-Sitzung 15,1 → 1,6 MB (kv: 28,5 MB).
- Einzelheiten: Abschnitt „K4-GPT-PERF-D2“ in `docs/schalter/d2.md`.
