# 26 · Todos und Ziele

- **Bereich:** Ansichten `todos` („Meine Aufgaben“: `AufgabeSchirm` + `TodoEcke` + `MeineZiele` + `BerichtBox`), `todosall` („Alle Aufgaben“), `ziele` („Tages- & Wochenziele“); automatische Todos (Client-Vorschläge, Trigger `mitarbeiter_planbar_setzen`); Zuweisung, Fristen, Abschluss, Benachrichtigungen.
- **Betroffene Rollen:** alle 15 Profile („Meine Aufgaben“); Leitung: Administrator, Geschäftsführung, Teamleiter (Zuweisen, Ziele); Einsatzleitung und QM als Grenzfälle.
- **Basis:** `ad11ace5f` (`ext/train-r363`).
- **Methode:** Code gelesen (`git show`/`git grep`). Staging und Prod nur lesend über die Management-API abgefragt (`read_only`, nur `SELECT`, nur Zählwerte und Größen, keine Inhalte). Kein Browserlauf, keine Tests.
- **Nur lesend.**

## Urteil

**Mit Einschränkungen.** GF, Administrator und Teamleiter können in Prod Aufgaben und Ziele anlegen, zuweisen, abschließen und prüfen. Alle anderen Rollen können eigene Aufgaben anlegen, weiterreichen und erledigt melden. Das Ganze läuft geräteübergreifend über den KV `state:koordination` mit Echtzeit-Invalidierung.

Drei Lücken bleiben:

- Fristerinnerungen werden nie verschickt.
- Die Trigger-Todos landen in einer Tabelle, die kein Bildschirm liest.
- „Meine Aufgaben“ lädt für jede Rolle rund 290 kB fremde Daten.

In Prod wird der Bereich derzeit gar nicht benutzt: 0 Aufgaben, 0 Ziele, letzte Schreibung am 10.10.

## Antworten auf die Leitstand-Fragen

| Frage | Antwort |
|---|---|
| Kann jede Leitungsrolle in Prod Aufgaben und Ziele anlegen, delegieren, abschließen und auf anderen Geräten sehen? | **Admin, GF, TL: ja.** Rechte in Prod: `ansicht.todosall`, `schreiben.ziele`, `todos.uebersicht`. Geräteübergreifend über Echtzeit auf `state:koordination` (`echtzeitKarte.js:80`).<br>**Einsatzleitung: nein.** Sie hat weder „Alle Aufgaben“ noch „Ziele“. Delegieren geht nur auf Umwegen („Eigene Aufgabe“ anlegen, dann „Zuweisen“). Ziele kann sie nur lesen und zurückmelden.<br>**QM:** sieht „Ziele“, kann aber nicht schreiben (F8). |
| Stapeln sich System-Todos, weil niemand sie schließen kann? | **Strukturell ja, heute noch nicht.** `mitarbeiter_planbar_setzen` schreibt bei jedem Wechsel planbar→false eine Zeile in `public.todos`. Diese Tabelle liest kein Bildschirm (kein `.from("todos")` im Client). Kein Code schließt die Zeile, wenn der Mitarbeiter wieder planbar wird, und es gibt keine Dublettensperre. Prod: 0 Zeilen, Staging: 3 (Altlast aus dem KV-Backfill, keine Trigger-Zeilen).<br>Die **Client-Vorschläge** (LN, Belege, Dokumente, Bestätigungen) stapeln sich nicht: Sie werden live berechnet und erst beim „Übernehmen“ gespeichert. |
| Wo liegen die Daten? | **KV** `state:koordination` (Todos, Ziele, Berichte, Entscheidungen) ist der einzige Schreiber. Gelesen wird in Prod und Staging über `read_from["kvs:koordination"] = "tables"`, also aus dem Spiegel `koordination_kv_eintraege` (`kv_spiegel.koordination = an`); fällt der Spiegel aus, liest der Server den KV.<br>Die Tabelle `public.todos` mit ihren 5 Tochtertabellen ist tot: Die App schreibt und liest sie nicht, nur der Trigger schreibt hinein.<br>Das Erinnerungsregister liegt in `state:aufgabenerinnerung(-zurueck)` und wurde nie geschrieben (in Prod und Staging gibt es den Schlüssel nicht). |
| Egress je Bildschirm | Siehe „Messungen“. „Meine Aufgaben“ liest beim ersten Öffnen bei jeder Rolle rund 290 kB Roh-JSON (Prod-Größen); die eigenen Daten sind 85 B. „Ziele“ und „Alle Aufgaben“ lesen rund 330 kB, ohne dass Ziele diese Daten bräuchten. |

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| F1 | hoch | `src/modules/todo/repository.js:131` | `aufgabeErinnerungenSenden` (Fristerinnerung „heute fällig / überfällig“ an die zuständige Abteilung) hat im ganzen `src/` keinen Aufrufer, und `state:aufgabenerinnerung` existiert weder in Prod noch in Staging: Eine Frist löst nie eine Glocke aus. Es gibt nur die 24-h-Eskalation „keine Antwort“ (`KoordinationWaechter`). | Im `KoordinationWaechter` einmal täglich je Gerät aufrufen (das Register ist idempotent) oder besser in einem Server-Cron. Den Rücknahmeweg (`aufgabeErinnerungenZuruecknehmen`, ebenfalls ohne UI) an die Glocke hängen. | S, 2–3 h |
| F2 | hoch | `supabase/migrations/20261027030500_planbar_folgt_sperrregel.sql:187` | Der Trigger legt die Aufgabe „Voraussetzungs-Dokument erneuern“ (Verwaltung, kritisch) in `public.todos` an. Diese Tabelle liest die App nicht (KV-Welt, `backfill/index.ts:661`: „Todos … restent au KV“). Die Aufgabe wird nie geschlossen, auch nicht wenn `planbar` wieder `true` wird, und jeder neue Wechsel legt eine weitere an. | Entweder das `insert` streichen (Glocke und Client-Vorschlag `dokAblauf` decken den Fall ab) oder die Zeile mit `on conflict` auf `(ref_tabelle, ref_id)` offen halten und beim Wechsel auf `planbar_frei` auf `erledigt` setzen. In beiden Fällen die Tabelle als „tot“ im Quellenregister vermerken. | M, 3 h |
| F3 | mittel | `src/modules/todo/components/TodoEcke.jsx:312-316` | Für die System-Vorschläge lädt „Meine Aufgaben“ bei **jeder** der 15 Rollen `useVerwaltung` (`state:verwaltung` 196 kB plus Personalakte 45 kB), `useLeitstand` (`state:fuelreq`) und `useUnbestaetigt` (`state:warueck` 38 kB u. a.), auch für LNB, Lohn oder Material, deren Vorschläge `vorschlaegeFuer` danach wegfiltert. | Zuerst bestimmen, welche Vorschlagsarten die Rolle bekommt, und die Hooks nur dann mit `enabled` aktivieren (`useLeitstand` kennt `enabled` bereits). | S, 2–3 h |
| F4 | mittel | `src/modules/koordination/components/TeamleiterBereich.jsx:1792` | `ziele` und `todosall` hängen am selben Bildschirm-Element wie das Cockpit und rufen `useKennzahlen` auf (fuelreq, verwaltung, unbestaetigt, NK-Liste). Erst nach dem Laden davon rendert die Zielliste (`KoordSkelett`, solange `ko.laedt`). | `useKennzahlen` und die NK-Abfrage nur für `koord` und `ueberwachung` aufrufen (eine Teilkomponente je Ansicht). | S, 2 h |
| F5 | mittel | `src/modules/todo/hooks.js:17`, `MeineZiele.jsx:247`, `TodoEcke.jsx:94`, `AufgabeSchirm.jsx:29` | Auf „Meine Aufgaben“ lesen vier Komponenten denselben KV über vier verschiedene React-Query-Schlüssel. Beim ersten Öffnen laufen die Lesungen parallel und voll. Jede Aktion invalidiert `["koordination"]`, also alle vier, plus den `KoordinationWaechter` der Hülle. | Ein Schlüssel: `useMeineTodos` und `MeineZiele` auf `useKoordination({drole, akteur, schreibRechte})` umstellen und dieselben Parameter durchreichen. | S, 2 h |
| F6 | mittel | `src/lib/roles.js:279`, `TodoEcke.jsx:690` | Die Einsatzleitung, eine Leitungsrolle, kann keiner anderen Abteilung direkt eine Aufgabe geben und keine Ziele setzen. Das Formular kennt nur „Eigene Aufgabe“; nur das nachträgliche „Zuweisen“ im Panel führt zum Ziel. Ob das gewollt ist, ist nirgends belegt. | Inhaber-Entscheid einholen. Falls gewünscht: „Aufgabe zuweisen“ (Formular aus `AlleAufgaben`) auch in „Meine Aufgaben“ anbieten, wenn die Rolle `schreiben.koordination` hat. | S–M, 2–4 h |
| F7 | mittel | `MeineZiele.jsx:247`, `todo/hooks.js:17`, `koordination/repository.js:224-228` | `uebersicht()` ohne `drole` gibt **alle** Berichte zurück. Zwei Aufrufer auf „Meine Aufgaben“ und der Wächter rufen so auf, damit liegen die Berichte aller Abteilungen bei jeder Rolle im Cache, entgegen der Regel „nur wer `berichte_lesen` hat“. Der KV-Wert erreicht den Browser ohnehin ganz. | Ohne `drole` `berichte: []` zurückgeben. Mittelfristig die Berichte aus `state:koordination` herauslösen oder serverseitig projizieren. | S, 1 h (Client) / L (Server) |
| F8 | klein | `TeamleiterBereich.jsx:1381` | QM hat in Prod `ansicht.ziele`, aber kein `schreiben.ziele`. „＋ Ziel anlegen“ wird trotzdem aktiv angezeigt; erst nach dem Ausfüllen kommt „Keine Schreibrechte“. | Die Schaltfläche nur bei `darfSchreiben("ziele", akteur, schreibRechte)` zeigen, sonst den Hinweis „nur lesend“. | S, 1 h |
| F9 | klein | `supabase/migrations/20261027110000_w4_schreibmatrix_luecken.sql:72` | Der Server prüft für `state:koordination` nur `schreiben.koordination` (alle 15 Rollen). Ziele (`schreiben.ziele`) und das Prüfen (`sonder.koordination_ueber`) werden nur im Client durchgesetzt. | Bei Umstellung auf echte Tabellen die Spalten-Rechte serverseitig prüfen. Bis dahin dokumentieren. | L (mit Tabellenumstellung) |
| F10 | klein | `src/modules/todo/components/AufgabePanel.jsx:565-569` | Während des normalen Kaltladens steht „Die Aufgaben wurden nicht gelesen. Solange die Quelle nicht antwortet …“, eine Fehlermeldung statt eines Ladezustands. Auch im echten Fehlerfall gibt es keine Schaltfläche „Erneut laden“. | `laedt` von `isError` unterscheiden: Skelett zeigen, im Fehlerfall den Text plus „Erneut laden“ (`ko.refresh`). | S, 1 h |
| F11 | klein | `src/legacy/App.jsx:6122-6127` | „Meine Aufgaben“ zeigt dieselben Aufgaben zweimal untereinander (neues `AufgabePanel` und alte `TodoEcke`-Liste mit Kalender). Bei 390 px wird die Seite dadurch sehr lang. | Die `TodoEcke`-Liste einklappen oder nur Kalender und „Eigene Aufgabe“ behalten. | M, 3 h |

**Zählung:** blockierend 0 · hoch 2 · mittel 5 · klein 4.

## Fehlende Bildschirme (vollständig für den Bereich)

1. **Keine Fristerinnerung**: Die Funktion existiert, aber kein Bildschirm und kein Wächter ruft sie auf. Auch für „Erinnerung zurücknehmen“ gibt es keine UI (F1).
2. **Keine Ansicht für `public.todos`**: Trigger-Todos sind für niemanden sichtbar oder schließbar (F2).
3. **Einsatzleitung: kein „Aufgabe zuweisen“ und kein „Ziel setzen“**: nur der Umweg über „Eigene Aufgabe“ und dann „Zuweisen“ (F6; Entscheid offen).
4. **QM „Ziele“: Schaltfläche ohne Wirkung** (F8).
5. **Kein „Erneut laden“** im Fehlerzustand von „Meine Aufgaben“ (F10).

Geprüft und **nicht fehlend**: Abschließen und Prüfen (`AufgabeDetail`, `geprueft`/`unzureichend`), Wiederöffnen (GF/Admin), Löschen mit Grund, Organisation/Frist vorschlagen, Ziel-Rückmeldung durch die Abteilung (`MeineZiele`), 24-h-Eskalation an Poseur und GF, Glocke bei Zuweisung und Rückmeldung (`melde(...)` im Repository). Es gibt keinen DEMO-only-Pfad: `koordinationBackend()` gibt immer `kv` zurück, und `seedeDemoKoordination` ist nur Demo-Saat. Die UI-Texte sind deutsch; bei der Stichprobe von `TodoEcke`, `AufgabePanel` und `ZieleTab` fiel kein französischer oder englischer Text auf.

## Messungen

**Datenbestand.** Gelesen am 30.10.2026 per Management-API (`read_only`), nur Zählwerte:

| Größe | Prod | Staging |
|---|---|---|
| `state:koordination` | 85 B, 0 Todos, 0 Ziele, 0 Berichte; Version 10, zuletzt 10.10. | 37 kB, 35 Todos, 13 Ziele, 10 Berichte |
| `koordination_kv_eintraege` (Lesespiegel) | 0 Zeilen | 58 Zeilen |
| `read_from["kvs:koordination"]` / `kv_spiegel.koordination` | `tables` / `an` | `tables` / `an` |
| `public.todos` | 0 | 3 (aus KV-Backfill, `kv_id` gesetzt; 0 Trigger-Todos) |
| Glocken `dokument_planbar` | 0 | 0 |
| `state:aufgabenerinnerung(-zurueck)` | fehlt | fehlt |
| Trigger `*planbar*` aktiv | 2 | 2 |

**Egress je Bildschirm.** Roh-JSON-Größe der beim **ersten** Öffnen gelesenen KV-Werte, Prod-Größen. Das ist eine Schätzung ohne Netzwerkmitschnitt und ohne Kompression, **kein gemessener Prod-Egress**:

| Bildschirm | gelesene Schlüssel | Roh-Summe |
|---|---|---|
| Meine Aufgaben (jede Rolle) | `state:koordination` (bis zu 4×), `state:verwaltung` 196 kB, `state:personalakte` 45 kB, `state:warueck` 38 kB, `state:fuelreq` 6 kB, `state:planungsfaelle`, `state:erinner` | ≈ 290 kB, davon eigene Daten 85 B |
| Ziele / Alle Aufgaben (Admin, GF, TL, QM nur Ziele) | wie oben, dazu NK-Liste; zusätzlich `useUnbestaetigt(week)` | ≈ 290 kB + NK |
| Hülle (alle Dispo-Rollen, Boot) | `state:koordination` über den `KoordinationWaechter` | 85 B (Staging 37 kB) |

Folgelesungen: `state:koordination`, `state:verwaltung` und `state:fuelreq` werden versionsgeprüft (`storage.js:424`, nur der Kopf). `state:warueck` und `state:personalakte` laufen über die versionierte Tür (`kvTabellenLesen.js`, `IMMER_UEBER_TUER`). Jede Änderung an `state:notifv2`, `state:notifstatus`, `state:eventlog` oder `state:hinweise` invalidiert über `echtzeitKarte.js` die Abfragen `koordination`, `verwaltung`, `kraftstoff` und `unbestaetigt` eines offenen Aufgaben-Bildschirms. Das kostet viele kleine Anfragen, aber wenig Bytes.

**Geschwindigkeit:** nicht gemessen. `boot-messung.mjs` misst nur den Boot, nicht diese Ansichten; einen eigenen Browserlauf habe ich wegen des RAM-Budgets nicht gemacht.

## Nicht geprüft / unsicher

- Ladezeit von „Meine Aufgaben“, „Ziele“ und „Alle Aufgaben“ bei 390 px und auf dem Desktop, kalt und warm: nicht gemessen.
- Die Berichte-Projektion des Servers in der Tür `kv_tabellen_lesen` (bekommt jede Rolle den vollen Wert mit allen Berichten?): nur aus dem Client gefolgert (F7).
- Gibt die Serverlese-Regel `app_state_lesbar` den Schlüssel `state:koordination` allen 15 Rollen frei? Nicht nachgelesen.
- Ob `NotificationBell` die Trigger-Glocken (`benachrichtige_rolle`) aus der Tabelle `notifications` in Prod zeigt: Bereich Benachrichtigungen, hier nicht vertieft.
- Eigene oder automatische Aufgaben ohne Poseur kann nur GF/Admin „prüfen“ (`aufgabePoseur` gibt `null`). Sie bleiben dann dauerhaft auf `erledigt`. Das zählt nicht als offen, die Wirkung ist also nur kosmetisch; nicht weiter verfolgt.
- Konflikte, wenn zwei Geräte gleichzeitig schreiben (CAS auf den ganzen KV-Wert, Zusammenführen nach Kollision): nicht nachgespielt.
- Prod hat keine Nutzdaten in diesem Bereich. Der Prod-Ablauf ist also nur aus dem Code belegt, nicht aus echter Nutzung.
