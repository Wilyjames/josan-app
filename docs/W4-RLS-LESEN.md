# W4 · RLS-Lesen — wer liest welche Personendaten (27.10.2026)

Auftrag des Inhabers: Personenbezogene Daten, die heute **jeder** angemeldete Account lesen kann, sollen eingeschränkt werden: eventlog, Verwaltung, Notation, Fuhrpark, Kraftstoff-Anfragen. Dazu kommt der Zusatzfund des Deploy-Agenten: die zeitgestempelten `backup:*`.

Branch `fix/w4-rls-lesen` auf Basis `release/3`. Migrationen `20261027040010` bis `040300`.

Bänke:
- `src/__tests__/w4/rls-lesen-pglite.test.js` (Schlüssel × Rolle, mit Rot-Messung vor den Migrationen)
- `src/__tests__/w4/rls-lesen-smoke-pglite.test.js` (echte Repositories je Rolle gegen PGlite-RLS)
- `src/lib/__tests__/w4-kv-eigen-adapter.test.js` (Storage-Adapter)

## 1. Befund (gemessen im Code, nicht vermutet)

- **`app_state_lesbar` endet mit `else true`.** Jede Rolle liest also jeden Schlüssel, der in keiner Regel steht. Scharf waren bisher nur die Lohnschlüssel (`lohn.select` / `lohnsatz.select`), `state:personalakte`, `state:azkkorrektur` und die drei Vollabzüge `backup:*`.
- **Die `_kv_`-Spiegeltabellen** (z. B. `kraftstoff_kv_eintraege`, `notation_kv_eintraege`, `fuhrpark_kv_eintraege`, `chat_kv_nachrichten`, `antraege_kv_eintraege`) lesen über `app_state_lesbar(quelle)`. Sie sind damit genau so offen wie der KV, und jede scharfe Lesematrix-Zeile schützt sie automatisch mit.
- **Die übrigen Zieltabellen der Spiegel sind schon streng:** Fachrecht oder `mitarbeiter_id = eigene_mitarbeiter_id()`. Beispiele: `fahrzeug_*`, `fuehrerscheine`, `kraftstoff_*`, `ma_dokumente`, `urlaub_*`, `stellungnahme*`, `event_log` (`verlauf.select`). Die einzige offene Zieltabelle ist `fahrzeuge` (`true`), siehe §6.
- **Alle 15 Dispo-Rollen lesen alle fünf genannten Schlüssel**, und zwar über Wege, die jede Rolle hat:
  - die Shell: `FuhrparkWaechter`, `KraftstoffWaechter`, `UnterkunftWaechter`, `vwAssistent` / `vwSchale`, `leitstand()` im Menü, Boot-Alarm `dokumentAblaufMelden`;
  - die STATS_BASE-Ansichten: `plan` (PlanEdit: Notation, Fuhrpark/Führerschein, maDokumente/Schulungen für die Plansperre, fuelreq), `postfach` (BaustellenPostfach: Notation, fuelreq), `datencenter`, `dokumentation`, `todos`.

  Eine Fachbereichstrennung zwischen Dispo-Rollen ist deshalb **nicht** ohne Umbau dieser Bildschirme möglich (siehe §7).
- **Der Mitarbeiter (MA) liest jeden der fünf Schlüssel ganz** und filtert erst im Browser:
  - `MaGrosseWarnung` und `KraftstoffBereich` (fuelreq);
  - `MaStellungnahme` (notation);
  - `MaFahrzeugPanel`, der Kraftstoff-Stepper und `tuevSperreVon` (fuhrpark);
  - `vwMaLage`, `MaStunden`, `eigeneUnterweisungen`, `AntragModal` (verwaltung);
  - `RichtigstellungMarke`, Zeiterfassung, Glocke (eventlog).
- **Der MA schreibt drei der Schlüssel per Lesen-Ändern-Schreiben des ganzen Blobs:**
  - fuelreq: `einreichen`, `belegEinreichen`, `belegErgaenzen`, `chatSenden`;
  - notation: `stellungnahmeAntworten`, `puenktlichkeitBuchen` (Check-in);
  - fuhrpark: `protokollAnlegen` (Übernahme/Rückgabe per QR), `panneMelden`, `fahrzeugAnfrageStellen`.

  Den eventlog schreibt jede Sitzung (`logEreignisKv`).
- **Eine verborgene Zeile wirft keinen Fehler.** `sGet` liefert dann den Default, kein 403. Ein Schreiben auf eine unlesbare Zeile wird zur **Kollision**, denn die CAS-Prüfung findet die Zeile nicht. Es wird nichts überschrieben. Daraus folgt die Regel: **Soll-Leser ⊇ alle Schreiber**.
- **Der MA hat kein `drole`.** Die Schreibmatrix schweigt deshalb für ihn, und sein Schreiben fällt auf die Leseregel zurück.

## 2. Was geändert wird

| Migration | Inhalt |
|---|---|
| `040000` | Die Lesematrix lernt drei Dinge: **Familien** (`präfix*`, die längste gewinnt, eine exakte Zeile geht vor), **Alternativen** (`a|b`) aus **benannten Permissions** (keine Rollenlisten; Regel des Inhabers 27.10.2026). Scharfe Zeilen: `backup:*` → `config.write`, `backup:excel-import:latest` → `plan.write`, `backup:vor_monat_oeffnen:latest` → `abschluss.write`. |
| `040100` | **Eigen-Mechanismus**, siehe die Erläuterung unter der Tabelle. |
| `040200` | `verlauf_seite`: Dispo-Rollen sehen weiter alles (wie im KV). Für den MA siehe die Erläuterung unter der Tabelle. Die Prüfung ist `verlauf.alle_lesen`; die Zeile `state:eventlog*` (`verlauf.alle_lesen`) wird **unscharf** angelegt. |
| `040150` | Neue Permissions `kraftstoff.daten_lesen`, `notation.daten_lesen`, `fuhrpark.daten_lesen`, `verwaltung.daten_lesen`, `verlauf.alle_lesen` — vergeben an alle 16 Serverrollen außer `mitarbeiter` (= heutiger Stand). Entzug = eine Zeile in `role_permissions`; die Rolle liest dann nur noch ihren eigenen Teil (Bank ⑨). |
| `040300` | **Scharf:** `state:fuelreq`, `state:notation`, `state:fuhrpark`, `state:verwaltung` → je `<bereich>.daten_lesen`. |
| `040400` | **€ je Person**, siehe die Erläuterung unter der Tabelle. Neue Permissions `lohn.betraege_lesen` (administrator, geschaeftsfuehrung, lohn) und `abschluss.summen_lesen` (alle Serverrollen außer `mitarbeiter`). Alles unscharf. |
| `040500` | **Scharf:** `state:monatsabschluss`, `state:zeitbefunde`, `#lohndateien` → `lohn.betraege_lesen`. |
| `040600` | `verlauf_seite` entfernt `details.abweichungCent`/`satzCentProStunde` ohne `lohn.betraege_lesen`. Neue Permission `lohn.saetze_lesen` (Saat = heutige Leser: administrator, GF, lohn, einsatzleiter, qm). `state:lohnsaetze`, `state:lohnkonditionen` und die Tabelle `lohn_stundensaetze` verlangen sie zusätzlich. `app_state_lesbar` lässt die Lesematrix Lohnschlüssel **verengen** (nie erweitern). Scharf; ändert nichts, bis der Admin die Permission entzieht. |
| `040700` | **Gesundheitsdateien:** `app_state_datei_gesundheit`, Permission `personal.gesundheit_lesen` (administrator, GF, verwaltung, teamleiter, einsatzleiter; nicht qm, Entscheidung 27.10.), Schalter `#gesundheitsdateien` (unscharf). Medizinische Dokumente verlangen zusätzlich `personal.select` (Personalakte). Betroffen sind die AU eines Antrags `typ=krank` (`state:antraege[].fileId`; Eigentümer `maId`, sonst Name) und medizinische Dokumente (`state:personalakte.dokumente[doc].dateiId` → `state:verwaltung.maDokumente[doc]` → Typ `kategorie=medizinisch` oder unbekannt; Eigentümer `mitarbeiterId`). Lesen dürfen nur der eigene MA und Inhaber der Permission. Bucket und `kv_dateien_stand` ziehen mit. |
| `040750` | **app:stammdaten ohne PIN und ohne Personalteil fremder Fichen** (unscharf). `app_state_pfad_ohne` lernt `*fremd`: jede Fiche außer der eigenen (ID oder E-Mail). Regeln: `config.write` → `dispoPin`, `rollen`, `mitarbeiter[*].pin`; `personal.select|mitarbeiter.write` → `geburtstag`, `notfallName`, `notfallTel`, `ausweisNr` fremder Fichen; `lohn.betraege_lesen|personal.select|mitarbeiter.write` → `steuerklasse`, `vertrag`, `urlaubTage` (Leser im Code: Lohn/LohnMonat, Urlaubsverwaltung, Stammdaten — nicht QM, nicht Einsatzleitung); neue Permission `stammdaten.adressen_lesen` (alle Serverrollen außer MA) → `start`, `geo`, `personalnr` (Plan: Distanzen, LNW-Export). Für alle bleiben `id`, `name`, `tel`, `email`, `funktionen`, `sprache`, `setupOk`, `eintritt`, `austritt`, `aktiv`, `gesperrteFunktionen`, `chefTel` (MA braucht Tel/E-Mail der Kollegen: Sakra-Zeile, Chat, Sakra-Kanal). `elbaId` und `ausweisNr` kommen im Client nicht vor; `ausweisNr` ist vorsorglich im Personalteil. Die ganze Zeile liest nur `config.write`. Schreiben setzt Verborgenes vom Server wieder ein; ein PIN entsteht nicht ohne `config.write`. `stammdaten_fichen_lesen` (Tabellenmodus) liefert `pin` nur an `config.write`. |
| `040760` | **Scharf:** `app:stammdaten` (nach dem Client-Release). |
| `040770` | **Anträge, Kraftstoff-€, Schlüssel außerhalb der MA-Welt, dispoprofiles** (unscharf). Mechanik der Eigen-Spec: `ganz_mit` (wer das Recht hat, liest den ganzen Schlüssel minus `ohne`, ohne `teile`-Projektion), `lesen_mit` (ohne das Recht kein Teil), `ohne`-Regeln mit `eigen` (Eigentum per `maId`/`mitarbeiterId`, sonst Name mit gefalteten Leerzeichen) und `wenn` (`typ=krank`), letzte Pfadstelle `!a,b,c` = Positivliste. **fuelreq:** `ganz_mit kraftstoff.daten_lesen`; `betrag` fremder `bewegungen`, `lohnabzuege`, `rueckzahlungen` und fremde Konten (`konten[maId]`: `saldo` u. a.) nur mit `kraftstoff.bearbeiten|lohn.betraege_lesen`; `anfragen`/`transaktionen`/`belege` mit Beträgen bleiben (Plan, Statistik, Datencenter rechnen Kosten je Baustelle). **antraege:** ohne `antraege.daten_lesen` (neu, alle außer MA) ist ein fremder Antrag nur `id, name, maId, typ, art, von, bis, status` (MaPlan/Sakra-Zeiterfassung: `buildAbsences`); Krank-Details (`detail, grund, fileId, fname, auNachgereicht`) fremder Anträge nur mit `personal.gesundheit_lesen`; ohne `personal.gesundheit_lesen` und ohne `lohn.betraege_lesen` liest sich ein fremder Krank-Antrag als `typ: "abwesend"` ohne `art` (Inhaber 27.10; Lohn behält „krank“ für die Entgeltfortzahlung: `lohn/bueroKalender.js:173,183`; Plan zählt `abwesend` als Abwesenheit: `woche.js` `buildAbsences`, `einsatzsteuerung/logic.js`); beim Schreiben kommt der Serverwert zurück; `betrag` nur mit `lohn.betraege_lesen`. **sonstige_antraege:** MA eigene Anträge, Tausch an ihn, eigene Check-ins; Dispo (`ganz_mit antraege.daten_lesen`) alles außer Vorschuss-€ (`betrag`, `abzuege`, `abzug*`) fremder Anträge ohne `lohn.betraege_lesen`. **Lesematrix (neu, je Saat alle außer MA):** `state:finanzen` → `finanzen.daten_lesen`, `state:projekte`/`state:kundenkataloge` → `projekte.daten_lesen`, `state:unterkunft_zahlungen` → `unterkunft.daten_lesen`; `state:antraege`, `state:dispoprofiles` → `config.write`; `state:sonstige_antraege` → `lohn.betraege_lesen`. **dispoprofiles:** `lesen_mit dispo.kollegen_lesen` (neu); `tel`, `geburtstag` fremder Profile nur `config.write`. |
| `040785` | **Vorschuss entscheiden nur mit `antraege.vorschuss_entscheiden`** (neu; Saat administrator, geschaeftsfuehrung, lohn; Inhaber 27.10). `trg_17_app_state_vorschuss` verweigert in `state:sonstige_antraege` jeden Statuswechsel eines Vorschusses nach `genehmigt`/`abgelehnt` und jedes Zurücknehmen (außer `abgezogen`, `entfallen`) ohne das Recht. Client: `zustaendigFuer("vorschuss")` = Geschäftsführung/Lohn, Teamleiter sieht den Antrag ohne € und ohne Knöpfe („zuständig: Geschäftsführung / Lohnbuchhaltung“). |
| `040790` | **Dateien-Register folgt den Datei-Regeln.** `public.dateien` spiegelt jede `file:*` mit Inhalt (`source_key`, `inhalt`); `dateien_select` (eigene oder `dateien.select`) ließ AU, ärztliche und Lohndateien an den KV-Regeln vorbei lesen. Neu zusätzlich: Zeile mit `source_key` nur, wenn `app_state_lesbar(source_key)` (folgt `#lohndateien`, `#gesundheitsdateien`); `au` ohne KV-Quelle nur Autor oder Recht von `#gesundheitsdateien` (wenn scharf). Wirkt sofort für Lohndateien (`040500` scharf), für Gesundheit mit `040800`. |
| `040780` | **Scharf:** die Zeilen aus `040770`; `state:fuelreq` wechselt auf `kraftstoff.bearbeiten|lohn.betraege_lesen` (vorher `kraftstoff.daten_lesen`). |
| `040800` | **Scharf:** `#gesundheitsdateien`. **Release 3.2**, Branch `fix/r32-gesundheit-scharf` (nicht in 3.1). |

**Zu `040100`, Eigen-Mechanismus:**
- `app_state_eigen_spec` beschreibt je Schlüssel die Teile, die Regel „das gehört mir“ und die Schreibrechte.
  - Die Regel „gehört mir“ kennt: Feld = meine ID; Array enthält mich; Verweis auf einen meiner Einträge; Objektschlüssel = meine ID; Name nur als Rückfall, wenn der Eintrag keine ID trägt.
  - Die Schreibrechte kennen: `nein` / `anhaengen` / `eigen`, geschützte Felder, Feldfreigaben für fremde Einträge, erlaubte Werte.
- `app_state_eigen_lesen(key)` liefert die **Projektion** auf die eigenen Einträge, mit der Version der Zeile.
- `app_state_eigen_schreiben(key, wert, version)` **fügt** die vom Bildschirm gebaute Projektion in den Vollwert **ein**:
  - Was der MA nicht sieht, bleibt unverändert.
  - Fremde Einträge ändern sich nur in freigegebenen Feldern.
  - Ein neuer Eintrag muss dem MA gehören.
  - Sonst kommt 42501; bei veralteter Version PT409 (Kollision, die Warteschlange liest neu und spielt nach).
- Identität: `profiles.mitarbeiter_id`, sonst die verknüpfte Fiche, sonst die eindeutige lebende Fiche zum Profilnamen.

**Zu `040400`, € je Person:**
- `app_state_eigen_spec` lernt `ohne`: Pfade (`*` = jeder Objektschlüssel bzw. jedes Array-Element), die entfernt werden, wenn das Konto die genannte Permission nicht hat. Ein Schlüssel ohne `teile` wird ganz gelesen, nur ohne diese Pfade.
- Beim Schreiben (`schreiben: "ganz"`) setzt der Server die entfernten Pfade aus seinem Wert wieder ein. Array-Elemente werden über `id` zugeordnet, sonst über die Position. Ein Bildschirm, der den ganzen Wert zurückschreibt, löscht also keine Beträge und kann auch keine setzen. Zusätzlich muss die Schreibmatrix zustimmen (schweigt sie, gilt wie vorher: erlaubt).
- `state:monatsabschluss`: Ohne `lohn.betraege_lesen` fehlen `schnappschuss.lohn.jeMitarbeiter[].{brutto, abzuege, auszahlung}`. Ohne `abschluss.summen_lesen` (betrifft nur den MA) fehlen außerdem die Monatssummen und `rentabilitaet`. Status, Stunden (`netMin`) und Verlauf bleiben für alle. Geschrieben wird nur über die Zeile (`abschluss.write`).
- `state:zeitbefunde`: Ohne `lohn.betraege_lesen` fehlen `korrekturen[].{satzCentProStunde, abweichungCent}`. Minuten, Quellen und Notizen bleiben.
- Dateien (`app_state_datei_urteil`, Schalter und Permission: Zeile `#lohndateien`):
  - Ein `file:`, das in `state:lohn` genannt ist (Lohnabrechnung), lesen nur Inhaber der Permission und der eigene MA.
  - Ein `file:` des archivierten Lohnbuchs (`state:dokumentationen`, `abteilungId = lohn`, nicht `ohneBetraege`) lesen nur Inhaber der Permission.
  - Alle anderen Dateien bleiben unverändert.
- Das Echtzeit-Signal (`app_state_signal`) eines Schlüssels mit Eigen-Spezifikation bleibt für alle sichtbar; es trägt nur den Schlüssel. Das behebt auch den früheren Punkt „keine Echtzeit für den MA“.
- Die Tabelle `zeitbefunde` verlangt zusätzlich `lohn.betraege_lesen` (heute liest sie kein Bildschirm).

**Zu `040200`, MA-Regel in `verlauf_seite`:** Der MA bekommt nur Einträge, die er selbst geschrieben hat (`akteur = auth.uid()`) oder in denen `ref` bzw. `details.{maId, mitarbeiterId, mitarbeiter, ma, name, person, wer, empfaenger, fahrer}` ihn bezeichnen.

**Client:**
- `src/lib/kvEigen.js` (Blattmodul), eingehängt nur in `src/supabase.js`:
  - Liefert `get` / `getViele` für einen dieser vier Schlüssel „keine Zeile“, fragt der Adapter die Projektion ab.
  - Ein so gelesener Schlüssel wird für **dieses Konto** über `app_state_eigen_schreiben` geschrieben.
- Dispo-Rollen lesen die Zeile wie bisher; ihr Pfad ändert sich nicht.
- Die Bildschirme ändern sich nicht: `sGet`/`sSet`, Version und CAS bleiben.
- Es gibt kein 403-Rauschen. Eine verborgene Zeile wirft nicht, und der RPC wird nur für die vier Schlüssel und nur bei verborgener Zeile gerufen.

## 3. Rollen-Matrix (nach `040300` und `040500`)

V = ganzer Wert · T = nur eigene Teile (Eigen-RPC) · — = nichts · (V) = unverändert offen

| Rolle (drole → Serverrolle) | fuelreq | notation | fuhrpark | verwaltung | backup:* (Zeitstempel) | excel-import | vor_monat_oeffnen | eventlog KV | Verlauf (Tabelle) |
|---|---|---|---|---|---|---|---|---|---|
| master → administrator | V | V | V | V | V | V | V | (V) | alles |
| chefin → geschaeftsfuehrung | V | V | V | V | V | V | V | (V) | alles |
| verwaltung | V | V | V | V | — | — | — | (V) | alles |
| teamleiter | V | V | V | V | — | V | — | (V) | alles |
| einsatzleiter | V | V | V | V | — | V | — | (V) | alles |
| projektmanager (pm) | V | V | V | V | — | — | — | (V) | alles |
| lohn | V | V | V | V | — | — | V | (V) | alles |
| fuhrpark | V | V | V | V | — | V | — | (V) | alles |
| qm → qualitaetsmanagement | V | V | V | V | — | — | — | (V) | alles |
| kraftstoff, material, lnb | V | V | V | V | — | V | — | (V) | alles |
| unterkunft, fahrgemeinschaft, statistiker | V | V | V | V | — | — | — | (V) | alles |
| **mitarbeiter** | **T** | **T** | **T** | **T** (nur lesen) | — | — | — | (V) | **nur eigene** |

`plan.write` haben: administrator, einsatzleiter, einsatzplaner, fuhrpark, geschaeftsfuehrung, kraftstoff, ln_manager, materialwirtschaft, teamleiter. `abschluss.write` haben: administrator, geschaeftsfuehrung, lohn. Gemessen in PGlite mit der SQL-Saat.

**€ je Person (nach `040500`):** P = ganzer Wert · o€ = Projektion ohne Beträge je Person (Status, Stunden bleiben) · o€Σ = zusätzlich ohne Monatssummen

| Rolle | monatsabschluss | zeitbefunde | Lohnabrechnung-PDF | Lohnbuch (archiviert, mit €) |
|---|---|---|---|---|
| master, chefin, lohn | P | P | alle | ja |
| alle anderen Dispo-Rollen | o€ | o€ | — | — |
| **mitarbeiter** | **o€Σ** | **o€** | **nur eigene** | — |

**Was der MA aus jedem Schlüssel sieht (T):**

| Schlüssel | Sieht | Sieht nie | Schreibt |
|---|---|---|---|
| fuelreq | eigene `anfragen` (maId, sonst Name ohne ID); deren `transaktionen`, `belege`, `chats`, `rueckzahlungen`; eigene `bewegungen`, `lohnabzuege`; `konten[ich]`; `verbrauchRegeln` | fremde Anfragen, Lohnabzüge, Konten, `belegverluste` | Anfrage (neu, eigen); Status eigener Anfragen (`betragFreigegeben`, `bearbeiter`, `maId` geschützt); Belege eigener Transaktionen; Chats und Bewegungen nur anhängen |
| notation | Stellungnahmen, in denen er genannt ist: id, betreff, baustelle, createdAt, status, `verursacher=[ich]`, `antworten[ich]`; eigene `notenVorschlaege`; `regeln` | **keine Bewertung** (n°32), fremde Namen, Text, Schuldfrage | nur `antworten[ich]` (Status setzt der Server: erledigt, wenn alle geantwortet haben); Pünktlichkeitsvorschlag (`quelle=puenktlichkeit`, `status=vorgeschlagen`) |
| fuhrpark | alle Fahrzeuge **ohne Fahrer**; Zuordnungen anderer nur `id`/`fahrzeugId`/`von`/`bis`; letzter Zustand jedes Fahrzeugs (art, km, tank, widerrufen) ohne Person und Unterschrift; eigene Protokolle, Dokumente, Pannen, Anfragen; `fuehrerscheine[ich]`; Einstellungen | Versicherungen, Kfz-Kosten, fremde Führerscheine | Übernahme/Rückgabe (Fahrer = ich oder null, eigene Zuordnung, Ende der Vorperiode), Protokoll, Panne, Fahrzeuganfrage anhängen |
| verwaltung | eigene `maDokumente`; `dokumentTypen`; `urlaubKonto[ich]`; eigene Schulungen plus Gruppenschulungen; `urlaubVorlage` | Kosten, PSA, Freigaben, Funktionen anderer, Papierkörbe | nichts (der MA schreibt diesen Schlüssel nicht) |

## 4. Inventar aller Schlüssel mit Personendaten

Heute (vor W4) liest jede angemeldete Rolle alles, außer:
- `lohn.select`: `state:lohn*`, `state:nachweis`, `state:buero*`, `state:lohnklaerung`, `state:azkkorrektur`;
- `lohnsatz.select`: `state:lohnsaetze`;
- `lohn.select` oder `personalkosten.select`: `state:lohnkosten`;
- `personal.select`: `state:personalakte`;
- `config.write`: die drei Vollabzüge.

„MA-Boot“ bedeutet: Der Schlüssel wird beim Start **jeder** Sitzung geladen, auch beim MA (`legacy/App.jsx`, Boot-Welle).

| Schlüssel | Personendaten | Leser im Code | Soll | Stand W4 |
|---|---|---|---|---|
| `state:fuelreq` | Fahrten, Beträge, Belege, Lohnabzüge je Person | alle Dispo (Shell/plan/postfach/datencenter); MA | Dispo V, MA T | **scharf (040300)** |
| `state:notation` | Bewertungen, Stellungnahmen | alle Dispo (PlanEdit, Postfach); MA (eigene Stellungnahmen) | Dispo V, MA T | **scharf** |
| `state:fuhrpark` | Führerscheine, Fahrer, Protokolle, Unterschriften | alle Dispo (Wächter, PlanEdit); MA | Dispo V, MA T | **scharf** |
| `state:verwaltung` | Personaldokumente, Urlaubskonten, Schulungen, Funktionen | alle Dispo (Lage, PlanEdit, Todos); MA | Dispo V, MA T | **scharf** |
| `state:eventlog`, `_archiv`, `_stand`, `_tag_*`, `_archiv_tag_*` | alles, was geschieht, mit Namen | alle Dispo; MA (Richtigstellung, Zeiterfassung, Glocke); **jede Sitzung schreibt** | Dispo V, MA nur eigene | Zeile **unscharf**; `verlauf_seite` bereits eigen. Scharf erst nach `read_from.verlauf=tables` |
| `backup:*` (Zeitstempel, Banner) | ganze Planwochen, Namen | niemand in der App (Skripte mit service_role); Diagnose (master) | config.write | **scharf (040000)** |
| `backup:excel-import:latest` | ersetzte Planwochen | Excel-Import (plan) | plan.write | **scharf** |
| `backup:vor_monat_oeffnen:latest` | Monatsfoto | Monatsabschluss (abschluss), Diagnose | abschluss.write | **scharf** |
| `app:stammdaten` | pin, tel, notfall* **gemischt** mit Konfiguration | alle (Legacy-Shell) | Aufteilung der Fiche (BUGS-947 T2) | unverändert, unscharf (bekannt) |
| `state:finanzen` | Erlöse | MA-Boot, ln, statistik, Postfach, Doku | rentabilitaet.select | unverändert, unscharf (T2): MA-Boot und Postfach lesen |
| `state:antraege`, `state:sonstige_antraege` | Urlaub, Krankmeldungen, Gespräche **aller** | MA-Boot (eigene Anträge); Dispo antr/abwesenheiten/lohn | Dispo V, MA T | **Phase 2**, gleicher Mechanismus (MA schreibt Anträge, Check-in) |
| `state:msgs`, `state:dispomsgs`, `chat:konv:*` | Chatnachrichten | MA-Boot; Chat | Teilnehmer | **Phase 2** (Chat-Backend `nachrichten` ist schon teilnehmerstreng) |
| `state:conf`, `state:conf2`, `state:wa`, `state:warueck`, `state:erinner` | Bestätigungen je Person | MA-Boot (eigene); Bestätigung | Dispo V, MA T | **Phase 2** |
| `state:ist`, `state:verf`, `state:anwesen`, `state:psaq`, `state:zeitbefunde` | Ist-Zeiten, Verfügbarkeit, Anwesenheit, PSA-Quittungen | MA-Boot; Durchführung, Zeitbefund, Lohn | Dispo V, MA T | **Phase 2** |
| `state:qualis` | Qualifikationen | MA-Boot; Verwaltung, Lohn | Dispo V, MA T | **Phase 2** |
| `state:ln`, `state:lnanfragen`, `state:hinweise` | LN je Schicht, Anfragen | MA-Boot (ln); LN | Dispo V, MA T | **Phase 2** |
| `state:dispoprofiles`, `plan:praesenz:*`, `state:unterkunft*`, `state:fahrgemeinschaft*`, `state:material` | Profile, Präsenz, Unterkunft, Mitfahrten, Ausgaben | MA (Unterkunft/Fahrgemeinschaft/Material in der MA-App) | Dispo V, MA T | **Phase 2** |
| `state:koordination`, `state:statistik*`, `state:projekte`, `state:akten`, `state:dossiers`, `state:nichtkonformitaeten` | Aufgaben, Kosten, Projekte (wenig Personen) | Dispo-Fachansichten | Fachrecht | Phase 2 (Dispo-Fachbereiche, §7) |
| `state:lohn*`, `state:nachweis`, `state:buero*`, `state:personalakte`, `state:azkkorrektur` | Lohn, Personalakte | Lohn/Verwaltung | — | bereits scharf (unverändert) |

## 5. Gespiegelte Tabellen (43 Domänen) — RLS gegen die KV-Lesematrix

| Tabelle(n) | Policy | Bewertung |
|---|---|---|
| `kraftstoff_kv_eintraege`, `notation_kv_eintraege`, `fuhrpark_kv_eintraege` | `app_state_lesbar(quelle)` | folgen W4 automatisch: Dispo V, MA nichts. Der MA bekommt dieselben Daten über den Eigen-RPC, **nicht** per REST. |
| `antraege_kv_eintraege`, `chat_kv_nachrichten`, `ln_kv_*`, `ma_kv_qualis`, `koordination_kv_eintraege`, `rechnung_kv_eintraege`, `baustellen_kv_hinweise`, `bestaetigung_kv_rueckmeldungen`, `lohnkosten_kv_perioden`, `personalakte_kv_dokumente` | `app_state_lesbar(quelle)` | so streng wie der KV-Schlüssel (Phase 2 schärft sie mit) |
| `unterkunft_*`, `plan_praesenz`, `dispo_profile`, `dossiers`, `material_inventar` | `app_state_lesbar('<schlüssel>')` | idem |
| `urlaub_konto`, `ist_zeiten`, `ma_verfuegbarkeit`, `psa_quittungen`, `wochen_/schicht_bestaetigungen`, `wochenplan_versand`, `bestaetigung_erinnerungen` | Fachrecht **oder eigene Zeile** | strenger als der KV, bleibt |
| `mitarbeiter` (stammdaten) | `mitarbeiter.select` oder eigene | strenger als `app:stammdaten`, bleibt |
| `lohn_*`, `zeitbefunde`, `einsatz_kontrollen`, `dokumentationen`, `dokumentregister*`, `ausgangsdokumente`, `akten`, `bareme`, `kraftstoff_wochen`, `kaskaden`, `sentinelle_konstate`, `medizinisch_zugriffe` | Fachrecht | strenger als der KV, bleibt |
| `event_log` | `verlauf.select` (admin, GF, TL); Lesen sonst nur über `verlauf_seite` | **Achtung Lese-Umstellung:** Ein direktes REST-Lesen leert den Verlauf aller anderen Rollen. Ausschließlich `verlauf_seite` nutzen (W4-Regel). |
| `notification_quittungen`, `notifications` | eigene Kanäle | streng, bleibt |
| `fahrzeuge` | `true` | **offener Punkt**, siehe §6 |
| `geo_cache` | RLS ohne Policy | niemand liest per REST |

## 6. Offene Punkte und Fachentscheidungen (an den Koordinator)

1. **Dispo-Fachbereiche** (Ziel „Manager nach Fachbereich“). Das ist ohne Bildschirmumbau nicht machbar: Shell und STATS_BASE lesen alle vier Schlüssel für jede Rolle, etwa die Plansperre über maDokumente/Schulungen, die Führerscheinprüfung im Plan und die Notation-Hinweise. Vorschlag für eine eigene Runde:
   - **(a)** Die Shell-Wächter lesen pro Rolle nur, was ihre Glocke braucht. Ein serverseitiger Zusammenzug wäre z. B. ein RPC „Plansperren“ statt `maDokumente`.
   - **(b)** Danach bekommt jede Rolle ihre eigene Projektion: dieselbe `app_state_eigen_spec`, nur mit einer Spezifikation je Rolle statt nur für den MA.
2. **eventlog**: Die KV-Zeile scharf schalten erst **nach** `read_from.verlauf = 'tables'`. Grund: Im KV-Modus schreibt jede Sitzung den Blob, und eine Sperre würde alle MA-Spuren als Kollision verwerfen. `verlauf_seite` ist schon eigen-gefiltert. `zugriffVerweigert` liest den KV zur Duplikatprüfung; nach der Sperre bekommt es `[]`, was unschädlich ist (höchstens ein Duplikat).
3. **`fahrzeuge_select = true`** bleibt, weil eine Fachinvariante den MA braucht, der alle Fahrzeuge zur Anfrage wählt (`db-test`). Seit `20261027020900` trägt die Spalte `daten` dort aber den ganzen KV-Eintrag, inklusive `mitarbeiterId` (Fahrer). Vorschlag: Die Lese-Umstellung liest für den MA über den Eigen-RPC. Alternativ entsteht eine Sicht ohne `daten`/`aktueller_mitarbeiter_id` für die Rolle mitarbeiter.
4. **Identität des MA**: Die Teilmenge hängt an `profiles.mitarbeiter_id` (in Prod nicht gemessen; AuthGate setzt es) bzw. an der P1-Verknüpfung. Ein MA-Konto ohne beides und ohne eindeutigen Namen sieht keine eigenen Einträge (Anzeige leer, kein Fehler) und kann keine Anfrage anlegen (42501). Vor dem Scharfschalten auf Prod prüfen:
   `select count(*) from profiles where role='mitarbeiter' and coalesce(mitarbeiter_id,'')='' and mitarbeiter_uuid is null`.
5. **Echtzeit**: Mit `040400` bleibt das Signal eines Schlüssels mit Eigen-Spezifikation sichtbar; der Bildschirm liest dann seine Projektion. Der Rückfall `aenderungenSeit` (wenn der Kanal tot ist) sieht verborgene Zeilen nicht; dort greift das Zwei-Minuten-Netz.
6. **Kaskaden-Nachlauf** (`baustelleKaskadenWiederaufnehmen`, läuft in jeder Sitzung): In einer MA-Sitzung kann er fremde Einträge der vier Schlüssel nicht mehr entfernen (42501). Die Kaskade bleibt offen, bis eine Dispo-Sitzung sie nachholt. Vorher konnte jeder MA den ganzen Blob umschreiben.
7. **Phase 2** (§4): antraege, msgs/chat, conf/conf2/wa, ist/verf/anwesen/psaq, qualis, ln, unterkunft/fahrgemeinschaft/material, finanzen. Es ist derselbe Mechanismus, je Schlüssel mit Spezifikation und Bank. Alle diese Schlüssel lädt die Boot-Welle **jeder** Sitzung, und der MA schreibt mehrere davon.

8. **€ – Entscheidung Q15 kollidiert**: BueroTab zeigt Einsatzleitung und QM bisher das Brutto je Person (`fotoBetrag`). Nach `040500` steht dort „—“. Das ist so gewollt (Auftrag: € je Person nur master/chefin/lohn); bitte bestätigen.
9. **€ – weitere Lecks außerhalb dieser Runde**:
   - Der Verlauf (`logEreignis` von `abrechnungSetzen`/`Nachtragen`) trägt `abweichungCent` in `details`. Das ist für alle mit `verlauf.alle_lesen` sichtbar, und solange `state:eventlog` unscharf ist, für jede Sitzung.
   - `lohnsatz.select` (Stundensätze) hat auch qualitaetsmanagement.
   - `lohn.select` (u. a. `state:lohn`, `state:buero`, `state:nachweis`) haben auch einsatzleiter und qualitaetsmanagement.
   - Vorschlag: eigene Runde, oder `lohn.betraege_lesen` an diesen Stellen ebenfalls verlangen.
10. **€ in `state:fuelreq`**: Kraftstoff-Erstattungen und `lohnabzuege` des MA sieht der MA weiter (eigene Teile). Fällt das unter „keine eigenen €-Beträge“? Frage an den Koordinator.
11. **Wer `abschluss.write` hat, aber nicht `lohn.betraege_lesen`** (nach einer Umkonfiguration), kann den Monat nicht mehr schließen (42501 über den Eigen-Weg). Die Saat vergibt beide Permissions an dieselben drei Rollen.

12. **Gesundheit – Antrags-Entscheidung**:
   - Die Ansicht „Anträge“ gibt bei einer Krankmeldung die Entscheidung erst frei, wenn die AU geöffnet wurde.
   - Teamleiter, Einsatzleiter und QM öffnen die AU heute. Ohne `personal.gesundheit_lesen` sehen sie nach `040800` „Datei nicht gefunden“ und können nicht entscheiden. Dasselbe gilt für das Datencenter (Kategorie `au`, Teamleiter).
   - Entweder bekommen diese Rollen die Permission, oder die Ansicht entscheidet ohne AU-Pflicht für Rollen ohne Recht.
   - **Entschieden (27.10.):** Teamleiter und Einsatzleiter erhalten `personal.gesundheit_lesen`. QM erhält sie nicht; QM sieht die AU nicht und entscheidet keine Krankmeldungen mehr.
13. **Gesundheit – Lücken**:
   - In `state:qualis` stehen auch ärztliche Atteste (z. B. Sehtest G25). Es gibt kein Kategoriefeld, daher bleibt dieser Teil offen.
   - Die Speicher-Ansicht (master, chefin, lnb) misst gesperrte Dateien als fehlend.
14. **`lohn.select`-Schlüssel**: Neben den Sätzen tragen auch weitere Schlüssel Beträge (z. B. `state:lohnabschluss`, `state:bueroabschluss`). Das ist noch nicht je Schlüssel geprüft. Mit `040600` kann jeder Lohnschlüssel per Lesematrix-Zeile verengt werden.
15. **Verlauf im KV**: Die Maske gilt für `verlauf_seite` (Tabellen). `state:eventlog` im KV trägt `abweichungCent` weiter, bis die Zeile `state:eventlog*` scharf ist (nach `read_from.verlauf=tables`).

16. **Stammdaten**:
   - Einsatzleiter verliert im Cockpit die Geburtstage fremder Mitarbeiter (kein `personal.select`/`mitarbeiter.write`). Abhilfe wäre, eine Rolle in `role_permissions` zu ergänzen.
   - Im Tabellenmodus (`read_from.verwaltung=tables`, heute aus) schreibt `stammdaten_fiche_schreiben` die Fiche des Clients; ohne `config.write` fehlt dort `pin`. Die PINs werden ohnehin gelöscht (Release 3.2, `fix/r32-pin-entfernen`).

17. **Rollen-Prüfung A2/A3/A8 (`040770`)**:
   - `state:eventlog` bleibt für den MA lesbar: Er liest und schreibt ihn bei jeder Spur (`verlauf.js:474, 650, 723`). Die Zeile `state:eventlog*` (`040200`) wird mit `read_from.verlauf=tables` scharf.
   - **Entschieden (Inhaber 27.10):** MA sieht bei Kollegen „Abwesend“ statt „Krank“ (`040770`, `typ=abwesend`); Dispo mit `personal.gesundheit_lesen` oder `lohn.betraege_lesen` sieht „Krank“.
   - **Entschieden (Inhaber 27.10):** Vorschuss entscheiden nur GF und Lohn (`040785`); Teamleiter sieht ohne €.
   - **Entschieden:** QM und Einsatzleitung sehen `vertrag`/`steuerklasse`/`urlaubTage` fremder Fichen nicht mehr.
   - **Entschieden (3.2):** „ein offener Tausch je Schicht“ (`antraege/repository.js:337`) serverseitig — an RLS-Schreiben (`fix/r32-rls-felder`) gemeldet.
   - **Entschieden:** Geburtstage im Einsatzleiter-Cockpit nur mit `personal.select`.
   - Gespiegelte Tabellen (`kraftstoff_kv_eintraege`, `antraege_kv_eintraege`, `dispo_profile`) folgen `app_state_lesbar`: im Tabellenmodus verbergen sie ganze Zeilen, `kv_tabellen_lesen` überspringt den Schlüssel und der Client fällt auf `app_state_eigen_lesen` zurück.
   - Neue Permissions an die Rechte-Einheit gemeldet: `antraege.daten_lesen`, `finanzen.daten_lesen`, `projekte.daten_lesen`, `unterkunft.daten_lesen`, `dispo.kollegen_lesen`.

## 7. Reihenfolge für den Deploy-Agenten

1. `040000`, `040100`, `040150`, `040200`, `040400`: entziehen niemandem etwas, außer `backup:*` (nur Skripte und master lesen dort) und der (ungelesenen) Tabelle `zeitbefunde`.
2. **Client-Release mit `src/lib/kvEigen.js` + `src/supabase.js`.** Ohne `040100` fällt der Client lautlos zurück (RPC fehlt → altes Verhalten).
3. `040300` (scharf). Davor Punkt 4 aus §6 auf Prod lesend messen. Rückweg: `update app_state_lesematrix set scharf=false where grundschluessel in (…)`.
4. `040500` (scharf, € je Person). Rückweg ebenso (`state:monatsabschluss`, `state:zeitbefunde`, `#lohndateien`).
5. `040600`, `040700`, `040750`: ändern heute nichts für niemanden (Saat = heutiger Stand bzw. unscharf).
5b. Client-Release mit `app:stammdaten` in `src/lib/kvEigen.js`, danach `040760` (scharf).
5c. `040770` (unscharf); Client-Release mit `state:antraege`, `state:sonstige_antraege`, `state:dispoprofiles` in `src/lib/kvEigen.js`, danach `040780` (scharf). Rückweg: Kopf von `040780`.
5c'. `040785` mit demselben Client-Release (Knöpfe für Teamleiter ausgeblendet; sonst sähe er Knöpfe, die der Server verweigert).
5d. `040790` jederzeit nach `040500` (keine Client-Änderung; der Client liest `dateien` wie bisher, verweigerte Zeilen erscheinen wie fehlende Dateien).
6. `040800` (scharf, Gesundheit): erst mit Release 3.2 (`fix/r32-gesundheit-scharf`).

## 8. Smoke je Rolle (PGlite, echte Repositories)

`rls-lesen-smoke-pglite.test.js` läuft für jede der 15 Dispo-Rollen, darunter master, chefin, verwaltung, teamleiter, einsatzleiter, pm, lohn, fuhrpark, qm, kraftstoff:
- Kraftstoff-Leitstand, Notation-Übersicht, Fuhrpark-Übersicht und Verwaltung-Übersicht sind voll; kein Bildschirm bleibt leer.

Für den Mitarbeiter:
- Eigene Kraftstoff-Übersicht, Stellungnahmen, Fahrzeuge, Führerschein, Unterlagen, Urlaubskonto und Unterweisungen sind sichtbar, ohne Daten eines Kollegen.
- Diese MA-Gesten laufen durch: Chat, Antwort auf Stellungnahme, Check-in, Fahrzeuganfrage, Panne, Beleg, Übernahme per QR, Kraftstoff-Anfrage.
- Danach bleiben Fremddaten am Server unverändert.

€ je Person (Smoke ④, `lohn-betraege-pglite.test.js`):
- MA, teamleiter, einsatzleiter und qm: Monatsstatus und Stunden sind da, Beträge fehlen.
- lohn, chefin und master sehen die Beträge.
- Eine Schreibung des ganzen `state:zeitbefunde` durch MA oder Teamleiter erhält die Beträge am Server.

## 9. Übergabe an Release 3.2 (27.10.2026)

Release 3.1 (`17e3996d7`) enthält `040010`–`040700`. In 3.2 kommt **`040800`** dazu (Branch `fix/r32-gesundheit-scharf`). Es schaltet die Gesundheitsdateien scharf, mit der Saat aus `040700`: administrator, GF, verwaltung, teamleiter, einsatzleiter, nicht qm.

**Offen aus §6:**

| Nr. | Punkt | Vorschlag |
|---|---|---|
| 12 | QM sieht nach `040800` keine AU mehr und entscheidet keine Krankmeldungen. Die Ansicht „Anträge“ zeigt QM dann „Datei nicht gefunden“. | Im Client die Krankmeldungen für Rollen ohne `personal.gesundheit_lesen` ausblenden oder als „nicht zuständig“ kennzeichnen (UI-Runde). |
| 13 | Ärztliche Atteste in `state:qualis` haben kein Kategoriefeld. Die Speicher-Ansicht misst gesperrte Dateien als fehlend. | Feld `kategorie` in Qualis, dann dieselbe Funktion `app_state_datei_gesundheit`. Speicher misst über `kv_dateien_stand` (Größe ohne Inhalt). |
| 14 | Weitere `lohn.select`-Schlüssel mit Beträgen (`state:lohnabschluss`, `state:bueroabschluss`, `state:lohnfreigabe` …) sind nicht je Schlüssel geprüft. | Inventar je Schlüssel, dann je eine Lesematrix-Zeile (`040600` erlaubt das Verengen) oder eine Projektion `ohne` wie `040400`. |
| 15 | `state:eventlog*` im KV trägt `abweichungCent` und wird von jeder Sitzung ganz gelesen. | Scharf schalten nach `read_from.verlauf = tables`. Die Maske gilt in `verlauf_seite` schon. |

**Nach 3.1 noch für alle Dispo-Rollen und den MA lesbar.** Messung DB-1, nur lesend, Prod-Schlüsselfamilien. Vorschlag DB-1 zur Reihenfolge: zuerst die Ablage, dann Stammdaten, Nachrichten/Glocken, Fachschlüssel, zuletzt das Eventlog.

| Schlüssel | Größe Prod | Inhalt / Leser | Vorschlag |
|---|---|---|---|
| `file:dokp-*`, `file:*`, `foto:*`, `chat:konv:*` | 11 / 14 / 10 Stück | Personalakte-Stücke, Fotos (Schlüssel = Name/E-Mail), Chat-Schlüssel mit Namen | Ablage nach Storage (Stufe D); `dokp-` über `state:personalakte` wie `040700` |
| `app:stammdaten` | 34 KB | Tel, E-Mail, Geburtstag, PIN, Steuerklasse, Notfallkontakt; überall gelesen | Scission (bekannt T2): öffentliche Fiche / Personalteil |
| `state:msgs`, `state:notifv2` | 276 / 273 KB | Nachrichten und Glocken aller | Eigen-Projektion (Empfänger/Kanal) wie fuelreq |
| `state:dokumente` | 6,4 MB | Ausgangsdokumente mit Namen; datencenter, ln, zeitbefund | Dispo-Rechte nach Leser-Modulen |
| `state:conf2`, `state:warueck`, `state:anwesen` | 110 / 34 / 16 KB | Bestätigungen und Anwesenheit je Name | MA: Eigen-Projektion; Dispo: nach Modul |
| `state:antraege`, `state:sonstige_antraege` | — | Urlaubs- und Abwesenheitsgründe | MA: eigene Anträge (Name/maId); Dispo nach Modul |
| `state:qualis`, `state:psaq`, `state:dispoprofiles` | 2 KB (dispoprofiles) | Nachweise, PSA, Profile (PINs prüfen!) | dispoprofiles sofort prüfen |
| `state:unterkunft_entscheidungen`, `state:lnanfragen`, `state:planungsfaelle`, `state:dossiers`, `state:smart-bilanz` | 66 KB (unterkunft) | Fachdaten mit Namen | nach Modul |
| `state:dokumentregister(+_zeiger)`, `state:dateien_archiv`, Audit-Journale (`baustelle_delete_audit`, `admin_reset_audit`, `kaskade_journal`) | — | Register, Journale | `config.write` bzw. Audit-Rollen |
| `plan:week:*` | 211 KB | Plan (Namen, Funktionen) | fachlich nötig für Dispo; MA: eigene Zellen (Phase 2) |
| `state:eventlog*` | ≈ 35 MB | Verlauf | Punkt 15 |

## 10. Release 3.2 — PINs entfernen (`fix/r32-pin-entfernen`)

Inhaber-Entscheid 27.10.: Der PIN-Login ist tot (Befund 1), PINs werden nicht mehr erzeugt und vom Server entfernt.

- **Client (ohne Migration):**
  - `src/lib/excel.js`: Import setzt keinen `dispoPin` („2026“) und keine Fichen-PIN mehr; der Import-Merge übernimmt keine PIN aus der Datei (bestehende bleiben bis zum Skript).
  - `src/lib/bugs947/seedAusgabe.js` und `App.jsx` (`exportSeedApp`): kein zufälliger `dispoPin` im Seed.
  - `App.jsx` (zeilenneutral): `onDispo`/`onMA` der Login-Seite melden „PIN-Anmeldung ist abgeschaltet“ bzw. öffnen nichts. Die Login-Seite erscheint nur ohne Konto.
  - `demoData.js` behält seine PINs (nur Demo).
- **Daten (nur Deploy-Agent, nach 3.2):** `supabase/nur-produktion/20261027_pins_entfernen.mjs` — Trockenlauf (Anzahl je Art, nie Werte), `--ja --erwartet N`, Sicherung `s0x_sicherung._backup_pins_20261027`, ein atomarer Block (Tabelle `mitarbeiter.pin` → null, dann `app:stammdaten`: `dispoPin` weg, `rollen` → "", `mitarbeiter[].pin` weg, Version +1), Journal `sicherung.pins_entfernt` (nur Zahlen), zweiter Lauf verweigert, `--rollback --ja` (nur wo noch leer; später gesetzte PINs bleiben). `demo:*` wird nicht berührt. Bank: `pins-entfernen-pglite.test.js`.
- **Texte (Koordinator 27.10., App nur Deutsch):** Login-Hinweise („Master-Standard: 2026“, „sonst 0000“), Platzhalter „Standard: 2026“ und der Demo-Hinweis „Rollen-PINs 1111–7777, Master 2026“ entfernt (App.jsx zeilenneutral); der Saat der Einsatzsteuerung (`saat.js`) setzt keine PIN „0000“ mehr.

## 11. Release 3.2 — Personalakte für QM ohne € und Gesundheit (`fix/r32-personalakte-qm`, `040820`)

Inhaber-Entscheid 27.10. (Rollen-Prüfung ④b): QM liest die Personalakte, aber weder Beträge noch Gesundheit.

- **Befund:** `state:personalakte` = `{ dokumente: {docId: {dateiId, fname, notiz, pruefungNotiz}}, medizinischZugriffe: [...] }` (`verwaltung/repository.js:488-498, 848-853, 1754-1770`). „Medizinisch“ steht nicht in der Akte: docId → `state:verwaltung.maDokumente[].typId` → `dokumentTypen[].kategorie` (`medizinisch` oder Typ unbekannt = medizinisch). Bisher: ganze Zeile mit `personal.select`, sonst nichts.
- **Neu:** Recht `personal.akte_lesen` (Saat: Rechte-Einheit). Eigen-Spec `state:personalakte`: `lesen_mit personal.akte_lesen|personal.select`; ohne `personal.select` werden **ganze Dokumente** entfernt (medizinisch über die Verwaltungs-Verknüpfung, `typ: "au"`, `medizinisch: true`), jedes `dokumente.*.betrag` und `medizinischZugriffe`. Kein Schreiben über den Teil (QM schreibt die Akte heute nicht). `personal.select` liest weiter die ganze Zeile; die Tabelle `app_state` bleibt für QM zu (`app_state_lesbar` unverändert).
- **Mechanik:** Regel `entfernen {pfad, wenn_eines, ids_quelle}` in `app_state_eigen_ohne` (`app_state_eintraege_ohne`: Objekt oder Liste, beim Schreiben kommen die Einträge vom Server zurück); `app_state_eigen_ohne` erhält den Schlüssel (`_schluessel`) für `demo:`.
- **Client:** `state:personalakte` in `src/lib/kvEigen.js`. Bank: `personalakte-qm-pglite.test.js`.
- **Deploy:** `040820` mit dem Client-Release (vorher fällt der Client ohne Teil auf „nicht lesbar“ zurück = heutiger Stand); erst wirksam, wenn die Rechte-Einheit `personal.akte_lesen` sät. Rückweg: Kopf von `040820`.
- **Offen (an den Koordinator):** Freitext `notiz`/`pruefungNotiz` und `fname` nicht-medizinischer Dokumente bleiben für QM sichtbar.
