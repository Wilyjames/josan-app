# 30 · Diagnose (System-Health) — Business-Audit 30.10.2026

- **Bereich:** `DiagnoseView` (Chunk 4,2 MB roh / 449 KB gz), `src/modules/diagnose/`, Backfill-Knopf, Lese-Umschalter (read_from) und Abgleich-/Paritätsanzeigen.
- **Betroffene Rollen:** Administrator (`master`, alle Gesten), QM (`qm`, nur lesend über `nurLesen`). Geschäftsführung (`chefin`): kein Menü, aber Server-Rechte auf `backfill`/`konfig`.
- **Basis:** Prod-Commit `ad11ace5f` (`ext/train-r363`). Vergleich mit Fix-Branch `fix/diagnose-backfill-app` @ `bd992d2b5` (nicht in Prod).
- **Methode:** Code gelesen (`git show`/`git grep` auf `ad11ace5f`), gebauter Chunk in `/home/user/wt/audit-basis/dist` vermessen. Auf Prod nur Metadaten der Edge Functions und den ausgelieferten Code von `backfill` gelesen (Management-API). Die SQL-Lesung von `app_config.read_from` auf Prod wurde vom Sicherheitsfilter abgelehnt und ist deshalb nicht geprüft.
- **nur lesend**: keine Schreibzugriffe, keine Staging-/Prod-Daten verändert.

## Urteil

**Mit Einschränkungen.** Der Administrator kann seine Arbeit in Prod erledigen. Der Backfill ist unter `read_from.planung = tables` auf Prod **nicht gefährlich**: Die ausgelieferte Edge Function hat den Phase-1-Riegel aus K4-BACKFILL-SICHER und antwortet mit 409, bevor sie etwas schreibt. Die Grenzen liegen anderswo:
- Der Lese-Umschalter zeigt und verspricht Falsches: Er verspricht einen „sofortigen Rollback“, und ein fehlender Wert wird als „✓ KV“ angezeigt.
- QM kann die Seite öffnen, aber nichts aufklappen oder filtern.
- Eine offene Divergenzmarke ist eine Sackgasse ohne Knopf.

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `src/modules/diagnose/components/DiagnoseView.jsx:1292`, `:652-670`; `src/data/backendFlag.js:156`; `supabase/functions/konfig/index.ts:162` | Die Seite schreibt „Zurück auf KV = sofortiger Rollback“. Für `notifications` stimmt das nicht, wenn `notifications:kv = aus` gesetzt ist: Dann wird seit dem Abschalten keine KV-Kopie mehr geschrieben, und `setzen` lässt den `:kv`-Schalter unverändert. Ein Klick auf „KV“ (mit dem Wort UMSTELLEN) zeigt dann dem ganzen Team einen veralteten Glocken-Stand. | Ist `<domain>:kv = aus` gesetzt, „KV“ sperren oder eine eigene Warnung zeigen. Den Hinweis-Text je Domäne richtig formulieren. | S, 2 h |
| 2 | mittel | `DiagnoseView.jsx:1280-1289`; `src/data/repositories/planung.js:92,105` | Die Anzeige wertet `(rfMap[d] \|\| "kv") !== "tables"` aus. Ein fehlender Schlüssel oder der Wert `dual` erscheint daher als „✓ KV“. Die Planung liest bei fehlendem Schlüssel aber `tables` (`TEAM_STANDARD`), und der Backfill-Server nimmt dann ebenfalls `tables` an. | Den wirksamen Wert anzeigen, also dieselbe Auflösung wie `planungBackend()`, und `dual` und „nicht gesetzt“ eigens kennzeichnen. | S, 2 h |
| 3 | mittel | `DiagnoseView.jsx:581-605`, `:1229-1233`; `src/modules/diagnose/backfill.js:39-52` | Prod, `planung = tables`: Phase 1 bekommt 409, die Kette bricht ab, und es erscheint nur ein Toast „Phase 1: Phase 1 verweigert: …“ mit doppeltem Präfix. Der Text verschwindet wieder. Die Phasen 2–6 lassen sich hier gar nicht starten. Der Knopf heißt „(Phase 1+2)“, spielt aber 1–6. Bricht eine spätere Phase ab, steht trotzdem „✓“ vor den Zählern. | `bd992d2b5` behebt das „✓“ und den Meldungstext. Zusätzlich die Beschriftung korrigieren („Phasen 1–6“) und die Meldung dauerhaft unter dem Knopf stehen lassen. | S, 1 h (nach Merge von `bd992d2b5`) |
| 4 | mittel | `supabase/functions/backfill/index.ts:456`, `:591`, `:793`, `:923`, `:1002` | Die Phasen 2, 4, 5 und 6 schreiben per `upsert … onConflict` aus dem KV über die Tabellen und prüfen dabei `read_from` ihrer Domäne nicht; nur Phase 1 und Phase 3 tun das. Unter `planung = kv` bei `kraftstoff`/`ln`/`chat = tables` startet der Knopf sie alle. | Für jede Phase den Riegel der eigenen Domäne setzen (wie in Phase 3) oder `ignoreDuplicates` verwenden. | M, 4 h |
| 5 | mittel | `DiagnoseView.jsx:1073`, `:250`; `src/modules/diagnose/components/GateSweepTafel.jsx:143-161` | QM liest die Seite in einem `<fieldset disabled>`. Damit sind auch reine Lesegesten gesperrt: „Details“ der Befunde, die Filter im Gate-Sweep, „neu prüfen“, „Lese-Umschalter anzeigen“ und „Bereitschaft prüfen“. Ein Hinweis „nur lesend“ fehlt oben auf der Seite. | Nur die schreibenden Knöpfe sperren (Liste aus Abschnitt „Schreibende Aktionen“) und einen Lese-Hinweis oben anzeigen. | S, 3 h |
| 6 | mittel | `src/lib/diagnose.js:286-297`; Migration `20261024230000_t11_divergenz_gezielt_aufheben.sql:236-243` | Der Befund „Divergenz offen“ sagt „Ein Mensch hebt sie mit einem Grund auf“. Kein Client-Code ruft aber `divergenz_marke_aufheben` oder `divergenz_aufheben` auf, obwohl beide für `authenticated` freigegeben sind. Das ist eine Sackgasse. | Je Marke einen Knopf „Aufheben (Grund)“ im Befund-Detail anbieten. | S, 3 h |
| 7 | mittel | `src/modules/demo/global.js:602-660`; `DiagnoseView.jsx:1010-1030`, `:1121` | Der Werksreset steht auf Prod ohne Umgebungssperre ganz oben unter „MASTER-SCHALTER“. Der Text nennt die Daten „Test-Eingaben“, gelöscht werden aber echte Plan-, LN-, Beleg- und Chat-Daten, und geschlossene Monate werden wieder geöffnet. Der Server prüft die Rolle, und es gibt ein Backup und ein Pflichtwort. | Für Prod den Text anpassen („Betriebsdaten“) und die Funktion per Umgebungsschalter sperren oder weiter nach unten verschieben. Das entscheidet der Inhaber. | S, 1 h |
| 8 | klein | `src/lib/backup.js:1651-1652`; `src/modules/demo/global.js:910`; `GateSweepTafel.jsx:53-62`, `:219` | Französische Texte in der Oberfläche: Die Gründe der Divergenzmarken („La restauration n a pas atteint les tables …“) landen im Befundtext, und der Gate-Sweep zeigt die Felder `grund`/`beleg` aus den Registern roh, ebenfalls französisch. | Die Gründe auf Deutsch speichern. Im Gate-Sweep fremde Felder kennzeichnen oder ausblenden. | S, 2 h |
| 9 | klein | `DiagnoseView.jsx:97`; `GateSweepTafel.jsx:59-60` | Der Chunk ist zu rund 4,4 MB statisch eingebundenes Prüfstand-JSON (`gate-sweep.json` 2,6 MB, `seiten-abdeckung.json` 1,8 MB). Er ist öffentlich unter `/assets/` abrufbar und enthält Tor-Urteile mit Datei:Zeile, Test-E-Mails (`*.invalid`) und 15-mal einen Personennamen. Andere Rollen sind nicht betroffen (siehe Messungen). | Die Register erst beim Aufklappen per `fetch` hinter Login laden oder nur die Summen ausliefern. | M, 4 h |
| 10 | klein | `DiagnoseView.jsx:1007`, `:1068`, `:240`; `src/data/backendFlag.js:34-52` | Fehlertexte kommen teils roh durch: `toast(e.message)` ohne `tt`, Netzfehler der Edge Function auf Englisch („Failed to send a request to the Edge Function“), und PostgREST-Meldungen beim Server-Speicher. | Bekannte Fehlerklassen auf deutsche Sätze abbilden. | S, 2 h |
| 11 | klein | `DiagnoseView.jsx:656-660` | Die Warnung „Bereich NICHT bereit“ erscheint nur, wenn vorher „Bereitschaft prüfen“ geklickt wurde. Ohne Prüfung schaltet „Tables“ ohne diese Warnung. | Vor `setzen` auf „tables“ die Prüfung automatisch ausführen. | S, 1 h |
| 12 | klein | `src/legacy/App.jsx:5945`; `supabase/functions/backfill/index.ts:107-109` | Die Master-Route ist fest auf `drole==="master"` verdrahtet und liest `role_permissions` nicht (so gewollt laut Wortlaut 161). Die GF hat über `sonder.vollzugriff` Server-Rechte auf Backfill und Umschalter, aber keinen Bildschirm dafür. | Dokumentieren oder die Server-Rechte auf `ansicht.diagnose` + Admin einschränken. | S, 1 h |
| 13 | klein | `DiagnoseView.jsx:322-466` | Beim Öffnen laufen rund 15 Lesungen: 7 Backup-Lesungen, `app_speicher_statistik`, `admin-accounts list`, `divergenz_marken` ohne `limit`, Glocke, Leitstand, Verwaltung, Statistik und Fuhrpark. | `divergenz_marken` auf die offenen Marken begrenzen und schwere Karten erst beim Aufklappen laden. | M, 3 h |

### Schreibende Aktionen (Master; bei QM alle gesperrt)

| Aktion | schreibt | gefährlich unter `read_from=tables` (Prod)? |
|---|---|---|
| Tables aus KV befüllen | Edge Function `backfill` (`service_role`) | Phase 1: **nein**, Server-Riegel, 409, nichts geschrieben. Ausgeliefert ist das Deploy vom 29.10. abends (UTC), und sein Code enthält „Phase 1 verweigert“ und `version: 13`. Phasen 2–6: unter `planung = tables` nicht erreichbar, unter `planung = kv` ohne Domänen-Riegel (B4). |
| Lese-Umschalter KV/Tables | `konfig` → `app_config.read_from` (ganzes Team) | ja, bei `notifications:kv = aus` (B1). |
| v2-Rollen setzen | `konfig rollen_setzen` → `profiles.rolle` | nein (nur Server-Rechte) |
| Stammdaten und Löhne abgleichen | Tabellen `verwaltung`/`lohn` aus dem KV-Block | gering: Die KV-Kopie wird unter tables weiter geschrieben (kein `kvAus` außer `notifications`). |
| Werksreset, Globale Demo | KV und `werksreset_tabellen` (Tabellen-Foto vorher) | Werksreset löscht Betriebsdaten (B7). |
| Backup wiederherstellen / rückgängig / Stand vor Reset / Stand vor Monatsöffnung | KV und `wiederherstellung_tabellen` | Tabellen werden mitgeführt; ohne Tabellen-Foto wird eine Divergenzmarke gesetzt. |
| Alle Dashboards zurücksetzen, Nur Protokolle leeren, Verwaiste Baustellendaten löschen | KV/Tabellen mit Audit-Zeile | nicht vertieft geprüft |
| Jetzt reparieren (Befund) | Glocken entfernen (`notificationsRepository`) | nicht vertieft geprüft |
| Journal leeren | nur lokal (`diag:errors`) | nein |

## Fehlende Bildschirme

1. **Divergenzmarke aufheben:** Die RPC existiert, im Client gibt es keinen Knopf dafür (B6).
2. **Lese-Umschalter für weitere Domänen:** Für `ln`, `lohn`, `material`, `verwaltung`, `verlauf` (`dual`), `dateien` mit den Dateifamilien, die `*:kv`-Kopie-Schalter und `archive_auf_abruf` gibt es keinen Umschalter und keine Anzeige. `konfig` kennt diese Schalter, die Seite zeigt nur `planung`, `notifications`, `chat` und `kraftstoff`.
3. **Paritätsanzeige KV ↔ Tabellen:** `src/data/stammdatenParitaet.js` und die SQL-Plan-Parität existieren, werden aber nirgends angezeigt. Die Abgleich-Bilanz zählt nur diesen Browser seit dem letzten Laden.
4. **Backfill:** Es gibt keinen Trockenlauf (der Server kann `{trocken:true}`), keine Auswahl einzelner Phasen und keinen Weg zu den Phasen 2–6 unter `planung = tables`.
5. **QM:** Lesegesten (Details, Filter, Umschalter anzeigen, Bereitschaft prüfen) sind gesperrt (B5).
6. **GF:** Sie hat Server-Rechte auf Backfill und Umschalter, aber keinen Bildschirm (B12, so gewollt).
7. **Backfill-Ergebnis bei Fehler:** Die Meldung erscheint nur als Toast und ist danach weg (B3).

## Messungen

Alle Werte sind **lokal gemessen und keine Prod-Werte**.
- **Chunk:** `dist/assets/DiagnoseView-CPZuLC8R.js` hat 4 199 731 B roh und 449 269 B gz (`gzip -c | wc -c`). Davon entfallen rund 4,4 MB auf die JSON-Register (Quelldateien: 2 639 349 B + 1 789 944 B).
- **Kompilieren:** `vm.Script` braucht 94–139 ms (node 22, Server-CPU, 5 Läufe). Auf einem Mittelklasse-Telefon ist ein Vielfaches zu erwarten (geschätzt, nicht gemessen).
- **Wirkung auf andere Rollen: keine.**
  - Der Chunk wird nur über `faul()` geladen, wenn `view==="diagnose"` gerendert wird, und das passiert nur bei `master` oder bei `ansicht.diagnose` (Standard: `master`, `qm`).
  - Es gibt kein `vorladen()` und keinen `modulepreload` für diesen Chunk.
  - Der Service Worker cacht `/assets/*` nur bei Abruf.
  - Kein anderer Chunk enthält die Register (geprüft per `grep` auf einen Registerschlüssel).
- **Prod, Edge-Function-Metadaten** (Management-API, nur lesend): `backfill` wurde zuletzt am 29.10. um 23:32 UTC deployt, und ihr Code enthält den Phase-1-Riegel (`version: 13`). `konfig` wurde am 29.10. deployt.

## Nicht geprüft / unsicher

- **`app_config.read_from` auf Prod:** Die tatsächlichen Werte, insbesondere ob `notifications:kv = aus` und ob `planung` gesetzt ist, sind nicht gelesen; die Lesung wurde abgelehnt. B1 und B2 gelten deshalb **bedingt**.
- **Bildschirm-Zeiten:** Kalt/warm bei 390 px und Desktop nicht gemessen (kein Browserlauf).
- **Laden beim Öffnen:** Ob `useLeitstand`/`useVerwaltung`/`useStatistik`/`useFuhrpark` beim Öffnen selbst schreiben, ist nicht vertieft.
- **Nicht vertieft:** „Jetzt reparieren“ unter `kvAus`, die drei roten Werkzeuge (Dashboards, Protokolle, Baustellen-Waisen) und der Rückweg der Wiederherstellung.
- **Phasen 2/4/5/6 (B4):** Wie schwer der Schaden wäre, hängt davon ab, wie frisch die KV-Kopie der jeweiligen Domäne ist. Nicht gegen Staging gespielt.
- **`bd992d2b5`:** Nur der Diff ist gelesen. Die Bank `k3-diag-backfill-tables` lief nicht.
