# EXT-28 · Storage-Umzug vorbereiten (Teil 1: Dateien)

Basis `8b5fefa15` (`ext/train-r354`), Zweig `ext/storage-vorbereitung`. Wird **nicht** in 3.5.5 gemergt.

> **S1 (K3-STORAGE, 29.10., #36 6488691272):** Zweig `ext/storage-s1` von `de20c45fb` (3.5.5, `ext/train-r355`), die Arbeit von `ext/storage-vorbereitung @ a3d36f7dc` per Merge übernommen. Die Migrationen `20261030360000` und `20261030360200` lagen vor schon eingespielten Prod-Migrationen und heißen jetzt **`20261031010000_ext28_dateien_paritaet.sql`** und **`20261031010100_ext28_dokument_lesen.sql`** (Inhalt unverändert, Kopfkommentar nennt den alten Namen; Manifest `ausstehend.20261031010000` / `.20261031010100`). B1 ist in 3.5.5 als `20261030360100` live. Unten stehen noch die alten Nummern, wo sie die Geschichte des Zweigs beschreiben. Kein Schalter, kein Deploy: der Standard bleibt AUS.
>
> **Bänke in S1:** `ext28/dateien-rechte-16-pglite` spielt B1 (`20261030360100`) nach dem Bucket erneut ein (das erneute Einspielen von `20261027030000` hinter dem Storage-Double hatte `kv_dateien_schreibbar` sonst auf den Stand vor B1 gesetzt) und beginnt beim Einfügen auf beiden Seiten aus derselben Welt (ohne KV-Zeile, ohne Objekt, wie `r355/dateien-b1-rechte-16-pglite`). Ziel ist jetzt **0 Abweichungen für alle 16 Rollen**; das `it.fails` zu B1 ist entfallen. Gegenprobe ohne B1: genau die 7 Zellen des Befunds. Neu: `ext28/standard-aus-355` vergleicht die S1-Hülle mit der Hülle von 3.5.5 (`git show de20c45fb:src/lib/dateienSpeicher.js`) über denselben Ablauf, ohne `dateien_file`/`dateien_foto`: identisches Aufrufjournal, identische Werte und Zähler, für konfig leer, `dateien=dual` (Prod-Stand), `storage` und unbekannt. Einziger Unterschied: das Diagnosefeld `dateienStatus().modi`, das niemand in der App liest.
Die Bestandsaufnahme stützt sich nur auf Code, Schema und Doku im Repo. Es gab keinen Zugriff auf Staging oder Prod.

## 1. Bestandsaufnahme

### 1.1 Der Kernbefund: Der Storage-Weg ist schon gebaut und steht AUS

Release 3 und W4 haben den Dateiweg nach Supabase Storage bereits angelegt (`docs/W4-STORAGE.md`, 27.10.2026):

| Baustein | Ort | Stand im Code |
|---|---|---|
| Privater Bucket `kv-dateien` (nur JSON, 8 MB je Objekt) mit den Policies `kv_dateien_lesen`, `kv_dateien_einfuegen` und `kv_dateien_aendern`, ohne DELETE und ohne anon | Migration `20261027030000` | auf Staging laut W4-Doku eingespielt, 0 Objekte |
| Hash-Tabelle `kv_dateien_stand` (sha256 je Schlüssel), per Trigger in derselben Transaktion wie der KV-Schreibvorgang | Migration `20261027104400` | im Code; Stand Staging/Prod: unbekannt (nicht gelesen) |
| Adapter `dateienAnbinden` mit den Modi `kv` / `dual` / `storage`, signierten URLs im Stapel (600 s), Cache und Nachholen | `src/lib/dateienSpeicher.js`, `src/lib/dateienAnbindung.js` | Schalter `app_config.read_from.dateien`, Standard **`kv`** = AUS |
| Übernahmeskript (Trockenlauf, `--pruefen` mit Hash je Datei, `--ja --erwartet N`, Journal, Sicherung vor dem Überschreiben, `--rollback`) | `scripts/w2-kv/dateien-uebernahme.mjs` | getestet nur gegen JS-Doubles (`dateien-storage.test.js` ⑦), nicht gegen PGlite |
| Messskript, nur lesend | `scripts/w4-storage/messung.mjs` | Prod-Zahlen offen |

EXT-28 baut also **keinen zweiten Adapter**. Der Vorschlag (§2) schließt nur die Lücken.

### 1.2 Wo die Dateien heute liegen

- **Fast alle Binärdaten liegen als Base64-Data-URL im KV** (`app_state`):
  - `file:<id>` = `{ name, type, data, sha256 }` (`lib/files.js` `saveFile`)
  - `foto:<id>` = Data-URL des Profilfotos; `foto:d:<email>` für das Dispo-Profil
  - jeweils auch mit `demo:` davor
- **Upload-Stellen:**
  - 22 Dateien rufen `saveFile` / `einmalAblegen` / `pdfAblegen` auf: Tankbeleg, Material, Zertifikate/Qualis, Fuhrpark, LN/Papier-LN/LN-Management, Dokument-PDF, Chat-Anhang, Brett, Todo, AU/Attest/Urlaub, Lohnabrechnung.
  - Direkt per `sSet` schreiben:
    - Avatar (`legacy/App.jsx` 17778 / 21645)
    - Demo-Vorschauen (`ln/`, `kraftstoff/`, `material/`, `dateien/repository.js`)
    - Demo-Kopie (`demo/global.js`)
    - Restore (`backup.js`)
- **Lesen:** 25 Dateien lesen `file:`/`foto:` (`getFile`, `sGet`/`sGetViele`). Alle gehen über das eine Adapterobjekt `supabaseSpeicher`. Die Hülle in `dateienAnbindung.js` erfasst deshalb jeden Leser und jeden Schreiber, ohne dass diese Stellen geändert werden.
- **„Löschen“ (Art. 17):** `sSet("file:…", null)` an etwa 10 Stellen (`files.js` `dateiEntfernen`, Kaskade, Lohn/AU/LN in `App.jsx`, Demo). Im Bucket landet dann ebenfalls `null`. Eine DELETE-Policy gibt es nicht.
- **Nicht im KV-`file:`:**
  - Unterschriftenbilder inline in `state:dokumente` (`unterschriften[].bild`, PNG-Data-URL). Auf Staging gab es laut W4-Messung 0 davon.
  - Tabellen, die auf Dateien zeigen, ohne Bytes zu tragen (`datei_key` = die `file:`-ID):
    - `ln_dateien`
    - `ln_klaerung_dateien`
    - `sakra_kanal_dateien`
    - `nachtrag_dateien`
    - `todo_dateien`
  - Die P3-Registertabelle `dateien` (`bucket` + `pfad`) wird vom Client nicht benutzt. Ihre Spalte `inhalt` ist eine serverseitige Kopie (5 Zeilen auf Staging).
  - `sicherung_tabellen.zeilen` (Sicherungen) und der Bucket `sicherung-privat` bleiben, wo sie sind.

### 1.3 Größen (aus Code und Schema, ohne Prod)

- **Obergrenzen je Datei:**
  - Data-URL höchstens 3 400 000 Zeichen (`prepFile`), also etwa 2,5 MB Nutzlast.
  - Bilder werden auf 1600 px und JPEG 0,82 verkleinert.
  - Avatare auf 256 px.
  - Bucket-Grenze 8 MB je Objekt.
- **Base64-Aufschlag:** etwa 33 %. Ein Objekt im Bucket ist heute byte-gleich zum KV-Wert, also ebenfalls Base64 in JSON.
- **Staging-Messung vom 27.10.** (aus `docs/W4-STORAGE.md`, nicht neu gemessen):
  - 208 `file:`-Schlüssel mit 32,6 MB
  - davon 48 PDFs mit 99 %
  - 2 `foto:`
- **Prod:** offen. Messen kann nur der Deploy-Agent, nur lesend: `scripts/w4-storage/messung.mjs --rollen`.

### 1.4 Rechte heute (wer darf was)

Bucket, Hash-Tabelle und KV benutzen **dieselbe Funktion**:

```
kv_dateien_lesbar     = Schlüssel ist file:/foto:  und  app_state_lesbar(key)
kv_dateien_schreibbar = Schlüssel ist file:/foto:  und  app_state_schreibbar(key)
```

Diese Funktionen hängen inzwischen nicht mehr nur am `else true`. Seit der W4-Doku sind hinzugekommen:

- **Lohndateien:** `app_state_datei_urteil` mit `#lohndateien`. Ein `fileId` in `state:lohn` oder `state:dokumentationen` ist nur mit Lohnrecht lesbar oder für den eigenen MA.
- **Gesundheitsdateien:** `app_state_datei_gesundheit` mit `#gesundheitsdateien`. AU/Attest in `state:antraege` und Medizinisches in der Verwaltung sind nur mit Recht lesbar oder für den Betroffenen.
- **Mitarbeiter-Sitzung:** `app_state_ma_lese_urteil` verbirgt keine `file:`/`foto:`-Schlüssel.
- **Schreiben:** über Schreibmatrix, Lückenregeln und `app_state_ma_dateiautor`; sonst gilt `app_state_lesbar`.
- **Löschen:** keine DELETE-Policy, weder im KV noch im Bucket.
- **anon:** nichts.

**Lücke in den Tests:** Die vorhandenen Policy-Tests (`dateien-storage-policies-pglite`, `dateien-stand-pglite`) prüfen nur 2 Rollen (`mitarbeiter`, `lohn`). Die Gleichheit KV = Objekt = Hash für **alle 16 Rollen** und für **jede Dateiart** (normal, Lohn, Gesundheit, `foto:`, `foto:d:`, `demo:`) belegt heute kein Test.

## 2. Plan (FRAGE an den Koordinator, gebaut wird erst nach dem OK)

### 2.1 Bucket und Pfadschema

- **Unverändert `kv-dateien`.** Der Objektname ist der KV-Schlüssel (`file:<id>`, `foto:<id>`, `foto:d:<email>`, `demo:…`). Dadurch urteilt die Policy über den Namen mit derselben Funktion wie der KV.
- **Sicherungen** liegen unter `sicherung/w4/<lauf>/<key>`. Authenticated kann sie nicht lesen.
- Neue Buckets: **keine**. Angelegt wird ein Bucket nur durch den Deploy-Agenten mit OK; `kv-dateien` existiert auf Staging bereits.

### 2.2 RLS je Rolle, exakt wie heute

- Die Policies bleiben, wie sie sind. Sie lockern nichts und verschärfen nichts.
- Neu ist **nur eine Bank** (PGlite mit Storage-Double): 16 Rollen × 6 Dateiarten × {lesen, einfügen, ändern, löschen}. Sie verlangt `KV = Objekt = Hash` und `DELETE = nein` für alle. Außerdem bekommt anon nichts, und `sicherung/…` ist für alle 16 Rollen unlesbar.
- Bei Drift wird die Bank rot. Liefert sie schon beim ersten Lauf eine Abweichung, ist das ein Befund. Dann stelle ich eine FRAGE und repariere nicht stillschweigend.

### 2.3 Signierte URLs statt öffentlich

- Der Bucket ist privat.
- Die URLs werden per `createSignedUrls` im Stapel erzeugt, gelten 600 s und liegen nur im Speicher des Tabs.
- Signieren setzt die SELECT-Policy voraus.
- Eine Bank belegt, dass ohne Leserecht keine URL entsteht.

### 2.4 Migration der Bestände

- **Skript:** `dateien-uebernahme.mjs` bleibt.
  - idempotent
  - Hash je Datei
  - zurücklesen und vergleichen
  - Journal
  - Sicherung vor dem Überschreiben
  - Rollback
  - schreibt nie `app_state`
- **Neu:**
  - **Trockenlauf gegen PGlite mit Storage-Double:** voller Lauf, Wiederholung, `--pruefen`, Rollback, Parität alt ↔ neu.
  - **Read-only-Paritätsfunktion** `kv_dateien_paritaet()` (nur service_role) im Bereich `20261030360000–369999`. Sie zählt je Familie: KV-Zeilen, Stand-Zeilen, `stand.sha256 ≠ sha256(KV)` und Stand-Waisen. Mit ihr kann der Deploy-Agent die Parität serverseitig belegen.
- **Rückweg:**
  - `read_from.dateien = kv` wirkt sofort.
  - Der KV bleibt Quelle und wird nicht geleert.
  - `--rollback --lauf` nimmt Objekte zurück.
  - Gelöscht wird nichts.

### 2.5 Doppelschreiben und Leseschalter

- **`dual`:** Der KV wird zuerst geschrieben und ist die Quelle, danach wird das Objekt abgelegt. Schlägt das Ablegen fehl, wird es nachgeholt.
- **`storage`:** Gelesen wird das Objekt nur bei passendem Hash, sonst der KV, Schlüssel für Schlüssel.
- **Je Domäne (neu, hinter dem Schalter, Standard AUS):** `read_from.dateien` darf zusätzlich ein Objekt sein, z. B. `{ "file": "dual", "foto": "storage" }` (Variante a). Ein unbekannter Wert bedeutet `kv`, und der heutige String-Wert gilt weiter.
- **Domäne eines Schlüssels:** Sie ist am Schlüssel **nicht ablesbar**. Die meisten IDs sind zufällig (`saveFile(id|dateiId|fileId …)` mit `uid()`); nur Tests und Demos tragen Präfixe. Es gibt zwei Wege:
  - **(a)** ein Schalter für `file:` und ein eigener für `foto:`;
  - **(b)** eine Zuordnungstabelle `kv_dateien_domaene(key, domaene)`. Das Übernahmeskript füllt sie aus den verweisenden Datensätzen, so wie `app_state_datei_urteil` heute `state:lohn` und `state:antraege` durchsucht. Unbekanntes kommt nach `standard`. Neue Uploads hätten dann aber zunächst keine Domäne.
- **Inhaber-OK:** Jeder Schalter bekommt in der Deploy-Sitzung ein eigenes OK des Inhabers.

### 2.6 Code auf diesem Zweig (Punkt 3, nach dem OK)

1. **Bänke, zuerst rot:**
   - Rechte-Matrix für 16 Rollen
   - Parität
   - Rückweg
   - Trockenlauf des Übernahmeskripts auf PGlite
   - Domänen-Schalter
2. **Adapter:** `dateienModusAus` lernt die Objektform (`file`/`foto`, nach Entscheid zu Frage 3). Standard und heutiges Verhalten bleiben unverändert.
3. **Migration** `20261030360000_ext28_dateien_paritaet.sql` (S1: `20261031010000`):
   - wiederholbar
   - nur lesend
   - nur service_role
   - Manifest gepflegt
4. **Abschluss:** `npm run test:db`, Manifest und volle Suite grün. Zeilen von `App.jsx` / `styles.js` / `roles.js` unverändert.

### 2.7 Fragen an den Koordinator

1. **Bestehenden W4-Weg weiterführen** statt neu bauen? *Empfehlung: ja.*
2. **Format im Bucket:** JSON byte-gleich zum KV (Hash direkt vergleichbar, Rückweg trivial) oder echte Binärdateien mit MIME-Typ (etwa 25 % kleiner, URL direkt öffnbar, aber ein zweiter Hash und ein neuer Leseweg)? *Empfehlung: in Teil 1 JSON; Binärdateien erst zusammen mit dem Zeiger-Schritt.*
3. **Leseschalter je Domäne:** (a) `file:` und `foto:` getrennt, oder (b) eine Zuordnungstabelle aus den verweisenden Datensätzen (§2.5)? *Empfehlung: (a). Der Hash-Fallback macht jeden Schlüssel einzeln sicher, und (b) bringt für neue Uploads eine Unschärfe, die (a) nicht hat.*
4. **KV-Bytes durch Zeiger ersetzen** (W4 Schritt 8): Das liegt außerhalb von EXT-28, weil nichts gelöscht wird. Bestätigen?
5. **Inline-Unterschriften in `state:dokumente`:** in Teil 2 (Domäne dokumente) mitnehmen oder lassen?
6. **P3-Tabelle `dateien` und Bucket-Name `dateien`:** unangetastet lassen? *Empfehlung: ja.*

## 3. Gebaut (nach dem OK des Koordinators, #36 Kommentar 6478104086)

Entscheide des Koordinators:
- den W4-Weg weiterführen;
- in Teil 1 JSON, byte-gleich zum KV;
- Variante (a), also zwei Schalter `file` und `foto`;
- keine Zeiger;
- Inline-Unterschriften kommen in Teil 2.

| Baustein | Datei | Bank |
|---|---|---|
| Paritätsfunktion `kv_dateien_paritaet()`: nur lesend, nur service_role, gibt nur Zähler aus | `supabase/migrations/20261031010000_ext28_dateien_paritaet.sql` (vormals `20261030360000`); Manifest `ausstehend.20261031010000` | `src/__tests__/ext28/dateien-rechte-16-pglite.test.js` ② |
| Rechte-Matrix 16 Rollen × 6 Dateiarten × 4 Operationen: Objekt = KV-Zeile, Hash = KV-Lesen, kein DELETE, `sicherung/` unlesbar, anon nichts, Mutationsprobe | (Bank) | `dateien-rechte-16-pglite` ① |
| Übernahme gegen PGlite: Trockenlauf, `--erwartet`, Ablegen, zweiter Lauf leer, `--pruefen`, Rollback; KV-Abdruck vorher = nachher | (Bank, Skript unverändert) | `dateien-rechte-16-pglite` ③ |
| Schalter `read_from.dateien_file` / `dateien_foto` (kv/dual/storage) | `src/lib/dateienSpeicher.js` (`dateiFamilie`, `dateienModusAus(konfig, familie)`, Modus je Schlüssel), `src/data/backendFlag.js` (`dateienModus(key)`, nur Dateiende), `supabase/functions/konfig/index.ts` (`DATEI_SCHALTER`) | `src/__tests__/ext28/dateien-schalter.test.js` |
| Rückweg: Familie auf `kv` → KV sofort, kein Storage-Netz, KV nie verändert | (Adapter) | `dateien-schalter` „Rückweg“ |
| Messung `dokumente_anteile`: Bytes von `state:dokumente`, Zahl und Bytes der `"bild":"data:…"`. `messung.mjs` startet beim Import nicht mehr | `scripts/w4-storage/messung.mjs` | `src/__tests__/ext28/messung-dokumente-pglite.test.js` |

**Vorrang der Schalter:** `dateien_<familie>` (wenn gültig) → `dateien` → `kv`. Ohne Familie gilt die Antwort von gestern. Solange keiner der neuen Schalter gesetzt ist, verhält sich die App unverändert.

**Neuer Aufruf für den Deploy-Agenten, nur lesend** (mit dem Feld `dokumente_anteile`, von diesem Zweig):

```
node scripts/w4-storage/messung.mjs --ref uvtruhrykxkvjutbzkup --rollen > w4-messung-prod.json   # nicht committen
```

### Befund EXT28-B1: Beim Schreiben ist der Bucket für den Mitarbeiter weiter als der KV

Der erste Lauf der Rechte-Bank ergab: Für **den Mitarbeiter** stimmen 7 Zellen nicht.

| Dateiart | Operation | KV | Objekt |
|---|---|---|---|
| normal | ändern | nein | ja |
| lohn | ändern | nein | ja |
| foto | einfügen | nein | ja |
| foto | ändern | nein | ja |
| foto:d | einfügen | nein | ja |
| foto:d | ändern | nein | ja |
| demo | ändern | nein | ja |

Alle anderen 15 Rollen sowie Lesen und Löschen stimmen überall.

**Ursache:**
- Die MA-Garde ist der **Trigger** `trg_15_app_state_ma_eigene` (`20261027035900`). Mit ihm schreibt der MA nur seine eigenen Dateien (`app_state_ma_dateiautor`) und kein fremdes Foto.
- Die Bucket-Policy fragt aber nur `app_state_schreibbar` ab (`kv_dateien_schreibbar`, `20261027030000`). Diese Funktion kennt die Garde nicht.

**Folgen:**
- Im Modus `storage` wird ein überschriebenes Objekt **nicht** ausgeliefert, weil sein Hash nicht mit `kv_dateien_stand` übereinstimmt. Die App liest dann den KV.
- Ein MA könnte über REST aber fremde Objekte überschreiben und den Bucket füllen (bis 8 MB je Objekt). Damit fällt der Lesepfad für diese Schlüssel auf den KV zurück.
- Exakt im Sinne von „Policies = heutige Rechte“ ist das nicht.

**Nicht repariert, FRAGE an den Koordinator.** Die Bank hält die Abweichung genau so fest und hat dazu ein `it.fails`, das rot wird, sobald die Abweichung behoben ist.

**Vorschlag:** `kv_dateien_schreibbar` übernimmt für `app_state_ma_sitzung()` dieselbe Dateiregel wie die Garde:
- `file:`: nur als `app_state_ma_dateiautor` oder als neue Datei;
- `foto:`: nur das eigene Foto.

Das wäre eine Migration im Bereich 3600xx. Lockern würde sie nichts, sie würde nur angleichen.

## 4. Skizze: Binärdateien mit Zeiger (nach EXT-28, eigenes OK des Inhabers)

Ziel: Base64 fällt weg, der Browser kann cachen, die Last sinkt.

1. **Bucket `dateien-bin`:**
   - privat;
   - MIME-Liste `application/pdf`, `image/jpeg`, `image/png`, `image/svg+xml`, `text/plain`;
   - 10 MB je Objekt.
2. **Pfad:** `<sha256>` (inhaltsadressiert). Gleiche Bytes ergeben ein Objekt, eine signierte URL ist cachebar, und es gibt nie ein Überschreiben.
3. **Rechte:** Ein Objekt hat keinen eigenen Namen, die Rechte hängen am Schlüssel.
   - Die Tabelle `datei_bin(key, sha256, mime, bytes)` hält `file:<id>` → `sha256`. Ihre RLS ist `kv_dateien_lesbar(key)`.
   - Die Policy auf `storage.objects` (SELECT) gilt nur, wenn ein lesbarer Schlüssel auf diesen Hash zeigt.
4. **Schreiben:**
   - Die Bytes kommen aus der Data-URL des Clients, dekodiert.
   - Abgelegt wird unter dem Hash, danach folgt die Zeile `datei_bin`.
   - Der KV-Wert bleibt in der Übergangszeit vollständig, danach wird er zum Zeiger `{name,type,sha256,bytes,bin:true}` (Inhaber-OK, weil KV-Bytes entfernt werden).
5. **Lesen:**
   - `getFile` liefert `{name,type,url}` statt `data`.
   - Wo eine Data-URL gebraucht wird (PDF-Erzeugung, OCR, Druck), holt `fetch(url)` sie als Blob.
   - Das sind die 25 Leser aus §1.2, die einzeln umzustellen sind. Das ist der eigentliche Aufwand.
6. **Rückweg:** Zeiger + Objekt → Data-URL ist deterministisch. Ein Skript kann jeden KV-Wert wiederherstellen; die Prüfsumme je Datei ist der Hash.
7. **Gewinn:**
   - ein Drittel weniger Bytes;
   - kein JSON-Parse großer Strings;
   - `<img src>`/`<iframe>` direkt;
   - Cache über die gesamte Laufzeit einer URL.

## 5. D2 vorbereitet: ein Dokument statt des Katalogs (nach 3.5.5, Inhaber-OK)

Koordinator (#20 6479209610, 6480827831): D2 erst nach 3.5.5. Auf diesem Zweig wird es nur vorbereitet. Nichts ist eingeschaltet, nichts eingespielt.

- **Migration `20261030360200_ext28_dokument_lesen.sql` (S1: `20261031010100`):** `dokument_lesen(p_id, p_demo)` → `{da, dokument, version, quelle}`.
  - Das Recht ist das des KV: `app_state_lesbar`, sonst die eigene Teilsicht `app_state_eigen_lesen`, sonst nichts.
  - Gelesen wird aus `ausgangsdokumente.daten`, wenn `kv_spiegel_an('dokumente')` und die Fiche dort liegt; sonst aus dem KV. Es gilt die erste Fiche mit der gesuchten ID.
  - STABLE, nur lesend, anon bekommt nichts. Manifest: `ausstehend.20261031010100` (vormals `20261030360200`).
- **Bank `src/__tests__/ext28/dokument-lesen-16-pglite.test.js`:** Für 16 Rollen × jede Fiche (plus eine unbekannte ID) ist das Ergebnis gleich der heutigen KV-Lesung bzw. Teilsicht, mit gleicher Version. Das gilt mit und ohne Spiegel; fehlt eine Fiche im Spiegel, liest die Funktion aus dem KV. Außerdem geprüft: `demo:`, leere ID, anon, keine Schreibung. Ohne Migration: EXIT=1 (21 rot), mit Migration: EXIT=0 (21/21).
- **Offen, nach Abstimmung mit EXT-27 (#35 6481201037, Kopf-Whitelist H5 a):** das Client-Modul „ein Dokument beim Öffnen“ hinter `read_from["kvs:dokumente"]` (Standard `kv`). In `dual` vergleicht es mit dem Katalog. `App.jsx` bleibt zeilenneutral.

## 6. S1 auf Staging: Retest `dual` und Plan S2 (foto) (29.10.2026, K3-STORAGE, #36 6489932017)

Staging steht auf `5fd0f8774` (#36 6490118279): Migrationen eingespielt, Parität `file` 219/219, `foto` 2/2, kein Schalter. Der Schalter `read_from.dateien_file = dual` kommt erst nach dem Inhaber-OK in der Deploy-Sitzung.

### 6.1 Retest-Skript `scripts/w4-storage/retest-dual.mjs`

Für den Deploy-Agenten, nur gegen Staging: Erlaubnisliste `ERLAUBTE_REFS = [Staging]`, jede andere Ref (auch Prod) bricht mit EXIT 2 ab (Koordinator #36 6490356555). Es fährt für 16 Rollen den **echten Weg der Anwendung** (`dateienAnbinden` auf einem minimalen `app_state`-Magazin, das wie `src/supabase.js` schreibt: insert Version 1, update Version+1):

| Schritt | Prüfung |
|---|---|
| schreiben1 / schreiben2 | `file:retest-dual-<rolle>` zweimal setzen. Nach jeder angenommenen Schreibung: Objekt im Bucket vorhanden (für dieses Konto), `sha256(Objekt) = sha256(KV) = kv_dateien_stand.sha256` → **KV = Objekt = Hash** |
| Rechte | Eine am KV verweigerte Schreibung muss auch am Bucket verweigert werden (direkte Sonde). Grün ist die **Gleichheit**, nicht der Erfolg |
| lesen | `get` und `getViele` über die Hülle im gewünschten Modus liefern den geschriebenen Wert |
| löschen | `remove` auf dem Objekt: **nein** für alle, das Objekt bleibt |
| Rückweg | dieselbe Hülle im Modus `kv`: gleicher Wert, **0** Storage-Aufrufe (Hüllenzähler und Bucket-Zähler) |
| Abschluss | Schlüssel per Anwendungsweg auf `null` (`set null`), Stand-Hash null; das Objekt wird nie gelöscht (`--behalten` lässt alles stehen) |

- Aufruf: `node scripts/w4-storage/retest-dual.mjs --ref sbiwnyrmfroabvnbjslj` (Standard `--modus dual --familie file`), Rückweg `--modus kv`, später `--modus storage`, S2 `--familie foto`. Konten aus `.env.staging.users` (gitignoriert, `scripts/staging-konten.mjs`), anon-Schlüssel aus `SUPABASE_ANON_KEY`. Ausgabe: Rollen, Zähler, ja/nein, kurze Hashes; `--json`. EXIT 0 = alle Rollen grün.
- Die Schlüssel sind seine eigenen (`retest-dual-`): 16 kleine Zeilen, je Lauf überschrieben; keine Bestandsdaten. Eine auf null gesetzte Zeile zählt auf beiden Seiten als „neue Datei“ (Trigger `v_alt_text is null`, B1 `value is null → true`).
- Bank `src/__tests__/ext28/retest-dual-16-pglite.test.js` (PGlite, echte Policies, B1, Storage-Double): ① 16 Rollen grün in `dual`, B1-Fall (MA schreibt eigene neue Datei, fremde mit Inhalt beidseitig verweigert), ② `kv` ohne Bucket-Berührung, ③ Mutationen (Bucket-Panne, falscher Objekt-Hash, DELETE möglich, Bucket nimmt an was KV verweigert) → rot, ④ Kontendatei, Prod-Sperre, keine Geheimnisse in der Ausgabe.

### 6.2 Plan S2: `foto`

Bestand (Prod 28.10.): `foto:` 8 (0,23 MB), `foto:d:` 2 (0,03 MB); Staging `foto` 2/2. Zwei Familien unter `foto:` (`lib/backup.js:828`): Mitarbeiterfotos `foto:<ma.id>` und Dispo-Avatare `foto:<dpAvatarId(email)>`; beide gehen per `sSet` durch `supabaseSpeicher` und damit durch die Hülle (`App.jsx:17778`, `:21645`). Gelesen wird je Porträt, im Los (`lib/fotoLader.js`, WP3: 126 GET `foto:<id>` im Ruhezustand). Der Gewinn in Bytes ist klein; der Sinn ist die Gleichbehandlung beider Familien vor dem Lesemodus `storage`.

1. **Vorbedingung:** `dateien_file = dual` auf Staging grün (Retest), dann Prod `dual` mit Inhaber-OK. Nichts an `foto` vor diesem Schritt.
2. **Messung** (Deploy-Agent, nur lesend): `messung.mjs --rollen` und `kv_dateien_paritaet()`: Familie `foto` mit `ohne_objekt = 0`, `abweichend = 0`. Fehlt ein Objekt, läuft `dateien-uebernahme.mjs` (Trockenlauf, dann `--ja --erwartet N`), Rückweg `--rollback`.
3. **Staging:** `read_from.dateien_foto = dual` (Inhaber-OK) → `retest-dual.mjs --familie foto` (Schlüssel `foto:retest-dual-<rolle>`, JSON-String wie die App). Erwartung: Dispo-Rollen schreiben, der Mitarbeiter wird beidseitig verweigert (nur das eigene Foto, `app_state_ma_schluessel_eigen`); sein eigener Weg ist in `r355/dateien-b1-rechte-16-pglite` ② belegt und wird auf Staging nicht nachgestellt (es würde ein echtes Foto überschreiben).
4. **Prod:** `dateien_foto = dual` mit Inhaber-OK, danach Parität je Familie 0 Abweichungen.
5. **Lesemodus `storage`,** erst `file`, dann `foto`, je Staging → `retest-dual.mjs --modus storage` → Boot-Messung (`scripts/r355/boot-zeit.mjs`, `warm-zeit.mjs`) vorher/nachher → Inhaber-OK → Prod. Für `foto` ist die Boot-Messung die Schranke: im Modus `storage` kostet jedes Porträt eine signierte URL im Los plus einen Abruf; wird der Boot langsamer, bleibt `foto` auf `dual` oder `kv`.
6. **Rückweg jederzeit:** die Familie auf `kv`; der KV bleibt in jedem Schritt die Quelle, nichts wird gelöscht, keine Zeiger.
7. Danach Domäne **dokumente (D2)**, §5.

### 6.3 Befund „veraltetes Objekt nach Überschreiben“ (Deploy-Agent 6490567720, Auftrag 6490580620)

**Beobachtung auf Staging (Retest `dual`):** Nach `schreiben2` lieferte `download` den vorigen Wert (3/16, dann 8/16 Rollen, wechselnd); KV und Stand trugen die neue Empreinte.

**Ursache, belegt mit `scripts/w4-storage/cache-sonde.mjs`** (nur Staging, nur der eigene Schlüssel `file:retest-dual-sonde`; Ablage wie die App per storage-js: `cache-control: max-age=3600`, `x-upsert`):

| Lesepfad nach dem Überschreiben | Ergebnis (6 Lesungen à 300 ms) |
|---|---|
| `GET /object/<bucket>/<key>` (= `download()`), gleiche URL | 6× **alt**, `cf-cache-status: HIT`, auch Minuten später und über mehrere Überschreibungen hinweg |
| signierte URL, gleicher Token | 6× **alt**, HIT, `age` 2–10 s |
| signierte URL + `cacheNonce` | 6× **alt**, HIT: der Cache-Schlüssel ist der Token, nicht die Query |
| **neue signierte URL** (neuer Token) | **frisch**, MISS |
| `download` + `cacheNonce=<sha>` (storage-js 2.110) | **frisch**, MISS, danach HIT unter dem Nonce |
| `/object/info` (Ursprung, eTag = md5 des Inhalts) | **immer richtig**, sofort nach jeder Schreibung |
| Ablage mit `cacheControl=60` | ändert am Sofortverhalten nichts |

Der Ursprung ist also korrekt; der Supabase-CDN hält das Objekt unter seiner URL (Token) und die Invalidierung greift nicht sofort (Doku: „bis zu 60 Sekunden“; beobachtet länger für den `download`-Pfad). `kv_dateien_paritaet()` liest keine Objektbytes und kann das nicht sehen.

**Fix im Lesepfad der App (`src/lib/dateienSpeicher.js`, `urlsFuer`):** Eine signierte URL gilt für **eine** Empreinte. Trägt `kv_dateien_stand` für den Schlüssel eine andere sha256 als die, für die die URL signiert wurde, wird neu signiert: neuer Token → MISS → Ursprung. Schon abgelegte Objekte brauchen nichts; beim nächsten Schreiben ändert sich die Empreinte und damit der Token. Das eigene Schreiben löschte die URL schon in 3.5.5 (`ablegen`). Die Empreinten-Wache (Hash ≠ Stand → KV) bleibt als letzte Sicherung. In `kv` und `dual` ändert sich nichts (Bank `standard-aus-355` weiter grün); nur in `storage` und nur, wenn ein **anderer** Client den Schlüssel geändert hat, kommt eine zusätzliche Signatur statt eines KV-Rückfalls.

**Skripte:** `retest-dual.mjs` liest das Objekt jetzt am Ursprung: `download` mit `cacheNonce=<sha des KV>` (Inhalt) **und** `/object/info` (eTag = md5), beides muss stimmen; ohne Wiederholschleife. `dateien-uebernahme.mjs` liest mit `cacheNonce=<erwartete sha>` (Planung und Relecture nach dem Ablegen), sonst hielte `--pruefen` überschriebene Objekte für veraltet.

**Bänke:** `ext28/dateien-storage-cdn-frisch` (CDN-Double, das die Sonde nachbildet; 3.5.5 per `git show` gegen S1): ① 3.5.5 fällt nach fremder Überschreibung auf den KV zurück (`ausKv` 1, nichts aus dem Bucket), ② S1 signiert neu und liest den Bucket (`ausKv` 0), ③ eigenes Schreiben unverändert, ④ ein CDN, der selbst unter neuem Token lügt → KV, nie alter Inhalt, ⑤ keine Neusignatur ohne Empreinten-Wechsel. `ext28/retest-dual-16-pglite`: der alte Lesepfad (`download` ohne Nonce) macht `schreiben2` rot, der Ursprungspfad grün; Ursprung (eTag) je Schreibung gleich.

### 6.4 Prod-Weg S1, Checkliste (Koordinator 6491236017; jeder Schritt nur durch den Deploy-Agenten, Schalter nur mit Inhaber-OK in der Deploy-Sitzung)

Staging-Stand: Build `c845f8548`, Retest `dual` 16/16 im ersten Lauf, Rückweg `kv` 16/16 mit 0 Storage-Aufrufen, Parität file 236/236, foto 2/2 (6491236017).

| # | Schritt | Womit | Erwartung / Beleg |
|---|---|---|---|
| 0 | Vorher messen (nur lesend) | `node scripts/w4-storage/messung.mjs --ref <prod> --rollen`; `select public.kv_dateien_paritaet()` (service_role) | Zahlen festhalten: Familien, Bucket-Objekte, `stand_abgleich`, Lesematrix der Rollen; `read_from.dateien` = `dual` (Prod-Stand 28.10.) |
| 1 | Migrationen | `20261031010000_ext28_dateien_paritaet.sql`, `20261031010100_ext28_dokument_lesen.sql` (nach `…400100`), wie üblich eingespielt und relu | `kv_dateien_paritaet()` nur service_role; `dokument_lesen` authenticated + service_role, nicht anon; `node scripts/db-manifest.mjs vergleich --live` 0 Abweichungen |
| 2 | Edge-Funktion `konfig` | `npx supabase functions deploy konfig --project-ref <prod>` (Stand `c845f8548`) | `{action:"lesen"}` liefert die Karte; `{action:"setzen", domain:"dateien_file", wert:"x"}` → 400 (Domäne bekannt, Wert verweigert) |
| 3 | Frontend | `npm run deploy` (build, `deploy-guard.mjs produktion`, wrangler) auf `c845f8548` | neuer Index-Hash; 3.5.5-Assets bleiben liegen und antworten 200; ohne Schalter byte-gleiches Verhalten (Bank `standard-aus-355`) |
| 4 | Parität vor dem Schalter | `kv_dateien_paritaet()` | je Familie `abweichend = ohne_stand = ohne_objekt = stand_waisen = objekte_ohne_kv = 0`; fehlt ein Objekt: `dateien-uebernahme.mjs` Trockenlauf → `--ja --erwartet N` (Rückweg `--rollback --lauf <id> --ja`) |
| 5 | **Inhaber-OK** | in der Deploy-Sitzung | wörtlich für `read_from.dateien_file = dual` |
| 6 | Schalter | `konfig` `{action:"setzen", domain:"dateien_file", wert:"dual"}` | `lesen` zeigt `dateien_file = dual`; `dateien` bleibt wie es ist |
| 7 | Nachher | Boot-Stichprobe (Dispo + MA, 0× 42501, 0 pageerror); `kv_dateien_paritaet()`; `messung.mjs --rollen` | Parität weiter 0 Abweichungen; Objekte wachsen mit den Schreibungen; Lesematrix unverändert (dual liest den KV) |
| 8 | Rückweg | `konfig` `{action:"setzen", domain:"dateien_file", wert:"kv"}` | sofort wirksam, kein Deploy; der KV war nie etwas anderes als die Quelle; Objekte bleiben (nichts löschen) |

Der Retest `retest-dual.mjs` läuft **nicht** auf Prod (Erlaubnisliste Staging): Der Prod-Beleg sind Parität, Boot-Stichprobe und Lesematrix. Danach `storage` für `file` (Staging zuerst, `--modus storage`, Boot-Messung), dann S2 (`foto`, §6.2).


### 6.5 Lesemodus `storage` für `file` (S2 §6.2 Schritt 5, K3-STORAGE 29.10.2026, #20 6492572997)

Vorbedingung: `read_from.dateien_file = dual` auf Staging grün (Retest 16/16, Parität `file` 0 Abweichungen). `foto` bleibt, wie es ist.

**Was der Retest im Modus `storage` jetzt zusätzlich verlangt** (`scripts/w4-storage/retest-dual.mjs --modus storage`):
- Die Lesung kommt **aus dem Bucket**: `ausBucket ≥ 1` und `ausKv = 0`. Ein stiller Rückfall auf den KV wäre sonst grün, ohne etwas zu belegen.
- Ein **zweites Gerät** (eigener URL-Cache) liest nach jeder Schreibung des ersten den neuen Inhalt, ebenfalls aus dem Bucket (`ausBucket = 2`, `ausKv = 0`, zwei Signaturen). Das ist genau der CDN-Fall aus §6.3 gegen den echten Staging-CDN.
- Der Modus `--modus` gilt nur für die Hülle im Skript. **Der Server-Schalter wird nicht berührt**, der Retest kann also vor dem Umschalten laufen.

**Ablauf für den Deploy-Agenten**

| # | Schritt | Befehl | Erwartung |
|---|---|---|---|
| 1 | Retest Staging, ohne Schalter | `node scripts/w4-storage/retest-dual.mjs --ref sbiwnyrmfroabvnbjslj --modus storage --konten .env.staging.users` | EXIT 0, 16/16; je schreibender Rolle `fremd` gleich/gleich, `ausKv` 0; Rückweg `kv` mit 0 Storage-Aufrufen |
| 2 | Boot-Messung, lokal | `node scripts/r355/boot-zeit.mjs --rollen master,mitarbeiter --geraete desktop,390 --laeufe 5 --dateien-file dual` und dasselbe mit `--dateien-file storage`; Warmstart `node scripts/r355/warm-zeit.mjs --rollen mitarbeiter,master --geraete 390 --laeufe 5 --dateien-file dual` bzw. `storage` | **Schranke:** gleiche Zahl Supabase-Anfragen, `datei_n` = 0 in beiden Modi, Median „bedienbar“ in `storage` nicht über `dual` hinaus (im Rauschen der Läufe); alle ≤ 5000 ms |
| 3 | Inhaber-OK | in der Deploy-Sitzung | wörtlich für `read_from.dateien_file = storage` auf Staging |
| 4 | Schalter Staging | `konfig` `{action:"setzen", domain:"dateien_file", wert:"storage"}` | `lesen` zeigt `dateien_file = storage` |
| 5 | Nachher Staging | Retest Schritt 1 erneut; Boot-Stichprobe (Dispo + MA, 0× 42501, 0 pageerror); eine Datei öffnen (Tankbeleg, Dokument-PDF) | wie Schritt 1; `kv_dateien_paritaet()` weiter 0 Abweichungen |
| 6 | Prod | Inhaber-OK, dann Schalter wie Schritt 4 mit der Prod-Ref | Parität 0; Boot-Stichprobe |
| 7 | Rückweg jederzeit | `konfig` `{action:"setzen", domain:"dateien_file", wert:"dual"}` (oder `kv`) | sofort wirksam; der KV bleibt die Quelle, nichts wird gelöscht |

**Warum der Boot nicht langsamer wird:** Bis „bedienbar“ liest die App keinen `file:`-Schlüssel. Belegt ist das zweifach:
- **Gemessen:** Die Boot-Bank zählt `datei_n` (Anfragen an `file:`, `kv_dateien_stand` und `/storage/v1/` bis „bedienbar“). In beiden Modi ist der Wert 0, bei gleicher Zahl Supabase-Anfragen.
- **Im Code:** Anschläge (`MaAnschlaege`, `SchwarzesBrett`) und Glocke (`NotificationCenter`) lesen die Datei erst beim Klick. Vorschaubilder laden nur Material (`MaterialMaBereich`) und LN-Postfach (`LnPostfach`), und zwar erst beim Öffnen dieser Ansichten.

**Messung 29.10.2026 (Boot-Bank, lokal, Median aus 5 je Lauf, zwei Läufe je Modus abwechselnd):**

| Kaltstart „bedienbar“ (ms) | dual | storage | Δ |
|---|---|---|---|
| master desktop | 3617 / 3705 | 3662 / 3620 | −20 |
| mitarbeiter desktop | 3609 / 3587 | 3596 / 3594 | −3 |
| master 390 | 3524 / 3581 | 3648 / 3519 | +31 |
| mitarbeiter 390 | 4271 / 4293 | 4308 / 4215 | −20 |

| Warmstart 390 „bedienbar“ (ms) | kv | storage | Δ |
|---|---|---|---|
| mitarbeiter sw | 2419 / 2379 | 2389 / 2452 | +22 |
| mitarbeiter http | 2437 / 2367 | 2518 / 2509 | +112 |
| master sw | 2409 / 2331 | 2384 / 2504 | +74 |
| master http | 2396 / 2443 | 2485 / 2386 | +16 |

In allen Läufen: gleiche Zahl Supabase-Anfragen und KB je Rolle, `datei_n` = 0 (96 Kalt-, 80 Warm-Datensätze), 0 Fehler, alle Warm-Mediane ≤ 3000 ms. Die Streuung zweier Läufe **desselben** Modus reicht bis 120 ms; alle Δ liegen darin. Bis „bedienbar“ läuft in beiden Modi derselbe Code (kein `file:`-Zugriff), ein echter Unterschied ist daher nicht zu erwarten. Ein erster Lauf mit parallel laufenden Bänken (master desktop +659 ms) ist verworfen. Empfehlung: Schritt 2 auf ruhiger Maschine wiederholen.

Im Modus `storage` ändert sich nur das Öffnen einer Datei: eine Abfrage `kv_dateien_stand` und eine Signatur je Los (16 ms) statt einer KV-Zeile, danach der Abruf vom CDN. Ansichten mit vielen Vorschaubildern (Material, LN) sind deshalb die Stelle, die nach dem Umschalten in der Stichprobe (Schritt 5) einmal zu öffnen ist.
