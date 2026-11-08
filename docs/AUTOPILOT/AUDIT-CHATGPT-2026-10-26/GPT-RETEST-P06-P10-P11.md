# GPT-RETEST · Runbook Staging · P06 (`v2:outbox_idb`) und P10/P11 (`chat:bilanz`)

Stand 30.10.2026 · K3-FIX-GPT-RETEST · Zweig `prep/gpt-retest-p06-p10-p11` (von `ad11ace5f`)
Auftrag: #20 6522711419, Audit #20 6517875601, Befunde aus `STAND-30-10.md` (`audit/gpt-stand` @ `4cee33994`).
Entscheid für Prod: **E28** (`LUECKEN-STAND.md`). Den trifft der Inhaber. Der Deploy legt die Schalter um, dieses Lot nicht.

## 0. Was dieser Zweig liefert

| Befund | Neu | Bank / Werkzeug | lokal |
|---|---|---|---|
| P06 | **Fix** `src/lib/outboxIdb.js` `einziehen()`: Eine Eingabe, die *während* der Migration in localStorage landet, wird vor dem Entfernen des Schlüssels in IndexedDB übernommen. Die Sicherung `:migriert` ist der letzte localStorage-Stand. | `src/__tests__/gpt-retest/p06-migration-fenster.test.js` (vorher **2 rot**, nachher 2/2 grün) | grün |
| P06 | Prüfung gegen **echtes** IndexedDB (Chromium) | `node scripts/gpt-retest/p06-chromium.mjs` (5 Prüfpunkte) | GRÜN |
| P10/P11 | Staging-Retest 16 Rollen, nur lesend | `node scripts/gpt-retest/retest-chat-bilanz.mjs --erwartet server\|aus` | trocken grün (PGlite, Bank `retest-chat-bilanz-pglite.test.js`, 3/3, mit Mutationsprobe) |
| P10/P11 | Offline-Spiegel gemessen | `src/__tests__/gpt-retest/p10-p11-offline-spiegel.test.js` (4/4) | Abweichung bestätigt und eingegrenzt, siehe §3.4 |

Der P06-Fehler (rot → grün): Während `start` schreibt der Tab weiter in localStorage. `einziehen()` hatte localStorage aber *vorher* gelesen. Danach sicherte es den alten Schnappschuss und entfernte den Schlüssel. Die neue Eingabe stand dann nur noch im Speicher des Tabs. Starb der Tab bis zur Leerung, war sie weder in IndexedDB noch in localStorage noch in der Sicherung. Jetzt wiederholt sich die Migration, bis localStorage nach der Prüfung unverändert ist. Sicherung und Entfernen laufen danach synchron, ohne `await` dazwischen. Das Verhalten bei AUS bleibt Byte für Byte gleich (die EXT-31-Bank 9/9 ist unverändert grün).

## 1. Vorbedingungen (Deploy)

1. Staging-Ref `sbiwnyrmfroabvnbjslj`. Die Skripte lehnen jede andere Ref mit EXIT 2 ab.
2. Auf Staging liegen die Migrationen `20261030390200_ext32_chat_faden_bilanz.sql` und `20261030391000_ext38_chat_ungelesen_tabellen.sql`. Prüfung: `select proname from pg_proc where proname in ('chat_faden_bilanz','chat_ungelesen_tabellen');` liefert 2 Zeilen.
3. Der Staging-Build enthält diesen Zweig (wegen des P06-Fixes) oder einen Train, der ihn trägt.
4. `.env.staging.users` (16 Testkonten, `scripts/staging-konten.mjs`) und `SUPABASE_ANON_KEY` von Staging liegen in der Umgebung. Es werden keine Passwörter ausgegeben.
5. Ausgangsstand ist AUS. `node scripts/gpt-retest/retest-chat-bilanz.mjs --erwartet aus` ist **GRÜN**. Das ist die Parität vor dem Einschalten.

## 2. P06 · `v2:outbox_idb` (Gerät, nicht Server)

Der Schalter ist **je Gerät und Browser** `localStorage["v2:outbox_idb"] = "1"` und wird einmal je Tab gelesen. Er braucht keinen Server-Eingriff.

### 2.1 AN (Deploy, auf Staging-URL)
- Chromium Desktop und ein Telefon (Android Chrome oder iOS Safari). Je mit einem Testkonto anmelden, Rolle `einsatzleiter` und `mitarbeiter`.
- DevTools → Konsole: `localStorage.setItem("v2:outbox_idb","1")`, dann neu laden.

### 2.2 Prüfschritte
| # | Schritt | Erwartet |
|---|---|---|
| a | Vor AN: Netz aus (DevTools Offline / Flugmodus), 3 Eingaben (z. B. Notiz, Zeit), Netz bleibt aus | Leiste „ausstehend 3“ |
| b | AN setzen, neu laden (weiter offline) | Leiste weiter 3. DevTools → Application → IndexedDB `josan-outbox/ausstand` hat 3 Einträge. `ausstand:schreiben` fehlt, `ausstand:schreiben:migriert` ist da. `ausstand:outbox-idb = "1"` |
| c | 2 weitere Eingaben offline | IndexedDB hat 5 Einträge, localStorage `ausstand:schreiben` bleibt leer |
| d | Tab schließen, neu öffnen (offline) | Leiste 5 |
| e | Netz an | Die Datei leert sich, IndexedDB hat 0 Einträge, die 5 Werte stehen am Server (zweites Gerät liest sie) |
| f | Browser, der IndexedDB verweigert (z. B. Firefox privat mit gesperrtem Speicher) mit AN | Rückfall: Konsole `[outbox] IndexedDB indisponible`, Datei in localStorage, keine Eingabe verloren |

### 2.3 Rückweg AUS
`localStorage.removeItem("v2:outbox_idb")`, dann neu laden. Erwartet: Die Einträge aus IndexedDB stehen wieder in `ausstand:schreiben`, IndexedDB ist leer und `ausstand:outbox-idb` ist weg. Die Leiste zeigt denselben Zähler wie vorher.

### 2.4 Erwartete Parität
AUS und AN zeigen für dieselben Eingaben denselben Zähler und dieselben Werte am Server. Lokal ist das belegt durch `p06-chromium.mjs` (① bis ⑤), die EXT-31-Bank (9/9) und `p06-migration-fenster` (2/2).

## 3. P10/P11 · `read_from["chat:bilanz"] = "server"`

### 3.1 AN (Deploy, Staging-SQL)
```sql
update public.app_config
   set value = coalesce(value, '{}'::jsonb) || '{"chat:bilanz":"server"}'::jsonb
 where key = 'read_from';
```
Die Clients lesen `app_config` spätestens nach 5 Minuten neu. Für den Retest also neu laden.

### 3.2 Prüfschritte je Rolle (16), Skript
```
node scripts/gpt-retest/retest-chat-bilanz.mjs --erwartet server
```
Je Rolle (`master chefin teamleiter einsatzleiter unterkunft fahrgemeinschaft statistiker kraftstoff fuhrpark verwaltung lohn material lnb projektmanager qm mitarbeiter`):
1. **KV-Seite (P10, P11).** Die Rolle liest ihre `chat:konv:%` per SELECT. Die Vereinigung aller Rollen geht als Einzel- und Fragment-Gruppen an `chat_faden_bilanz`. GRÜN heißt: Die RPC liefert *genau* die Gruppen, die die Rolle selbst liest, mit keinem Recht mehr und keinem weniger. `anzahl`, `ungelesen` und `letzte.ts` stimmen mit `chatBilanz` des Clients überein (dedup an und aus).
2. **tables-Seite (P11).** Für die Fäden, die die Rolle sieht, ist `chat_ungelesen_tabellen` gleich den zwei Abfragen von `tables.bilanz`.
3. Der Schalter wird **gelesen** und muss `server` sein.

Erwartet: `GRÜN : 16/16 Rollen · Schalter server`, EXIT 0. Das Skript schreibt nichts. Die Ausgabe enthält keinen Text, keinen Namen und keine E-Mail.

### 3.3 Prüfschritte in der App (Stichprobe)
| Rolle | Schritt | Erwartet |
|---|---|---|
| chefin, lohn, verwaltung | Abteilungs-Posteingang öffnen | Gleiche Liste, gleiche Reihenfolge, gleiche Zähler wie vor AN (Bildschirmfoto vorher und nachher). Im Netzwerk-Tab gibt es `rpc/chat_faden_bilanz` und **kein** `app_state?key=in.(chat:konv:…)` |
| teamleiter, einsatzleiter | Schicht-Liste mit Unread-Badges | Badges wie vor AN, ein `rpc/chat_ungelesen_tabellen` bzw. `chat_faden_bilanz` statt einer Lesung je Faden |
| mitarbeiter | eigener Chat | unverändert (liest keine fremden Fäden, RPC liefert 0 Gruppen) |

### 3.4 Offline-Spiegel (die benannte Abweichung)
Lokal gemessen (`p10-p11-offline-spiegel.test.js`):
- **AUS:** Online gelesen, offline neu geladen. Der Posteingang zeigt den Online-Stand (Parität ①).
- **AN:** Online ist der Posteingang richtig (Bilanz). Offline nach dem Neuladen zeigt er den **älteren Spiegel**, im Beispiel 1 statt 2 Nachrichten (②).
- **AN:** Ein Faden, der online **geöffnet** wurde, ist offline aktuell (③). Der Bilanz-Weg schreibt weder Spiegel noch Wert (④).

Auf Staging (Chromium, Rolle `chefin`):
1. AN, online den Posteingang öffnen und **keinen** Faden öffnen.
2. Mit einem zweiten Konto (`mitarbeiter`) eine neue Nachricht in einen Faden von chefin schreiben.
3. Bei chefin den Posteingang neu laden (online). Die neue Nachricht wird gezählt.
4. DevTools Offline, neu laden. Erwartet bei AN: Der Posteingang zeigt den Stand *vor* Schritt 2. Erwartet bei AUS (Kontrolle): den Stand nach Schritt 2.
5. Den Faden online öffnen, dann offline neu laden. Jetzt ist er aktuell.

### 3.5 Rückweg AUS (Deploy, Staging-SQL)
```sql
update public.app_config set value = value - 'chat:bilanz' where key = 'read_from';
```
Danach `node scripts/gpt-retest/retest-chat-bilanz.mjs --erwartet aus` → GRÜN, EXIT 0. Die App liest wieder gebündelt und frischt den Spiegel auf (EXT-32-Bank ④).

### 3.6 Erwartete Parität
Bei AN sind Posteingang und Badges online gleich wie bei AUS (Bank EXT-32 ①, EXT-38 ①, PGlite 16 Rollen). Einzige Abweichung: Offline nach dem Neuladen zeigen nicht geöffnete Fäden den letzten *gelesenen* Stand statt des letzten *gezählten* (§3.4).

## 4. FRAGEN an den Inhaber (nicht gebaut)

- **FRAGE E28-a (P10/P11, Offline-Spiegel).** Ist die Abweichung in §3.4 für Prod annehmbar?
  *Empfehlung: ja, annehmen und AN schalten.* Offline zeigt der Posteingang ohnehin nur den letzten bekannten Stand. Geöffnete Fäden bleiben aktuell. Die Last (P10: ganze Fäden je Posteingang; P11: zwei Abfragen je Badge) fällt online weg. Die Alternative wäre, nicht geöffnete Fäden im Hintergrund zu lesen. Damit wäre der Gewinn von P10 wieder weg.
- **FRAGE E28-b (P06, Sicherungen).** Jeder Wechsel AUS→AN legt eine weitere Sicherung `ausstand:schreiben:migriert[:<ts>]` an (Entscheid F2: keine Löschung). Auf einem Gerät mit großer Datei und vielen Wechseln wächst localStorage. Soll nach einer Release eine Aufräumregel kommen?
  *Empfehlung: ja, in der Release nach dem Prod-AN. Älteste Sicherungen bis auf eine verwerfen, erst wenn die Datei in IndexedDB bestätigt ist.*
- **FRAGE E28-c (P06, Prod-Einschaltweg).** Der Schalter gilt je Gerät (localStorage). Soll er für Prod über eine Fernsteuerung (z. B. `app_config`) gesetzt werden oder je Gerät von Hand?
  *Empfehlung: zuerst je Gerät auf 2–3 Bürogeräten eine Woche lang, dann entscheiden.*

## 5. Lokal nachspielen
```
npx vitest run src/__tests__/gpt-retest/ src/__tests__/r355/ext31-p06-outbox-idb.test.js \
  src/modules/chat/__tests__/ext32-p10-p11-bilanz-am-server.test.js src/modules/chat/__tests__/ext38-p11-tables-badge.test.js \
  src/__tests__/ext32/chat-faden-bilanz-pglite.test.js
node scripts/gpt-retest/p06-chromium.mjs
```
Rot vor dem Fix: `git stash` der Änderung in `src/lib/outboxIdb.js` → `p06-migration-fenster` ① ② rot.
