# Zugänge je Profil wie am 27.10.2026 (Ende des Tages)

K4-RECHTE-ZURUECK, 30.10.2026. Grundlage ist der Entscheid des Inhabers in #43: Kommentar 6522735763 und die Korrektur 6522744937.

> „Ich spreche nicht vom Umzug der Tabellen Domäne für Domäne, sondern von den **Zugängen, die am 27.10. für jedes Profil da waren**.“

**Was zurückgestellt wird:** Rechte, Menüs (`ansicht.*`), Module je Profil, Sonderrechte (`sonder.*`) sowie Lesen und Schreiben.
- Module je Profil sind nur eine Sicht auf `role_permissions` (`src/lib/rechteModule.js`). Sie haben keine eigene Tabelle.
- Alle Zugänge stehen in **`role_permissions`**. Dazu kommt **`plan_spalten_rechte`** für die Spalten des Wochenplans.

**Was nicht zurückgestellt wird:** der Ort der Daten (KV oder Tabellen), die Daten selbst, der Katalog und die Mechanik, also die Wachen in Abschnitt 4.

Für diesen Datenlauf gilt eine **Ausnahme** von der Regel „bestehende Rechte nie ändern“. Sie gilt nur für das Skript, das der Deploy mit eigenem OK des Inhabers ausführt. Im Code bindet weiterhin nichts ein Recht an eine Rolle.

## 0. Entscheide des Inhabers (QCM 30.10.2026) — Stand K1-RECHTE-27

Quelle: `docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md` auf `origin/docs/inhaber-entscheide`; Koordinator #43 6527934779, 6527959803 (C1.b „retire“), 6527972049 (keine neue Rückfrage des Deploy, Vorschau/Sicherung/Rückweg bleiben Pflicht).

| ID | Antwort | Umsetzung im Lauf |
|---|---|---|
| C1 | a) ja, mit C1.a–f | dieses Skript |
| C1.a | b) auch die Schirm-Änderungen gehen zurück | Journal rückwärts, wie bisher (z. B. die 14 QM-Zeilen vom 29.10.) |
| C1.b | b) „retire“ | Schalter **C1.b**: `app_state_eigen_spec` ohne Teil-Spec `ma` (leere Zeile weg), `state:fuhrpark` ohne Weißliste der fremden Fahrzeuge (= ROLLBACK-Köpfe von `180600`/`180700`); **neue Migration `20261031127000`**: `chat:konv:*` ohne Beteiligungs-Prüfung. Bucket „nur eigene Dateien“ (`20261030360100`) und `trg_15z` (`20261030260000`) bleiben. `20261029180800` (Dispo-Marke) bleibt, siehe unten. |
| C1.c | b) Regel „Menü weg = Ansicht weg“ fällt | Schalter **C1.c**: `ansicht_rechte.folgt_menue` → `false` (19 Zeilen aus `180500`); `trg_50_menue_weg` nimmt kein Recht mehr mit |
| C1.d.1 | a) wie am 27.10. | Zeile `einsatzleiter|sonder.antrag_sonstige` (Sonstige und Gespräch entscheiden) |
| C1.d.2 | a) wie am 27.10. | Schalter **C1.d.2**: Feldgruppe `app:stammdaten`/`email` wieder `{mitarbeiter.write}` |
| C1.d.3 | a) wie am 27.10. | keine Datenzeile: alle vier Inhaber von `schreiben.tankbeleg_zuordnung` haben `schreiben.dateien` (Standard, Prod `85caef48e`); ein am Schirm entzogenes `dateien` kommt mit C1.a zurück. Die Vorschau nennt jede Rolle, der es im Ziel fehlt (HINWEIS). |
| C1.d.4 | a) wie am 27.10. | Zeile `qualitaetsmanagement|schreiben.dossier` |
| C1.d.5 | a) wie am 27.10. | Schalter **C1.d.5**: Zeile `state:auditmappen → audit_mappe` der Schreibmatrix weg |
| C1.e | a) ja | `rechte_katalog.standard` der drei `daten_lesen` → `[]` (wie bisher) |
| C1.f | a) behalten | `plan_spalten_rechte` bleibt wie heute; die Vorschau zeigt, was das Journal zurückgestellt hätte |
| K05.22 | b) Retrait | `teamleiter|schreiben.plan` nie im Ziel; die Server-Tür (`plan.write` UND `schreiben.plan`) baut `fix/cockpit-k4-k05-plan-schreiben` (`20261031110400`) |

**Heute in der App gesetzt, bleibt (Koordinator, Deploy #43 6529470853):** In Prod stieg `role_permissions` am 30.10. zwischen 09:33 und 12:08Z durch Admin-Änderungen am Rechte-Schirm von 1832 auf 1858; dazu kamen zwei Entzüge (`geschaeftsfuehrung|ansicht.unterkunft`, `teamleiter|sonder.betriebsregeln`).
- **ENTSCHIEDEN** (Regel: nichts entfernen, was heute bewusst gesetzt wurde): Jede Zeile, die der Schirm ab `--behalten-ab` (Standard `2026-10-29T23:00:00Z`, also 30.10. 00:00 Berlin) gesetzt oder entzogen hat, behält ihren heutigen Stand. Gesetzte Zeilen bleiben da, entzogene bleiben weg.
- Die Vorschau zeigt sie als eigene Gruppe „heute in der App gesetzt, bleibt“. Sie zählen weder zur Erwartung noch zur Rückkehr.
- Ausnahme ist nur ein QCM-Retrait genau dieser Zeile (K05.22). Er geht vor und ist im Diff markiert („⚠ trifft eine heute in der App gesetzte Zeile“).
- Die Zeile `ZÄHLUNG` trennt vier Gruppen: 27.10-Rückkehr, QCM-Entscheide (davon Retraits) bzw. QCM-Schalter, Katalog-Standard, heute in der App gesetzt.
- Die 14 QM-Zeilen vom 29.10. (05:08–15:33Z) liegen vor dieser Grenze und kommen nach C1.a zurück.

**Nicht zurückgestellt, mit Grund:**
- `20261029180800` (MA mit Dispo-Marke): Der Rückweg nähme einem MA-Konto mit Dispo-Marke das Schreiben von fünf Schlüsseln (Befund Q4 c). Das ist ein Entzug, den das QCM bei C1.b nicht nennt (kein ⚠ retrait). Er bleibt, bis jemand es ausdrücklich entscheidet.
- `state:dokumente` je Tür (`20261030030200`): Im QCM gibt es dazu keine Frage, also bleibt das heutige Verhalten.

**Erwartung (Deploy 6527972049; Regel des Inhabers: ein Daten-Lauf stoppt, wenn die Zahlen abweichen, in beide Richtungen; K1-PRÜFER-Q #43 6531020556, Befund 2; K1-RECHTE-27b):** Jede Zahl muss **genau** stimmen. Liegt eine darüber **oder darunter**, hält das Skript mit Exit 2 an und schreibt nichts. Die Zahlen:
- Journal: 29 Code-Zeilen und 14 Zeilen ohne Code;
- Entscheide: 3;
- Standard: 3;
- Schalter: C1.c 19, C1.b 13, C1.d.2 1, C1.d.5 1.

Die Vorschau druckt die Zeile `ERWARTUNG` mit `(= x)` je Zahl. Bei einer Abweichung steht darunter `ABWEICHUNG: … (zu viele)` bzw. `(zu wenige)`. Weil nichts geschrieben wurde, ist kein Rückweg nötig; nach einem früheren Lauf gilt `--rollback <dessen Sicherungs-id>`.

**Nach dem Lauf** (`--ja` und `--rollback`): Gleich nach dem Schreiben liest das Skript den Stand neu. Er muss genau das Ziel sein, und es müssen sich genau so viele Zeilen geändert haben, wie die Vorschau gezählt hat (`role_permissions`, Plan-Spalten, Standard, jeder Schalter). Weicht etwas ab, zu viele oder zu wenige, endet es mit Exit 2 und druckt den Rückweg: `--rollback <id>` (Vorschau), dann `--rollback <id> --pruefsumme <x>`.

- `--nachher`: die zweite Vorschau nach dem Lauf. Ihre Erwartung ist überall 0. Ohne `--nachher` hält eine Vorschau mit lauter Nullen ebenfalls mit Exit 2 an (zu wenige).
- `--erwartung name=zahl,…` (z. B. `entscheide=2`): ersetzt einzelne Zahlen. Nur nach gemeldeter ABWEICHUNG und dem OK des Koordinators. Seit K1-RECHTE-27c (K1-PRÜFER-Q #43 6532098963, Auflagen 1–3):
  - Die Vorschau druckt dann eine eigene Zeile `ERWARTUNG ÜBERSCHRIEBEN: <name> <standard> → <wert>` (mehrere mit ` · `). Der Standard ist der Wert aus `ERWARTET`, mit `--nachher` 0.
  - Die Erwartung gehört zur **Prüfsumme**. Vorschau und `--ja` brauchen dieselbe `--erwartung` (und beide `--nachher` oder keiner), sonst Exit 2 und nichts geschrieben. Beim `--rollback` zählt sie nicht.
  - Erlaubt sind nur die eigenen Namen (`journalCode`, `journalSchirm`, `entscheide`, `standard`, die vier Schalter), geprüft mit `Object.hasOwn`. Ein unbekannter oder geerbter Name (`constructor`, `toString`, `hasOwnProperty` …) ergibt Exit 1, noch vor jeder Verbindung.
- `--behalten-ab` bleibt unverändert: Was der Schirm ab dieser Grenze gesetzt oder entzogen hat, zählt weder zur Rückkehr noch zur Erwartung.
- **ENTSCHIEDEN** (Wortlaut des Inhabers, dann Regel 4): „genau“ statt „höchstens“. Die Zahl der Entscheide ist 3. Hat der Teamleiter in Prod heute kein `schreiben.plan`, zählt die Vorschau 2 und hält an. Das ist so gewollt: anhalten, melden, und erst mit OK `--erwartung entscheide=2`.

## 1. Stichtag und Quellen

- **Stichtag:** `2026-10-27T23:00:00Z`, also der 28.10. um 00:00 Berliner Zeit (MEZ).
  - Code-Stand am Stichtag: **`0440fc7d9`**. Das ist der letzte Mainline-Commit vor dem Stichtag (27.10. 22:14 MEZ, „Release 3.4: Assistent-KI“). `git log --until=2026-10-28T00:00` bei Maschinenzeit MEZ.
  - Er enthält 288 Migrationen, darunter `20261028030000` (Rechte-Einheit, 182 Client-Rechte) und `20261028030300` (②b), beide am 27.10. 10:45 eingespielt.
  - Heute: **`ad11ace5f`** (r363) mit 381 Migrationen, also 93 neu.
- **Achtung, eine eingespielte Migration wurde nachträglich geändert:** `20261028030000_w4_rechte_einheit.sql` hat seit dem 27.10. sechs Commits bekommen, zum Beispiel QM in 24 Menü-Standards, `schreiben.dossier` und `schreiben.stammdaten_import`. Prod hat die Fassung, die beim Einspielen galt. Ein PGlite-Neubau aus `ad11ace5f` ist deshalb **nicht** gleich Prod. Das Skript nimmt den Stand vom Stichtag daher aus dem **Journal von Prod** und nicht aus einem Neubau.
- **(a) Migrationen, in PGlite gebaut:** Die Seed-Datei kommt früh hinein, wie die Saat im Juli in Prod. `node scripts/rechte/zurueck-auf-27-10.mjs --delta-erzeugen` druckt das Code-Delta (`CODE_DELTA`) und den Katalog-Standard vom 27.10. (`STANDARD_27_10`), beide stehen als Konstanten im Skript, und schreibt die Migrationsliste als Bank-Fixture. Es gibt **keine** Laufzeit-Eingabe aus einer Datei.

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

> **Überholt durch die Entscheide (§0):** Der Lauf stellt jetzt W2 (C1.b, mit der Migration `20261031127000`), W3 (C1.c), W8 (C1.d.2) und die Zeile `state:auditmappen` der Schreibmatrix (C1.d.5) zurück. Die Tabelle beschreibt den Stand davor.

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

## 5. Skript `scripts/rechte/zurueck-auf-27-10.mjs` (Stand nach K1 6524187269, K4-PRÜFER-RZ 6524413608, Leitstand #36 6524662287)

- **Quelle ist immer das Journal.** Die Option `--quelle code` gibt es nicht mehr.
  - **Streng:** Exit 2 in diesen Fällen: ein `insert`-Ereignis, dessen Zeile heute fehlt; ein `delete`-Ereignis, dessen Zeile heute da ist; ein leeres Journal; ein Journal, das erst nach dem Stichtag beginnt; keine Partition von `event_log` enthält den Stichtag.
  - **Gegenprobe:** Jede Zeile, die die Migrationen seit dem Stichtag entzogen haben (`CODE_DELTA`), muss im Ziel stehen. Jede weitere Änderung muss nachweislich vom Rechte-Schirm kommen (`event_log.akteur` gesetzt). Sonst Exit 2, nichts geschrieben.
- **„Existierte am Stichtag“** heißt: Das Recht hat im zurückgespielten Stand mindestens eine Zeile. Rechte ohne Zeile am Stichtag werden **nie** angefasst; die Vorschau zeigt sie als „neu, nicht 27.10.“.
- **Nie `rolle = 'mitarbeiter'`:** `app_state_ma_sitzung()` erkennt ein MA-Konto daran, dass `mitarbeiter` **keine** Zeile in `role_permissions` hat. Eine einzige Zeile schaltet `trg_15` für alle MA ab. Enthielte der Plan eine solche Zeile: Exit 2 mit Grund.
- **Katalog-Standard (K1 Punkt 2):** `rechte_katalog.standard` von `fuhrpark`/`notation`/`verwaltung.daten_lesen` geht auf den 27.10. zurück (`[]`). Es wird nur diese Spalte dieser drei Zeilen geändert, mit Sicherung und Rollback. Ohne das bliebe der gekürzte Standard von `20261029180500` stehen.
- **`--vorschau`** (Standard) schreibt nichts. Die Lesezugriffe laufen mit `read_only` und nur als SELECT. Ausgegeben werden:
  - je Profil: kommt zurück, fällt weg, neu (bleibt);
  - Plan-Spalten und Katalog-Standard;
  - die Gegenprobe;
  - eine **PRÜFSUMME**. Sie deckt beide Tabellen, den Standard, `max(event_log.id)` und den ganzen Diff ab.
- **`--ja --pruefsumme <x>`**: Ohne Prüfsumme oder mit einer anderen als der der Vorschau bricht das Skript mit Exit 2 ab. Geprüft wird, was gezeigt wurde, nicht was später ist.
  - Dann **eine** Transaktion: Prüfsumme der Tabellen, Sicherung in `public.sicherungen` (`welt 'zugaenge'`, `inhalt` = alle Zeilen beider Tabellen und die drei Standards, keine `sicherung_tabellen`-Zeile), Ziel-Stand, Endprüfung.
  - Idempotent. Bei mehr als 150 Änderungen nur mit `--gross`.
  - `--vorschau` zusammen mit `--ja` ist ein Fehler.
- **`--rollback <id>`** ohne Prüfsumme zeigt nur die Vorschau des Rollbacks. **`--rollback <id> --pruefsumme <x>`** schreibt.
- **Verbindung:** `SUPABASE_ACCESS_TOKEN` (env) und `--ref` (geprüft: 20 Kleinbuchstaben), über die Management-API. Im Repo gibt es keine Secrets.
- **Bänke:**
  - `src/__tests__/rechte/zurueck-auf-27-10-pglite.test.js` (7 Fälle): ① Ausgangslage, ② Vorschau mit Prüfsumme, ③a ohne oder mit falscher Prüfsumme Exit 2, ③ `--ja` genau Stichtag samt Standard, Daten/KV/Katalog-Rest unverändert, ④ idempotent, strenges Journal, Gegenprobe, ④b keine `mitarbeiter`-Zeile, ⑤ Rollback.
  - `…-neues-recht-pglite.test.js` (⑥): Stichtag vor `040750`, `stammdaten.adressen_lesen` bleibt.
  - `…-entscheide-pglite.test.js` (①–⑨): die Entscheide; ①b **weniger Zeilen als erwartet → Exit 2** (Vorschau und `--ja`, nichts geschrieben); ⑥ zweite Vorschau mit `--nachher`; ⑨ nach dem Lauf eine Zeile weniger geändert → Exit 2 mit Rückweg, der Rückweg gibt genau heute (K1-RECHTE-27b).
  - `…-erwartung.test.js` (①–③, ohne Datenbank): ein unbekannter Name gibt Exit 1 (fängt „still übergangen“); geerbte Namen geben Exit 1; jede gesetzte Zahl wird als Überschreibung vermerkt (K1-RECHTE-27c).
  - `…-main-pglite.test.js` (①–⑤): `main(argv)` wie beim Deploy, nur die Verbindung ist PGlite. Geprüft werden die Zeile `ERWARTUNG ÜBERSCHRIEBEN`, die Erwartung in der Prüfsumme (Vorschau ohne, `--ja` mit `--erwartung` gibt Exit 2), `--nachher`, `--json` und der Exit 1 beim Aufruf (K1-RECHTE-27c).
  - Fixture: `zurueck-auf-27-10.migrationen.json` (nur die Liste).
- **Risiko:** Ist die W4-Saat (`20261028030000`) in Prod erst **nach** dem Stichtag eingespielt worden, hat keines ihrer Rechte eine Zeile am Stichtag. Diese Rechte bleiben dann unberührt (Regel oben); die Gegenprobe zeigt es.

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

## 7. Nachträge aus K1 (#43 6524187269)

**(a) 14 Zeilen ohne Migration.** Nach den Migrationen wären es von 3.5.5 (1840) aus 1846 Zeilen; Prod hat 1832. Die 14 sind vermutlich zwischen dem 29.10. 05:08Z und 15:33Z über `rechte_setzen` oder die Kaskade `trg_50_menue_weg` weggefallen. Die Vorschau bringt sie zurück, wenn sie seit dem Stichtag fehlen. Lese-Abfrage für den Deploy (nur Rolle und Recht):
```sql
select date_trunc('minute', am) as minute, typ, coalesce(payload->>'rolle', payload->'alt'->>'rolle') as rolle,
       coalesce(payload->>'permission', payload->>'recht') as recht, payload->>'an' as an, (akteur is not null) as ueber_schirm
  from public.event_log
 where am >= '2026-10-29T05:08:00Z' and am < '2026-10-29T15:34:00Z'
   and (typ = 'rechte.geaendert' or tabelle = 'role_permissions')
 order by am, id;
```

**(b) Client-Sperren** (Code; das Skript ändert sie nicht, die Zeilen kommen mit dem Stand zurück):
- Einsatzleiter: Sonstige Anträge und Gespräche entscheidet er nicht mehr (`kannBearbeiten` fragt `sonder.antrag_sonstige`; `46c055692`/`89732fd64`). Empfehlung: Wenn der Inhaber das will, `sonder.antrag_sonstige` dem Einsatzleiter am Schirm geben. Kein Code.
- lnb, „Tankbeleg zuordnen“: jetzt `tankbeleg_zuordnung ∩ dateien` (`46c055692`). Empfehlung: prüfen, ob lnb `dateien` hat; sonst am Schirm geben.
- Teamleiter: Die E-Mail auf der MA-Karte ist gesperrt (`20261029181000`). Das war ein Inhaber-Entscheid vom 28.10. und bleibt, außer der Inhaber sagt anders.

**(c) Sperren in der Schreibmatrix:**
- QM schreibt `state:dossiers` nicht mehr (`520318def`).
- `state:auditmappen` schreiben nur noch master, chefin und qm (`20261030030100`).
- `state:dokumente` geht nur noch über die Tür (`20261030030200`).
- Empfehlung: Wo ein Profil am 27.10. schreiben durfte, gibt der Inhaber ihm das neue Recht (`schreiben.dossier`, `schreiben.audit_mappe`, Teilrecht) am Schirm. Das sind neue Rechte, das Skript rührt sie nicht an.

**(d) MA-Wachen: Empfehlung, NICHT zurücknehmen** (sonst sieht der MA wieder fremde Namen). *Überholt: Der Inhaber hat C1.b mit „retire“ entschieden, siehe §0. Bucket und `trg_15z` bleiben.*
- `app_state_eigen_schreiben` 42501 (`20261029180600`)
- Fahrgemeinschaft (`180700`)
- Bucket nur eigene Dateien (`20261030360100`)
- `trg_15z` Ist-Prüfung (`20261030260000`)

Das 403 auf `state:material` löst `fix/material-rueckgabe` gezielt.

**(e) Bitte an den Deploy:** Den Blob von `20261028030000_w4_rechte_einheit.sql` in Prod bestätigen. Nach `1f6619ce3` ist er byte-gleich mit `de20c45fb`. Lesend:
```sql
select version, md5(array_to_string(statements, E'\n')) from supabase_migrations.schema_migrations where version = '20261028030000';
```
Diese md5 mit der von `git show de20c45fb:supabase/migrations/20261028030000_w4_rechte_einheit.sql` vergleichen. In der Datenbank ändert das nichts: `030300` hatte die 24 QM-Zeilen am Stichtag schon gesetzt.

## 8. Ablauf für den Deploy (Stand QCM: keine neue Rückfrage beim Inhaber, 6527972049)

1. **Staging**, nur lesend: `SUPABASE_ACCESS_TOKEN=… node scripts/rechte/zurueck-auf-27-10.mjs --ref <Staging-Ref>`, dazu B1, B2 und C1.
2. **Prod Vorschau**, nur lesend: dieselbe Zeile mit `<Prod-Ref>`, die Ausgabe in #43 posten, **mit der PRÜFSUMME**. Steht unter `ERWARTUNG` eine ABWEICHUNG (Exit 2), **zu viele oder zu wenige**: **anhalten und melden**. Das OK des Inhabers liegt mit dem QCM vor (6527972049).
3. **Staging `--ja --pruefsumme <x>`**. Das Skript prüft selbst „NACH DEM LAUF“; bei Exit 2 dort den gedruckten Rückweg nehmen und melden. Dann prüfen: eine zweite Vorschau **mit `--nachher`** meldet „0 zurück, 0 weg“, B1 zeigt die neuen Zeilen, Rundgang je Profil. Die Sicherungs-ID notieren.
4. **Prod `--ja --pruefsumme <x aus der Prod-Vorschau>`**, dann prüfen wie unter 3. Danach am Schirm auf Staging spielen: MA-Material und Rückgabe, die MA-App (6527959803). Die Sicherungs-ID in #43 posten.
5. **Rollback** bei Bedarf: `--rollback <id>` (Vorschau), dann `--rollback <id> --pruefsumme <x>`.
