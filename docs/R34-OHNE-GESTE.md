# R3.4 · fix/r34-ohne-geste — Schreibungen beim Öffnen einer Ansicht

Auftrag (Koordinator, Inhaber 27.10.2026): beim bloßen Öffnen jeder Ansicht für jede Rolle
0 Schreibversuche. Grundlage: lesender Prod-3.3-Rundgang (Deploy-Agent, 16 Rollen, jeder
Nicht-GET gesperrt und gezählt). `glocke_senden` und `state:dokumente`/`dokument_setzen`
liegen beim Perf-Agenten und sind hier nicht angefasst.

## Je Endpunkt: Quelle → Fix → Bank

| Prod 3.3 | Quelle | Fix | Bank |
|---|---|---|---|
| „Bündel“ master/chefin (PATCH baustelle_delete_audit, kaskade_journal, eventlog, dispoprofiles, lohnkosten …) + `baustellen_loeschlauf_oeffnen` 2 + `divergenz_setzen` 2 | Offene Baustellen-Kaskade in Prod; `OfflineLeiste` spielt sie bei jedem `setVerlaufAkteur` (App.jsx-Effekt auf dispoProfiles/stammdaten → fast jede Navigation). Die Abklingzeit stand nur im Journal; ein gesperrter/abgebrochener PATCH löst sich in der Warteschlange auf, die Marke kam nie an. | `lib/kaskade-journal.js`: Sperre im Speicher je Seite (Journalstand unverändert → schläft bis zur Abklingzeit). Koordinator-Entscheid: keine Geste (Inhaber-Order 16./22.10 „automatisch, ohne OK“), höchstens 1 Versuch je Seite und Kaskade, benannte Ausnahme `kaskade_wiederaufnahme` in der Wächter-Bank. | `src/lib/__tests__/r34-kaskade-sturm-ohne-journalmarke.test.js` ①–③ |
| `app_state_eigen_schreiben[state:dispoprofiles]` 137, PATCH dispoprofiles | Selbst-Eintragung ins Dispo-Verzeichnis (App.jsx `dispoEintragFaellig`): die Testkonten haben keinen Eintrag; gesperrt → jede neu geladene Liste schreibt erneut. | Koordinator-Entscheid: keine Client-Ausnahme. Der Eintrag entsteht SERVERSEITIG: Migration `20261029165000` (Trigger `trg_96_dispo_verzeichnis` auf `profiles`, insert/update von drole/email; rejouierbarer Backfill für bestehende Konten ohne Eintrag; kein neues Recht). App.jsx schreibt beim Öffnen nicht mehr (zeilenneutral); `roles.js` meldet zusätzlich „versucht“ statt erneut. | `src/__tests__/r34-dispo-verzeichnis-serverseitig-pglite.test.js` ①–⑤; `src/lib/__tests__/r34-dispo-verzeichnis-einmal-je-sitzung.test.js`; n307, axe-r06 |
| POST app_state `geo:<hash>` 70 | `lib/geo.js` cacheSchreiben füllt den Geocoding-Cache beim Rendern (Fahrgemeinschaft, Unterkunft, Kraftstoff-km …). | Koordinator-Entscheid (2+): nur mit Dispo-Profil (MA: nur Speicher), 1 Versuch je Adresse und Seite (`GEO_VERSUCHT`, auch bei Fehlschlag/gleichzeitig); benannte Ausnahme `cache_fuellung` (≤ 1 POST je neuer Adresse). | `src/lib/__tests__/r34-geo-cache-ein-versuch-je-adresse.test.js` |
| `plan_woche_schreiben` 2 (einsatzleiter Start, teamleiter abweichungen) | Read-Repair `planung.js#tabellenAbgleichen` („KV gewinnt“) auf dem LESEWEG. | Abgeschaltet (`quellenRegister` planung.abgleichBeimLesen.aktiv = false). Siehe Karlsruhe unten. | `src/data/__tests__/r34-plan-ohne-read-repair.test.js` |
| `app_speicher_statistik` 2, `app_state_praefix_marken` 23 | Lese-RPCs per POST (Diagnose › Speicher; Plan/Unterkunft Archiv-Marken). | Benannt in `src/lib/leseAufrufe.js` (LESE_RPCS); Bank liest die Liste. | `src/__tests__/r34-lese-aufrufe-pglite.test.js`: jede genannte RPC ist STABLE/IMMUTABLE |
| `admin-accounts` 8 | Edge-Funktion `action: "list"` (Diagnose, Konto, Stamm) — Lesen per POST. | Benannt (`LESE_FUNKTIONEN`); alle anderen Aktionen zählen. | dito ③ |
| Wächter-Welt: PATCH `state:msgs` 468 (alle MA am Geburtstag) | App.jsx-Effekt legte den Geburtstagsgruß beim Öffnen in die Boîte. | Der Gruß wird nur ANGEZEIGT (`msgsSicht`) und entsteht beim ersten Griff in die Boîte (`setMsgsSicht`); `dispoUnread` zählt ihn mit. Zeilenneutral. | s023-4-geburtstag, n302, n303 (angepasst) |
| Wächter ohne Vorlauf: PATCH `state:conf`/`wa`/`conf2`/`durchfuehrung` je Boot | `confGeladen` & Co. schrieben die normalisierte Schlüsselkarte zurück (`if(n!==v)sSet`). | Normalisierung nur im Speicher; die Karte geht mit der nächsten Geste. | `src/lib/__tests__/r34-waechter-ohne-vorlauf.test.js` ③ |
| Wächter ohne Vorlauf: POST `state:anschlaege` (MA, lohn) + `zugriff_verweigert` | `migriereVomLegacy` beim Boot: Akteur noch unbekannt → jeder migrierte; nach dem Profil fragte lohn die Porte (Refus = eventlog-Zeile). | Ohne Profil WARTET die Migration (`aufAkteur`); danach dieselbe stille Frage wie `bootVorab` (`brettMigrationErlaubt`). Mit Recht (teamleiter …) bleibt es `erststart`. | dito ①② |
| Wächter ohne Vorlauf: `zugriff_verweigert` unterkunft/`kandidatHinzufuegen` (teamleiter, lohn) | `UnterkunftWaechter` inscrivait des candidats pour tout profil; la porte refusait et écrivait sa trace. | Stille Frage `torWache("unterkunft").still(…)`: ohne Recht keine Inscription, kein Retrait. | dito ④ |
| POST `state:smart-bilanz` (Wochenbild) | Momentaufnahme der Lage (App.jsx `bilanzGefragt`); bei Fehlschlag fragte jeder Render erneut. | Koordinator 28.10: benannte Ausnahme `wochenbild` — 1 Versuch je Seite und KALENDERWOCHE (`wocheVon`), nur `sonder.josan_bilanz`, nur ohne Foto der Woche (`wochenbildFaellig`). | `src/modules/statistik/__tests__/r34-ausnahmen-wochenbild-lohnablage.test.js` ②③ |
| POST `state:lohnkosten` (+ eventlog `lohnkosten_hinterlegt`) | Eröffnungs-Dépôt der Rentabilität (`lohnkostenAblegen`); rechnete jeder Render neu, kam ein gesperrter PATCH immer wieder. | Koordinator 28.10 (Option A): benannte Ausnahme `lohnkosten_ablage` — nur mit `schreiben.lohnkosten_ablage` (still), nur bei Änderung (`gleich`), 1 Versuch je Periode, Inhalt (Hash) und Seite (`ABLAGE_VERSUCHT`). | dito ①③; r33-e2-lohnablage (angepasst) |
| Vorlauf (master, frische Welt): 27 Einmal-Migrationen | Brett → Anschläge, Lesungen, Unterkunft-Entscheidungen, notifv2, Geburt der Plan-Dokumente, ihre Spuren. | Koordinator: benannte Ausnahme `erststart` — läuft nur, wenn die Marke fehlt, nur mit Recht, idempotent; zählt NUR im Vorlauf. Danach (Prod-Lage, Marken gesetzt) jede Rolle 0. | Bank-Vorlauf (Ausgabe „Erststart N, sonstige M“) |

## Zusatz-Los Karlsruhe (Koordinator)

Befund Prod: 20:15:03Z „( FSG ) Karlsruhe“ gelöscht, 20:16:13 `plan_tabellen_nachgezogen`
für 12.10–18.10.26 fügt alles wieder ein; gleiches Muster 25.10 „( FSG ) Bruchsal“; Kaskade
BEENDET 20:15:05, `kaskade_wiederaufgenommen` 20:15:06.

Ursache: `baustelle_tabellen_loeschen` löscht aus den Tabellen ALLER Wochen, die Geste
schreibt nur die geladenen Wochen (Startfenster) neu. Die KV-Kopie `plan:week:12.10-18.10.26`
behielt die Baustelle; die nächste Lesung (Read-Repair „KV gewinnt“) schrieb sie zurück.
Die „Wiederaufnahme“ um :06 hatte die Liste während der Geste gelesen (Intention noch offen),
ausgelöst über `aufAkteur`, als die Geste dispoprofiles schrieb.

1. (1a) ZURÜCKGENOMMEN (Inventar 27.10): Kästen aus KV-Wochen außerhalb des Fensters zu
   entfernen, ohne ihre `tag|bi`-Nebendaten neu zu nummerieren, hätte Bezüge auf Nachbar-
   Kästen verschoben. Die Wiederkehr ist durch das Abschalten des Read-Repairs gestoppt; die
   veraltete KV-Kopie dieser Wochen wird nie mehr in die Tabellen geschrieben. Die vollständige
   Lösung (alle Wochen im Löschplan, Umnummerierung inklusive) gehört zum Los „alles der Baustelle“.
2. (2) Eine geschlossene Kaskade wird nie wieder aufgenommen: Relesen vor dem Lauf, und die
   Geste dieser Seite meldet sich (`kaskadeLaeuftHier`). Bank: r34-kaskade ④a/④b.
3. (3) Löschen → Lesen → bleibt weg: r34-plan-ohne-read-repair ①+② (Baustelle nur im KV: Lesen zeigt die Tabellen, schreibt nichts).
4. Read-Repair beim Lesen für planung AUS — unter den drei Bedingungen des Koordinators:
   - (i) Schreiber, die nur den KV `plan:week:*` schreiben (Inventar):
     - App, Tabellen-Modus: `writeWeek`/`writeWeekZusammengefuehrt` → `plan_woche_schreiben` + KV-Kopie (beides). Offline wirft der Tabellenweg; KEIN reiner KV-Weg.
     - App, Dernier-Souffle `vormerkenWeek` → Warteschlange → Rejeu nur KV. **Nachgezogen:** `storage.js#aufRejeu` (zeilenneutral) + `planung.js#rejeuInDieTabellen` (nur bei Abweichung, nie ärmer). Bank r34-plan-ohne-read-repair ③.
     - Excel-Import am Schirm (`dispoSchreiben`) → `planungRepository.writeWeek` → beides.
     - Kaskade: Fenster-Wochen über die Geste (beides), Tabellen aller Wochen über `baustelle_tabellen_loeschen`; KV außerhalb des Fensters bleibt veraltet (siehe 1a).
     - `scripts/dispo/woche-ersetzen.mjs` (inkl. `--wiederherstellen`) und `scripts/v10/balayage/excel-import-zuruecknehmen.mjs` (inkl. Rückbau): nur KV. **Nachgezogen** über `scripts/dispo/plan-tabellen.mjs` (plan_woche_lesen → plan_woche_schreiben unter einem master-Profil, kein neues Recht; nichts ausgeführt). Bank `src/__tests__/r34-werkzeug-kv-gleich-tabellen-pglite.test.js`.
     - Backup/Wiederherstellung (`backup.js`): Tabellen per `tabellenWiederherstellen` bzw. Divergenzmarke — unverändert.
     - Demo/Werksreset: eigene Welt bzw. eigener zweiter Stock — unverändert. Edge-Funktionen: kein `plan:week`-Schreiber.
     - Clients < 3.3: seit 10.10 liest jeder Client `read_from.planung = tables` und schreibt über `plan_woche_schreiben` + KV-Kopie; ein Tab von vor der Bascule ist nicht mehr realistisch (Chunk-Neuladen).
   - (ii) Lesende Prüfung: `node scripts/r34/plan-divergenz.mjs --welt=prod [--namen] [--json f]` — Wochen mit KV ≠ Tabellen und Grund (`baustelle_nur_im_kv`, `nur_kv`, `kaesten_zahl`, `inhalt` …). Schreibt nichts, repariert nichts.
   - Prod-Lauf (Deploy, 27.10): 19 Wochen, keine inhaltliche Abweichung; 8 leere Wochen nur im KV (keine Schichten, daher nicht in den Tabellen).
   - (iii) Warum `plan_woche_schreiben` beim Öffnen trotz „0 Abweichungen auf 11 Wochen“: die Versuche des Rundgangs (teamleiter ~20:08, einsatzleiter ~20:11Z) erreichten die Datenbank nie (im Browser abgefangen) und lagen VOR der Löschung. Sie zeigen nur, dass der Lesepfad schreibt, sobald KV und Tabellen differieren (auch qm/konto auf Staging 0440fc7d9: 403). Die Karlsruhe-Wiederkehr selbst: event_log 20:16:13Z, Konto des Inhabers, `plan_tabellen_nachgezogen` 12.10-18.10.26 — der Read-Repair seines EIGENEN Clients 70 s nach der Löschung (KV der Woche außerhalb des Fensters trug die Baustelle noch). Prod-Lauf `plan-divergenz.mjs` danach: keine inhaltliche Abweichung.

## Wächter-Bank (bleibend)

`node scripts/r33/boot-bank/bank.mjs --waechter` — gebaute App, PGlite-Double, alle 16 Rollen,
Boot + zwei Rundgänge (mit Neuladen), jeder Nicht-GET an `/rest/v1/` und `/functions/v1/`
gesperrt und gezählt, außer `src/lib/leseAufrufe.js` (Lese-RPCs, Lese-Aktionen, benannte
Ausnahmen mit Obergrenze). Exit 1 = eine Ansicht schreibt beim Öffnen. Der Vorlauf (master,
ungesperrt) trägt die Einmal-Nachzüge der frischen Welt.
