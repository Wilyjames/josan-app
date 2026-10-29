# Übergabe Koordinator (Konto 1 → Konto 3) · Stand 29.10.2026 18:05Z

Diese Datei ist für die Koordinator-Sitzung auf Konto 3, die von Konto 1 übernimmt. Sie enthält keine Secrets, keine PINs, keine Namen und keine Inhalte von Dokumenten.
Daneben führt der RELAIS (Konto 3) `docs/AUTOPILOT/KOORDINATION-STAND.md` als laufendes Protokoll. **Bei Widerspruch gilt diese Datei, bis du sie selbst fortschreibst.**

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

## 3. Prod-Stand jetzt (16:21Z, Wache des Deploy-Agenten)
- **Release r358** `a87aea4a3` (`index-BYZVY9vT`), live seit **15:33Z**. Staging hat denselben Stand.
- **Schalter:**

| Schalter | Stand |
|---|---|
| `kollision_spur` | an |
| `kv_spiegel.monatsabschluss` | an (spiegel + form) |
| `read_from.lohnsaetze` | **dual** |
| `notifications:kv` | **aus**, seit 15:42Z, OK des Inhabers |
| `read_from.verlauf` | **dual** |

- **notifications:kv aus**, gemessen: 10 min mit 0 KV-Schreibungen. Die 15 Rollen ergeben EXIT 0, kein 42501, kein pageerror.
  - Geblockt ist nur `glocke_zurueckziehen`. Das ist gewollt (PRÜFER-17): Unter „aus“ räumen die Glocken-Wächter Waisen auf. Das ist eine benannte Ausnahme von „Lesen schreibt nie“.
  - 2× gab es einen vorübergehenden 502 auf Assets. Danach 3/3 mit 200. Der Deploy beobachtet das.
- **Verlauf übernommen**, OK des Inhabers in der Deploy-Sitzung:
  - Staging: 55 neu.
  - Prod: 185 neu, danach `verlauf-pruefen` = **GLEICH** (luecke 0, tab_doppelt 0).
  - Sicherung vorher in der DB: `sicherung.eventlog_kv_20261029`. Eigenes Schema, revoke all, RLS an, 0 Grants. Prod hat 109 Zeilen, Staging 75, Prüfsumme gleich.
  - **Die Sicherung bleibt, bis der Inhaber entscheidet.**
- `role_permissions` **1832**. Dokumente **732/732**, fehlt 0. Parität aller Spiegel-Domänen 0. conf2/conf abw 0.
- **Frühere Trains:** r356 `c0f9c6a22`, r357 `c7e0a2b6c` (13:29Z), r358 `a87aea4a3`.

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
  - **Gruppe 3, statistik_qm, 11 Domänen:** liegt beim Inhaber. Vorschlag des Deploy: Staging ganz, Prod nur 10 Domänen ohne `nichtkonformitaeten`, weil der Prod-Wert `{}` als unlesbar zählt.
  - **Fix dazu:** K4-KV4-LEER `fix/kv4-leeres-objekt` @ `284098b66`. Neue Migration, ohne die eingespielten anzufassen. **Bei PRÜFER-24.** Nicht in r359. Ein eigener Deploy-Schritt nach r359, danach nichtkonformitaeten auf Prod.
- **Ablauf je Gruppe:**
  1. Staging: einschalten, füllen (`kv4`), Parität selbst messen, Smoke.
  2. Prod mit OK des Inhabers.
  - Etwa 15–20 min je Gruppe.
- Runbooks und Prüfskripte: `fix/schalter-skripte-execute` @ `58d26ab59` (`docs/schalter/{f2,f1e,notif,verlauf,d2}.md`, `scripts/schalter/*-pruefen.mjs`).

### 4.2 r359: Train `ext/train-r359`
- Gebaut von **K3-TRAIN** `session_01CJuqpnFd78jBSpgRSMcQH9`, auf Basis `a87aea4a3`. Er merged nur Zweige mit GRÜN.
- **Kopf `401d07651`** (17:33Z): auf `12ea0245c` kommt der Register-Commit `echtzeitKarte.js`. Der Grund war Befund C aus Shard 5: `w2-datenschicht` P04, die Karte nach D2 (`["akten"]` statt `["ln"]`). Gegenlauf 8/8 beim Koordinator: nur dieser Befund. Die harmonie-Roten bei K4 kamen vom shallow Checkout. **Train-Urteil bei PRÜFER-22**, mit dem Auftrag nachzuweisen, dass die LN-Ansichten bei einer Dokument-Änderung frisch bleiben.
- **Zeitplan:** alle GRÜN bis 17:00Z, Train 17:15Z, 8 Shards bis 17:40Z, danach Prüfer-Urteil zum Train, Staging und 16 Rollen.
- **Entscheid des Inhabers:** r359 geht **zwischen zwei F2-Gruppen** nach Prod, etwa 18:30Z. Der Deploy schließt die laufende Gruppe ab und macht dann r359 (Staging, dann Prod mit OK). Danach läuft F2 weiter.

| Zweig | SHA | Agent | Stand |
|---|---|---|---|
| `fix/boot-dokumente-einmal` | `43137860a` | K3-BOOT-DOKU (archiviert) | **GRÜN** PRÜFER-20. Köpfe-Stand fragt zuerst `sKopf` (56 B), bei gleicher Version kein RPC (vorher 3,88 MB je Invalidierung, auch im Leerlauf). |
| `fix/notif-werkzeuge-aus` | `37f53326f` | K4-NOTIF-WERKZEUGE | **GRÜN** PRÜFER-22. Enthält eine geänderte **Edge Function `backfill`**. Ihr Rollout ist ein **eigener Deploy-Schritt mit eigenem OK**. |
| `fix/egress-notifv2-conf2` | `76beca142` | K4-EGRESS-NOTIF-2 | **GRÜN** PRÜFER-22, im Train. `sGetViele` nutzte `VERSIONS_GEPRUEFT` nicht. |
| `fix/storage-abmelden-leeren` | `b91179037` | K3-STORAGE-ABMELDEN `session_01CJuqpkyoqAbQqRwvEFuBoy` | Delta 2: `76beca142` gemergt, `kontoGen` auch in `sGetViele`, Bank P7/P7b. **Bei PRÜFER-21** seit 17:11Z. Frist 18:20Z. Bei GRÜN in den Train, danach alle 8 Shards neu, mit `--unshallow`. |
| `fix/egress-dokumente-koepfe` | `4a3769a0ad` | K3-SCHALTER-D2 `session_01CJuqpoJYWYnRHonVWTPzqh` | **GRÜN** PRÜFER-20 (Delta: `vollesDokument` für Senden + Gesten-Bank von K3-HELFER-D2, archiviert), im Train. |
| `fix/tout-feinschliff` | `00a5bad51` (nur lokal) | K3-TOUT-2 `session_01CJuqpnCjUNAG4DjRmhx6Lw` | Fertig (Bank 4 rot → 7/7 grün), **pusht nur mit OK des Inhabers in SEINER Sitzung**. Ohne dieses OK → r360. |

- `storage.js` kommt aus drei Zweigen zusammen (STORAGE-ABMELDEN, EGRESS-NOTIF-2, TOUT-2). K3-TRAIN meldet Konflikte.
- **Reine Skript-Zweige** gehen direkt an den Deploy, nicht in den Train:
  - `fix/kv-spiegel-f2-domaenen` `9da5cb918`: **GRÜN** PRÜFER-23, beim Deploy.
  - `fix/egress-messung-einzelliste` `b4721c8f7`: **GRÜN** PRÜFER-24. `egress-messung.mjs` schreibt je Anfrage Methode, Pfad, key/select, Bytes und t-rel, ohne Header und Tokens.
  - `fix/verlauf-trocken-distinct` `806cbe167`: **GRÜN** PRÜFER-23. Der Trockenlauf zählt doppelte KV-Einträge je Vorkommen (273 gegen 185 angewendet). Das Anwenden war richtig.
- `fix/perf-boot-messung` @ `1e624bddc` (K4-PERF-MESSUNG): RENDU, lokal und ohne fremde Last. 15 von 16 Rollen liegen im Median unter 5 s, nur `mitarbeiter` auf 390 px misst 5,1 s. **Noch ohne Prüfer.** Gegenüber dem Inhaber nicht als Prod-Wert darstellen.

### 4.3 Prüfer
| Prüfer | Konto | Sitzung | Gerade |
|---|---|---|---|
| PRÜFER-19 | K3 | archiviert | hat nie geprüft (wartete auf Freigabe in eigener Sitzung) |
| PRÜFER-20 | K3 | `session_01CJuqpmfWWdZejDwfQkndN3` | frei, bleibt aktiv bis r359 in Prod ist |
| PRÜFER-21 | K4 | im Leitstand | Storage-Abmelden, zweites Delta |
| PRÜFER-22 | K4 | im Leitstand | frei |
| PRÜFER-23 | K4 | im Leitstand | frei |
| PRÜFER-24 | K4 | im Leitstand | frei |

**Lehre:** Manche neuen Sitzungen pushen oder posten trotz Erlaubnis im Prompt nur nach einem Wort des Inhabers in der eigenen Sitzung (PRÜFER-19, K3-TOUT-2). Für Eiliges bestehende Sitzungen nehmen, die schon gepusht haben (K3-TRAIN), oder K4-Agenten im Leitstand. Hauptagenten und Prüfer erst archivieren, wenn ihr Train in Prod ist.

## 5. Danach (Reihenfolge, jeder Schritt mit eigenem OK)
1. F2 zu Ende führen, alle 8 Gruppen.
2. Edge Function `backfill` ausrollen, aus r359.
3. Boot-Egress: Auf Staging misst der Deploy 4× GET `app_state key=state:dokumente` mit 11,9 MB beim Boot. Lokal sieht man nur 1 volle Lesung. **Nach r359 mit der Einzelliste neu messen.** Erst dann gibt es einen Fix, wenn die Ursache gemessen ist.
4. `read_from.lohnsaetze` dual → tables, nach weiterer Beobachtung.
5. D2-Lese-Schalter dokumente → tables, erst nach r359. Der Köpfe-Client wird gebraucht. Die eigene Wache des Deploy blockt sonst („Wert zu groß“, form_fehlt 1).
6. F2-Lesen → tables, Domäne für Domäne.
7. `read_from.verlauf` bleibt dual, bis der Inhaber anders entscheidet.

## 6. Offene Entscheide des Inhabers
- **Duplikate**, nur gelesen (`prep/duplikate-suche` `fe64a0c7e`): mitarbeiter_email 6 zu viel, mitarbeiter_name 11 zu viel. Nichts zusammenführen ohne Entscheid.
- QCM: Kraftstoff, Dokumente, rbz4cl6, Staging-Daten, Verdienst.
- MA-Oberfläche aus `App.jsx` herauslösen, mit eigenem OK.
- Stichprobe von 3 zurückgeholten Dokumenten durch den Inhaber. Die Doku-Rettung hat 148 Dokumente zurückgeholt.
- Wann die Sicherungstabellen `sicherung.eventlog_kv_20261029` (Prod und Staging) wegkommen.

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
