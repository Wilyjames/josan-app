# Zugänge je Profil wie am 27.10.2026 (Ende des Tages)

K4-RECHTE-ZURUECK, 30.10.2026. Grundlage ist der Entscheid des Inhabers in #43: Kommentar 6522735763 und die Korrektur 6522744937.

> „Ich spreche nicht vom Umzug der Tabellen Domäne für Domäne, sondern von den **Zugängen, die am 27.10. für jedes Profil da waren**.“

**Was zurückgestellt wird:** Rechte, Menüs (`ansicht.*`), Module je Profil, Sonderrechte (`sonder.*`) sowie Lesen und Schreiben.
- Module je Profil sind nur eine Sicht auf `role_permissions` (`src/lib/rechteModule.js`). Sie haben keine eigene Tabelle.
- Alle Zugänge stehen in **`role_permissions`**. Dazu kommt **`plan_spalten_rechte`** für die Spalten des Wochenplans.

**Was nicht zurückgestellt wird:** der Ort der Daten (KV oder Tabellen), die Daten selbst, der Katalog und die Mechanik, also die Wachen in Abschnitt 4.

Für diesen Datenlauf gilt eine **Ausnahme** von der Regel „bestehende Rechte nie ändern“. Sie gilt nur für das Skript, das der Deploy mit eigenem OK des Inhabers ausführt. Im Code bindet weiterhin nichts ein Recht an eine Rolle.

## 1. Stichtag und Quellen

- **Stichtag:** `2026-10-27T23:00:00Z`, also der 28.10. um 00:00 Berliner Zeit (MEZ).
  - Code-Stand am Stichtag: **`0440fc7d9`**. Das ist der letzte Mainline-Commit vor dem Stichtag (27.10. 22:14 MEZ, „Release 3.4: Assistent-KI“). `git log --until=2026-10-28T00:00` bei Maschinenzeit MEZ.
  - Er enthält 288 Migrationen, darunter `20261028030000` (Rechte-Einheit, 182 Client-Rechte) und `20261028030300` (②b), beide am 27.10. 10:45 eingespielt.
  - Heute: **`ad11ace5f`** (r363) mit 381 Migrationen, also 93 neu.
- **Achtung, eine eingespielte Migration wurde nachträglich geändert:** `20261028030000_w4_rechte_einheit.sql` hat seit dem 27.10. sechs Commits bekommen, zum Beispiel QM in 24 Menü-Standards, `schreiben.dossier` und `schreiben.stammdaten_import`. Prod hat die Fassung, die beim Einspielen galt. Ein PGlite-Neubau aus `ad11ace5f` ist deshalb **nicht** gleich Prod. Das Skript nimmt den Stand vom Stichtag daher aus dem **Journal von Prod** und nicht aus einem Neubau.
- **(a) Migrationen, in PGlite gebaut:** Die Seed-Datei kommt früh hinein, wie die Saat im Juli in Prod. Mit `node scripts/rechte/zurueck-auf-27-10.mjs --stand-erzeugen` entsteht `scripts/rechte/zurueck-auf-27-10.stand.json`.

| | rp 27.10. (`0440fc7d9`) | rp heute (`ad11ace5f`) | Prod (Eckdaten) |
|---|---|---|---|
| Seed früh | **1837** | **1831** | 3.5: 1826 · 3.5.3: 1840 · ab r358: 1832 |
| Seed spät | 1839 | – | |

  - Die Unterschiede zu Prod kommen aus der Prod-Geschichte: Änderungen am Rechte-Schirm vor W4, die Fassung von `030000` beim Einspielen und QM −14. Die absolute Zahl liefert nur Prod selbst, siehe (b).
- **(b) Prod-Journal:** `trg_99_audit` (Migration `20260717000003`) schreibt **jede** eingefügte und jede gelöschte Zeile von `role_permissions` und `plan_spalten_rechte` nach `event_log`, in derselben Transaktion. Das gilt für Migrationen ebenso wie für den Rechte-Schirm (`rechte_setzen` schreibt zusätzlich `rechte.geaendert`).
  - Keine Migration seit dem 27.10. löscht Zeilen aus `event_log` oder schaltet einen Trigger ab (geprüft).
  - Der Stand am Stichtag ist also: heute, rückwärts um jedes Journal-Ereignis seit dem Stichtag. **Das ist die Standard-Quelle des Skripts.**
- **(c) Sicherung:** Im Repo gibt es **kein** Schema `sicherung.*`.
  - `public.sicherungen` und `public.sicherung_tabellen` (`20260912290000`) sichern nur Tabellen der Klasse `betrieb`/`gemischt`. `role_permissions` und `plan_spalten_rechte` sind `referenz`, eine solche Sicherung enthält sie also voraussichtlich nicht. Die Lese-Abfrage C2 unten prüft das.
  - Die tägliche physische Sicherung der Plattform ist nicht per SQL lesbar. Man könnte sie nur in ein separates Projekt zurückspielen; ein Restore an Ort und Stelle kommt nicht in Frage.

## 2. Unterschied je Profil: heute gegen den 27.10., aus den Migrationen

„Kommt zurück“ bedeutet: Das Profil hatte das Recht am 27.10. und hat es heute nicht. „Neu, nicht 27.10.“ bedeutet: Das Recht gab es am 27.10. noch nicht, es steht nicht im Katalog von `0440fc7d9`. Solche Rechte **bleiben wie heute**, siehe Abschnitt 3.

| Profil (rolle / drole) | kommt zurück | fällt weg | Menü/Modul | Sonderrecht | neu, nicht 27.10. (bleibt) |
|---|---|---|---|---|---|
| administrator / master | 0 | 0 | – | – | `sonder.antrag_tausch`, `sonder.papierkorb_lesen`, `schreiben.dossier`, `schreiben.stammdaten_import` |
| geschaeftsfuehrung / chefin | 0 | 0 | – | – | `sonder.antrag_tausch`, `schreiben.dossier`, `schreiben.stammdaten_import` |
| teamleiter | 1: `fuhrpark.daten_lesen` | 0 | – | – | `sonder.antrag_tausch`, `schreiben.dossier`, `schreiben.stammdaten_import` |
| einsatzleiter | 0 | 0 | – | – | `sonder.antrag_tausch`, `schreiben.dossier` |
| einsatzplaner (v1) | 3: `fuhrpark/notation/verwaltung.daten_lesen` | 0 | – | – | – |
| verwaltung | 1: `notation.daten_lesen` | 0 | – | – | `sonder.papierkorb_lesen`, `schreiben.dossier` |
| lohn | 3: `fuhrpark/notation/verwaltung.daten_lesen` | 0 | – | – | `schreiben.dossier` |
| statistiker | 3: dieselben | 0 | – | – | `schreiben.dossier` |
| projektmanager | 3: dieselben | 0 | – | – | `schreiben.dossier` |
| materialwirtschaft / material | 3: dieselben | 0 | – | – | `schreiben.dossier` |
| ln_manager / lnb | 3: dieselben | 0 | – | – | `schreiben.dossier` |
| unterkunft | 3: dieselben | 0 | – | – | `schreiben.dossier` |
| kraftstoff | 2: `notation/verwaltung.daten_lesen` | 0 | – | – | `schreiben.dossier` |
| fuhrpark | 2: `notation/verwaltung.daten_lesen` | 0 | – | – | `schreiben.dossier` |
| fahrgemeinschaft | 2: `notation/verwaltung.daten_lesen` | 0 | – | – | `schreiben.dossier` |
| qualitaetsmanagement / qm | 0 | 0 | – | – | – |
| mitarbeiter | 0 | 0 | – | – | – |

- **Summe aus den Migrationen:** 29 kommen zurück, 0 fallen weg. Dazu kommen 23 Zeilen mit vier neuen Rechten, die bleiben.
- Woher die 29 kommen: `20261029180500_r35_dispo_projektion` („A4: notation/fuhrpark/verwaltung ganz nur mit Menü“) hat diese drei Leserechte jedem Profil **ohne** das koppelnde Menü einmal entzogen. Seitdem zieht der Trigger `trg_50_menue_weg` sie mit dem Menü ab.
- Menüs und Sonderrechte haben sich durch Migrationen **nicht** bewegt. Was der Inhaber „durcheinander“ nennt, wird daher vor allem aus dem **Rechte-Schirm in Prod** kommen (zum Beispiel QM −14 nach 3.5.3) und aus den **Wachen** in Abschnitt 4.
- Beides zeigt die `--vorschau` des Skripts auf Prod, weil sie das Journal liest.

## 3. Katalog und Rechte-Einheit

Client und Server haben eine gemeinsame Quelle: `src/lib/rechteKatalog.js` mit 182 Rechten und `rechte_katalog` mit 305 Rechten am 27.10. und 309 heute.

- **Rechte, die es am 27.10. gab und heute nicht mehr gibt:** keine.
- **Rechte, die heute neu sind und am 27.10. fehlten:**
  - `schreiben.dossier` (r351)
  - `schreiben.stammdaten_import` (r35, 28.10.)
  - `sonder.antrag_tausch` (`20261031097000`, r357)
  - `sonder.papierkorb_lesen` (`20261031097010`, r357)
  - Auf dem Zweig `feat/lohn-zuschlaege-selbst` kommt **`lohn.zuschlaege_bearbeiten`** dazu. Auch dieses Recht ist **neu, nicht 27.10.** und bleibt unberührt.
- **Befund:** `sonder.antrag_tausch` steht im Server-Katalog, aber **nicht** in `rechteKatalog()` des Clients. `schreiben.dossier`, `schreiben.stammdaten_import` und `sonder.papierkorb_lesen` stehen in beiden. Der Rechte-Schirm zeigt `sonder.antrag_tausch` deshalb nur als „Datenbank-Recht“. Das ist eine eigene Lücke, und das Skript ändert nichts daran.
- Das Skript bleibt zur Einheit konsistent:
  - Es schreibt nur Zeilen von `role_permissions` und `plan_spalten_rechte`.
  - Es legt keinen Katalog-Eintrag an. Jedes Recht vom 27.10. steht heute im Katalog.
  - Die Auslöser `trg_rechte_katalog_nachziehen` und `trg_50_menue_weg` dürfen anlaufen. Das Skript setzt den Ziel-Stand danach noch einmal und prüft ihn am Ende der Transaktion; ist er nicht erreicht, wird alles zurückgerollt.

## 4. Wachen und RPC-Prüfungen seit dem 27.10. (das Skript ändert sie NICHT)

| # | Wache (Migration/Commit) | seit (Mainline) | was sie sperrt | Vorschlag für das Verhalten vom 27.10. |
|---|---|---|---|---|
| W1 | trg_15 `app_state_ma_dokumente` linear (`20261029160420`) | 28.10. (r34) | Die MA-Dokumentwache von W4 (`20261027035900`, schon am 27.10.) wird nur schneller. Die Regel bleibt dieselbe. | Die Sperre gab es schon am 27.10. Nichts zurückstellen; die 500er/Timeouts waren der Fehler. |
| W2 | MA-Projektion `r35_ma_nur_eigene_zeilen` (`20261029180600`, E1–E9) mit `app_state_eigen_schreiben`, `app_state_eigen_lesen` | 28.10. 04:04 (3.5) | Der MA liest von `state:material`, `state:antraege`, `plan:week:*`, `app:stammdaten` usw. nur seine eigenen Zeilen. Schreibt er die projizierte Liste zurück, sieht der Server, dass fremde Einträge fehlen: **403** auf `rpc/app_state_eigen_schreiben`, `state:material` (#43 6522743158). | Gezielt statt alles zurück: Die Material-Gesten des MA (Rückgabe, Quittung, eigene Bewegung) sollten über eine benannte Server-Geste laufen, die eigene Einträge zusammenführt, nach dem Muster `kv_eintraege_setzen`/`dokument_setzen`. Das ganze Verhalten vom 27.10. hieße: Der MA liest fremde Namen wieder (Datenschutz, E1–E9). Entscheid des Inhabers. |
| W3 | `r35_dispo_projektion` (`20261029180500`) mit `trg_50_menue_weg` und dem Rückschnitt der `*.daten_lesen` | 28.10. (3.5) | `notation`, `fuhrpark` und `verwaltung` liest ganz nur, wer das Menü hat; die anderen sehen nur eine Projektion. Ein entzogenes Menü nimmt das gekoppelte Leserecht mit. | Die Zeilen kommen mit dem Skript zurück (29). Den Trigger könnte man stilllegen mit `update ansicht_rechte set folgt_menue = false` (ein Daten-Schalter, steht im Rollback-Kopf der Migration). Sonst nimmt die nächste Menü-Änderung die Rechte wieder weg. |
| W4 | `r35_verlauf_je_domaene` (`20261029180400`, Tabelle `verlauf_domaene_recht`) | 28.10. (3.5) | Den Verlauf einer Domäne liest nur, wer ihr Menü hat. | Für das Verhalten vom 27.10. eine Zeile `ansicht.verlauf`/ganzer Verlauf je Profil, oder die Lesezeile unscharf lassen. Entscheid des Inhabers. |
| W5 | `rechte-niemand` (`43d0e2db1`, merge `1994a80de`, r357) | 29.10. | Client: Steht ein Recht im Katalog und hat keine Zeile, gilt „niemand“. Vorher fiel der Client auf den Code-Standard zurück. | Mit dem Skript haben alle Rechte vom 27.10. wieder ihre Zeilen, die Wache greift dann nicht mehr. Nicht zurückdrehen: Sonst bietet die Oberfläche Gesten an, die der Server ablehnt. |
| W6 | `89732fd64` „Tausch, Belegverlust, Papierkorb fragen Rechte“ (r357) | 29.10. | Tausch fragt `sonder.antrag_tausch`, Belegverlust fragt `sonder.fehlendes_geld_buchen`, der Papierkorb fragt `sonder.papierkorb_lesen`. Vorher galten Rollenlisten. | Die Standardzeilen entsprechen den alten Rollenlisten (EL, TL, GF, Admin bzw. Verwaltung) und bleiben. Ist am Schirm etwas entzogen worden, gibt man es zurück. Kein Code zurück. |
| W7 | `r35_akte_server_bindung` (`20261029170100`) | 28.10. | Der Server bindet jetzt `schreiben.akte` (vorher 42501 für lnb). | Öffnet, sperrt nicht. Nichts tun. |
| W8 | `r35_email_nur_verwaltung` (`20261029181000`) | 28.10. | Die E-Mail einer Karte ändert nur, wer `mitarbeiter.write` **und** `schreiben.verwaltung` hat. | Ein Inhaber-Entscheid vom 28.10. Für das Verhalten vom 27.10. reicht wieder `mitarbeiter.write` allein, als neue Migration. Nur mit OK. |
| W9 | `r35_ma_konto_ohne_dispo_marke` (`20261029180800`) | 28.10. | Ein Konto `role = mitarbeiter` mit Dispo-Marke ist ein MA, die Marke zählt nicht. | Ein Inhaber-Entscheid. Nichts tun. |
| W10 | `ext19_listen_wache` (`20261030290000`) und `r352_dokumente_notbremse` (`20261030250000`) | 28.10. (3.5.2/3.5.4) | Eine Schreibung, die einen Eintrag verliert, wird abgelehnt (`schrumpfen_verboten`), für alle Rollen. | Schutz vor Datenverlust (Vorfall 28.10. 10:49Z). Nicht zurückstellen. Mit W2 zusammen gesehen, Ursache des Material-403. |
| W11 | `ext03_dokumente_teilrecht_je_tuer` und `…_wache_nur_geaenderte` (`20261030030200/0300`, `app_state_teilrecht` +11) | 28.10. | `state:dokumente` je Tür mit eigenem Teilrecht (dateien, empfang, qm_freigabe …). | Prüfen, ob ein Profil eine Tür verloren hat, die es am 27.10. hatte. Wenn ja: das Teilrecht `recht` der Zeile auf `null` setzen (nur die Matrix). |
| W12 | `ext20_zeiterfassung_sakra_schreibt` (`20261030260000`) | 28.10. | Ist-Zeiten schreibt der Sakra für seine Schicht, die Lohnverwaltung prüft. | Ein Inhaber-Entscheid vom 28.10. Nichts tun. |
| W13 | `ext05_rechnung_rpcs_nur_server` und `ext06_medizinisch_kein_execute` | 28.10. | Fünf Rechnungs-RPCs und die Medizin-Funktionen haben kein Execute für Clients mehr. | Sicherheit. Nichts tun. |
| W14 | `r355_dateien_bucket_ma_schreibregel` (`20261030360100`) | 28.10. (3.5.5) | Der Bucket `kv-dateien` schreibt für den MA wie der KV, also nur eigene Dateien. | Eine Verschärfung. Nichts tun, außer der Inhaber will es anders. |
| W15 | Schreibmatrix +5 (`akte`, `stammdaten_import`, `audit_mappe`, `dossier`), `app_state_bereich_standard` +34 | 28.–30.10. | Neue Bereiche, für die vorher nur `projekte`/`dokumentation` galt. | Mit den neuen Rechten (Abschnitt 3) bleiben die Inhaber wie heute. |

## 5. Skript `scripts/rechte/zurueck-auf-27-10.mjs`

- **`--vorschau`** (Standard) schreibt nichts. Sie liest `role_permissions`, `plan_spalten_rechte` und das Journal seit dem Stichtag und gibt aus:
  - je Profil: kommt zurück, fällt weg und neu (bleibt), gegliedert nach Menü/Modul, Sonderrecht, Schreiben und Lesen;
  - die Gegenprobe gegen das Code-Delta.
- **`--ja`**: In **einer** Transaktion:
  1. Prüfsumme gegen die Vorschau (Abbruch mit 40001, wenn sich etwas geändert hat);
  2. eine Sicherung in `public.sicherungen` (`art vor_wiederherstellung`, `welt 'zugaenge'`, `quelle 'rechte-zurueck-27-10'`, `inhalt` = alle Zeilen). Es entsteht bewusst **keine** Zeile in `sicherung_tabellen`, damit `wiederherstellung_tabellen()` diese Sicherung nie als Daten-Restore nimmt;
  3. den Ziel-Stand herstellen;
  4. eine Endprüfung.
  - Idempotent: Ist nichts zu tun, wird nichts geschrieben. Bei mehr als 150 Änderungen läuft es nur mit `--gross`.
- **`--rollback <sicherungs-id>`**: den Stand aus dieser Sicherung zurück. Davor wird wieder gesichert.
- **Ersatzquelle `--quelle code`:** heute ± Code-Delta. Nur für den Fall, dass das Journal fehlt.
- **Verbindung:** `SUPABASE_ACCESS_TOKEN` (env) und `--ref <ref>` über die Management-API, wie `scripts/k4/duplikat-suche.mjs`. Im Repo gibt es keine Secrets.
- **Bank:** `src/__tests__/rechte/zurueck-auf-27-10-pglite.test.js`.
  1. Migrationen bis zum Stichtag, Stichtag, dann der Rest bis `ad11ace5f`, dazu eine Schirm-Änderung;
  2. Vorschau schreibt nichts;
  3. `--ja` stellt genau den Stand vom 27.10. her; alle übrigen Tabellen (KV, Katalog, Daten) bleiben byte-gleich;
  4. idempotent, eine veraltete Vorschau wird abgelehnt;
  5. `--rollback` stellt genau den heutigen Stand her.
- **Risiko:** Ist die W4-Saat (`20261028030000`) in Prod erst **nach** dem Stichtag eingespielt worden, würde das Journal **Hunderte** Menü- und Schreib-Zeilen zurücknehmen; die Oberfläche von heute braucht sie aber. Die Vorschau zeigt das sofort (> 150 heißt `--gross` ist nötig). In diesem Fall **nicht** ausführen, sondern zuerst den Inhaber fragen. Möglicher Ausweg ist ein späterer Stichtag nach der W4-Saat (`--stichtag …`).

## 6. Lese-Abfragen für den Deploy (nur SELECT, keine Personen)

**B1: Änderungen an den Zugängen seit dem Stichtag** (Migrationen und Rechte-Schirm):
```sql
select date_trunc('minute', am) as minute, typ,
       coalesce(payload->>'rolle', payload->'alt'->>'rolle') as rolle,
       coalesce(payload->>'permission', payload->>'recht', payload->>'spalte', payload->'alt'->>'spalte') as recht,
       payload->>'an' as an, payload->'neu'->>'darf_schreiben' as darf_schreiben_neu,
       (akteur is not null) as ueber_schirm
  from public.event_log
 where am >= '2026-10-27T23:00:00Z'
   and (typ = 'rechte.geaendert' or tabelle in ('role_permissions', 'plan_spalten_rechte'))
 order by am, id;
```

**B2: Zusammenfassung je Profil:**
```sql
select coalesce(payload->>'rolle', payload->'alt'->>'rolle') as rolle, typ, (akteur is not null) as ueber_schirm, count(*)
  from public.event_log
 where am >= '2026-10-27T23:00:00Z' and tabelle in ('role_permissions', 'plan_spalten_rechte')
 group by 1, 2, 3 order by 1, 2, 3;
```

**C1: Sicherungen vom 27. und 28.10.**, und ob sie Zugangs-Tabellen enthalten:
```sql
select s.id, s.art::text, s.welt, s.quelle, s.erstellt_am, s.schluessel,
       case when jsonb_typeof(s.inhalt) = 'object' then (select array_agg(k) from jsonb_object_keys(s.inhalt) k) end as teile,
       (select array_agg(t.tabelle order by t.tabelle) from public.sicherung_tabellen t where t.sicherung_id = s.id
          and t.tabelle in ('role_permissions', 'plan_spalten_rechte', 'rechte_katalog', 'ansicht_rechte', 'app_state_bereich_override')) as zugangs_tabellen
  from public.sicherungen s
 where s.erstellt_am >= '2026-10-27' and s.erstellt_am < '2026-10-29'
 order by s.erstellt_am;
```

**C2: Falls C1 eine Zugangs-Tabelle zeigt**, die Zeilen lesen:
```sql
select t.tabelle, t.anzahl, t.zeilen from public.sicherung_tabellen t where t.sicherung_id = '<id aus C1>' and t.tabelle = 'role_permissions';
```

## 7. Ablauf für den Deploy

1. **Staging**, nur lesend: `SUPABASE_ACCESS_TOKEN=… node scripts/rechte/zurueck-auf-27-10.mjs --ref <Staging-Ref>`, dazu B1, B2 und C1.
2. **Prod Vorschau**, nur lesend: dieselbe Zeile mit `<Prod-Ref>`, die Ausgabe in #43 posten. **Inhaber-OK** abwarten.
3. **Staging `--ja`** mit OK des Inhabers, dann prüfen: eine zweite Vorschau meldet „0 zurück, 0 weg“, B1 zeigt die neuen Zeilen, Rundgang je Profil. Die Sicherungs-ID notieren.
4. **Prod `--ja`** mit eigenem OK des Inhabers, dann prüfen wie unter 3. Die Sicherungs-ID in #43 posten.
5. **Rollback** bei Bedarf: `--rollback <id>`.
