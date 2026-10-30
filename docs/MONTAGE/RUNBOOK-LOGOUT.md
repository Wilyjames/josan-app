# RUNBOOK: Erzwungener Logout (Widerruf aller Sitzungen)

Stand 30.10.2026, K1-LOGOUT. Grundlage: Code auf `ad11ace5f` (r363, Prod seit 07:31Z) und auf `ee5d42755` (Hotfix 15), dazu die Posts auf #43 seit 14:00Z: Deploy-Wache 6525128422, Koordinator 6526234404 und 6526736564, MONTAGE 6528856967.

**Dieses Dokument ist eine Anleitung, kein Lauf.** Ausführen darf nur der Deploy, und nur nach Freigabe durch den Koordinator. Es enthält keine Schlüssel, keine Passwörter und keine Konto-IDs.

---

## 0. Kurzfassung

| Schritt | Wer | Wann |
|---|---|---|
| Prod-Kopf enthält `ee5d42755` (PROD OK r363.2m `b8bed05fb` oder ein Nachfolger) | Deploy | Vorbedingung |
| Neues Bundle auf allen aktiven Geräten (§1.2) | Deploy | 30 bis 60 min nach dem Deploy |
| Vorschau: Sitzungen je Rolle (§4) | Deploy | direkt vor dem Widerruf |
| Glocke an alle: „Bitte heute Abend neu anmelden“ | Inhaber/Büro | ab 19:00Z (20:00 Paris) |
| Widerruf in Stufen (§2.1) | Deploy | frühestens 19:00Z, nicht während Schichten |
| Messung danach (§6) | Deploy | 0, +15, +65 min |

---

## 1. Voraussetzungen

### 1.1 Welcher Kopf in Prod sein muss

- **Heute in Prod:** r363 `ad11ace5f`. Dieser Kopf enthält den Fix **nicht**. Geprüft mit `git merge-base --is-ancestor ee5d42755 ad11ace5f`: nein.
- **Der Fix:** `ee5d42755` „fix(sitzung): 401-Flut beenden — genau ein Refresh, dann Abmeldung, Warteschlange bleibt (Hotfix 15)“. Er steckt in r363.1b `3dad955a1` und in r363.2m `b8bed05fb`.
- **Bedingung:** Der Prod-Kopf muss `ee5d42755` enthalten, und für ihn muss ein **PROD OK** auf #43 stehen. Laut MONTAGE (6528856967) ist das r363.2m `b8bed05fb` oder ein Nachfolger. Prüfen mit:
  ```
  git merge-base --is-ancestor ee5d42755 <prod-kopf> && echo OK
  ```
- **Warum:** Im alten Code war `gemeldet` in `src/lib/sitzung-tot.js` ein Riegel, der ein Leben lang galt. Meldete `sitzungBeenden()` einmal „nicht beendet“, versuchte es niemand mehr. Die App lief dann mit totem Token weiter und erzeugte eine 401-Schleife. Gemessen am 30.10.: von 13:23 bis 14:23Z waren 10085 von 10561 Gateway-Anfragen 401, alle von einer Büro-IP (6525128422). Ein Widerruf würde **jedes** Gerät mit altem Bundle in genau diesen Zustand bringen.
  - Neuer Code: Nach einer Schonfrist von 5 s (`SITZUNG_SCHONFRIST_MS`) öffnet der Riegel wieder. Kommt danach noch ein 401, endet die Sitzung ohne zweiten Refresh (`sitzungErzwungen`). Es erscheint der Login-Schirm, und die Warteschlange bleibt.

### 1.2 Wie man misst, dass die Geräte das neue Bundle haben

**Boot-Telemetrie gibt es nicht.** Auf `ad11ace5f` meldet der Client beim Start keine Build-Kennung an den Server. Gesucht wurde in `src/` nach telemetr, Build-ID und `__BUILD`. Die Messung läuft deshalb über die Auslieferung.

1. **Index-Hash des Prod-Kopfs bestimmen.** Vite schreibt das Einstiegsbundle als `assets/index-<hash>.js` in `index.html`. `scripts/sw-version.mjs` stempelt denselben Hash als `__BUILD__` in `sw.js`.
   ```
   curl -s https://josan-cockpit.de/ | grep -o 'assets/index-[A-Za-z0-9_-]*\.js'
   curl -s https://josan-cockpit.de/sw.js | grep -o 'index-[A-Za-z0-9_-]*' | head -1   # muss derselbe Hash sein
   ```
   Den Hash notieren als **H_neu**. Den Hash von r363 (`ad11ace5f`) aus dem vorigen Deploy-Protokoll notieren als **H_alt**.
2. **Auslieferungs-Logs (Cloudflare, Worker `josan-app`)**, Zeitraum ab dem Deploy:
   - Je Client-IP und User-Agent: Hat er `GET /assets/index-H_neu.js` oder `GET /sw.js` nach dem Deploy geholt?
   - Weil `/assets/*` `immutable` ist (`public/_headers`), erscheint ein Gerät mit altem Bundle **nicht** mit `index-H_alt.js` im Log, denn es lädt aus dem Cache. Maßgeblich ist also, ob `index-H_neu.js` **fehlt**.
   - Der Service Worker (`public/sw.js`) installiert sich bei neuem `sw.js` von selbst (`skipWaiting`). Fenster, die schon offen waren, lädt er automatisch neu (Entscheid 06.09.). Ein Gerät, das seit dem Deploy online war und die Seite offen hatte, sollte deshalb innerhalb von Minuten `index-H_neu.js` holen.
3. **Gateway-Logs (Supabase API):** Für jede IP, die in den letzten 2 h REST- oder Auth-Anfragen gestellt hat, muss es einen passenden Treffer aus Schritt 2 geben. Eine IP mit Supabase-Verkehr, aber **ohne** `index-H_neu.js` seit dem Deploy, hat das alte Bundle.
   - Besonders zu prüfen ist die **Büro-IP mit Chrome 156/Windows** (6526234404). Hinter dieser geteilten IP arbeiten 4 Dispo-Konten.
4. **Indirekter Beleg:** Die 401-Rate je IP der letzten 30 min liegt bei ungefähr 0, also weniger als 1 % der Anfragen. Eine IP mit anhaltender 401-Folge hat das alte Bundle. Die alte Schleife war bis etwa 15:15Z aktiv (6526736564).

**Freigabe für §2 nur, wenn** jede in Schritt 3 gefundene aktive IP den Treffer aus Schritt 2 hat. Für eine IP ohne Treffer bittet der Inhaber das Gerät um **Strg+F5** (oder die App einmal schließen und wieder öffnen). Danach Schritt 2 für diese IP wiederholen.

### 1.3 Zeitfenster

- Frühestens **19:00Z (20:00 Paris)**, nicht während laufender Schichten (6526234404).
- Vorher geht die Glocke an alle hinaus: „Bitte heute Abend neu anmelden“. Wer gerade draußen ohne Netz steht, kommt erst wieder herein, wenn er Netz hat (§3).
- Kein Widerruf, solange ein anderer Datenlauf läuft. Um 21:00Z läuft F2 Gruppe 8 `lohn_buero` (Runbook `5a972e091`). Der Logout ist also entweder vor 20:45Z abgeschlossen oder beginnt erst nach dessen OK.

---

## 2. Mechanik

### 2.1 Server-seitig: Supabase-Sitzungen widerrufen

Eine Sitzung besteht aus einer Zeile in `auth.sessions` und den zugehörigen Refresh-Tokens in `auth.refresh_tokens`. Ein Widerruf bedeutet, die Sitzung zu entfernen. Dann scheitert der nächste Refresh endgültig, mit 4xx oder einem Fehlertext, der „refresh token“ oder „session“ enthält.

**Weg A: SQL im Supabase-SQL-Editor, Rolle `postgres`, in Stufen.** Das ist der empfohlene Weg.
```sql
-- Stufe 1: ein Testkonto (Bürokonto des Inhabers, im Lauf benannt, nicht hier)
-- Stufe 2: Rolle für Rolle, kleinste zuerst
begin;
delete from auth.sessions s
 using public.profiles p
 where p.id = s.user_id
   and p.role = :rolle;          -- je Stufe genau eine Rolle
-- Zahl der gelöschten Zeilen mit der Vorschau (§4) vergleichen, dann:
commit;                          -- bei Abweichung: rollback;
-- Stufe 3: Sitzungen ohne Profil oder mit leerer Rolle
-- delete from auth.sessions s where not exists (select 1 from public.profiles p where p.id = s.user_id and p.role is not null);
```
- `auth.refresh_tokens.session_id` hängt mit `on delete cascade` an `auth.sessions`. Die Refresh-Tokens fallen also mit der Sitzung.
- Diese Tabellen werden **nicht** angefasst: `auth.users`, `auth.identities`, `public.profiles`, alle Fachtabellen. Der Widerruf **löscht keine Daten** (6526234404). Er ist deshalb kein Datenlauf.

**Weg B: Admin-API je Konto.** `POST /auth/v1/logout?scope=global` mit dem Zugriffstoken **des Kontos**. Für einen Massenwiderruf eignet sich das nicht, weil man die Tokens der Geräte nicht hat. Weg B kommt nur für Einzelfälle in Frage.

**Wichtig, die Verzögerung:** Ein bereits ausgegebenes Zugriffstoken (JWT) bleibt bis zu seinem `exp` gültig. Beim Projekt-Standard ist das bis zu **1 h** (Kommentar in `AuthGate.jsx` ab L774). PostgREST prüft nur die Signatur und nicht, ob die Sitzung noch existiert. Ein Gerät fällt deshalb erst beim nächsten Refresh heraus, spätestens nach etwa 1 h. Sofort sichtbar ist der Widerruf nur über `GET /auth/v1/user`: Vorher antwortet es mit 200, danach mit 403 `session_not_found`.

### 2.2 Client-seitig (neuer Code, ab `ee5d42755`)

Ablauf auf einem Gerät nach dem Widerruf:

1. Das Zugriffstoken läuft ab. auth-js versucht den Refresh, der Server lehnt ab, und die Bibliothek gibt `SIGNED_OUT` aus. Dazu kommt der n°339-Pfad über `storage.js`: Das erste 401 ruft `sitzungBeenden()` auf (`src/supabase.js` ab L456).
2. `sitzungBeenden()` erneuert die Sitzung **genau einmal**. Ab `ee5d42755` hat dieser Versuch eine Frist von 8 s. Bei endgültiger Ablehnung passiert Folgendes:
   - Es wird `aktuellesKonto = null` gesetzt, damit keine weitere Eingabe unter dem gegangenen Konto signiert wird.
   - Dann laufen `signOut({ scope: "local" })` und `josan:sitzung-tot`.
3. `AuthGate` behandelt `SIGNED_OUT` und `josan:sitzung-tot` (`onAuthStateChange` ab L398, `beiSitzungTot` ab L438):
   - `profilVergessen()`: Der Offline-Speicher des Profils wird gelöscht.
   - `weltVergessen()`: Die an der Tür gewählte Welt (Mitarbeiter/Disposition) wird gelöscht.
   - Danach `session = null` und der Login-Schirm. Weil `abmeldungGewollt` nicht gesetzt ist, steht dort der Text **„Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.“** Das ist für diesen Lauf erwünscht.
4. Bringt der Refresh die Sitzung zurück, aber das nächste 401 kommt trotzdem, öffnet `sitzung-tot.js` den Riegel nach 5 s wieder. Beim nächsten 401 wird die Sitzung erzwungen beendet (`sitzungErzwungen`). Eine Schleife entsteht nicht.

Zum Vergleich der Knopf „Abmelden“, also `signOut` in `AuthGate.jsx` ab L814. Diesen Weg nimmt die Person selbst, nicht der Widerruf. Er löscht zusätzlich die Mappe (`mappeVerwerfen`), `josan_demo`/Auftrag, `josan_drole*`, den Spiegel (`spiegelVergessen`) und `kontoWerteVergessen`, und er meldet Push ab. Er gilt nur für **dieses** Gerät (`scope: "local"`).

**Alter Code (vor `ee5d42755`):** Schritt 2 meldet einmal „nicht beendet“, danach ist der Riegel für immer zu. Das Gerät schickt weiter 401-Anfragen und zeigt die App an. Das ist die 401-Schleife, und deshalb gilt §1.

---

## 3. Was erhalten bleibt und was verloren geht

| Gut | Schlüssel / Ort | Beim Widerruf (Sitzung tot) | Beim Knopf „Abmelden“ | Belegt in |
|---|---|---|---|---|
| **Gesten-Warteschlange** (Signaturen, Rückgaben offline) | `unterwegs:gesten` | **bleibt** | **bleibt** (Doktrin B) | `unterwegs-mappe.js` Kopf, `AuthGate.jsx` L836–840 |
| Papierkorb der Gesten | `unterwegs:papierkorb` | bleibt | bleibt | `unterwegs-mappe.js` Kopf |
| **Ungesendete Eingaben** (Schreib-Warteschlange) | `AUSSTAND_KEY` (localStorage, bei `v2:outbox_idb` in IndexedDB), fremde Konten unter `ausstand:fremd` | **bleibt**. Sie tragen ihr Konto und gehen nur unter **demselben** Konto wieder hinaus. Was die tote Sitzung abgelehnt hat (401), wartet auf eine ausdrückliche Bestätigung (`ausstandBestaetigen`, n°404) und geht nicht von selbst hinaus. | bleibt | `storage.js` L824–858, L937–957 |
| **Offline-Mappe** (Tageskopie zum Lesen) | `unterwegs:mappe` | bleibt bis Mitternacht. Der Widerruf ruft `mappeVerwerfen` nicht auf, ohne Sitzung zeigt die App sie aber nicht an. | **wird gelöscht** (`mappeVerwerfen`) | `AuthGate.jsx` L840 |
| Offline-Profil | `PROFIL_OFFLINE_KEY` | **wird gelöscht** (`profilVergessen`) | wird gelöscht | `AuthGate.jsx` L415, L442, L834 |
| Gewählte Welt an der Tür | `ANMELDE_WELT_KEY` | wird gelöscht | wird gelöscht | `AuthGate.jsx` L416, L443, L835 |
| Spiegel / Kontowerte | `spiegel:*` | bleiben, sind aber an das Konto gebunden | werden gelöscht | `AuthGate.jsx` L898 |
| **Eingabe, die gerade getippt und nicht gespeichert ist** | Speicher des Formulars | **geht verloren**, weil die App aus dem Speicher fällt | geht verloren | |
| **Kundenmodus**, Signatur läuft gerade | | **bricht ab** | bricht ab | 6526234404 Punkt 3 |

**Folge für den Betrieb:**
- Nichts aus den Warteschlangen geht verloren, solange sich jeder wieder mit dem **eigenen** Konto anmeldet.
- Wer nach dem Widerruf **ohne Netz** ist, kommt nicht hinein, weil das Offline-Profil fehlt. Er braucht einmal Netz.
- Halb ausgefüllte Formulare und laufende Kundensignaturen gehen verloren. Auch deshalb läuft der Widerruf abends.

---

## 4. Vorschau: aktive Sitzungen je Rolle

Nur lesen. Direkt vor dem Widerruf ausführen und das Ergebnis auf #43 posten. Es werden nur Zahlen gepostet, keine IDs, Mails oder IPs.

```sql
select coalesce(p.role, '(ohne Rolle)')                                   as rolle,
       count(*)                                                           as sitzungen,
       count(distinct s.user_id)                                          as konten,
       count(*) filter (where coalesce(s.refreshed_at, s.updated_at, s.created_at)
                              > now() - interval '2 hours')               as aktiv_2h,
       count(*) filter (where coalesce(s.refreshed_at, s.updated_at, s.created_at)
                              > now() - interval '24 hours')              as aktiv_24h,
       count(*) filter (where s.not_after is not null and s.not_after < now()) as schon_abgelaufen
  from auth.sessions s
  left join public.profiles p on p.id = s.user_id
 group by 1
 order by 1;
```
- Mehrere Rollen pro Konto (`drole`) zählen nicht extra. Der Widerruf geht nach `profiles.role`.
- Zum Abgleich `select count(*) from auth.sessions;`. Die Summe der Spalte `sitzungen` muss gleich sein.
- Liegt `aktiv_2h` bei einer Rolle über 0, obwohl laut Plan niemand im Einsatz ist, gilt §5.3 Punkt 1: nachfragen und notfalls warten.

---

## 5. Sicherung, Rückweg, Abbruchkriterien

### 5.1 Sicherung (vor Stufe 1)

```sql
create table if not exists ops.logout_20261030_sessions as
select s.id, s.user_id, s.created_at, s.updated_at, s.refreshed_at, s.not_after, s.aal,
       p.role
  from auth.sessions s left join public.profiles p on p.id = s.user_id;
-- Zeilenzahl = Vorschau-Summe
```
- Gesichert werden nur Metadaten: **keine** Tokens, **kein** `user_agent`, **keine** `ip`. Die Sicherung dient dazu, nachher zu zählen, wer sich wieder angemeldet hat (§6), und zu belegen, was widerrufen wurde.
- `auth.refresh_tokens` wird **nicht** gesichert. Ein widerrufenes Token wieder einzusetzen hieße, eine Sitzung gegen den Willen des Widerrufs wiederzubeleben. Das gibt es nicht.
- Fehlt das Schema `ops`, nimmt der Deploy sein übliches Betriebsschema. Die Tabelle wird nach 7 Tagen gelöscht.

### 5.2 Rückweg

- **Ein Widerruf lässt sich nicht zurücknehmen.** Der Rückweg ist die **Neuanmeldung**: Jede Person meldet sich mit dem eigenen Konto an. Danach gehen Gesten- und Schreib-Warteschlange unter diesem Konto hinaus (§3).
- Der Schutz liegt deshalb **vor** dem Lauf: Es wird in Stufen widerrufen, mit der Prüfung aus §6 zwischen den Stufen. Eine Stufe, die noch nicht gelaufen ist, ist der Rückweg.
- Kommt ein Gerät nach dem Widerruf nicht aus dem Lade-Schirm, gibt es keine 401-Folge und keinen Login-Schirm: dort Strg+F5 bzw. die App schließen und neu öffnen. Ein Zurückrollen des Codes auf r363 (`ad11ace5f`) ist **kein** Rückweg. Damit käme die 401-Schleife zurück.

### 5.3 Abbruchkriterien (nach jeder Stufe, Fenster 15 min)

Abbrechen, also keine weitere Stufe, Meldung auf #43 an Koordinator und K1-MONTAGE, wenn:
1. eine Rolle in der Vorschau `aktiv_2h > 0` zeigt und nicht geklärt ist, dass niemand im Einsatz ist;
2. **eine IP mehr als 50 401-Antworten in 5 min** hat (das Zeichen der alten Schleife), oder die 401-Rate gesamt über 5 % der Gateway-Anfragen steigt und dort bleibt;
3. das Testkonto (Stufe 1) nach dem Ablauf seines Tokens nicht auf dem Login-Schirm mit „Deine Sitzung ist abgelaufen“ landet, oder sich danach nicht neu anmelden kann;
4. nach der Neuanmeldung des Testkontos dessen Warteschlange (`unterwegs:gesten`, Ausstand) **nicht** leer wird, obwohl Netz da ist;
5. Fehler in den Auth-Logs auftreten, die nichts mit dem Widerruf zu tun haben: 5xx beim Token-Endpunkt oder `/auth/v1/token?grant_type=password` mit mehr als 0 Fehlern bei korrekten Anmeldungen;
6. die Zahl der gelöschten Zeilen von der Vorschau der Stufe abweicht, dann `rollback`.

---

## 6. Messung danach

Zu messen bei **T0** (direkt nach der letzten Stufe), **T+15 min** und **T+65 min**. Bei T+65 sind alle alten Zugriffstokens abgelaufen (§2.1).

| Größe | Quelle | Ziel |
|---|---|---|
| **401-Rate** gesamt und je IP | Supabase-Gateway-Logs (`status_code = 401`) / alle Anfragen, 5-min-Fenster | Kurz ein Buckel, solange Tokens ablaufen. Bei T+65 unter 1 %. Keine IP mit anhaltender Folge. |
| **401 je IP, Top 5** | Gateway-Logs | Keine IP mit mehr als 50 in 5 min (§5.3 Punkt 2) |
| **Logins** | Auth-Logs: `grant_type=password` erfolgreich, Zahl der Konten | Steigt im Lauf des Abends und am nächsten Morgen |
| Neue Sitzungen je Rolle | Vorschau-SQL §4, verglichen mit der Sicherung §5.1 | Sitzungen sind wieder da, sobald die Personen arbeiten |
| **Fehler** | Auth-Logs 5xx; Gateway 5xx; Konsole Testgerät | 0 neue Fehlerklassen |
| Warteschlangen-Abbrüche | Deploy-Wache (wie 6525128422) | 0 |
| Kollisionen `state:*` | Deploy-Wache | keine neuen gegenüber vorher |

Ergebnis auf #43 als „LOGOUT OK“ oder „LOGOUT ABBRUCH Stufe N“, mit den drei Messpunkten. Nur Zahlen, keine Konto-IDs und keine IPs.

---

## 7. Verweise

- `src/AuthGate.jsx` @ `ad11ace5f`: `signOut` L814–918, `onAuthStateChange` L398–422, `beiSitzungTot` L438–446
- `src/supabase.js` @ `ad11ace5f`: `sitzungBeenden` L456–481, `sitzungOertlichSchliessen` L171
- `src/lib/sitzung-tot.js` @ `ee5d42755`: Schonfrist und `sitzungErzwungen` L119–145
- `src/lib/unterwegs-mappe.js`: Schlüssel und Doktrin B (Kopf), `mappeVerwerfen` L251
- `src/lib/storage.js`: Session-tot ist kein Tunnel, L824–858; Konto in der Warteschlange, L937–960
- `public/sw.js`, `scripts/sw-version.mjs`: Build-Stempel und automatisches Neuladen
- #43: 6525128422 (401-Schleife), 6526234404 (Bedingungen), 6526736564 (Ende der Schleife etwa 15:15Z), 6528856967 (Prod-Folge)
