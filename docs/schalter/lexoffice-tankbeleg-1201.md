# Schalter `kraftstoff:lexoffice_1201` (Server) und `kraftstoff:lexoffice_status_1201` (Client) — Tankbeleg an Lexware Office

01.12.2026, M9, Los „lexoffice-tankbeleg“ (Wunsch der Inhaberin über M3). **Beide Schlüssel Standard AUS** (fehlen in
`read_from`).

Migrationen `20261201005100_kraftstoff_lexoffice_tankbeleg.sql` (Objekte), `20261201005110_kraftstoff_lexoffice_cron.sql`
(pg_cron-Job), `20261201005120_kraftstoff_lexoffice_bearbeiten.sql` (Bezeichnung/Betrag änderbar) und `20261201005130_kraftstoff_lexoffice_rueckzug.sql` (Annahme zurückgenommen), `20261201005140_kraftstoff_lexoffice_revue.sql` (Nachbesserungen M3), `20261201005150_kraftstoff_lexoffice_uebernahme.sql` (zweite Prüfung M3), Inversen in `supabase/rollback/`. Edge Function `supabase/functions/lexoffice-tankbeleg/` (`kern.js` = die
ganze Logik, `index.ts` = dünne Hülle). Anzeige `src/modules/kraftstoff/lexofficeStatus.js` +
`components/LexofficeStatus.jsx`. Bänke: `src/__tests__/lexoffice-tankbeleg-1201/` und
`src/modules/kraftstoff/__tests__/lexoffice-status.test.jsx`.

## Was „angenommen“ ist (Entscheidung der Inhaberin über M3, 01.12)
Die Wahrheit eines Tankbelegs ist der KV `state:fuelreq` (`belege[]`), nicht die P3-Tabellen `kraftstoff_anfragen` /
`tankbelege` (nur bei Doppelschreiben befüllt). „Angenommen“ = die **Prüfung** (`belegPruefen`) oder die
**Teilannahme** im Leitstand: der Beleg geht auf `geprueft`, `belegBetrag` = angenommener Betrag, `dateien` = angenommene
Belege, `geprueftAm`. Entscheiden dürfen Kraftstoff-Manager, Geschäftsführung, Administrator (`schreiben.kraftstoff`).
Der Server sieht das im Spiegel `public.kraftstoff_kv_eintraege` (`quelle='state:fuelreq'`, `teil='belege'`).

## Was geschieht
1. Ein Tankbeleg geht **wirklich** auf `geprueft` (vorher ≠ `geprueft`) — und nur dann (nichts bei Ablehnung, offen,
   Korrektur). Auslöser `trg_96_kraftstoff_lexoffice`: AFTER **UPDATE** auf dem Spiegel.
2. Nur wenn `kraftstoff:lexoffice_1201` in diesem Moment **AN** ist, entsteht **eine** Zeile in
   `public.kraftstoff_lexoffice_belege` (Primärschlüssel = Beleg-ID) im Status **`wartet_freigabe`**. **Kein Nachholen**:
   was vor dem Einschalten geprüft wurde, wird nie gesendet; ein Neuaufbau des Spiegels (delete + insert) und ein
   Wiederholen (`geprueft` → `geprueft`) senden nichts.
3. **Freigabe durch einen Menschen (Entscheidung der Inhaberin):** aus `wartet_freigabe` wird **nie** etwas gesendet.
   Im Leitstand → Belege zeigt der geprüfte Tankbeleg „Wartet auf Freigabe“ und — für Kraftstoff-Manager,
   Geschäftsführung, Administrator — den Knopf **„An Lexoffice freigeben“**; eine Bestätigung zeigt Betrag, Belegdatum und
   Zahl der Anhänge (nie eine ID). RPC `kraftstoff_lexoffice_freigeben(beleg)`: Recht am **Server** geprüft
   (`kraftstoff.bearbeiten` oder `sonder.vollzugriff`, wie Ablehnen/Teilannahme; sonst 42501 — Lohnbuchhaltung,
   Einsatzleitung, Büro, Mitarbeiter dürfen nicht), Schlüssel AUS → 55000; setzt `wartet` (sofort fällig), notiert
   `freigegeben_von` (Profil-ID, nie ein Name) und `freigegeben_am`. Zweite Freigabe = keine Wirkung (Zustand zurück), nie
   ein zweites Senden.
4. **Erneute Prüfung** (wieder geöffnet → geprüft, Nachreichen): dieselbe Zeile. **Vor** der Freigabe übernimmt die Zeile
   den aktuellen Betrag, das Datum und die Anhänge — die Freigabe sendet den **aktuellen** Stand. **Nach** der Freigabe
   bleibt der Beleg in Lexware unverändert, nur `betrag_aktuell` wird notiert → „Betrag geändert — in Lexoffice prüfen“.
5. Alle 5 Minuten (pg_cron `kraftstoff-lexoffice`) ruft `kraftstoff_lexoffice_ticken()` die Edge Function — nur wenn
   etwas **freigegeben und** fällig ist (`wartet`/`fehler`; nie `wartet_freigabe`). Sie legt in Lexware Office einen Beleg (Ausgabe, `purchaseinvoice`) an und lädt **alle** Fotos/PDFs
   des Tankbelegs an **denselben** Beleg (je Datei 5-MB-Grenze; eine schon hochgeladene Datei nie zweimal; ≥ 500 ms
   zwischen zwei Aufrufen).
6. Wiederholung mit wachsendem Abstand: 1, 5, 15, 60, 240 Minuten; höchstens **8 Versuche**, dann `aufgegeben`
   („Fehler — bitte prüfen“). 401/403: nächster Versuch nach 24 h (Schlüssel prüfen). 406/409/415/sonstige 4xx: sofort
   `aufgegeben`. Beleg angelegt, Upload gescheitert → beim nächsten Mal **nur** der Upload.

## Bezeichnung und Betrag änderbar (Entscheidung der Inhaberin, Migration `20261201005120`)
- In der Freigabe-Bestätigung zwei **änderbare** Felder, vorbelegt: **Bezeichnung** (= `contactName`; Vorgabe: Name der
  Person der Tankanfrage, im Browser gelesen) und **Betrag** (Vorgabe: geprüfter Betrag). Datum nur lesend.
- Änderbar, solange der Posten `wartet_freigabe` ist, oder `fehler` **ohne** angelegten Lexware-Beleg („Angaben
  korrigieren“). Danach: **55000** „Nicht mehr änderbar — bereits an Lexoffice gesendet (dort prüfen)“.
- Prüfung am Server (**22023**): Bezeichnung getrimmt, 1–80 Zeichen, ohne Zeilenumbruch; Betrag > 0, höchstens 2
  Nachkommastellen, ≤ 5000. Recht wie die Freigabe (**42501**), Schlüssel AUS → **55000**.
- `kraftstoff_lexoffice_freigeben(beleg, teil, bezeichnung, betrag)` nimmt beide Werte **atomar** mit (ein ungültiger Wert =
  keine Freigabe); `kraftstoff_lexoffice_bearbeiten(beleg, teil, bezeichnung, betrag)` für die Korrektur im Fehlerfall.
- Journal auf der Zeile: `aenderungen` = `[{feld, vorher, nachher, von (Profil-ID), am}]`, nur Anhängen.
- Diese Werte speisen **nur** den Lexoffice-Beleg: `belegBetrag`, Konto, Lohnabzüge und `state:fuelreq` bleiben
  unberührt (Bank: alle Tabellen außer der Lexoffice-Zeile vor/nach einer Änderung identisch). Weicht der Betrag vom
  geprüften ab: „weicht vom geprüften Betrag ab“ (nach dem Senden: „… — in Lexoffice prüfen“).
- Die geänderte Bezeichnung (meist ein Name) steht auf der Zeile, lesbar für Kraftstoff-Manager, GF, Admin,
  Lohnbuchhaltung — nie in Fehlern oder Protokollen der Funktion.

## Mehrere Teilbelege (`beleg.teile[]`, Schlüssel `kraftstoff:mehrere_belege_1201` des parallelen Hotfix)
Die Einheit in Lexoffice ist ein **„Lexoffice-Posten“** = (`beleg_id`, `teil_id`), eindeutiger Index
`(beleg_id, coalesce(teil_id, ''))`:
- Tankbeleg **ohne** Teile → wie oben (Übergang des Belegs auf `geprueft`, Betrag `belegBetrag`, Anhänge des Belegs,
  `voucherNumber = TB-<10 Hex sha256(Beleg-ID)>`).
- Tankbeleg **mit** Teilen → bei jedem Spiegel-UPDATE wird jeder Teil, dessen Status von „nicht geprüft“ auf `geprueft`
  wechselt (Vergleich OLD/NEW über die Teil-ID), ein eigener Posten: Betrag `betragGeprueft`, Anhänge des Teils, Datum =
  `ocrTickets[0].datum` des Teils (60-Tage-/Zukunfts-Regel), sonst `geprueftAm` des Teils (Berlin);
  `voucherNumber = TB-<10 Hex sha256(Teil-ID)>`. Der Abschluss des Belegs selbst erzeugt **keinen** weiteren Posten; ein
  abgelehnter Teil erzeugt nichts. **Ein Voucher und eine Freigabe je Teil** (`kraftstoff_lexoffice_freigeben(beleg, teil)`);
  die Anzeige nennt die Posten „Teil 1“, „Teil 2“ … (nie eine ID).
- Grundlage: der Hotfix `m9/kraftstoff-mehrere-belege` (Migration `20261201005000`, Trigger `trg_13_fuelreq_beleg_teile`).
  Die Migrationen dieses Loses (`20261201005100` / `005110` / `005120` / `005130` / `005140` / `005150`) laufen **nach** 005000 und 005010. Der Prüfstand (5d) schreibt
  den echten KV `state:fuelreq` unter der Hotfix-Garde (Schlüssel `an`) mit der gelieferten Teil-Form und zeigt: ein Posten
  je geprüftem Teil, nichts beim Abschluss, nichts bei Ablehnung, und eine von der Garde verweigerte Schreibung (23514)
  lässt die Warteschlange unverändert. Die beiden Schlüssel sind unabhängig: ist `kraftstoff:mehrere_belege_1201` aus,
  gibt es keine Teile, und es gilt die Regel „ein Beleg = ein Posten“.

## Annahme zurückgenommen, neu entschieden (Migration `20261201005130`)
Der Hotfix erlaubt, einen entschiedenen Teil **neu zu entscheiden** (geprüft → abgelehnt → geprüft, `betragGeprueft`
geändert; Verlauf in `teile[j].entscheidungen[]`), Teile **stellvertretend zu ersetzen** (alte Teile in `ersetzteTeile`,
ein neuer Teil mit **neuer ID**) und den ganzen Beleg abzulehnen (Teile in `ablehnungen[*].teile`). Regeln je Posten:
- **Nicht mehr angenommen** (Teil abgelehnt, wieder eingereicht oder aus `teile[]` entfernt; Beleg ohne Teile verlässt
  `geprueft`): die Zeile bekommt `zurueckgezogen_am`. Ist noch nichts gesendet (`wartet_freigabe`, oder `wartet`/`fehler`
  ohne Voucher und ohne laufende Abholung), wird sie **`verworfen`**: keine Freigabe (55000), keine Korrektur (55000),
  kein Abholen, kein Senden. Anzeige: „Nicht mehr angenommen — wird nicht gesendet“.
- **Schon gesendet** (Voucher vorhanden): der Status bleibt; Anzeige zusätzlich „Nicht mehr angenommen — in Lexoffice
  prüfen“. In Lexoffice wird **nichts** storniert (keine Storno-Regel codiert — bitte dort von Hand prüfen).
- **Wird gerade gesendet** (Abholung läuft): die Zeile wird dem Worker nicht unter den Füßen umgestellt; scheitert der
  Versand ohne Voucher, endet sie in `verworfen`; sie wird nie wieder abgeholt (außer um die Anhänge eines schon
  angelegten Vouchers fertig hochzuladen).
- **Wieder geprüft**: **dieselbe** Zeile (nie ein zweiter Voucher). Aus `verworfen` → wieder `wartet_freigabe` mit den
  aktuellen Werten und einer **neuen** Freigabe. Schon gesendet → nur der aktuelle Betrag wird notiert („Betrag geändert —
  in Lexoffice prüfen“).
- **Betrag korrigiert ohne Statuswechsel** (geprüft → geprüft): der aktuelle Betrag folgt; vor der Freigabe auch der zu
  sendende Betrag. Dieser Weg legt **nie** eine Zeile an (nichts von vor dem Einschalten kommt hinein).
- **Ersetzter Teil**: neue ID → eigener Posten (eigener Voucher `TB-<sha256(neue ID)>`), sobald er geprüft ist.
- Schlüssel AUS: nichts davon geschieht (der Auslöser ruht; Freigabe ohnehin 55000).

## Nachbesserungen aus der Prüfung durch M3 (Migration `20261201005140`)
- **Nie ein zweiter Voucher (D1).** `post_versucht`: dauerhafter Merker, von `holen` **vor** jedem POST gesetzt
  (Abholung im echten Modus, noch keine Voucher-ID) und nie zurückgesetzt — auch nicht durch `verworfen`, die Rückkehr nach
  `wartet_freigabe` (`versuche = 0`) oder eine erneute Freigabe. `holen` liefert ihn als `suchen` (Wert **vor** der
  Abholung): die Funktion sucht dann **zwingend** per `voucherlist?voucherNumber=…` und übernimmt einen Treffer, bevor sie
  irgendetwas anlegt. Anzeige: ein `verworfen` mit möglichem POST heißt „Nicht mehr angenommen — in Lexoffice prüfen“,
  nie „wird nicht gesendet“. Prüfstand: Antwort verloren → Teil abgelehnt → wieder geprüft → Freigabe → genau **ein**
  `POST /v1/vouchers` (Lexware-Attrappe zählt mit).
- **Anzeige in jeder Phase (D2).** Sobald es zu einem Beleg eine Zeile gibt, zeigt die Karte „Lexoffice: …“ — auch in
  „Beleg erhalten — Prüfung“ (ein geprüfter Teil hat seinen Freigabe-Knopf vor dem Abschluss) und nach einer Ablehnung
  oder Wiedereröffnung („Nicht mehr angenommen“). Ohne Zeile und unter AUS: der Bildschirm von gestern, Byte für Byte.
- **Kein Voucher ohne Anhang (D3).** Alle Anhänge werden **vor** dem POST geladen und geprüft (fehlt, Typ, > 5 MB):
  ist einer nicht in Ordnung, gibt es **keinen** Aufruf.
- **Erneut freigeben (D4)** — `kraftstoff_lexoffice_erneut_freigeben(beleg, teil, bezeichnung, betrag)`, gleiche Rechte,
  gleiche Garde, gleicher Schlüssel wie die Freigabe; Knopf „Erneut an Lexoffice freigeben“:
  - `trocken` → `wartet`; die Zeile behält `trocken_am`, eine Funktion im **Testlauf** holt sie **nie** ab — sie wartet,
    bis `LEXOFFICE_API_KEY` gesetzt ist und `LEXOFFICE_MODUS` nicht `trocken` ist (Anzeige: „Freigegeben — wird gesendet,
    sobald Lexoffice scharf geschaltet ist“). Die Funktion meldet ihren Modus bei jedem `holen` (`p_modus`).
  - `aufgegeben` mit korrigierbarer Ursache (`daten:name_fehlt|betrag_ungueltig` — seit 005150 ohne `datum_ungueltig`, `datei:*`,
    `voucher:400|406|422`) → `wartet`, korrigierte Werte in derselben Geste; D1 gilt (Suche erzwungen, wenn ein POST
    versucht wurde). Andere Ursachen (z. B. `suche:mehrdeutig`): 55000 — von Hand in Lexoffice klären.
  - Jede erneute Freigabe steht im Journal `aenderungen` (`feld = erneut_freigegeben`).
- **Bail (D5).** Während die Funktion eine Zeile hält (`lease_bis`), keine Korrektur und keine erneute Freigabe (55000).
- **Zurück auf Anfang (D6).** `verworfen` → wieder geprüft: `bezeichnung` und `betrag_manuell` werden gelöscht (die
  Freigabe schlägt den Standardnamen und den **neuen** geprüften Betrag vor), Eintrag im Journal (`grund = neu_geprueft`).
- **Name (D7).** Der vorgeschlagene Name im Client folgt der Reihenfolge des Servers: Anfrage-Name → Mitarbeiter-Stamm
  → `maName`.

## Zweite Prüfung durch M3 (Migration `20261201005150`)
- **N1** — siehe Restrisiken: übernommene Voucher werden verglichen und immer zur Prüfung markiert (`adoptiert_am`,
  `betrag_lexoffice`, `name_abweichend`, `pruefen_grund`), auch über „Erneut freigeben“.
- **N3** — „Erneut freigeben“ nimmt die **aktuellen** Anhänge des Belegs / Teils aus dem Spiegel (eine ersetzte Datei
  geht neu hinaus, nicht die alte). `daten:datum_ungueltig` ist **keine** korrigierbare Ursache mehr: das Belegdatum
  ist am Bildschirm nicht änderbar und wird vom Server immer gültig berechnet (OCR 0–60 Tage, sonst Prüfungstag) —
  Entscheidung: entfernen statt ein Datumsfeld anbieten. Abbrüche nach 8 vorübergehenden Fehlern (5xx, Netz, Zeit,
  401/403, 429, `suche:…`, `lauf:abgebrochen`, `ergebnis:unvollstaendig`) lassen sich ebenfalls erneut freigeben (ohne
  Änderung der Werte); die Suche bleibt erzwungen, wenn ein POST versucht wurde. `suche:mehrdeutig`: nein.
- **N4** — Hat die Zeile schon einen Voucher (z. B. `datei:*` nach dem Anlegen), zeigt die Bestätigung **keine** Felder
  Bezeichnung/Betrag (sie wären ohnehin abgelehnt).
- **N5** — Eine im echten Modus abgeholte Zeile verliert `trocken_am`; „sobald scharf geschaltet“ verschwindet.

## Betrag und Datum
- Betrag = der **angenommene** Betrag (`belegBetrag`) zum Zeitpunkt der Freigabe, brutto, 19 % MwSt enthalten.
- Datum = OCR-Datum des **ersten** Tickets (`ocrTickets[0].datum`), wenn gültig, **nicht nach** dem Prüfungstag und
  **höchstens 60 Tage davor**; sonst der Prüfungstag (`geprueftAm` als Berliner Datum). Genau 60 Tage → OCR; 61 → Prüfungstag.

## Name
`contactName` = Name der Person, die die Tankanfrage gestellt hat: `anfragen[].name`, sonst `public.mitarbeiter.name`
zu `maId`, sonst `maName`. Er wird beim Senden gelesen und **nie gespeichert** (weder in der Tabelle noch in Fehlern
oder Protokollen).

## Anzeige (Client-Schlüssel `kraftstoff:lexoffice_status_1201`, AUS)
Im Leitstand → Belege, bei einem abgeschlossenen (geprüften) Tankbeleg: „Nicht mehr angenommen — wird nicht gesendet“ · „Nicht mehr angenommen — in Lexoffice prüfen“ · „Wartet auf Freigabe“ (+ Knopf „An Lexoffice
freigeben“ für Kraftstoff-Manager, GF, Admin) · „an Lexoffice gesendet“ · „Fehler, wird
wiederholt“ · „Fehler — bitte prüfen“ · „Testlauf (nicht gesendet)“ · „Lexoffice: wird gesendet“ · „Betrag geändert — in
Lexoffice prüfen“. Lesen dürfen (RLS): Kraftstoff-Manager, Geschäftsführung, Administrator, Lohnbuchhaltung. AUS = der
Bildschirm von gestern, Byte für Byte, keine Abfrage.

## Voraussetzung (bitte vor dem Einschalten prüfen)
Der Spiegel `fuelreq` muss laufen: `select value->>'fuelreq' from public.app_config where key = 'kv_spiegel';` → `an`,
und `select public.kvs_fuelreq_paritaet();` → keine Abweichung. Ist der Spiegel aus, kommt **nichts** in die
Warteschlange (sicher, aber ohne Wirkung).

## Einschalten (Reihenfolge, Koordination)
1. Funktion deployen (Befehl unten), `update public.kraftstoff_lexoffice_uhr set edge_url = 'https://<ref>.supabase.co/functions/v1/lexoffice-tankbeleg' where id = 1;`
2. Vault-Secret `lexoffice_tankbeleg_schluessel` = Wert von `SUPABASE_SERVICE_ROLE_KEY` des Projekts.
3. Staging: **ohne** `LEXOFFICE_API_KEY` (Testlauf) — Zeilen werden `trocken`.
4. Prod: die Inhaberin setzt `LEXOFFICE_API_KEY`; dann `read_from["kraftstoff:lexoffice_1201"] = "an"` und
   `read_from["kraftstoff:lexoffice_status_1201"] = "an"` — ohne die Anzeige gibt es keinen Freigabe-Knopf, also wird
   nichts gesendet.
5. **Betriebsreihenfolge (seconde revue M3, N6):**
   - Der Client-Schlüssel `kraftstoff:lexoffice_status_1201` erst, **nachdem** `20261201005140` **und** `20261201005150`
     eingespielt sind **und** die Funktion in der passenden Fassung läuft (die Anzeige liest deren Spalten).
   - Funktion und Migrationen gehören zusammen: Migrationen bis 005150 ⇔ Funktion ab 2026-12-01.3 (sendet `p_modus` und
     `p_adoption`). Wird die **Inverse von 005150** gespielt ⇒ die Funktion von `149d1cd358` neu deployen (Fassung .2) ;
     wird die **Inverse von 005140** gespielt ⇒ die Funktion v1 neu deployen (`kern.js` von `240c3c9065`), denn die
     neuere ruft `holen(p_menge, p_modus)`.
   - **Reihenfolge beim Einspielen (3. Prüfung M3, R1): `005150` zuerst, danach die Funktion 2026-12-01.3 (oder neuer).**
     Läuft die Funktion .3 **vor** 005150, kennt `kraftstoff_lexoffice_ergebnis` den Parameter `p_adoption` nicht: jeder
     Lauf scheitert beim Melden des Ergebnisses, die Zeilen laufen über ihren Bail in Wiederholungen (Zwischenfälle bei
     jedem Tick). **War die Reihenfolge falsch:** sofort die Funktion von `149d1cd358` (Fassung .2) neu deployen und
     dabei bleiben, bis 005150 eingespielt ist; erst dann die Fassung .3 (bzw. die aktuelle) deployen.
Zurück: Schlüssel auf `aus` — sofort: keine neue Zeile, kein Abholen, kein Aufruf. Die Inversen verweigern (55000),
solange der Schlüssel `an` ist; die Inverse von 005100 verweigert zusätzlich, solange die Tabelle Zeilen hat (Gedächtnis
des schon Gesendeten), außer mit `set josan.lexoffice_inverse_erlaubt = 'ja'`. Reihenfolge der Inversen: 005150, 005140, 005130, 005120, 005110, 005100 — **vor der Inverse von 005150 muss der
Client-Schlüssel `kraftstoff:lexoffice_status_1201` AUS sein** (R2: die Anzeige liest `adoptiert_am`, `betrag_lexoffice`,
`name_abweichend`, `pruefen_grund`, die die Inverse entfernt; mit Schlüssel AN liefe jede Abfrage der Anzeige ins Leere); die Inverse von 005150 verweigert, solange
eine übernommene (vorgefundene) Zeile zu prüfen ist; die Inverse von 005140 verweigert, solange ein
versuchter POST ohne Voucher oder eine erneute Freigabe eines Testlaufs offen ist; die Inverse von 005130 verweigert, solange es
`verworfen`-Zeilen oder zurückgenommene Annahmen gibt (mit der Erlaubnis werden `verworfen`-Zeilen zu `aufgegeben`).

## Modus TROCKEN (Testlauf)
- Ohne Secret `LEXOFFICE_API_KEY` (fehlt oder leer) **oder** mit `LEXOFFICE_MODUS=trocken`: **kein einziger Netzaufruf**.
  Das Protokoll zeigt nur die Form des Belegs (der Name ist durch `<name>` ersetzt, der Schlüssel erscheint nie); die
  Zeile wird als `trocken` markiert, **nie** als gesendet. Der Staging hat kein Secret → spricht nie mit Lexware.

## Secrets / Einstellungen (nur die Inhaberin)
- `LEXOFFICE_API_KEY` (geheim): Supabase-Dashboard → Projekt → **Edge Functions → Secrets** → „Add new secret“. Nie im
  Repo, nie im Browser, nie im Bus.
- `LEXOFFICE_CATEGORY_ID` (nicht geheim, optional): Buchungskategorie. Standard **„Fahrtkosten MA“
  `3620798f-ae06-4492-b775-1c87eb99247c`** (von der Inhaberin bestätigt, 01.12). Nur eine UUID wird übernommen.
- `LEXOFFICE_MODUS=trocken` (optional): erzwingt den Testlauf auch mit Schlüssel.

## Deploy (nur der Befehl — vom Los NICHT ausgeführt)
    npx supabase functions deploy lexoffice-tankbeleg --project-ref <ref> --no-verify-jwt --use-api

`--no-verify-jwt` ist **Pflicht**: der Aufruf kommt aus `pg_net` (Tick), ohne Nutzer-Token. Die Funktion schützt sich
selbst: nur `Authorization: Bearer <SUPABASE_SERVICE_ROLE_KEY>`, in konstanter Zeit verglichen, sonst 401 — die
Konvention des Projekts (`docs/BETRIEB-STAGING-MESSREGELN.md` §3, `push-dispatch`). Dieselbe Zeile steht im Kopf von
`supabase/functions/lexoffice-tankbeleg/index.ts`.

## Lexware-API: genau diese Endpunkte und Felder
Doku: https://developers.lexware.io/docs/ (developers.lexoffice.io leitet dorthin um).

| Zweck | Aufruf | Doku-Anker |
|---|---|---|
| Basis-URL `https://api.lexware.io` (neues Gateway seit 26.05.2025) | — | `#lexware-api-documentation-introduction` |
| Authentifizierung `Authorization: Bearer <key>`, `Accept: application/json`, `Content-Type: application/json` (sonst 415) | alle | `#lexware-api-documentation-introduction` |
| Beleg anlegen | `POST /v1/vouchers` | `#vouchers-endpoint-create-a-voucher` |
| Datei anhängen | `POST /v1/vouchers/{id}/files` (multipart/form-data, Feld `file`; pdf/jpg/png) | `#vouchers-endpoint-upload-a-file-to-a-voucher` |
| Max. Dateigröße 5 MB für Belege | — | `#files-endpoint` |
| Suche nach Belegnummer (vor jedem unsicheren Wiederholen) | `GET /v1/voucherlist?voucherType=purchaseinvoice&voucherStatus=any&voucherNumber=<n>` | `#voucherlist-endpoint-retrieve-and-filter-voucherlist` |
| Buchungskategorie „Fahrtkosten MA“ | — | `#vouchers-endpoint-list-of-categoryids` |
| Rate-Limit „up to 2 requests per second“ | — | `#api-rate-limits` |
| Fehlercodes (401, 403, 406, 409, 415, 429, 500/503/504), altes Format `{"IssueList":[…]}` | — | `#error-codes`, `#error-codes-legacy-error-response` |

Gesendete Felder (`POST /v1/vouchers`), sonst nichts:
`type: "purchaseinvoice"`, `voucherStatus: "open"`, `voucherNumber`, `voucherDate` (`yyyy-MM-dd`), `totalGrossAmount`,
`totalTaxAmount`, `taxType: "gross"`, `useCollectiveContact: true`, `contactName`, `remark`,
`voucherItems: [{ amount, taxAmount, taxRatePercent: 19, categoryId }]`.
Nicht gesendet: `version` (laut Doku optional bei POST), `shippingDate` (nur Verkaufsbelege), `contactId` (verlangt einen
bestehenden Kontakt), `dueDate` (Lexware nimmt dann `voucherDate`).

Beträge: Brutto = angenommener Betrag; MwSt 19 % enthalten: `taxAmount = round(brutto − brutto/1,19; 2)`
(50.00 → 7.98; 119.00 → 19.00; 33.33 → 5.32; 0.01 → 0.00); `totalGrossAmount` = Summe der `amount`,
`totalTaxAmount` = Summe der `taxAmount`; immer mit 2 Nachkommastellen geschrieben.

### Name / Zahlungsabgleich
`contactName` mit `useCollectiveContact: true` trägt den Namen der Person, die die Tankanfrage gestellt hat. **Die
Lexware-Doku beschreibt keine Regel, nach der Zahlungen (Banküberweisungen) einem Beleg zugeordnet werden.** Gewählt
wurde `contactName` mit Sammelkontakt, weil es das einzige dokumentierte Feld ist, das den Namen des Zahlungsempfängers
trägt, ohne Kontakte in Lexware anzulegen („Name of the recipient or invoicing party if the collective contact is used“).

### Belegnummer und Idempotenz
`voucherNumber = "TB-" + die ersten 10 Hex-Zeichen von sha256(Beleg-ID)` (kein UUID einer Person, kein Name), in der Tabelle mit eindeutigem Index; bei einer (sehr unwahrscheinlichen) Kollision 16 Hex-Zeichen. Die Doku beschreibt **keine Idempotenz** für
`POST /v1/vouchers`. Unsere Idempotenz: eine Zeile je Tankbeleg; ist eine Lexware-ID gespeichert, wird nie wieder ein
Beleg angelegt (nur der Upload wird wiederholt; Lexware dedupliziert gleiche Dateien per Prüfsumme). War der Ausgang
eines POST unbekannt (Zeitüberschreitung/5xx), sucht der nächste Lauf zuerst per `voucherNumber` in der Voucherlist und
übernimmt einen Treffer, statt erneut anzulegen.

### Fehler
401/403 → Schlüssel prüfen (keine schnelle Wiederholung); 429, 5xx, Netz → Wiederholung mit wachsendem Abstand;
406/409/415/sonstige 4xx → dauerhaft (für diesen Inhalt keine Wiederholung). Gespeichert wird nur `Schritt:Status:Code`
(z. B. `voucher:406:missing_entity`) — nie der Schlüssel, nie ein Name, nie der Inhalt.

## Restrisiken
- **Voucherlist noch nicht nachgezogen / POST noch unterwegs (N7).** Die Suche per Nummer findet einen gerade angelegten
  Voucher nur, wenn Lexware ihn schon listet. Gegenmaßnahmen: jeder Aufruf wird nach 20 s abgebrochen
  (`AbortController`, **das Lesen des Antwortkörpers eingeschlossen**, R3), und ein Lauf startet einen Aufruf nur, wenn
  dieser samt Körper vor **90 s** endet — harte Obergrenze für den ganzen Lauf (unter dem pg_net-Timeout des Ticks, 120 s,
  und der Grenze einer Edge Function, 150 s). Ein Lauf dauert also höchstens 90 s, weit
  unter dem Bail von `holen` (10 min): kein POST ist mehr unterwegs, wenn die Zeile wieder abgeholt werden kann. Der
  erste Wiederholungsversuch kommt frühestens nach 1 min (Backoff), eine Wiederholung nach Rücknahme erst nach einer
  menschlichen Freigabe. Bleibt ein Rest-Risiko, wenn Lexware länger als das braucht: dann zeigt Lexoffice zwei Belege
  mit derselben Nummer, und die nächste Suche meldet `suche:mehrdeutig` (aufgegeben, von Hand in Lexoffice klären).
- **Übernommener Voucher (N1).** Wird ein Voucher per Nummer **vorgefunden** (Antwort verloren), vergleicht die Funktion
  `totalAmount` und `contactName` mit dem, was sie gesendet hätte; die Zeile zeigt **immer** „In Lexoffice vorgefunden —
  bitte dort prüfen“ (nie grün „gesendet“), mit dem Betrag, den Lexware hält (`betrag_lexoffice`), und nur einem Merker
  für den Namen (`name_abweichend`; der Name selbst wird nie gespeichert). Lexware wird nicht korrigiert.
- Lexware dokumentiert **keine Idempotenz** für `POST /v1/vouchers`; die Suche per `voucherNumber` vor jedem unsicheren
  Wiederholen schließt Doppelbelege aus, solange Lexware den gerade angelegten Beleg in der Voucherlist schon zeigt.
- Kategorie „Fahrtkosten MA“ ist von der Inhaberin bestätigt; Lexware nennt seine Liste „nicht vollständig“.
- Belege, die als `trocken` markiert sind, gehen nur über „Erneut an Lexoffice freigeben“ hinaus (005140), und erst, wenn die Funktion im echten Modus läuft.
