# BUSINESS-AUDIT 2026-10-30 · Bereich 01 · MA-Start und Plan

Agent K3-AUDIT-01 · Auftrag #20 6517617715 · Basis `ext/train-r363` @ `ad11ace5f` (Prod) · nur lesend.
Geprüft: Einstieg des Mitarbeiters (AuthGate → MaSchlank/App → `MA`), Reiter **Heute** und **Plan**
(`src/legacy/App.jsx` `MA` l. 19530–20085, `MaPlan` l. 20492–21219), Bestätigung, Ist-Zeit, LN-Upload,
Problem/Absage/Notfall, Datenfluss und Boot. Rollen: `mitarbeiter`; `einsatzleiter` als Gegenprobe.
Keine echten Daten gelesen: die Messung läuft gegen die erfundene Welt der Boot-Bank.

## Kurzfassung

Der Mitarbeiter kann seine tägliche Arbeit im Plan vollständig erledigen. Er sieht die Woche, die nächste
Schicht, Team, Treffpunkt, PSA und Sicherheit. Er kann bestätigen oder ablehnen, Ist-Zeiten erfassen,
den LN hochladen, Probleme melden und absagen. Wecker (.ics) und Push gibt es ebenfalls. Rückwege
(`/ma/<reiter>`, Zurück-Geste) und die Nur-Ansicht sind sauber. Es gibt keinen Knopf ohne Wirkung.

Drei Dinge bremsen ihn im Alltag:

1. **Geschwindigkeit in Prod:** Auf dem Handy mit Slow 4G sieht er nach dem Login **13,7 s** lang nichts.
   Der schlanke Einstieg `ma_schlank` würde das auf 3,9 s drücken, ist in Prod aber AUS. Auch bei gutem
   Netz liegt das 390-px-Gerät mit 5,3 s über der 5-s-Schwelle.
2. **Meldungen ohne Glocke:** „Notfall-Standort senden“, „Problem melden“ und „Kann nicht (Absage)“
   landen nur im Chat-Speicher `state:msgs`. Es gibt keine Benachrichtigung und keinen Push. Die
   Einsatzleitung sieht sie nur, wenn sie Cockpit oder Chat offen hat. Der Toast verspricht trotzdem
   „Einsatzleitung & Cockpit sind informiert“.
3. **Bestätigung über ganze KV-Karten:** `state:conf2` (in Prod 110 KB, ≈ 94 Versionen am Tag) wird
   bei jedem Klick ganz gelesen und ganz geschrieben. Jeder offene Client liest die Karte danach neu.
   Der Mitarbeiter liest dabei die Bestätigungen und Ablehnungsgründe aller Kollegen mit, weil
   diese Schlüssel nicht in seiner Projektion stehen.

## Urteil

**Mit Einschränkungen.** Funktional ist der Plan vollständig. Blockierend ist nichts. In Prod ist er auf
dem Handy aber zu langsam, und sicherheitsrelevante Meldungen erreichen niemanden aktiv.

Zählung: **blockierend 0 · hoch 3 · mittel 5 · klein 4**

## Geschwindigkeit

Gemessen lokal mit `scripts/k4/boot-messung.mjs`: Rollen `mitarbeiter` und `einsatzleiter`, `desktop` und
`390`, je 1 Vorlauf (verworfen) und 3 gezählte Läufe, Median (min–max). Netzmodell der Bank: RTT 150 ms,
1,5 MB/s, 6 Verbindungen; 390 px mit CPU ×4. Fremdlast < 0,2 Kerne in jedem Lauf. Build mit Prod-Stand
(`ma_schlank` AUS). Dazu kommt eine Zusatzmessung mit `scripts/r355/boot-zeit.mjs` (Slow 4G = 0,2 MB/s,
2 Läufe), einmal ohne und einmal mit Schalter. Alle Zeiten zählen ab `page.goto`.

| Rolle | Gerät | Netz | Maske | Menü | bedienbar kalt | Login→bedienbar | JS gz | Supabase | Wellen | warm (Schätzung¹) |
|---|---|---|---|---|---|---|---|---|---|---|
| mitarbeiter | desktop | 1,5 MB/s | 1,0 s | 3,2 s | **3,8 s** (3,76–3,87) | 2,5 s | 2044 KB | 37 Req · 54 KB | 8 | ≈ 2,3–2,8 s |
| mitarbeiter | 390 | 1,5 MB/s | 1,2 s | 4,4 s | **5,3 s** (5,09–5,41) 🔴 | 3,9 s | 2044 KB | 37 Req · 54 KB | 8 | ≈ 3,5–4,2 s |
| mitarbeiter | 390 | Slow 4G 0,2 MB/s | 2,9 s | 13,4 s | **13,7 s** 🔴 | 10,4 s | 2044 KB | 33 Req · 40 KB | 7 | ≈ 4–5 s |
| mitarbeiter, `ma_schlank` AN (nur Staging) | 390 | Slow 4G | 2,9 s | 3,9 s | **3,9 s²** | 0,7 s | 439 KB | 3 Req · 1 KB | 2 | – |
| einsatzleiter (Gegenprobe) | desktop | 1,5 MB/s | 1,1 s | 3,8 s | **3,8 s** (3,75–3,89) | 1,5 s | 1964 KB | 21 Req · 76 KB | 4 | ≈ 2,5 s |
| einsatzleiter (Gegenprobe) | 390 | 1,5 MB/s | 1,2 s | 4,0 s | **4,0 s** (3,96–4,22) | 2,4 s | 1964 KB | 21 Req · 76 KB | 6 | ≈ 3 s |

¹ **Warm ist geschätzt, nicht gemessen.** Die Bank misst nur kalt. Grundlage der Schätzung: `public/sw.js`
legt `/assets/*` mit „Cache zuerst“ ab. Warm entfällt also der Download der 2044 KB gz. Es bleiben das
Parsen (390 px: Summe der langen Tasks 1,0–1,5 s) und die 37 Supabase-Requests in 7–8 Wellen à RTT.
² Mit Schalter AN ist die Schale nach 3,9 s „bedienbar“, zeigt aber nur Name und Reiter-Namen
(`src/ma/MaSchlank.jsx:89-98`). Der Inhalt von Heute/Plan kommt erst mit der vollen App, auf Slow 4G
also wieder nach ≈ 13 s.

**Erste Interaktion:** Ein Reiterwechsel (Heute → Plan) und das Aufklappen einer Karte laufen im
Speicher, ohne Request. Bestätigen kostet 1 Lesung von conf und conf2, 1 Schreibvorgang für die ganze
conf2 und 1 Verlaufszeile (siehe B5).

**Egress je Schirm (aus dem Code und dem Messprotokoll):**
- Boot: 54 KB Supabase in der Bank-Welt. Die geteilten Schlüssel liest der MA über
  `app_state_eigen_lesen` / `…_viele_lesen` (nur seine Zeilen, `src/lib/kvEigen.js:23-35`).
  Die Plan-Wochen kommen als 25 Wochen in einem Aufruf (8 KB).
- Statisch kalt: 2044 KB gz. Davon entfallen 1142 KB auf `geteilt` und 395 KB auf `App`.
  Für jeden MA werden außerdem `AssistentFrage` (61 KB) und `rail-bg.jpg` (80 KB) geladen.
- Heute: Dokument-Köpfe und -Ketten (`dokumente_wahlkoepfe_lesen` 3 KB, `dokumente_ketten_lesen` 13 KB).
- Plan: keine eigene Lesung. Je Bestätigung wird die ganze `state:conf2` geschrieben, und jeder offene
  Client liest sie danach neu (B3, B5).
- Danach Echtzeit: kein 15-s-Filet mehr. Erst kommen die Versionen, dann nur die geänderten Schlüssel
  (`App.jsx:1817-1826`).

## Befunde

### Hoch

**B1 · hoch · Kalter MA-Start in Prod auf dem Handy 13,7 s (Slow 4G) bzw. 5,3 s (gutes Netz, 390 px)**
- Ort: `src/lib/maSchlank.js:20-35` (Entscheid: Prod AUS); `src/legacy/App.jsx` zieht `geteilt` statisch.
- Beleg: Gemessen wurden auf 390 px Median 5296 ms und auf Slow 4G 13 671 ms bis bedienbar. Mit
  `ma_schlank` AN sind es 3879 ms, dann aber nur bis zur leeren Schale.
- Vorschlag: (a) Der Inhaber entscheidet, ob `ma_schlank` in Prod angeschaltet wird; der Schalter ist
  getestet und auf Staging an. (b) Die Schale zeigt „Heute“ und die nächste Schicht nur lesend aus dem
  Spiegel (`spiegelLesen`), bis die App da ist. Erst dann ist die erste nützliche Information unter 5 s.
  (c) `AssistentFrage` (61 KB) und `rail-bg.jpg` werden beim MA nicht mehr vorgeladen
  (`src/lib/maStartVorladen.js:110-114`).
- Aufwand: (a) Schalter, 0,5 PT inkl. Abnahme · (b) 2–3 PT · (c) 0,5 PT.

**B2 · hoch · Notfall-Standort, Problem und Absage lösen keine Benachrichtigung aus**
- Ort: `src/legacy/App.jsx:21185-21187` (Standort), `:20738-20743` (`sendProblem`), `:21119-21121` (Absage).
- Beleg: Alle drei Wege rufen nur `setMsgs([...msgs,{…}])` auf (→ `state:msgs`). Sie rufen nie
  `notificationsRepository.sende` auf, anders als Ist-Abweichung (`:20599`) oder Ablehnung (Repository).
  Sichtbar wird die Meldung nur als Cockpit-Warnung oder Chat-Zähler bei geöffneter Dispo
  (`:6311-6320`). Der Toast `:20743` sagt trotzdem „Einsatzleitung & Cockpit sind informiert“.
- Vorschlag: Alle drei Wege senden zusätzlich `sende({an:"dispo:einsatzleiter", typ:"ma_notfall" |
  "ma_problem" | "ma_absage", prioritaet:"kritisch"/"wichtig", ziel:{view:"msgs"}})`. Der Standort geht
  per Push an die Einsatzleitung und den Sakra der Schicht. Der Toast verspricht erst nach Erfolg.
- Aufwand: 1 PT (+ 0,5 PT Push-Text und Test).

**B3 · hoch · Der Mitarbeiter liest die Bestätigungen und Ablehnungsgründe aller Kollegen, und jede Bestätigung lässt jeden Client die ganze Karte neu lesen**
- Ort: `src/lib/kvEigen.js:23-35` (die Projektion kennt `state:conf`, `state:conf2`, `state:ist`,
  `state:hinweise`, `state:wa` nicht); `supabase/migrations/20261029180700_r35_ma_fahrgemeinschaft_nachzug.sql:145-157`
  (`app_state_lesbar` … `else true`); `src/legacy/App.jsx:1764-1772` (Neulesen von conf und conf2 bei jeder Änderung).
- Beleg: Laut `20261026230900_kvs_bestaetigungen.sql:4-6` war `state:conf2` in Prod 110 KB groß, hatte
  90 Einträge „<Woche>_<Name>“ und 375 Versionen in 4 Tagen. Der MA bekommt die volle Karte, Ablehnungsgründe
  (`eintrag.grund`) inklusive, und liest sie nach jeder fremden Bestätigung neu.
- Schätzung Egress: 30 offene Clients × 94 Änderungen am Tag × 110 KB roh ≈ 0,3 GB am Tag roh.
  Die Karte wird nie gekürzt und wächst linear.
- Vorschlag: `state:conf2`, `state:conf` und `state:ist` mit Projektor in `app_state_eigen_spec`
  aufnehmen; der MA liest dann nur `endet:_{name}`, so wie es die Schreib-Spec schon kennt
  (`20261027035900…:978-1001`). Mittelfristig liest der MA aus `schicht_bestaetigungen` (RLS
  `ist_eigener_name` existiert). Bereich 38 (RLS) und 33 (Egress) gegenprüfen lassen.
- Aufwand: Projektion 1 PT · Tabellen-Lesepfad 2–3 PT.

### Mittel

**B4 · mittel · „Kann nicht — Einsatzleitung informieren“ (Absage) und „Ablehnen“ sind zwei verschiedene Wege für denselben Fall**
- Ort: `src/legacy/App.jsx:21112-21121` (Absage) gegenüber `best.antworten(…,"abgelehnt")` (`:20711`).
- Beleg: Die Absage ändert den Status der Schicht nicht. Die Karte bleibt „offen“ oder „bestätigt“.
  Die Absage ist ein freier Chat-Text. Die Ablehnung schreibt dagegen den Status, eine Verlaufszeile und
  eine Glocke. Die Dispo muss beide Kanäle lesen.
- Vorschlag: Die Absage einer bestätigten oder künftigen Schicht läuft über dieselbe Porte wie
  `antwort(status:"abgelehnt", grund)`. Der Chat-Eintrag kann bleiben.
- Aufwand: 1 PT.

**B5 · mittel · Jede Bestätigung liest und schreibt die ganze `state:conf2`, und der Server übernimmt danach alles neu**
- Ort: `src/modules/bestaetigung/repository.js:172` (liest conf und conf2) und `:198` / `:254` (schreibt
  die ganze Karte); `supabase/migrations/20261026230900_kvs_bestaetigungen.sql:35` (der Spiegel ruft bei
  jedem Schreiben `uebernahme_bestaetigungen()` über alles auf).
- Beleg: Ein Klick kostet ≈ 110 KB Upload und eine volle Übernahme auf dem Server. Am Montagmorgen
  bestätigen viele gleichzeitig, das führt zu Kollisionen (Compare-and-swap auf einer Zeile) und Retries.
- Vorschlag: Eine RPC je Zeile (`schicht_bestaetigen`, die Tabellen gibt es seit 20260912140000). Der
  KV-Spiegel wird danach aus der Tabelle gebaut, nicht umgekehrt.
- Aufwand: 2–3 PT.

**B6 · mittel · Der MA-Boot braucht 37 Requests in 8 Wellen; die Einsatzleitung kommt mit 21 in 4–6 aus**
- Ort: `src/legacy/App.jsx:1280-1289` (das Routing wartet auf `app:stammdaten`); `:1752-1764` (die
  Boot-Liste ist für alle Rollen gleich).
- Beleg: Messprotokoll mitarbeiter/390, Login→bedienbar 3885 ms gegenüber 2363 ms bei der
  Einsatzleitung. Einzeln nachgeladen werden `app_state_eigen_lesen[state:material]`, `[state:fuhrpark]`
  und `[state:verwaltung]`, außerdem die Lohn-Schlüssel (`state:lohnsaetze`, `lohnkonfig`,
  `lohnkonditionen`, `state:lohn`, `state:finanzen`), die der MA nie lesen darf.
- Vorschlag: Eine rollenbezogene Schlüsselliste für den MA. Die drei Eigen-Lesungen gehen in den
  bestehenden `app_state_eigen_viele_lesen`. Das spart 2–3 Wellen, also ≈ 0,5–1 s auf 390 px.
- Aufwand: 1 PT.

**B7 · mittel · LN-Upload nimmt nur PDF, das Handy-Foto eines Papier-LN wird abgelehnt**
- Ort: `src/legacy/App.jsx:21189` (`accept={PDF_ACCEPT}`), `:20525` (`nurPdfPruefen`).
- Beleg: Auf der Baustelle hat der MA meist nur die Kamera. Er braucht eine Scanner-App, um ein PDF zu
  erzeugen, sonst kommt der Fehler aus `nurPdf.js`. Die Regel ist gewollt („les octets tranchent“).
  Eine Umwandlung Foto → PDF im Gerät fehlt.
- Vorschlag: Inhaber-Entscheid: Fotos annehmen und im Browser zu einem PDF zusammenfügen (pdf-lib ist im
  Bundle). Danach gilt dieselbe Prüfung wie bisher.
- Aufwand: 1–2 PT.

**B8 · mittel · Technische Fehlertexte bei der Bestätigung**
- Ort: `src/legacy/App.jsx:20719`, `:20734` (`toast(err.message,"err")`).
- Beleg: Bei einem Netz- oder Serverfehler sieht der MA rohe Texte wie „woche_bestaetigen: …“
  (`repository.js:322`) oder „Kollision: state:conf2“. An anderen Stellen der Seite steht dafür
  `schreibFehlerText(err)` (`:20589`).
- Vorschlag: An beiden Stellen `schreibFehlerText(err)` verwenden; bei einer Kollision sagen
  „Plan wurde gerade geändert — bitte erneut bestätigen“.
- Aufwand: 0,25 PT.

### Klein

**B9 · klein · Ist-Zeit in der Nacht der Zeitumstellung um 60 min falsch beurteilt**
- Ort: `src/legacy/App.jsx:20584` (`netMinutes(von,bis)` ohne Datum) gegenüber `src/lib/woche.js:823`
  (Plan mit Datum).
- Beleg: Bei einer Nachtschicht über die Umstellung (z. B. 22:00–06:00) weichen Plan und Ist um 60 min
  ab. Das ist mehr als die Toleranz von 15 min, also kommt „offen“ und eine unnötige Glocke an die
  Einsatzleitung.
- Vorschlag: `netMinutes(von,bis,dd)`.
- Aufwand: 0,1 PT.

**B10 · klein · Abfragetexte ohne `tt()`**
- Ort: `src/legacy/App.jsx:21116` („Warum kannst du nicht? …“), `:20319` (Fahrgemeinschaft).
- Beleg: Das Deutsch ist korrekt, wird aber nicht übersetzt. Der MA in fr/pl/ro/tr sieht an dieser
  Stelle Deutsch, während der Rest der Seite übersetzt ist.
- Vorschlag: In `tt()` fassen. Aufwand: 0,1 PT.

**B11 · klein · Die MA-Meldungen bauen auf dem Stand aus der Closure auf (`[...msgs, neu]`)**
- Ort: `src/legacy/App.jsx:20740`, `:21119`, `:21185`.
- Beleg: Kommen zwei Meldungen kurz hintereinander, bevor neu gerendert wurde (z. B. Problem und dann
  Standort), baut die zweite auf dem alten Array auf. Lokal kann dann die erste verschwinden. Plausibel,
  nicht gemessen; der Server-Merge schützt die anderen Nutzer.
- Vorschlag: `setMsgs(p=>[...(p||[]),neu])`. Aufwand: 0,1 PT.

**B12 · klein · Die Schale (falls angeschaltet) zeigt keinen Ladehinweis**
- Ort: `src/ma/MaSchlank.jsx:83-98`.
- Beleg: Ein Tipp auf einen Reiter setzt `voll`, dann übernimmt der Lade-Bildschirm von `faul()`. Bis
  dahin sieht die Schale fertig aus, reagiert aber auf Slow 4G ≈ 10 s lang nicht sichtbar.
- Vorschlag: Ein Hinweis „Plan wird geladen …“ unter der Reiterleiste. Aufwand: 0,1 PT.

## Geprüft ohne Befund

- **Rechte und Nur-Ansicht:** `nurLesen` erreicht jeden schreibenden Knopf im Plan; die Knöpfe sind
  gesperrt und tragen das Sperrwort (`App.jsx:20497-20498`). Die Projektion `app_state_eigen_schreiben`
  lässt den MA serverseitig nur seine eigenen Einträge schreiben (`20261027035900…:978-1001`).
- **Rückwege:** Jeder Reiter hat seine Adresse `/ma/<reiter>` mit `popstate` (`App.jsx:19544-19567`).
  Deep-Links (Glocke, Suche, `?mat=`, `?fz=`) führen auf die richtige Woche und Schicht.
- **Wochenfreigabe:** Eine nicht gesendete Woche ist für den MA unsichtbar (`weltFuerMa`), und Bestätigen
  wird zusätzlich in der Geste gesperrt (`:20706`, `:20728`).
- **Doppelklick:** Der synchrone Riegel `bstLaufend` (`:20705-20723`) verhindert Doppelklicks.
- **Ist-Zeit nach Monatsabschluss:** Die Korrektur läuft als Lohn-Klärung mit Pflichtgrund
  (`:20591-20611`) und überschreibt den bezahlten Monat nicht.
- **LN im geschlossenen Monat:** Der LN wird abgelegt, und der Toast sagt, welche Wirkung das auf den
  Lohn hat (`:20519-20530`).
- **Nächste Schicht:** Heute/Morgen/Wochentag werden nach Berliner Tagen gezählt (`tageBis`); Treffpunkt
  mit Kartenlink; PSA-Hinweis ab d-1.
- **Offline-Start:** Der Service Worker liefert die Assets aus dem Cache, und die Werte kommen aus dem
  Spiegel. Das Verhalten beim Wiedereinspielen geparkter Schreibvorgänge wurde hier nicht gemessen
  (→ Bereich 35).

## Methode und Grenzen

- Messung: Rohdaten liegen lokal in `perfmess-vor.json`, `slow-aus.json` und `slow-an.json` im
  Scratchpad. Sie werden nicht eingecheckt, weil sie nur Daten der erfundenen Bank-Welt enthalten.
- Kein Staging- oder Prod-Zugriff. Die Prod-Zahlen zu `state:conf2` (110 KB, 375 Versionen) stammen aus
  dem Kopf der Migration `20261026230900`, nicht aus einer eigenen Lesung.
- Die Egress-Hochrechnung in B3 ist eine Schätzung und als solche gekennzeichnet.
