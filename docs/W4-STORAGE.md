# W4 Storage — Dateien aus dem KV in Supabase Storage (27.10.2026)

Branch `fix/w4-storage` (Basis `origin/release/3`). Auftrag des Inhabers: „Allumer le passage des fichiers vers le stockage Storage“.
Release 3 bringt die Anbindung schon mit (Stufe D, `df524471c`), sie ist **AUS**. Dieser Stand behebt einen Fehler darin, ergänzt die Lesestrecke (signierte URLs im Stapel, Cache, Nachholen) und das Übernahmeskript, und legt den Schalter-Plan fest.

## 1. Messung

### Staging (`sbiwnyrmfroabvnbjslj`, 27.10.2026 05:07 UTC, nur lesend)

Werkzeug: `node scripts/w4-storage/messung.mjs --ref <ref> [--rollen]`. Jede Abfrage läuft in `begin transaction read only … rollback`. Die Ausgabe enthält keine Werte, keine Dateinamen und keine Schlüssel im Klartext.

| Familie | Zeilen | Bytes | größte | leer (`null`) |
|---|---:|---:|---:|---:|
| `file:` | 208 | 32 576 080 | 2 620 304 | 15 |
| `foto:` | 2 | 1 041 | 1 037 | 1 |
| `demo:file:` / `demo:foto:` / `demo:foto:d:` | 131 / 16 / 24 | je 4 B | – | alle |

- **Typen (`file:`):**
  - PDF: 48 Dateien, 32,3 MB (99 %)
  - PNG: 143 Dateien, 0,27 MB (Vorschau-SVG/PNG)
  - JPEG 1, text/plain 1, Portrait 1
- **Größte Schlüssel:** zehn PDFs zwischen 0,94 und 2,6 MB (md5-Kurzform im Messlauf).
- **Duplikate (gleicher `data`-Inhalt):** 7 Gruppen mit 139 überzähligen Kopien, zusammen 251 KB. Fast alles sind Demo- und Vorschaubilder. Entdoppeln lohnt sich nicht.
- **Base64 außerhalb von `file:`/`foto:` im KV:** keins.
- **Inline-Unterschriften in `state:dokumente`:** 0.
- **Base64 in Tabellenspalten:**
  - `dateien.inhalt`: 5 Zeilen, 1,7 KB. Serverseitige Kopie von `uebernahme_chat_notif_dateien()`, im Client nirgends gelesen.
  - `sicherung_tabellen.zeilen`: 6 Zeilen, 4,7 MB. Sicherungen, bleiben, wo sie sind.
  - `event_log.payload`: 5 Zeilen, 3,9 KB (Protokoll).
  - Nichts davon wird übernommen.
- **Bucket `kv-dateien`:** vorhanden (Migration 20261027030000 eingespielt): privat, nur `application/json`, 8 MB, **0 Objekte**. Die Policies `kv_dateien_lesen`, `kv_dateien_einfuegen` und `kv_dateien_aendern` stehen wie in der Migration. Es gibt kein DELETE und nichts für anon. Der Bucket `sicherung-privat` hat 1 Objekt.
- **`kv_dateien_stand`:** fehlt noch (neue Migration, siehe 3).
- **`read_from.dateien`:** nicht gesetzt (= `kv`).
- **`app_state_lesematrix` für `file:`/`foto:`:** leer.

### Produktion (`uvtruhrykxkvjutbzkup`): **offen**

In dieser Sitzung darf ich Prod nicht lesen (gesperrt). Der Deploy-Agent führt dasselbe Skript nur lesend aus und trägt die Zahlen hier ein:

```
node scripts/w4-storage/messung.mjs --ref uvtruhrykxkvjutbzkup --rollen
```

## 2. Upload-Stellen: alle landen unter `file:<id>` oder `foto:<id>`

Die Inventur (Code-Stand 27.10.2026) hat **keine** Upload-Stelle gefunden, deren Bytes woanders landen als in einer `file:`/`foto:`-KV-Zeile. Ausnahme: die Unterschriftenbilder der Dokumente (unten). Jede dieser Zeilen läuft durch das eine Adapter-Objekt (`supabaseSpeicher`), das `lib/dateienAnbindung.js` umhüllt. Es gibt also keinen Pfad, der die Umhüllung umgeht, und das gilt auch für künftige Stellen.

| Stelle | Weg |
|---|---|
| Tankbeleg (KraftstoffAnfrage, MeineAnfragen Upload/Nachreichen, Postfach `addTankbeleg`) | `saveFile` → `file:` |
| Material-Foto/-Dokument (MaterialMaBereich Übergabe + Kamera, MaterialAktionSheet, MaterialVerfolgung) | `saveFile` |
| Dokumente/Befähigungen/Zertifikate (ZertPflege, MaProfil, Verwaltung Medizinisch) | `saveFile` → Zeiger in `state:qualis` / Verwaltung |
| Fuhrpark (Fahrzeug-Dokument, Ereignis, Panne-Rechnung, Protokoll-Unterschrift) | `saveFile` |
| Dokument-Rückgabe, Papier-LN, LN-Upload (Sakra, Management, Legacy), Dokumentation-PDF-Archiv, Dokument-PDF (`pdfAblegen`) | `saveFile` / `einmalAblegen` |
| Chat-Anhang (MaChatSchichten, `datei_id` = UUID des `file:`) | `saveFile` |
| Schwarzes Brett, Todo/Bericht, Teamleiter-Aufgabe, Bericht nachreichen | `saveFile` |
| Abwesenheit-Attest, AU/Urlaub/Sonstige-Antrag, Urlaubsvorlage, Lohnabrechnung | `saveFile` |
| Avatar MA / Disposition | `sSet("foto:…")` direkt |
| Demo-Vorschauen (LN, Postfach, Material), Demo-Kopie, Restore aus Backup | `sSet("file:…")` direkt |
| Mängel-Foto (`MaAbweichungMelden`) | im Code vorhanden, aber nicht erreichbar (kein `onFoto`) |
| OCR, PDF-Vorschau, Barcode-Scan, Plan-Bild, Exporte | nicht gespeichert |

**Was nicht in `file:` liegt:** Die Unterschriftenbilder der Dokumente (Kundenmodus, Bauüberwacher, LN digital) stehen als PNG-Data-URL **inline** in `state:dokumente` (`unterschriften[].bild`). Das daraus erzeugte PDF geht als `file:dokp-…` den normalen Weg. Auf Staging gibt es heute 0 solche Bilder. Sie herauszulösen hieße, das Dokumentmodell zu ändern (Zeiger statt Bild). Das ist eine eigene Fachentscheidung und mit DB-2 (Dokumente) abzustimmen. **Vorschlag:** lassen wie es ist, bis Prod-Zahlen vorliegen.

**Offline:** Eine Datei wartet nicht in der Offline-Warteschlange (n°416, `storage.js`). Ohne Netz wirft der Aufruf, die Maske zeigt den Fehler, und keine Metadaten zeigen auf eine fehlende Datei. Daran ändert sich nichts.

## 3. Der Fehler in Stufe D und seine Behebung

Stufe D hat über `app_state.version` entschieden, ob ein Objekt aktuell ist. Die unbedingte Schreibung des Adapters (`upsert`) ändert aber den **Wert, ohne die Version zu ändern**. Das betrifft jede neue `file:<id>` und jeden Schlüssel, der im Tab noch nicht gelesen wurde.

Fällt danach die Ablage im Bucket aus, oder schreibt ein Gerät, das noch auf `kv` steht (alter Build im Cache), dann bleibt im Bucket der **alte Inhalt unter derselben Version** liegen. Im Modus `storage` wäre genau dieser alte Inhalt ausgeliefert worden. Der Regressionstest steht in `dateien-storage.test.js` („RÉGRESSION Stufe D“).

**Neu: Migration `20261027104400_w4_dateien_stand.sql`**

- **Tabelle `kv_dateien_stand`:** ein Eintrag je `file:`/`foto:`-Schlüssel (`demo:` eingeschlossen) mit `version`, `sha256` des Werttexts (UTF-8), `bytes` und `updated_at`.
- **Trigger `trg_96_kv_dateien_stand` und `trg_96_kv_dateien_stand_weg`** auf `app_state`, mit WHEN-Klausel nur für `file:`/`foto:`. Sie laufen in **derselben Transaktion** wie der KV-Schreibvorgang. Die Tabelle kann dem KV deshalb nicht hinterherhinken.
- Die Migration füllt die Tabelle einmalig, idempotent.
- **Lesen:** `authenticated` sieht eine Zeile genau dann, wenn `kv_dateien_lesbar(key)` gilt, also genau dann, wenn die KV-Zeile und das Bucket-Objekt lesbar sind.
- **Schreiben:** nur die Trigger. Für anon gibt es nichts.

**Das Objekt im Bucket ist der KV-Wert, Byte für Byte.** Die App liefert ein Objekt nur aus, wenn `sha256(Objekt) = kv_dateien_stand.sha256`. Sonst liest sie den KV. Ein Stufe-D-Objekt (`{v, wert}`) hat deshalb nie den passenden Hash. Auf Staging gibt es 0 solche Objekte.

## 4. Leserechte (RLS)

**Heute (Server):** Eine `file:`/`foto:`-Zeile darf jeder angemeldete Account lesen (`app_state_lesbar` → `else true`), sofern die Lesematrix den Schlüssel nicht scharf schaltet. Wer welche Datei sieht, regeln heute die Bildschirme. Die Schlüssel enthalten zufällige IDs, aber keinen Eigentümer.

**Storage (gleichwertig):** Bucket-Policy und `kv_dateien_stand` verwenden **dieselbe Funktion** wie `app_state`.

- Für jede Rolle gilt: Objekt lesbar ⇔ Hash lesbar ⇔ KV-Zeile lesbar.
- Das gilt auch, wenn die Lesematrix einen Schlüssel scharf schaltet (PGlite-Tests).
- Verschärft „RLS-Lesen“ künftig `app_state_lesbar`, ziehen Storage und Hash-Tabelle automatisch mit. Eine zweite Regel, die man pflegen müsste, gibt es nicht.

**„MA sieht nur eigene/zugewiesene“ serverseitig** wäre eine Verschärfung gegenüber heute: Es bräuchte einen Eigentümer oder Bezug je Datei. Das ist eine eigene Fachentscheidung (Vorschlag: zusammen mit RLS-Lesen über die Zeiger-Tabellen). Bis dahin gilt die Gleichwertigkeit.

**Signierte URLs:**

- Gültig 10 min.
- Signieren verlangt die SELECT-Policy.
- Die URL liegt nur im Speicher des Tabs.

## 5. Lesestrecke (`lib/dateienSpeicher.js`)

| `read_from.dateien` | Schreiben | Lesen |
|---|---|---|
| `kv` (Standard, jeder unbekannte Wert) | KV | KV |
| `dual` | KV (Quelle), danach Wert ins Objekt | KV |
| `storage` | wie `dual` | Objekt, wenn der Hash stimmt, sonst KV, je Schlüssel |

- **Stapel:** Für N Schlüssel gehen **1** Hash-Abfrage und **1** `createSignedUrls` für die URLs raus, die im Cache fehlen. Danach werden die Inhalte zu je 6 parallel geholt.
- **Einzelaufrufe bündeln:** Einzelne `get`-Aufrufe aus demselben 16-ms-Fenster werden zu einem Stapel zusammengefasst. Das betrifft Ansichten mit einer Vorschau je Zeile: Material, Postfach-Fotos, Chat-Anhänge. Es gibt also keine Anfrage je Bildschirmzeile.
- **Cache:**
  - Inhalte je Hash, 24 MB, LRU. Gleicher Hash bedeutet, dass das Netz nicht gebraucht wird.
  - URLs je Schlüssel, bis 1 min vor Ablauf.
- **Fehler** (Objekt fehlt, Signatur verweigert, Netz weg, Hash falsch, Tabelle fehlt): Für **diese** Schlüssel liest die App den KV. Es gibt nie einen leeren Bildschirm und nie veralteten Inhalt.
- **Ablage fehlgeschlagen:** Das Schreiben selbst gelingt, denn der KV ist die Quelle. Der Schlüssel kommt auf `josan:dateien:nachholen` (Speicher + localStorage, höchstens 200). Er wird beim Wiederverbinden (`online`) oder beim nächsten Schreiben vom KV neu abgelegt.
- **Zähler:** `supabaseSpeicher.dateienStatus()` liefert `ausBucket`, `ausKv`, `cacheTreffer`, `signierRunden`, `ablageFehler` und `nachholen`. Das ist die Grundlage für die Prüfung in Schritt 6.
- **KV bleibt unverändert:** Der KV wird **weder geleert noch durch einen Zeiger ersetzt**. Der Weg zurück auf `kv` wirkt sofort und verliert nichts. Die Bytes aus dem KV zu nehmen ist der nächste Schritt, und den entscheidet der Inhaber.

## 6. Übernahme: `scripts/w2-kv/dateien-uebernahme.mjs`

**Nur service_role, nur der Deploy-Agent.**

```
--ref <ref>                         Trockenlauf: neu / veraltet / schon_da / journal_ok
--ref <ref> --pruefen               alles neu lesen, Hash je Datei (Exit 1 bei Abweichung)
--ref <ref> --ja --erwartet <N>     ablegen; N = neu + veraltet aus dem Trockenlauf, sonst wird nichts geschrieben
--ref <ref> --rollback --lauf <id> --ja   einen Lauf zurücknehmen
--journal <datei> (Standard ~/.josan-w4/dateien-<ref>.jsonl), --pause-ms <ms> (Standard 150)
```

- **Referenz:** `kv_dateien_stand.sha256`. Vor jeder Ablage wird der Wert aus dem KV neu gelesen und gegen den Hash geprüft. Hat er sich bewegt, gilt der Status `bewegt`, und der nächste Lauf holt ihn nach. Nach der Ablage wird das Objekt **zurückgelesen und der Hash verglichen**.
- **Sicherung:** Bevor ein bestehendes Objekt überschrieben wird, kopiert der Server es nach `sicherung/w4/<lauf>/<key>`. Für authenticated ist dieser Pfad unlesbar, weil er nicht mit `file:`/`foto:` beginnt.
- **Journal:** JSONL lokal, am Ende zusätzlich als `sicherung/w4/<lauf>/journal.json` im Bucket.
- **Wiederholbar:** Der Lauf ist idempotent und lässt sich fortsetzen. Was laut Journal geprüft ist und denselben Hash hat, wird nicht neu gelesen.
- **Drossel:** eine Ablage nach der anderen, mit Pause dazwischen.
- **Rollback:** Ein neu angelegtes Objekt wird entfernt, ein überschriebenes aus der Sicherung zurückgeholt. **`app_state` wird nie geschrieben**, auch nicht beim Rollback.
- **Ausgabe:** Zähler, Bytes und Kurz-Hashes der Schlüssel.

## 7. Schalter-Plan (je Welt, Reihenfolge PGlite → Staging → Prod)

Alle Schritte auf Staging und Prod führt **nur der Deploy-Agent** aus. Prod nur mit OK des Inhabers in dessen Sitzung.

1. **PGlite:** `npm run test:db` und volle Suite grün (dieser Branch).
2. **Staging:**
   - Migration `20261027104400` einspielen.
   - `messung.mjs --rollen`: `stand.trigger = 2`, `stand_abgleich.abweichend = 0`, je Rolle `kv = bucket(-Policy) = stand`.
3. **Staging:** `konfig` → `read_from.dateien = dual`. Ab hier gehen neue Ablagen zusätzlich in den Bucket.
4. **Staging:** Übernahme
   - Trockenlauf, dann `--ja --erwartet N`, dann zweiter Trockenlauf: `geplant = 0`.
   - Danach `--pruefen` ohne Abweichung.
5. **Staging-Prüfung:**
   - Mit jedem Testkonto (MA, Disposition, Lohn, Master) Dateien öffnen: Tankbeleg, Material-Foto, Zertifikat, LN-PDF, Chat-Anhang, Avatar.
   - Zuerst unter `dual`, danach unter `storage`. In `dateienStatus()` muss `ausBucket > 0` sein, `ausKv` darf nur für Dateien vorkommen, die nie abgelegt wurden, und `ablageFehler = 0`.
   - Eine neue Datei hochladen: Sie liegt im Bucket, und ihr Hash ist gleich.
6. **Staging:** `read_from.dateien = storage`. Einen Tag beobachten.
   - Rückweg: `kv`. Er wirkt sofort, es ist nichts nachzuholen.
7. **Prod:** dieselben Schritte 2–6, nur mit OK des Inhabers.
8. **Später, Entscheid des Inhabers:** KV-Bytes durch Zeiger ersetzen. Erst danach sinkt die Last auf `app_state`.

## 8. Tests

- `src/__tests__/w2/dateien-storage.test.js`, 33 Tests:
  - Modi; Hash statt Version (Regression)
  - Stapel und eine Signatur; Bündeln der Einzel-`get`
  - Cache und URL-Ablauf; Nachholen inkl. localStorage/`online`
  - Übernahme: `--erwartet`, Sicherung, Journal, Fortsetzen, Rollback, Drossel, `bewegt`
  - der Skriptteil schreibt nie `app_state`
- `src/__tests__/w4/dateien-stand-pglite.test.js`:
  - Hash = sha256 UTF-8, Füllen bei der Migration
  - Trigger bei upsert ohne Versionswechsel, bei CAS, bei `null` und beim Löschen der Zeile
  - Lesen gleich für KV, Hash-Tabelle und Objekt, je Rolle und bei scharfer Lesematrix
  - keine Schreibrechte für authenticated, nichts für anon
  - Schreiben eines MA unter RLS hält den Hash nach
  - Registereintrag
- `src/__tests__/w2/dateien-storage-policies-pglite.test.js` (Stufe D, unverändert grün).
- `supabase/baseline/manifest-abweichungen.json`: Abschnitt `ausstehend.20261027104400` (16 Objekte).
- `src/data/quellenRegister.js`: `DATEIEN_QUELLE`.
