# UMZUG D9 (Los U9 « Rest ») — jede Domäne ihre Zeile

Stand 31.10.2026. Branch `feat/umzug-u9-rest`, auf dem KERN K1-UMZUG-U1 (`c52db4b7b` aus `feat/umzug-u1-eventlog`, gemergt; Migrationen `20261031161100`–`161500`).
Kein Prod-Zugriff durch das Los. Die Schritte unten führt der Deploy-Agent aus, **je Domäne**, eine nach der anderen.

## Was gebaut ist

| Migration | Inhalt |
|---|---|
| `20261031540000_d9_zeilentabelle_ohne_spiegel.sql` | Tabelle `rest_kv_eintraege` (eine Zeile je Entität, `daten jsonb`, `kv_version`) + Spiegel `kvs_<d>` / Parität / Register für die sieben Schlüssel ohne Spiegel: `baustelle_delete_audit`, `admin_reset_audit`, `showroom`, `abschluss`, `app_ui` (`app:ui`), `woerterbuch`, `erloeszuordnung` |
| `20261031540100_d9_index_tuer.sql` | Tür `d9_index_setzen(p_key, p_ops)` für `state:fileindex` und `state:chatindex` (Listen von Kennungen, die der KERN nicht je Eintrag kann). CAS je Kennung (`erwartet`), Zeile je Kennung in `kv_zeilen`, KV-Kopie in derselben Transaktion. Prüfung `d9_index_paritaet(key, anwenden)` |
| `20261031540200_d9_kern_anmeldung.sql` | 24 Zeilen in `kv_zeilen_domaenen` (`los = 'D9'`), damit `kv_zeilen_setzen` (KERN) diese Domänen schreibt. 17 weitere bleiben wegen Write-Skew BLOB (Abschnitt « Write-Skew ») |

Client: `src/lib/umzug/d9.js` meldet dieselben 24 Domänen an (`zeilenDomaeneAnmelden`) und hängt die Index-Tür an den KERN-Haken (`zeilenTuerSetzen`). Geladen wird das Modul in `src/main.jsx:12`.

**Querschreiber.** Kaskade, Backup/Reset, Demo, Duplikation, Löschgeste und Eigen-Weg rufen alle `sSet` auf. Bei EIN schreibt der Haken die Zeile. Die Bank prüft, dass dabei keine Blob-Schreibung entsteht. Demo-Schlüssel (`demo:`) gehen immer den heutigen Weg.

## Schalter

`app_config.read_from["schreib_zeile.<domaene>"] = "ein"`, je Domäne. Fehlt der Eintrag oder hat er einen anderen Wert, gilt AUS: Es bleibt der heutige Weg, Byte für Byte.

Domänen am KERN (`<d>` = Name in `kv_zeilen_domaenen`):
dispomsgs, baustellenfotos, dateien_status, dateien_archiv, dokumentation_regeln, kundenkataloge, qm_freigaben, nachfassen, anschlag_lesungen, brett, brettack, ketten, lehren, steuerfaelle, distanzmatrix, aufgabenerinnerung, aufgabenerinnerung_zurueck, bueroabschluss, buerokonfig, monatsabschluss, showroom, abschluss, app_ui, erloeszuordnung (24).

**Seit 01.11. ebenfalls am KERN (K1-BAU-ZEILE-A, mit Wächter-Zeile):** chat, nichtkonformitaeten, auditmappen, statistik_befunde, statistik_entscheidungen, ln_postfach, lnklaerung, sakrakanal, projekte, nachtraege, finanzen, statistik, baustelle_delete_audit, buero, anschlaege, admin_reset_audit, woerterbuch (17), dazu dokumentkatalog, baustellenfotos_papierkorb und 16 W4-Spiegel. Bis 01.11. blieben die 17 BLOB, und der Schalter war wirkungslos. Abschnitt « ZEILE-A » unten.

Domänen an der Index-Tür: fileindex, chatindex.

Ohne Schalter, weil schon eine Zeile je Entität: `file:*`, `foto:*` (Zeile `kv_dateien_stand`), `geo:*`, `geoadr:*`, `route:*` (Zeile `geo_cache`) und `statistik_wirtschaftregeln` (ein einziger Wert). Jede Entität ist hier ein eigener KV-Schlüssel, also ist der CAS des Schlüssels schon der CAS je Zeile.

## Runbook je Domäne `<d>` (Schlüssel `<k>`)

**1. Vorschau.** Zählung KV gegen Tabelle:

```sql
select public.kv_spiegel_angleichen('<d>', false);   -- Spiegeltabelle ↔ KV (Domänen aus 20261031540000 : vorher kv_spiegel.<d> = an)
select public.kv_zeilen_rueckfuellen('<d>', false);  -- KERN : gelesen / neu / bereits
-- Index :
select public.d9_index_paritaet('<k>', false);       -- kv / zeilen / fehlt / ueberzaehlig
```

**2. Sicherung.** Den Schlüssel exportieren:

```sql
copy (select key, version, value from public.app_state where key = '<k>' or key ~ '<muster>') to stdout;
```

**3. Neue Spiegel.** Nur für die sieben Domänen aus `20261031540000`:

```sql
update public.app_config set value = value || '{"<d>": "an"}' where key = 'kv_spiegel';
select public.kv_spiegel_angleichen('<d>', true);
```

**4. Rückfüllen** der Zeilen:

```sql
select public.kv_zeilen_rueckfuellen('<d>', true);   -- bzw. d9_index_paritaet('<k>', true)
```

**5. Schalter an:**

```sql
update public.app_config set value = value || '{"schreib_zeile.<d>": "ein"}' where key = 'read_from';
```

Die Browser lesen die Karte innerhalb von 5 Minuten neu.

**6. Zählprüfung.** Vorgabe: `abweichend = 0`, `fehlen_in_zeilen = 0` bzw. `fehlt = 0`, `ueberzaehlig = 0`. Dazu 24 h lang `ausstand_*` für `<k>` beobachten.

```sql
select public.kv_zeilen_paritaet('<d>');
select public.d9_index_paritaet('<k>', false);
```

**7. Rollback.**

```sql
update public.app_config set value = value - 'schreib_zeile.<d>' where key = 'read_from';
```

Die KV bleibt durchgehend gültig, denn der Server zieht sie bei jeder Zeilen-Schreibung nach. Nichts muss zurückgespielt werden.

## Bewusst offen

- **Erledigt 01.11. (ZEILE-A):** Der KERN liest `id` der Spezifikation seit v2b (`kv_zeilen_eid`). Beide Domänen sind jetzt angemeldet. Alter Text: **`dokumentkatalog`, `baustellenfotos_papierkorb`.** Die Kennung ist zusammengesetzt (`kv_lese_quellen.spec.id` = `[version, beobachtetAb]` bzw. `[baustelleKey, id]`). Der KERN schreibt Listen nur über `id`. Bis der KERN eine Kennungsregel je Teil kennt, bleibt es beim heutigen Weg, ohne Schalter.
- **Erledigt 01.11. (ZEILE-A, Vorschlag ② Server):** Die Tür antwortet einem Konto mit Teilsicht `aus` (`eigen: true`). Alter Text: **`monatsabschluss`, `buerokonfig`, `bueroabschluss` (Eigen-Schlüssel).** Ein Konto, das nur seinen Teil liest, rechnet seine Änderung gegen diesen Teilstand. Die Tür vergleicht `alt` mit dem vollen Eintrag und meldet dann einen Konflikt. Daten gehen nicht verloren, aber die Geste wird abgewiesen. Einschalten erst, wenn der KERN die Eigen-Sicht berücksichtigt, oder nur für Konten mit voller Sicht.
- **Basis fehlt.** Hat der Browser einen Schlüssel nie gelesen, schreibt der Haken den ganzen Wert. Das ist das Verhalten des KERN.
- **Outbox.** Für die Index-Tür gibt es kein eigenes `nachsenden`. Was offline wartet, geht nach dem Neuladen als Blob, wie bei der generischen KERN-Tür.
- **KERN Nachtrag (8), erledigt mit `c52db4b7b`.** Fehlt `kv_zeilen_setzen` auf dem Server (PGRST202), fällt die generische Tür jetzt auf den Blob zurück (wie die Index-Tür). Bank `d9-pglite` › NACHTRAG (8) grün. **Vor dem Einspielen von 20261031540200 trotzdem keinen Schalter einschalten.**
- **KERN v2b, K2 (offen, an U1):** `zeileGelesen` verwirft eine Lesung mit `losAm <= ZEILE_ZEIT` (`src/lib/storage.js`). Startet die nächste Lesung in derselben Millisekunde, in der die eigene Zeile gebucht wurde, bleibt die alte Basis stehen; die nächste Geste bekommt eine falsche (sichere) Kollision. In `d9-pglite` › « je Domäne (a) » und « R12 B1 » sporadisch rot (je Lauf eine andere Domäne); mit `<` 3/3 grün. Nicht im D9-Los geändert.
- **Beobachtung für K1-U1.** Ein Gerät, das zuvor über die Tür geschrieben hat (`nachlesen`, `nachKollision`), bekommt beim späteren Rückfall auf den Blob `Kollision: <k>`, obwohl es den Schlüssel neu gelesen hat. Mit einem frischen Gerät läuft der Rückfall sauber durch.
- **Nachtrag (6).** D9 sendet nur `alt`, nie `version`. **Nachtrag (7).** Entfernen über die Tür ist für alle D9-Domänen mit Einträgen grün: Keiner ihrer Schlüssel steht in `LISTEN_FORMEN`, `entfernenNehmen` greift also nicht.

## plan:week:* (Domäne `plan_week`, Nachtrag 31.10.)

**Heute.** Ein Planer-Geste schreibt zuerst die Tabellen über `plan_woche_schreiben`. Das läuft schon je Kasten: der CAS je Kasten geht über `p_gelesen`, ein Refus heißt `kasten_geaendert` und nennt die Liste der Kästen. Danach schreibt der Browser die **ganze Woche** als Kopie `plan:week:<tag>` (`kvKopie`, planung.js:559–563), mit dem CAS des Schlüssels. Gemessen in der Bank, Basis AUS: zwei Planer an zwei Kästen erzeugen 3 Blob-Schreibungen der Woche, darunter eine Wiederholung. Ein später Wiederholer kann die Kopie mit einem älteren Stand überschreiben.

**Neu.** Migration `20261031540300_d9_plan_woche_zeile.sql` bringt `plan_woche_schreiben_zeile(p_tag, p_woche, p_gelesen)`.
- Die Funktion ist INVOKER und ruft `plan_woche_schreiben` unverändert auf: gleiche Rechte, gleiche Refus.
- Danach schreibt sie in **derselben Transaktion** und unter der Sperre der Woche die Kopie: `plan:week:<tag>` = die Woche, die der Server rendert. Das geschieht mit der RLS des Aufrufers.
- Scheitert die Kopie, bleibt die Tabellen-Schreibung bestehen (Unter-Transaktion). Die Antwort ist dann `kv:'fehler'`, und der Browser macht `kvKopie` wie heute.

**Client** (`src/data/repositories/planung.js`): Die Zeilen 535, 538 und 863 sind an Ort und Stelle geändert, der Rest steht am Dateiende. Die zitierten Zeilennummern verschieben sich nicht.
- Bei EIN ruft `tabellenSchreiben` die neue Tür auf. Bei `kv:'server'` fällt `kvKopie` weg; die Schreibabsicht wird gemerkt, damit das Echo nicht als fremde Änderung zählt.
- Bei PGRST202 gilt der heutige Weg.

**KASTEN-01 bleibt erhalten.** Die Kopie ist die Woche des Servers selbst. Die Lese-Garde ist unverändert, und eine ärmere Kopie geht nie in die Tabellen zurück (Bank).

**Schalter:** `read_from["schreib_zeile.plan_week"] = "ein"`, nur wirksam bei `read_from.planung = tables`. Rollback: den Wert entfernen.

**Runbook:**
1. Vorschau: `select count(*) from app_state where key like 'plan:week:%'`.
2. Sicherung: Export der `plan:week:%`-Zeilen.
3. Schalter an.
4. Prüfung: 24 h lang `ausstand_*` für `plan:week:*` = 0; Abgleichzähler `planung.nachgezogen` unverändert.
5. Rollback: Schalter aus. Kein Rückfüllen nötig, die Kopie ist bei jeder Geste vollständig.

**Bank** `src/__tests__/umzug/d9-plan-week-pglite.test.js` (7/7 grün):
- EIN, zwei Planer an zwei Kästen gleichzeitig: 0 Kollisionen, 0 Verlust, 0 Browser-Schreibungen von `plan:week`, Kopie = Tabellen. Auch die nächste Geste geht durch.
- Derselbe Kasten: genau ein `kasten_geaendert [0]`. Der Sieger steht in Tabellen und Kopie.
- AUS: heutiger Weg.
- KASTEN-01 bleibt.
- Fehlt die Tür: heutiger Weg.

**Offen und Befund:**
- Die Ablage beim Seitentod (`vormerkenWeek`, planung.js:1134) und Backup-Restore schreiben weiter die ganze Woche. Das ist das Sicherheitsnetz von heute: Beim nächsten Start übernimmt die Lese-Abgleichung sie in die Tabellen.
- **Befund behoben (unabhängig vom Schalter).** Bisher ergab die erste gleichzeitige Bearbeitung einer frisch angelegten Woche `kasten_geaendert` auch für Kästen, die keiner angefasst hatte.
  - *Ursache:* Der Server vergleicht je Kasten `md5` über die gesendete Form (`plan_kasten_hash`) und speichert die Form der ersten Schreibung. War die Woche im Speicher nicht über `leererTag` gebaut (fehlende Felder → `null` im Paket), gibt die Relesung `""` zurück. Der unberührte Kasten ging dann mit einer anderen Prüfsumme zurück, der erste Planer schrieb alle Kästen neu, und der zweite bekam eine Kollision.
  - *Fix (planung.js:536 an Ort und Stelle, Funktion am Dateiende):* `tabellenSchreiben` sendet immer die kanonische Form `packWeek(unpackWeek(packWeek(week)))`. Gemessen: gesendet = gespeichert = gerendert = zurückgeschickt.
  - *Verträglichkeit:* Keine Migration, kein Server-Code, kein Umschreiben gespeicherter Wochen. Die gespeicherten Prüfsummen bleiben gültig, weil Wochen, die über den Bildschirm geschrieben wurden, schon in dieser Form vorliegen (Prod-Parität 57/57). Eine Altwoche mit `null` im Speicher normalisiert sich bei der nächsten Schreibung, wie heute.
  - *Bank:* « Empreinte » und « FRISCHE WOCHE » (AUS und EIN). Ohne den Fix sind beide rot, mit dem Fix grün.

## Vorschlag an K1-U1: kleinste KERN-Ergänzung (falls KERN v2 es nicht kann)

D9 ändert keine KERN-Dateien. Beide Punkte gehen an K1-U1.

**① Zusammengesetzte Kennung** (`dokumentkatalog` id `[version, beobachtetAb]`, `baustellenfotos_papierkorb` id `[baustelleKey, id]`).

*Server.* In `kv_zeilen_setzen` wird der Listen-Vergleich `e ->> 'id' = v_id` ersetzt durch `public.kv4_id(e::jsonb, s -> 'id') = v_id`. `kv4_id` ist bestehender Code aus 20261027010000 und fügt Felder mit « | » zusammen. Dasselbe gilt in `kv_eintrag_text` (Form `liste`: Positionssuche), in `kv_zeilen_rueckfuellen` und in `kv_zeilen_paritaet`. Die Prüfung „id des neuen Eintrags passt nicht“ wird zu `kv4_id(v_nj, s -> 'id') = v_id`.

*Client.* `paareListe` in `lib/kvEintraege.js` nimmt `teil.id` (Zeichenkette oder Liste) und baut die Kennung genauso. Ohne `id` im Spec bleibt alles wie heute.

D9 meldet die beiden Domänen danach mit `"id": [...]` im Spec an. Das ist eine Migration und eine Zeile in `d9.js`.

**② Teilsicht-Schlüssel** (`monatsabschluss`, `buerokonfig`, `bueroabschluss`, Register `app_state_eigen_spec`).

*Client.* `zeileSchreiben` gibt `ZEILE_BLOB` zurück, wenn `eigenGelesen.hat(konto, key)` gilt, also wenn das Konto nur seinen Teil liest. Das ist dieselbe Wache wie im Prototyp `wip/k1-u3-prototyp`. Teilsicht-Konten gehen dann den heutigen Eigen-Weg (`app_state_eigen_schreiben`, der Server mischt). Konten mit voller Sicht schreiben je Zeile.

*Server.* `kv_zeilen_setzen` antwortet `{ok:false, grund:'aus'}`, wenn `app_state_eigen_spec_von(key)` für den Aufrufer eine Teilsicht ergibt. Das ist eine zweite Sicherung, damit kein Konto mit Teilsicht einen vollen Eintrag über `alt` vergleicht.

## Review R12 (K1), umgesetzt 31.10.

- **B1 (chatindex, Server-Schreiber).** `trg_97_chatindex_folgen` (r33) hängt bei einem neuen Faden die Kennung selbst an `state:chatindex`. Er ist ein **Querschreiber** des Index.
  - Neu: `trg_98_d9_index_zeilen` bucht die Zeile je Kennung in `kv_zeilen` für JEDEN Schreiber des Index (Tür, trg_97, Blob-Rückfall), in derselben Transaktion und nur bei EIN. Die Tür bucht nicht mehr selbst.
  - `dazu` ist idempotent und hat kein `erwartet`: Eine schon vorhandene Kennung ist kein Konflikt. `weg` behält `erwartet` und damit den CAS je Kennung.
  - Bank R12 B1: Parität 0, kein falscher Konflikt.
- **B2 (plan_week in `dual`).** Die Tür gilt nur bei `read_from.planung = "tables"`: im Client `_d9An` (`modusFuer`), im Server `d9_plan_tabellen_fuehren`. In `dual` schreibt der Server keine Kopie, der KV führt. Bank R12 B2.
- **N2/N3 (Reihenfolge).** `dazu` trägt `pos`, damit eine Umbenennung an Ort und Stelle (`bloeckeVerschieben`) Browser und Server in derselben Reihenfolge lässt. Ergäbe die Server-Rechnung eine andere Reihenfolge, etwa bei reiner Umsortierung oder einem neuen Eintrag in Objekt-Form, gilt der ganze Wert (Rückfall). Nichts wird still verworfen. Bank R12 N2/N3.
- **Alte null-Wochen.** Gemeint sind Wochen, die vor dem Fix `kanonischPacken` mit `null`-Feldern gespeichert wurden.
  - **AUS:** Die erste gleichzeitige Bearbeitung ergibt **einmal** `kasten_geaendert`, danach ist die Woche geheilt. Das ist so seit jeher und wurde gemessen.
  - **EIN:** keine Kollision. Beim Lesen schickt der Browser die kanonische Form der betroffenen Kästen an `d9_plan_empreinten_angleichen`. Unter der Sperre der Woche und nur bei Inhaltsgleichheit (Unterschied nur null ↔ "") wird die gespeicherte Prüfsumme angeglichen und die gelesene übersetzt. Nur die Prüfsumme ändert sich, keine Planungsdaten, keine Migration.
  - Andere Unterschiede (fehlender Tag, normierte Funktion) bleiben wie heute.
  - Bank: null-Woche AUS (gemessen) und EIN (0 Kollisionen).
- **RLS.** `d9_index_setzen` als Rolle authenticated: Die Tür gibt genau das Recht der direkten app_state-Schreibung unter RLS, für Planer und MA. `plan_woche_schreiben_zeile` läuft in der Plan-Bank immer als authenticated (PostgREST-Nachbildung). Ein MA ohne `plan.write` bekommt 42501, weder Tabelle noch Kopie wird geschrieben.
- **Eigen-Schlüssel (D6-Befund).** Hat ein Konto einen Schlüssel nur zum Teil gelesen (`window.storage.alsTeilGelesen`, kvEigen), nimmt es nie eine Tür. Das gilt für alle KERN-Anmeldungen und die Index-Tür (`d9.js`, Wache wie D5) sowie für `plan_week` (`_d9An(tag)`).
  - Bank (MA `plan:week:*`; EL ohne `lohn.betraege_lesen` mit `monatsabschluss`, `buerokonfig`, `bueroabschluss`; unter RLS): AUS = EIN, nie eine Tür, 0 Lesefehler. Die Schreibung wird in beiden Stellungen gleich abgewiesen, weil `schreiben: nein` für Teilsicht gilt.
  - Ohne die Wache ist die Bank rot (plan_week: Tür gerufen).

## Write-Skew (Pflicht-Nachtrag 31.10.), umgesetzt

**Problem.** Heute schützt das CAS auf den ganzen Schlüssel auch Regeln über mehrere Einträge. Je Zeile kollidieren nur noch Schreibungen auf dieselbe Zeile.

**Inventar.** Gesucht wurde in den Repositories jeder D9-Domäne nach Prüfungen auf der ganzen Liste vor dem Schreiben (`.some(`, `.find(`, `filter(...).length`, Summen, `max(`, « schon / bereits », Nummern).

**Lösungen.**
- (a) Die Domäne bleibt BLOB: nicht in `kv_zeilen_domaenen`, nicht in `D9_KERN`. Liste in `D9_BLOB_WRITE_SKEW` (`src/lib/umzug/d9.js`).
- (c) Server: Die Regel wird in der Tür selbst durchgesetzt.
- Zeile: Die Regel liegt in einem einzigen Eintrag. Das CAS je Zeile schützt sie genauso wie heute.

**Bank** in `src/__tests__/umzug/d9-pglite.test.js`, Tests « WRITE-SKEW ». Ablauf je Regel:
1. Zwei Geräte lesen gleichzeitig (Schranke).
2. Beide prüfen die Regel auf ihrem Stand.
3. Beide schreiben.

Erwartet wird, dass genau eines durchkommt. Das andere bekommt eine benannte Kollision, liest neu, und die Regel greift.

### (a) BLOB — Regel über mehrere Einträge

Ergebnis je Domäne: `ok/regel`, 1 Kollision (ganzer Schlüssel), 0 Zeilen-RPC. Mit Schalter EIN antwortet `kv_zeilen_setzen` mit « nicht angemeldet ».

| Domäne | Regel (Fundstelle) |
|---|---|
| chat | `sendeSchluessel` eindeutig je Faden (`chat/repository.js` `schonGesendet`); `CHAT_MAX`-Rückhalt |
| nichtkonformitaeten | `schon_erfasst`: eine offene NK je Objekt (`lib/audit/nichtkonformitaeten.js`) |
| auditmappen | `schon_angelegt`: Titel eindeutig (`data/repositories/auditMappe.js:181`) |
| statistik_befunde | ein offener Befund je Gegenstand (`statistik/befunde.js:119`) |
| statistik_entscheidungen | ein Vorschlag « Vorgeschlagen » je Gegenstand (`statistik/entscheidungen.js:90`) |
| ln_postfach | `woche_schon_abgeschlossen`: ein offener Abschluss je KW (`ln/postfachRepository.js:200`) |
| lnklaerung | `schonGefragt`: eine offene Klärung je Datei (`ln/klaerung.js:82`) |
| sakrakanal | `clientRequestId` / Zwilling eindeutig (`ln/kanalRepository.js:91`) |
| projekte | Projekt-Referenz eindeutig (Doublon-Prüfung über die Liste) |
| nachtraege | Nummernkreis; Kandidat « schon gestellt » (`nachtragKandidaten`) |
| finanzen | Rechnungsnummern; Summen über die Teile rechnungen, ausgaben und kostenmodell |
| statistik | Summen über zuordnungen und eigeneKosten; einstellungen hängt an den anderen Teilen |
| baustelle_delete_audit | `alterVersuch`: ein Versuch je Baustelle (Kaskade) |
| buero | `clientRequestId` / gleicher Inhalt eindeutig (`lohn/buero.js:261`, `:299`) |
| anschlaege | `clientRequestId` / gleicher Inhalt über items (`anschlaege/repository.js:91`, `:118`); rufe hängt an items |
| admin_reset_audit | derselbe Ruf (`clientRequestId`) = derselbe Eintrag, geprüft am **letzten** Listeneintrag (`lib/backup.js:1055-1060`, `:1347-1352`, `letzte.ruf === ruf`); neue ids tragen `Date.now()`, zwei gleichzeitige Rufe wären zwei Zeilen |
| woerterbuch | « ein Wort, eine Bedeutung »: `annehmen` lehnt ab, wenn ein **anderer** Eintrag mit gleichem `wort` schon angenommen ist (`lib/smart/woerterbuch.js:110`, `schon_angenommen`). Zusätzlich Bank mit dem echten `annehmen`: zwei Bedeutungen gleichzeitig → genau eine angenommen, die andere `schon_angenommen` |

Zurück an den KERN geht eine dieser Domänen erst, wenn eine der folgenden Bedingungen erfüllt ist:
- Eine Wächter-Zeile (b) wird mitgeschrieben, z. B. ein Zähler- oder Merkmal-Eintrag in der Spezifikation, den jede solche Geste mitändert.
- Für chat: Die Nachrichten-Kennung wird aus `sendeSchluessel` abgeleitet. Dann wird die Eindeutigkeit zur Eindeutigkeit der Kennung.
- Die KERN-Erweiterung `pruefen` (U1) ist da.

### Zeilen-Regeln — bleiben am KERN, die Regel liegt in der Zeile

Ergebnis je Regel: `ok/regel`. Genau eine benannte Kollision `{teil, id}` dieser Zeile. Die Nummer zählt genau um +1. Kein ganzer Wert, Parität 0.

| Domäne | Regel | Warum zeilenlokal |
|---|---|---|
| monatsabschluss | « Monat bereits geschlossen » (`abschluss/repository.js:204`) | Der Status steht im Eintrag des Monats |
| bueroabschluss | « Büro-Monat bereits geschlossen » (`lohn/buero.js:717`) | dito. Die Prüfung, dass `buero`-Einträge im Monat liegen, geht über Schlüssel hinweg und war schon heute ohne gemeinsames CAS (unverändert) |
| aufgabenerinnerung, aufgabenerinnerung_zurueck | « schon erledigt / schon zurück » je Aufgabe | ein Eintrag je Aufgabe |
| nachfassen | Nachfass-Nummer je Schlüssel (`audit/nachfassenRepository.js:106`) | Die Nummer steht im Eintrag desselben Schlüssels |
| ketten | `schon_erledigt` / `schon_abgebrochen` (`ketten/repository.js:724`, `:1022`) | Die Schritte stehen in der Kette, also einem Eintrag. Abwesenheiten werden über Schlüssel hinweg gelesen (unverändert) |
| lehren | `schon_geschlossen` (`erfahrung/repository.js:193`) | Ereignisse im Eintrag |
| steuerfaelle | `clientRequestId` je Faden (`einsatzsteuerung/repository.js:89`) | Die Historie steht im Faden, also einem Eintrag |

Wächter-Zeile (b) für woerterbuch und admin_reset_audit verworfen: Die Spezifikation kennt nur `id`, eine Zeile « angenommen je Wort » bzw. « letzter Ruf » wäre ein zweiter Eintragstyp in derselben Liste. Das ist nicht klein und nicht sauber, darum (a).

### Nachprüfung je KERN-Domäne (Review U9, 31.10.)

Gesucht im Client-Code je Schreiber (`.some(`, `.find(`, `.filter(...).length`, Summen, `max(`, Nummernkreise, « letzter Eintrag »). « Zeilenlokal » heißt: Die Prüfung liest nur den Eintrag, den die Geste auch schreibt; das CAS je Zeile schützt sie wie heute. Prüfungen über **andere** Schlüssel waren schon heute ohne gemeinsames CAS und sind unverändert.

| Domäne (24 am KERN) | Regel über mehrere Einträge | gefunden | Lösung |
|---|---|---|---|
| dispomsgs | – (Anhängen mit eigener id) | nein (geprüft R12) | KERN |
| baustellenfotos | Dublette über `fileId` (`dateien/repository.js:391`), `some(id)` beim Zurückholen (`:583`), Verschieben mit `schonDa` (`:660`) | nein — alle im Eintrag des Kastens; Verschieben schreibt beide Kästen in einer Tür-Schreibung (CAS auf beide Zeilen) | KERN, Zeile |
| dateien_status | Status je `dateiId`, gleicher Status = kein Schreiben (`:128`) | nein | KERN, Zeile |
| dateien_archiv | `alt` je id behält `entfallenAm` (`:310`); Status in `dateien_status` (anderer Schlüssel, unverändert) | nein | KERN, Zeile |
| dokumentation_regeln | ein Wert `schwellen` | nein | KERN, Wert |
| kundenkataloge | – | nein (geprüft R12) | KERN |
| qm_freigaben | – | nein (geprüft R12) | KERN |
| nachfassen | Nachfass-Nummer je Schlüssel (`audit/nachfassenRepository.js:106`) | nein — im Eintrag | KERN, Bank « Zeilen-Regeln » |
| anschlag_lesungen | Signatur je Anschlag/Leser (`anschlaege/repository.js:421`); Gültigkeit liest `state:anschlaege` (anderer Schlüssel) | nein | KERN, Zeile |
| brett, brettack | nur Demo-Saat (`legacy/App.jsx:2987`) und Migration lesend | nein | KERN |
| ketten, lehren, steuerfaelle | im Eintrag | nein (geprüft) | KERN, Bank « Zeilen-Regeln » |
| distanzmatrix | Cache je Paar `dist:art:von:nach` (`einsatzsteuerung/repository.js:282-407`), Lot-Schreibung ohne Invariante über Einträge | nein | KERN, Zeile |
| aufgabenerinnerung, aufgabenerinnerung_zurueck | « schon erinnert heute » je `aufgabeId` (`todo/repository.js:147`, `:194`) | nein — im Eintrag | KERN, Bank « Zeilen-Regeln » |
| bueroabschluss, monatsabschluss | im Eintrag des Monats | nein (geprüft) | KERN, Bank « Zeilen-Regeln » |
| buerokonfig | Kondition je `maId` (`lohn/buero.js:651`, `:692`); `wennOffen` liest `bueroabschluss` (anderer Schlüssel) | nein | KERN, Zeile |
| showroom | – | nein (geprüft R12) | KERN |
| abschluss | « abgerechnet » je `week.tag` (`legacy/App.jsx:6418`) | nein | KERN, Zeile |
| app_ui | zwei Werte `lang`, `standard` | nein | KERN, Wert |
| erloeszuordnung | – | nein (geprüft R12) | KERN |
| **admin_reset_audit** | « derselbe Ruf am letzten Eintrag » | **ja** | **(a) BLOB** (oben) |
| **woerterbuch** | « ein Wort, eine Bedeutung » | **ja** | **(a) BLOB** (oben) |

### N4 — Lese-Policy `rest_kv_eintraege_lesen` (Bank)

`d9-pglite` › « N4 »: ein Mitarbeiter unter RLS (`set role authenticated`). Zeile sichtbar ⇔ KV-Schlüssel sichtbar, je der sieben Quellen; `erloeszuordnung` ist dem MA verborgen (0 Zeilen), `showroom` sichtbar. Mutationsprobe M6 (`using (true)`) → rot (Test « N4 Mutationsprobe M6 » und Lauf mit geänderter Migration).

**Befund Rechte (nicht D9, nicht geändert):** `state:admin_reset_audit` und `state:baustelle_delete_audit` haben heute keine Zeile in `app_state_lesematrix`, also `app_state_lesbar = true`: Ein MA liest beide Audits schon heute im KV. Die Tabelle folgt dem KV genau (die Policy erfindet kein Recht). Sollen die Audits dem MA verborgen sein, gehört eine Zeile in `app_state_lesematrix` (eigenes Los Rechte); die Bank wird dann automatisch strenger (Zeile ⇔ KV).

### (c) Server

- **fileindex, chatindex**: Jede Kennung steht höchstens einmal in der Liste. `d9_index_setzen` fügt mit `dazu` idempotent ein. Bank: Zwei Geräte fügen gleichzeitig dieselbe Kennung ein. Beide sind ok, die Kennung steht genau einmal, kein ganzer Wert.
- **plan_week**:
  - Das CAS je Kasten (`plan_woche_schreiben`, `p_gelesen`) ist schon heute die Regel im Tabellen-Modus. D9 legt nur die KV-Kopie auf den Server.
  - Bank `d9-plan-week-pglite`: gleicher Kasten → genau ein `kasten_geaendert`.
  - Dieselbe Person in zwei verschiedenen Kästen gleichzeitig ist im Tabellen-Modus heute schon möglich und durch D9 unverändert. Es ist kein neuer Write-Skew. Vermerkt als offener Punkt Planung, nicht D9.

## ZEILE-A (01.11.2026) — keine Domäne bleibt im Blob

Auftrag K1-BAU-ZEILE-A, Zweig `feat/r3638-zeile-a`. Inhaber-Weisung vom 01.11. gegen 01:55 Paris, wörtlich im Auftrag (`/home/user/k1/k1bauZEILEA.txt`): « ils doivent basculer..je tai dit que tout doit avoir leur ligne..plus rien ds les block ».

### Was gebaut ist

| Migration | Inhalt |
|---|---|
| `20261101565000_zeile_a_kern_v2i_waechter.sql` | **KERN v2i.** Tabelle `kv_zeilen_waechter`: RLS an, keine Policy, nur über DEFINER-Helfer. Eine Änderung `{ teil: "*waechter", id: <bereich> }` in `kv_zeilen_setzen` ist die **Wächter-Zeile**: CAS gegen die Basis der Geste (`basis_v`). Ein Konto mit Teilsicht bekommt von der Tür `aus` (`eigen: true`). Ohne `*waechter` gilt Zeichen für Zeichen v2h. |
| `20261101565100_zeile_a_kern_anmeldung.sql` | 35 Zeilen in `kv_zeilen_domaenen` (`los = 'ZEILE-A'`). Die Spezifikation wird aus `src/lib/umzug/zeileA.js` erzeugt; die Bank prüft, dass beide gleich sind. |

Client: `src/lib/umzug/zeileA.js` enthält die Domänen und Bereiche und hat keine Importe. Angemeldet werden sie in `d9.js` (`d9Anmelden`, über `zeileASchreiben`). `lib/schreibZeile.js` trägt `*waechter`. Fehlt die Basis-Version, gilt der heutige Weg.

**Wächter-Zeile.** Jede Geste, die einen Eintrag eines Bereichs anlegt, ändert oder entfernt, schickt den Bereich mit, und zwar vom alten wie vom neuen Eintrag.
- Der Server vergleicht die Version der Wächter-Zeile mit `basis_v`. Ist sie neuer, hat eine andere Geste denselben Bereich nach meiner Basis geschrieben. Dann kommt `konflikt {teil:"*waechter", id}`, und nichts wird geschrieben. Die Geste liest neu, und die Regel greift.
- Dasselbe gilt, wenn seit `basis_v` jemand an der Tür vorbei geschrieben hat (alter Client, `kv_zeilen_fremd` aus v2h).
- Gesten in verschiedenen Bereichen kollidieren nicht.
- Die Wächter-Zeile steht **nicht** im KV-Wert. Der Blob bleibt byte-gleich, die Parität ist unberührt.
- Fehlt ein Merkmal (Altdaten), wird der Bereich `<präfix>:*` (der ganze Teil). Für eine Domäne mit Regel gibt es also nie „keinen Wächter“.

### Je Domäne: Regel, Wächter, Grund

| Domäne | Regel über mehrere Einträge (Fundstelle) | Wächter (Bereich) |
|---|---|---|
| chat (`chat:konv:*`) | sendeSchluessel eindeutig je Faden (chat/repository.js:81, :345). Der Rückhalt CHAT_MAX entfernt den ältesten Eintrag; das schützt das CAS je Zeile des entfernten Eintrags | ja, `sk:<sendeSchluessel>` |
| nichtkonformitaeten | eine offene NK je Titel × Herkunft × Ziel (audit/nichtkonformitaeten.js:542) | ja, `nk:<titel|art|ref|zielart|zielid>` |
| auditmappen | Titel eindeutig (auditMappe.js:181) | ja, `titel:<titel>` |
| statistik_befunde | ein offener Befund je Baustelle × Titel × Besitzer (statistik/befunde.js:119) | ja, `bf:…` |
| statistik_entscheidungen | ein « Vorgeschlagen » je Baustelle × Problem × Maßnahme × Verantwortlich (entscheidungen.js:90) | ja, `ent:…` |
| ln_postfach | ein offener Abschluss je KW (postfachRepository.js:200); die letzte Erwartung je Schicht (:303) | ja, `kw:<kw>`, `sid:<sid>` |
| lnklaerung | eine offene Klärung je Schicht-Ref × Frage (klaerung.js:82) | ja, `kl:<frage>` (gröber) |
| sakrakanal | clientRequestId eindeutig; Zwilling ohne Ruf (kanalRepository.js:91) | ja, `ruf:` / `text:<von|text>` |
| projekte | Doublon Titel × Projekt-Nr × Kunde (projekte/repository.js:337) | ja, `p:…` |
| nachtraege | derselbe Nachtrag « erfasst » je Projekt; Nummernkreis je Projekt (:614) | ja, `pj:<projektId>` |
| finanzen | Rechnungsnummern, Summen über rechnungen, ausgaben und kostenmodell | ja, `summen:*` (ein Bereich); matpreise, reglinks und regZeit ohne Regel |
| statistik | Summen über zuordnungen und eigeneKosten; einstellungen hängt daran | ja, `summen:*`; papierkorb ohne Regel |
| baustelle_delete_audit | ein Wiederaufnahme-Versuch je Kaskade (baustelleCascade.js:2118) | ja, `kaskade:<kaskade>` |
| buero | clientRequestId (lohn/buero.js:261); gleicher Inhalt je Person × Tag (:299) | ja, `ruf:` / `inhalt:<ma|datum>` |
| anschlaege | clientRequestId oder gleicher Inhalt über items (:91, :118). `rufe` ist ein einziger Wert, also eine Zeile | ja, `ruf:` / `inhalt:<titel>` |
| admin_reset_audit | derselbe Ruf am letzten Eintrag (backup.js:1055, :1347) | ja, `ruf:<ruf>` |
| woerterbuch | ein Wort, eine Bedeutung (smart/woerterbuch.js:110) | ja, `wort:<wort>` |
| dokumentkatalog | eine Beobachtung je Katalog-Version (katalogRepository.js:76) | ja, `v:<version>` |
| baustellenfotos_papierkorb | keine: Kennung Kasten × Foto, Ersetzen am Ort | **nein**, das CAS je Zeile genügt |
| antraege | Überschneidung je Person, die Regel vergleicht nur `name` (abwesenheit/logic.js:673); Doppel je clientRequestId (D7_BLOB) | ja, `p:<name>` + `ruf:`. Nicht nach maId (R72 B1: der MA-Weg hat keine maId) |
| azkkorrektur | Inhalts-Garde je Person in der Minute (D7_BLOB) | ja, `ma:<ma>` |
| bareme | keine: die Kennung abIso × baremId ist die Eindeutigkeit | **nein** |
| dokumentregister | keine: eine Zeile je Wurzel | **nein** |
| fahrgemeinschaft_regeln, unterkunft_regeln, unterkunft_entscheidung_regeln | Schwellen über mehrere Felder (U8 hatte blob) | ja, `regeln:*`. Ein Feld je Zeile (Form `objekt`) |
| lnanfragen | eine offene Anforderung je Kasten (anfrageRepository.js:61) | ja, `a:<key>` |
| lohnexporte | ein « aktuell » je exportSchluessel (lohnexport.js:205) | ja, `ex:<monat|typ|mitarbeiter>` (ohne Kanal, also gröber) |
| lohnklaerung | Nummernkreis K-<monat>-NNN, höchste + 1 (klaerung.js:122) | ja, `nummernkreis:*` |
| lohnkonditionen | eine Kondition je Schlüssel + gültig ab (konditionen.js:245) | ja, `kond:<schluessel>` |
| lohnkonfig | Werte, die zusammen gelten | ja, `konfig:*` |
| notifstatus | keine: ein Eintrag je Namensraum (`ma:<id>`, `dispo:<drole>`) | **nein** (Form `objekt` statt `notifstatus`) |
| planungsfaelle | offener Fall tag × name × schichtKey (U8 hatte blob, weil die Wurzel-Liste keinen Platz hatte) | ja, `pf:…` (die Wächter-Zeile liegt am Server) |
| sentinelle | keine: die Kennung art × schluessel × am | **nein** |
| sonstige_antraege | ein offener Tausch je Schicht (schichtSchluessel = schichtOrt, antraege/repository.js:161); ein Check-in je zuweisungRef | ja, `tausch:<weekTag|block|tag>` / `ruf:`, `ci:` |
| monatsabschluss, buerokonfig, bueroabschluss | schon am KERN (D9); die Regel liegt in der Zeile (Abschnitt « Zeilen-Regeln ») | **nein** (zeilenlokal). Teilsicht → Tür `aus` (`eigen`) |
| kaskaden | — | schon am KERN als `kaskade_journal` (U3, Schlüssel `state:kaskade_journal`) |

### Runbook je Domäne `<d>` (Schlüssel `<k>`)

Dieselben Schritte wie oben (« Runbook je Domäne »), in dieser Reihenfolge:

1. **Vorschau:** `select public.kv_zeilen_rueckfuellen('<d>', false);`
2. **Sicherung:** `copy (select key, version, value from public.app_state where key = '<k>') to stdout;` Für chat `key like 'chat:konv:%'`.
3. **Rückfüllen:** `select public.kv_zeilen_rueckfuellen('<d>', true);`. Wächter-Zeilen braucht es dafür nicht: Eine fehlende Wächter-Zeile hat die Version 0, die erste Geste des Bereichs legt sie an.
4. **Schalter an:** `update public.app_config set value = value || '{"schreib_zeile.<d>": "ein"}' where key = 'read_from';`
5. **Parität:** `select public.kv_zeilen_paritaet('<d>');`, Vorgabe `abweichend = 0` und `fehlen_in_zeilen = 0`. Dazu 24 h lang `ausstand_*` für `<k>` beobachten. Wächter: `select count(*) from public.kv_zeilen_waechter where schluessel = '<k>';` (als service_role).
6. **Rollback:** `update public.app_config set value = value - 'schreib_zeile.<d>' where key = 'read_from';`. Die KV bleibt gültig, und die Wächter-Zeilen bleiben ohne Wirkung stehen.

**Reihenfolge des Einspielens:** zuerst 20261101565000 (KERN v2i), dann 20261101565100. Kein Schalter vor beiden. Ein Client ohne ZEILE-A schickt keinen `*waechter` und schreibt bei EIN den ganzen Wert an der Tür vorbei. Die Marke `kv_zeilen_fremd` sorgt dann dafür, dass die nächste Wächter-Geste eines neuen Clients kollidiert und neu liest. Den Schalter je Domäne also erst einschalten, wenn alle Clients die neue Version haben (wie bei v2h).

**Bank** `src/__tests__/umzug/zeile-a-pglite.test.js` (9 Tests):
- Anmeldung Server = Client.
- Je Domäne (a): verschiedene Bereiche, 0 Verlust, 0 Blob, Parität 0.
- (w): selber Bereich gleichzeitig, genau einer kommt durch, eine benannte Wächter-Kollision, die Regel hält.
- **Mutationsprobe ohne Wächter:** In jeder Domäne mit Regel sind dann zwei Einträge offen. Das ist der nachgewiesene Write-Skew.
- (b): dieselbe Entität ohne Regel ergibt eine Zeilen-Kollision.
- (d): AUS ist byte-gleich, ohne RPC.
- Alter Client (fremd), Wächter-Tabelle und Tür, Teilsicht (`eigen`).

`d9-pglite` › « WRITE-SKEW (umgestellt) »: Bis 01.11. bewies dieser Test, dass der Schalter wirkungslos ist. Jetzt beweist er die Regel über die Wächter-Zeile.

## LOT A (03.11.2026) — plan_week und plan_index eingeschaltet

- `20261103170000_lot_a_plan_week_server_kopie.sql` : Schalter `schreib_zeile.plan_week = ein` und Wache `trg_14_plan_week_kopie_wache` (BEFORE auf `app_state`, nur `plan:week:*`, nur Rolle `authenticated`). Schreibt ein alter Client eine Kopie, deren Kästen/Struktur von den Tabellen abweichen, setzt der Server die Woche der Tabellen ein ; der verdrängte Wert steht in `plan_week_kopie_ersetzt`. Eine gleiche Kopie bleibt Byte für Byte.
- `20261103170100_lot_a_plan_index_spiegel_tuer.sql` : Nachzug `plan_kv_index` (nur INSERT … ON CONFLICT DO NOTHING), `kv_spiegel.plan_index = an`, `schreib_zeile.plan_index = ein`.
- `20261103170200_lot_a_plan_wochen_lesen_schneller.sql` : `plan_wochen_lesen` — Recht einmal, eine Abfrage, `json`.
- Prüfung : `select public.kvs_plan_paritaet(), public.kvs_plan_index_paritaet();` und `select count(*) from public.plan_week_kopie_ersetzt;`.
- Rollback : je Migration im Kopf.
- Bank : `src/__tests__/lot-a-planung/zwei-planer-pglite.test.js`.
