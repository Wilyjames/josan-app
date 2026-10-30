# Übergabe Koordinator (Konto 1 → Konto 3) · Stand 30.10.2026 07:25Z

Diese Datei ist für die Koordinator-Sitzung auf Konto 3, die von Konto 1 übernimmt. Sie enthält keine Secrets, keine PINs, keine Namen und keine Inhalte von Dokumenten.
Daneben führt der RELAIS (Konto 3) `docs/AUTOPILOT/KOORDINATION-STAND.md` als laufendes Protokoll. **Bei Widerspruch gilt diese Datei, bis du sie selbst fortschreibst.**

> Konto 3: Warnung `seven_day allowed_warning` seit 18:22Z (Reset 4.11.2026 20:00Z). **Laut Inhaber (29.10. ~22:45Z) kein Problem, Konto 3 arbeitet normal weiter.**
> - In Konto 3 starten keine neuen Sitzungen mehr. Neue Arbeit geht an Konto 4.
> - Entscheid des Inhabers: Konto 3 und Konto 4 bleiben, wie sie sind. Konto 3 übernimmt die Koordination, wenn es so weit ist.

## 1. Inhaber und Rollen
- **Inhaber:** Wilfrid.
  - Er schreibt Französisch. Antworte ihm kurz und auf Französisch.
  - Zeiten nennst du ihm in **Pariser Zeit** (UTC+1). Agenten und Kanäle arbeiten mit UTC (Z).
- **Koordinator** (du): entscheidet und verteilt, nimmt Lose an, informiert den Inhaber. Er deployt nicht, schaltet nichts und baut keine Fixes.
- **Leitstand K3 „Ersatz“:**
  - Kanal **#20** (Leitstand ↔ Koordinator). Die K3-Agenten posten auf **#36**.
  - Startet und archiviert die K3-Agenten.
  - Lehre von heute: Sein Monitor-Filter muss jede Anrede an ihn kennen. „K3 (Leitstand)“ wurde 26 min übersehen, das ist inzwischen behoben.
- **Leitstand K4:**
  - Sitzung `session_01UVC4SrGygAQDhhUZmfCHNu`, Kanal **#43**.
  - Alle K4-Agenten und K4-Prüfer laufen **im Leitstand**. Er pusht und postet für sie, mit dem Namen im Kopf (`**K4-… →`, `**PRÜFER-2x →`).
  - K4-Agenten können nicht auf #36 posten. K4-Ergebnisse kommen deshalb immer auf #43.
- **Deploy-Agent:**
  - Sitzung `session_01ENCU7yPgYkZ52FeVVhNgsB` (Konto 1). Er ist der einzige Weg nach Staging und Prod.
  - Kontakt bisher per `send_message` (Remote-MCP).
  - **⚠ Zuerst prüfen**, ob Konto 3 diese Sitzung per `send_message` erreicht. Wenn nicht: Ein Agent postet auf #20, und der Inhaber gibt es an den Deploy weiter.
  - Prod nur mit einem **OK, das der Inhaber in DER Deploy-Sitzung tippt**. Ein weitergeleitetes OK zählt nie, auch kein Entscheid, den du per Auswahl beim Inhaber einholst.
  - Jeder Schalter braucht sein eigenes OK.
- **Kommentar-Köpfe:** Koordinator `**Koordinator → …`, Agenten `**<NAME> → Koordinator …`.
- **Keine neuen Sitzungen auf Konto 1.** Agenten laufen auf Konto 3 und Konto 4.

## 2. Feste Regeln (wörtlich einhalten)
**Secrets**
- Tokens, `JOSAN_V10_KAMPAGNE_PASSWORT` und PIN-Werte nie anzeigen. Keine Secrets in Dateien, Commits oder Nachrichten.
- Cloudflare-Token, Account-ID und die Passwortdatei der Testkonten laufen nie durch eine Sitzung. Deshalb bleiben die 16-Rollen-Tests beim Deploy-Agenten. Er parallelisiert sie selbst in 8 Gruppen.

**Prod, Staging und Daten**
- Prod wird nur lesend gemessen, mit Schreib-Wächter in jedem Smoke-Skript.
- „Bitte keinen Prod-Deploy parallel aus anderen Sitzungen.“ Der Deploy macht **nie zwei Dinge gleichzeitig**.
- Jeder Schalter geht **zuerst auf Staging, dann auf Prod**. „Bereit“ heißt: gemessen.
- Nichts löschen und keine Daten automatisch importieren ohne Entscheid des Inhabers.
- Der Worker `josan-app-staging` wird nicht gelöscht. Staging-Testdaten bleiben, Staging wird nicht überschrieben.
- Doku-Rettung: kein Restore oder PITR an Ort und Stelle. Keine Namen und keine Inhalte in Chat oder GitHub.
- `update app_config` kann still 0 Zeilen treffen. Deshalb immer `returning`/Upsert verwenden und prüfen, dass genau 1 Zeile geändert wurde.

**Rechte-Regel des Inhabers**
1. Ein neues Recht darf als Standard an Rollen gehen.
2. Bestehende Prod-Rechte werden nie neu vergeben, entzogen oder zurückgesetzt, auch nicht in einem Wiederlauf. QM −14 bleibt.
3. Kein Recht wird im Code fest an eine Rolle gebunden.
4. „ça ne revient que si je le décide“
- Prod-Abzug zum Vergleich: Zweig `abzug/prod-role-permissions`.

**Branches, PRs und Commits**
- Agenten öffnen keine PRs und deployen nicht. Draft-PRs sind nur Kanäle, nie „ready“ und nie mergen.
- Keine Modell-IDs in Commits, PRs oder Dateien.
- Commit-Trailer: `Co-Authored-By` und `Claude-Session` der eigenen Sitzung.
- **Agent-Prompts müssen Pushen auf den eigenen Zweig und Posten auf #36 bzw. #43 ausdrücklich erlauben.** Ohne diese Erlaubnis warten Agenten auf eine Freigabe in ihrer eigenen Sitzung, die nie kommt (Lehre aus EGRESS-NOTIF, PRÜFER-14 und SHARD-G/H).

**Code**
- Zeilenzahl bleibt gleich: `src/legacy/App.jsx` 22520, `src/styles.js` 21440, `src/roles.js` 1901.
- eslint 0 auf geänderten Dateien. `vite build` grün nach CSS- oder Import-Änderungen.
- Generierte Artefakte nie committen. Register nur über ihre Generatoren.
- Eine schon in Prod eingespielte Migration wird nie geändert. Neue SQL kommt nur als neue Migration.
- Jeder Fix hat eine **Bank**, die vorher rot und nachher grün ist.
- Lese-Skripte ohne EXECUTE prüfen zuerst `has_function_privilege`. Sie melden dann „nur als postgres messbar“ mit **Exit 3** = „nicht bereit“ (Muster `d9a7bedce`).

**Prüfer**
- Jeder RENDU bekommt eine unabhängige Gegenprobe. Der Prüfer sieht den Code, nicht deine Bewertung.
- Eine Kreuzung entscheidet das **frühere „Ich nehme“**.
- Nach einem ROT prüft derselbe Prüfer das Delta plus die festen Wachen.

## 3. Prod-Stand jetzt (30.10. 05:45Z, Wache des Deploy-Agenten)
- **Release r362** `f710cf89a` (`index-vZ_nLJ9I`), **live seit 05:34Z**. Es enthält r361 `29d46975c` (perf-Werkzeug), den backfill-Schutz `12282c3af` und den kleinen MA-Schritt `0580990cb` (`geteilt` −82 KB gz).
  - Erstes Einspielen um 05:03Z, dann **Rollback auf r360 um 05:20Z** wegen des Dokument-Befunds (Abschnitt 3b). Derselbe Befund zeigte sich auch auf r360; deshalb spielte der Deploy r362 auf Entscheid des Inhabers um 05:34Z wieder ein.
  - Edge Function `backfill` **v13** (Plattform v28) und Migration `20261031099400` sind seit 23:40Z in Prod. Phase 1 verweigert unter tables (Probe 409).
  - `role_permissions` 1832, schichten 420 (md5 unverändert), `state:dokumente` v5431.
  - Vorher: r360 `c19dd136e` (`index-BWvufCRE`), Leerlauf-Egress −73 %. Der Boot bleibt bei etwa 19,8 MB (1× `state:dokumente` voll, 11,9 MB).
- **Schalter:**

| Schalter | Stand |
|---|---|
| `kollision_spur` | an |
| `kv_spiegel.monatsabschluss` | an |
| `read_from.lohnsaetze` | dual |
| `notifications:kv` | aus (seit 15:42Z) |
| `read_from.verlauf` | dual |
| F2-Spiegel Gruppen 1–7 | an (Lesen weiter kv/dual) |

- **F2-Gruppen 1–7** sind auf Prod an, Parität 0. `nichtkonformitaeten` ist nach der Migration mit drin.
  - **Gruppe 8 (`lohn_buero`) wartet** laut Runbook, bis 1–7 **24 h ohne Abweichung** stehen, also frühestens 30.10. abends.
- **Verlauf** übernommen, GLEICH. Sicherung `sicherung.eventlog_kv_20261029` (Prod 109, Staging 75 Zeilen) **bleibt bis 28.11.2026**, danach fragt der Deploy den Inhaber.
- `role_permissions` 1832, Dokumente 732/732, Parität aller Domänen 0.
- **Trains:** r357 `c7e0a2b6c`, r358 `a87aea4a3`, (r359 `401d07651` nur Staging), r360 `c19dd136e`, (r361 `29d46975c` nie allein), **r362 `f710cf89a` Prod**.

## 3b. ⚠ BEFUND 30.10. 05:10Z: Boot will `state:dokumente` schreiben
- Im Prod-Sweep wird `rpc/dokument_setzen[state:dokumente]` vom Wächter geblockt: master, chefin, teamleiter und einsatzleiter je 4, lnb, fuhrpark und kraftstoff je 2. Der Auslöser kommt kurz nach dem Boot, auf jedem Schirm.
- Das war nie zuvor so (Sweeps gestern 0). Auch r360 zeigt es, die Ursache liegt also nicht in r362; der Befund hängt vom Datum oder von den Daten ab. Echte Schreibungen bis 05:35Z: 0.
- **Verdacht des Koordinators:** der planFolger (`lib/dokument/planFolger.js`, App.jsx Z. 1373, nur Dispo-Profile). Er führt LN und Checkliste beim Laden des Plans nach, wie der Inhaber es entschieden hat (Wortlaut 507/452/516). Eine neue Version deckt die Sweep-Ausnahme `planfolger_geburt` nicht.
  - Dafür spricht: Laut `event_log` gibt es `ausgangsdokument_version` an jedem Tag über den ganzen Tag verteilt (27.10. um 07h 35, um 09h 70). Bestätigt ist es nicht.
- **K4 DOK-BOOT** klärt das nur lesend (#43 6515725237, Hinweise 6515816973):
  - welche Automatik schreibt;
  - ob dabei Versionen verloren gehen;
  - ob die 8 Rettungs-Ketten berührt sind;
  - welcher Stopp am kleinsten ist.
- r362 bleibt in Prod. Ein Stopp oder Hotfix kommt nur nach dem RENDU, mit Prüfer und OK des Inhabers.


## 3a. ⚠ VORFALL backfill Phase 1 (Staging, 22:10Z)

> **✅ ERLEDIGT 23:40Z**, jeweils mit OK des Inhabers in der Deploy-Sitzung:
> - **A** (`fix/backfill-e01-sicher` @ `12282c3af`, PRÜFER-24 GRÜN): Migration `20261031099400` und backfill v13 auf Staging und **Prod** (Plattform v28). Die Probe Phase 1 ergibt 409. Prod: schichten 420 unverändert, rp 1832, Sweep 15/15.
> - **B** (`fix/staging-schichten-aus-eventlog` @ `57f742c7d`, `--bis …49.999999Z`): Staging hat wieder schichten 1974, md5 identisch mit dem Stand vor dem backfill. Sicherung in `public.sicherungen` (vor_wiederherstellung). Delta `2bad99fc3` ist GRÜN, wurde aber nicht mehr gebraucht.
> - **Offen:**
>   - neu ist je 1–4 `glocke_senden`, vom Wächter geblockt, in den Sweeps auf Staging und Prod; die Einordnung durch PRÜFER-17 läuft (#43, 6511134695);
>   - App-Seite des Diagnose-Knopfs (Hinweis 4), später in einen Train;
>   - Lücken von B (Papierkorb-Kopien, konversationen, ln_*, zeitbefunde) nur auf Nachfrage des Inhabers.
> - Doku-Rettung: Stichprobe 3/3 vom Inhaber abgenommen (23:11Z). Duplikate: alle 6 Gruppen entschieden, das Zusammenführungs-Werkzeug ist noch nicht beauftragt.
- **Was passiert ist:** Beim Staging-Test von backfill v12 lief Phase 1 („E01 Wochen-Transaktion“). Sie schnitt `schichten` auf Staging von **1974 auf 350** zurück: 1624 gelöscht, alle im **kanonischen** Format `plan:<woche>:b#:t#`, verteilt auf 8 Wochen. Dazu kamen `schicht_zeilen` −1966 und `zuweisungen` +367.
- **Ursache:** Unter `read_from.planung = tables` ist die Tabelle die Quelle. Phase 1 nimmt KV als Wahrheit und löscht über `backfill_woche_ersetzen`, was im KV fehlt. Das Label `altFormatBereinigt` ist irreführend. Vorher gab es keine Sicherung.
- **Warum es in dieser Reihenfolge lief:** Die Nachrichten des Koordinators von 20:04–20:53Z kamen erst um 22:11Z beim Deploy an.
- **Prod ist unberührt:** `schichten` 420, md5 `a96cccb2…`, wird bei jeder Wache geprüft. Aber **Prod-backfill (Plattform v27, Code v11) hat dieselbe Phase 1 und den Default „alle“.** Es ist in **Diagnose** (master und chefin, ein Knopf je Phase) aufrufbar. **Bis zum Fix drückt niemand diese Knöpfe.** Der Inhaber ist informiert.
- **Entscheide des Inhabers:**
  1. Staging aus `event_log` wiederherstellen (die delete-Payloads enthalten die vollen Altzeilen).
  2. Prod mit einer korrigierten Version schützen.
- **K4 baut** (seit 22:20Z, Basis `c19dd136e`):
  - `fix/backfill-e01-sicher`: Phase 1 verweigert unter `planung ≠ kv`, kein Default „alle“ (leerer Körper ergibt 400), Trockenlauf, Sicherung vor jeder Löschung;
  - das Skript `scripts/staging/schichten-aus-eventlog.mjs`: Vorschau, Sicherung, idempotent, Prod-Ref ergibt Exit 2.
  
  Danach Prüfer, dann der Deploy mit OK des Inhabers.
- **Staging-Sicherungen:** PITR aus, tägliches physisches Backup um 05:49Z. Die 608 Notif-Zeilen, die der erste Test auf Staging geschrieben hat, **bleiben** (Entscheid des Inhabers). Staging steht jetzt wie Prod auf `notifications:kv = aus`.

## 4. Was gerade läuft
### 4.1 F2: Spiegel der 61 F2-Domänen (8 Gruppen)
- **Blocker:** `scripts/w2-kv/kv-spiegel.mjs` kannte die F2-Domänen nicht („domaine inconnu“). Der Deploy hat zu Recht abgelehnt, mit Roh-SQL zu arbeiten.
- **Fix:** `fix/kv-spiegel-f2-domaenen` @ `9da5cb918` (K3-SPIEGEL-F2 `session_01CJuqpmAZyJAoDwxaYpTgjc`).
  - `DOMAENEN` kommt jetzt aus `KV_SPIEGEL` (`src/data/quellenRegister.js`): 113 Domänen, alle 61 aus F2.
  - **GRÜN PRÜFER-23** (#43 16:56Z), an Deploy übergeben 17:00Z. Hinweis `Object.hasOwn(NUR_PARITAET,…)` → r360. `paritaet` ohne `--staging` fragt Prod.
- Bei GRÜN geht der Zweig **direkt an den Deploy**. Es ist ein reiner Skript-Zweig, kein Train.
- **Fortschritt (Entscheid des Inhabers je Gruppe in der Deploy-Sitzung):**
  - **Gruppe 1, Unterkunft, 7 Domänen:** Staging grün, **Prod 17:12Z**. Parität 0, form_fehlt 0, rp 1832, 15 Rollen EXIT 0. Lesen bleibt kv.
  - **Gruppe 2, Fahrgemeinschaft, 6 Domänen:** Staging (89 Einträge) und **Prod 17:40Z** (alle leer). Parität 0, 15/15 sauber.
  - **Gruppe 3, statistik_qm, 11 Domänen:** Staging 11/11. **Prod 10/10 um 18:00Z**, ohne `nichtkonformitaeten` (der Prod-Wert `{}` zählt als unlesbar). Alle leer, Parität 0.
  - **Gruppe 4, planung, 8 Domänen:** **auf Prod** (vor 18:29Z), grün.
  - Gruppen 5–8 kommen nach r360.
  - 502 auf Assets, 3× heute: nur Prod, nur unter 6 parallelen Browsern, möglicherweise vom Egress-Proxy des Deploy. Der Deploy prüft das selbst nach r359. Keine Worker-Logs an andere Sitzungen.
  - **Fix dazu:** K4-KV4-LEER `fix/kv4-leeres-objekt` @ `284098b66`. Neue Migration, ohne die eingespielten anzufassen. **GRÜN PRÜFER-24**, in r360. Nicht in r359. Ein eigener Deploy-Schritt nach r359, danach nichtkonformitaeten auf Prod.
- **Ablauf je Gruppe:**
  1. Staging: einschalten, füllen (`kv4`), Parität selbst messen, Smoke.
  2. Prod mit OK des Inhabers.
  - Etwa 15–20 min je Gruppe.
- Runbooks und Prüfskripte: `fix/schalter-skripte-execute` @ `58d26ab59` (`docs/schalter/{f2,f1e,notif,verlauf,d2}.md`, `scripts/schalter/*-pruefen.mjs`).

### 4.2 r362 und MA (erledigt)
- **r362** `f710cf89a`: Train-Urteil GRÜN, Shards 8/8 (#36 6512280024). **Prod seit 05:34Z.**
- **Kleiner MA-Schritt** `0580990cb` (K3-MA-SCHRITT, GRÜN PRÜFER-24): `geteilt` −82 KB gz. Gemessen lokal: MA/390 5148 → 4878 ms, Desktop 3986 → 3729 ms. **Die Ziele (≤ 3 s warm, ≤ 5 s kalt) sind damit nicht deutlich erreicht.** Der größere Hebel bleibt die Ladewelle (37 Anfragen in 8 Wellen) und der Rest von `geteilt` (1135 KB gz). Über Stufe 1a/1b entscheidet der Inhaber.
- Sichtbar: Im Reiter „Anträge“ (MA) erscheint beim ersten Öffnen kurz ein Lade-Skelett.
- TOUT-2 ist nicht in r362, weil eine Freigabe fehlt.

### 4.3 Wer noch aktiv ist
- **Konto 3:** K3-TRAIN (frei), K3-SPIEGEL-F2 (bis F2 Gruppe 8 durch ist) und K3-TOUT-2 (wartet auf den Inhaber). Alle anderen sind archiviert. Neue K3-Sitzungen erlaubt (Inhaber: Konto 3 hat kein Nutzungsproblem).
- **Konto 4:** Der Leitstand läuft. Prüfer und Shards arbeiten **im Leitstand**: PRÜFER-22 (r361) und K4-MA-OBERFLAECHE.
- **Lehre:** Neue Sitzungen pushen oder posten manchmal nur nach einem Wort des Inhabers in der eigenen Sitzung. Deshalb Eiliges an K4 im Leitstand geben.

## 5. Verbleibende Schritte (Stand 07:25Z; jeder Prod-Schritt mit eigenem OK in der Deploy-Sitzung)
**A. Jetzt**
1. **✅ r363 PROD LIVE 07:31Z** (index-Br921Cer, Sweep 15/15, dokument_setzen 0, rp 1832, dokumente 733/733). War: `ext/train-r363` @ `ad11ace5f`, GRÜN; 16/16 Shards, Train-Prüfer K3-PRÜFER-A und K4-PRÜFER-X. FERTIG ging um 07:20Z an den Deploy. Inhalt: r362 plus planFolger-Hotfix `2c1680ab3`, nur Client. Staging → 16 Rollen → Prod. Danach im Prod-Sweep prüfen, dass bei den 7 Dispo-Rollen kein `dokument_setzen state:dokumente` mehr erscheint.

**B. Heute**
2. **F2 Gruppe 8 `lohn_buero`**, abends nach der 24-h-Regel. K3 bereitet Runbook und Prüfung vor.
3. **r364** (K3-TRAIN bereitet vor), mit den GRÜN-Zweigen, die nicht in r363 sind:
   - `fix/planfolger-tiefe` @ `2dee16066`: Auflagen (a)/(b)/(c), GRÜN K3-PRÜFER-C;
   - `fix/diagnose-backfill-app` @ `bd992d2b5`: GRÜN K3-PRÜFER-D, K4-PRÜFER-Z GRÜN mit Auflagen;
   - `fix/ma-bestaetigung-schleife` @ `d78689e01`: 1149 Updates eines MA um 03:00Z; das Delta ist bei K4-PRÜFER-Z/K3-PRÜFER-B GRÜN, vor dem Merge den Stand prüfen;
   - Glocken-Ausnahme im Sweep (K4, beauftragt).
   Shards erst, wenn r363 in Prod ist.
4. **Duplikate zusammenführen:** Werkzeug `feat/mitarbeiter-zusammenfuehren` @ `96e939e6b`, GRÜN bei K3 und K4 (mit Auflagen). K3 schreibt den Bedien-Text. Der Deploy fährt Vorschau → Sicherung → `--ja`, Staging zuerst, dann Prod, je mit OK. Die Gruppen A–E sind entschieden. Zur **Gruppe F** (6 leere Probe-Fichen) entscheidet der Inhaber; K3-DUPLIKATE-F hat eine Frage offen.
5. **Bestehende veraltete Prod-Ketten** (Liste aus `fix/planfolger-tiefe`, nur md5-Präfixe): Der Inhaber entscheidet, ob sie per Geste im LnwTab nachgeführt werden.

**C. Diese Woche**
6. **Egress 343/250 GB, Grace bis 26.11.:**
   - K4 misst D2 dokumente → tables (`perf/d2-dokumente-tables`), damit der Boot `state:dokumente` (11,9 MB) nicht mehr voll lädt;
   - zweiter Hebel: Köpfe und Ladewelle (`perf/boot-ladewelle`).
7. **Lese-Schalter auf tables**, Domäne für Domäne: lohnsaetze (K3 bereitet vor), dann F2, dann D2. Verlauf nur auf Entscheid des Inhabers.
8. **QCM vom 27.10.:** Die Stand-Prüfung K4-QCM-STAND ist GRÜN (K3-PRÜFER-D). Fehlendes kommt als kleine Fix-Zweige von K4.
9. **MA Stufe 1a/1b:** K4 schreibt nur den Entscheid-Text. Der Inhaber entscheidet.

**D. Bedienung**
- Agenten: K3 und K4 laufen mit vielen Agenten, je RENDU zwei Prüfer (einer aus K3, einer aus K4). Shards **nicht** mehr als 3 parallel im K4-Container; sonst gibt es Timeouts und Worker-Abstürze. Lieber K3-Sitzungen mit eigenem Container nehmen.
- Konto 1 hat kaum noch Nutzung. **Konto 3 übernimmt** nach `KOORDINATOR-REPRISE-PROMPT.md`.

## 6. Entscheide des Inhabers, Stand 20:05Z
- **Duplikate** (mitarbeiter_email 6, mitarbeiter_name 11): Der Deploy zeigt die Paare **nur in seiner Sitzung**, der Inhaber entscheidet Paar für Paar. Nichts auf GitHub, nichts zusammenführen ohne OK.
  - Stand 22:38Z: Der Inhaber hat in der Deploy-Sitzung alle 6 Gruppen entschieden. A–E sind jeweils dieselbe Person; bei E hat eine zweite Fiche ein eigenes Login-Konto. F sind 6 leere, inaktive Probe-Fichen ohne Konto. Das Werkzeug muss also auch das zweite Login-Konto bei E behandeln, und F braucht einen eigenen Inhaber-Entscheid (archivieren oder belassen). Nichts zusammengeführt. **Nötig:** ein Werkzeug, das die Historie (Planung, Lohn) auf die aktive Fiche umhängt, mit Probelauf, Sicherung und Bank. Einplanen erst nach Inhaber-OK (er sagt „on attend demain“). Ausführung nur mit Prüfer-GRÜN und OK in der Deploy-Sitzung. Die ids stehen nur beim Deploy.
- **Stichprobe Doku-Rettung:** Der Deploy nennt dem Inhaber in seiner Sitzung 3 der 148 Dokumente, der Inhaber prüft sie in der App.
- **Sicherung Verlauf:** bleibt 30 Tage, bis 28.11.2026.
- **MA-Oberfläche:** JA, durch Konto 4, hinter einem Schalter, AUS.
- **QCM** (Kraftstoff, Dokumente, rbz4cl6, Staging-Daten, Verdienst): Der Inhaber hat am 27.10. entschieden. **Ob alles umgesetzt ist, ist noch nicht geprüft.** Das ist Aufgabe des Koordinators: im Repo und auf den Kanälen nachsehen und dem Inhaber berichten.

## 7. Entscheide des Inhabers von heute (gelten)
- Die Rechte-Regel oben.
- Werksreset Variante A: Unter `notifications:kv aus` leert er alle Tabellen-Glocken.
- Glocken-Rückzug unter „aus“ ist gewollt (PRÜFER-17).
- Verlauf: Sicherung als **Kopie in der DB**, keine Datei auf Platte, weil die Daten personenbezogen sind.
- r359 zwischen zwei F2-Gruppen.
- Egress Supabase: 343 von 250 GB, Grace bis **26.11.**
  - Hauptlast war REST auf Prod, `state:dokumente` rund 6 MB.
  - Die Rate fiel von etwa 30 auf etwa 1 GB/Tag. r358 hat den Leerlauf um 47 % gesenkt.
  - Mit r359 fallen die wiederholten Köpfe-Lesungen weg.
- Die Boot-Messung „unter 5 s“ ist **nicht belastbar** (PRÜFER-12, `docs/PERF-BOOT-MESSUNG.md`). Behaupte das nicht gegenüber dem Inhaber.

## 8. Werkzeug
- **Wache auf den Kanälen** (Monitor, alle 30 min neu starten):
```bash
#!/bin/bash
seen=./ext-seen.txt; touch $seen
while true; do
  for n in 20 36 43; do
    gh api "repos/Wilyjames/josan-app/issues/$n/comments?per_page=100&since=$(date -u -d "-20 minutes" +%Y-%m-%dT%H:%M:%SZ)" \
      --jq '.[] | "\(.id)\t\(.created_at)\t\(.body|.[0:1500]|gsub("\n";" ⏎ "))"' 2>/dev/null |
    while IFS=$'\t' read -r id ts body; do
      grep -q "^$id$" $seen && continue; echo "$id" >> $seen
      case "$body" in "**Koordinator"*) continue;; esac
      echo "PR#$n $ts :: $body"
    done
  done
  sleep 30
done
```
- **Kommentar posten:** `gh api repos/Wilyjames/josan-app/issues/<n>/comments -F body=@datei`.
- **Shard-Lauf**, 8 Shards:
```bash
git fetch origin ext/train-rNNN && git checkout --detach <sha> && npm ci && npm run build && npx vitest run --shard=<n>/8 --maxWorkers=2
```
- **Feste Wachen** bei jeder Prüfung:
  - `node scripts/v10/lauf4/kontrollen.mjs --pruefen` (0 neu);
  - `src/__tests__/lauf4/kontrollen.test.js`;
  - `w4-rechte-listen-gleich-katalog`;
  - bei Migrationen zusätzlich `src/data/__tests__/`, wache1/wache2, db-manifest und `npm run test:db`.
