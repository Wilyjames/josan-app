# 31 · Login, Abmelden, Kontowechsel

- **Bereich:** Anmeldung (Supabase-Auth, Weltwahl Mitarbeiter/Disposition, `onSignOut`, `onWeltVerweigert`), PIN-Anmeldung, Einladung (`admin-accounts`), Passwort zurücksetzen/ändern, Kontowechsel auf einem Gerät, Sitzungsablauf (25 min, abgelaufene Sitzung).
- **Betroffene Rollen:** alle (Mitarbeiter, Disposition mit allen Profilen: master, chefin, verwaltung, lohn, qm, materialwirtschaft …).
- **Basis:** Prod-Commit `ad11ace5f` (`ext/train-r363`).
- **Methode:** Code gelesen (`git show ad11ace5f:…`): `src/AuthGate.jsx`, `src/supabase.js`, `src/lib/storage.js`, `src/lib/verlauf.js`, `src/components/SitzungsWache.jsx`, `src/modules/notifications/push.js`, `src/lib/dokument/planFolger.js`, `supabase/functions/admin-accounts/index.ts`, `src/lib/kontenFehler.js`, `src/lib/sessionMeldungen.js`, Teile von `src/legacy/App.jsx`. Eine Sonde (vitest, 1 Datei, im Scratchpad, gegen den Basis-Checkout) für den Spiegel-Befund. Kein Prod-Login, keine Staging-Daten.
- **Nur lesend.**

## Urteil

**Mit Einschränkungen.** Anmelden, Abmelden und Wechseln funktionieren für alle Rollen im Code sauber und mit deutschen Meldungen. Drei Lücken treffen aber den Alltag. Erstens trennt die automatische Abmeldung nach 25 min den Push des Mitarbeiters still und dauerhaft. Zweitens greift diese Abmeldung nach einem Kaltstart gar nicht, sodass die Sitzung des Vorgängers offen bleibt. Drittens bleibt der Server-Spiegel nach einer abgelaufenen Sitzung auf dem Gerät liegen und wird dem nächsten Konto offline angezeigt.

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `src/AuthGate.jsx:830` (über `App.jsx:19788` / `:3929` SitzungsWache → `onHome` → `signOut`) | Die automatische Abmeldung nach 25 min Inaktivität läuft durch dieselbe `signOut` wie der Knopf: Sie ruft `pushAbmelden()` auf, und das löscht die Push-Zeile am Server und kündigt das Abo im Browser (`push.js:212-213`). Nach der nächsten Anmeldung meldet `pushAbgleich` nur `kein_abo` (`push.js:183`) und abonniert nicht neu. Folge: Jeder Mitarbeiter, der die App 25 min liegen lässt und wieder öffnet, bekommt **keine Plan-Benachrichtigungen mehr**, bis er sie im Profil von Hand wieder einschaltet. Niemand sagt es ihm. | Bei `grund:"inaktiv"` (die SitzungsWache gibt ihn schon mit, `onHome` verwirft ihn) **kein** `pushAbmelden`, nur bei der gewollten Abmeldung. Oder nach dem Login neu abonnieren, wenn `Notification.permission==="granted"` und `josan:push:inhaber` = dieses Konto. | S, 2 h |
| 2 | hoch | `src/components/SitzungsWache.jsx:49` | Der Zeitpunkt der letzten Aktivität lebt nur im Speicher (`useRef(null)`); beim Montieren startet der Zähler neu. Nach Neuladen, Kaltstart der PWA, vom Betriebssystem beendetem Tab oder dem Neuladen bei einer neuen Version gilt die 25-min-Regel nicht. Die Sitzung des Vorgängers (Refresh-Token in `sb-*`) ist dann **auf dem geteilten Gerät voll offen**, mit seinen Lohn- und Stundendaten. Die Absicherung S010-1 greift nur bei einem *eingefrorenen* Tab. | Den Zeitpunkt der letzten Aktivität in `localStorage` ablegen (nur Zeitstempel und Konto-ID). Beim Start der SitzungsWache ist er dann der Ausgangspunkt; älter als 25 min heißt sofort `signOut`. | S, 2–3 h |
| 3 | hoch | `src/AuthGate.jsx:412-420` und `:438-446`; `src/lib/storage.js:2639` | Bei einem **erlittenen** Abgang (`SIGNED_OUT` durch Ablauf oder Widerruf, oder `josan:sitzung-tot` nach 401) wird `spiegelVergessen()` nicht aufgerufen; nur der Knopf `signOut` (`:898`) tut das. `werteKontoAngleichen` leert den Spiegel nur, wenn in derselben Seite schon ein Konto bekannt war (`vorher!==null`). Nach einem Neuladen findet Konto B also die `spiegel:*`-Kopien von A vor. Die Sonde bestätigt das: B liest offline A's Wert (siehe Messungen). Bei Schlüsseln, die die RLS je Konto zuschneidet (`eigenTeil`), sieht ein Mitarbeiter so die volle Fassung einer Disposition. | In beiden Zweigen `spiegelVergessen(); kontoWerteVergessen();` ergänzen. Besser zusätzlich den Spiegel mit seinem Konto markieren (`spiegel:konto`) und ihn beim ersten `werteKontoAngleichen` leeren, wenn das Konto nicht passt. | S, 2 h |
| 4 | mittel | `src/lib/verlauf.js:1222` (Ablage) und `:1260` (`verlaufNachholen`) | Jede Verlauf-Zeile wird zuerst in `localStorage["verlauf:offen"]` abgelegt (bis zu 500, mit `vorher`/`nachher`/`details`). `verlaufNachholen()` wird jedoch **nirgends** im Code aufgerufen (git grep: nur Definition und Kommentare). Was offline oder nach 60 s nicht geschrieben war, kommt nie im Verlauf an. Es bleibt auf dem Gerät liegen, über Abmelden und Kontowechsel hinweg. | `verlaufNachholen` neben `spurNachholen` aufrufen (`storage.js:1401`). Die Zeilen mit dem Konto markieren und nur unter diesem Konto nachholen. Beim Abmelden fremde Zeilen nicht anzeigen. | M, 3–4 h |
| 5 | mittel | `src/legacy/App.jsx:3606`, `:21654` | „Passwort ändern“ (Büro-Modal und Profil des Mitarbeiters) zeigt `error.message` von Supabase **roh auf Englisch**, z. B. „New password should be different from the old password.“ oder ein Hinweis auf die Mindestlänge. Die App prüft dort ≥ 6 Zeichen, der Rücksetz-Bildschirm ≥ 10 (`AuthGate.jsx:952`). Wie viele Zeichen das Projekt wirklich verlangt, lässt sich im Repo nicht ablesen (keine `config.toml`). | Eine Meldungstabelle wie `anmeldeFehlerText`, mit eigenen Fällen für `same_password`, `weak_password` und `reauthentication_needed`. Die Mindestlänge an einer Stelle festlegen (10). | S, 1–2 h |
| 6 | mittel | `src/AuthGate.jsx:955` → `src/lib/sessionMeldungen.js:47` | Auch der Bildschirm „Neues Passwort“ (Einladung und Rücksetzen) übersetzt Fehler von `updateUser` mit `anmeldeFehlerText`. Ein zu schwaches oder gleiches Passwort, oder ein abgelaufener Link (401), zeigt **„E-Mail oder Passwort falsch.“**. Auf diesem Bildschirm gibt es gar kein E-Mail-Feld; die Meldung führt in die Irre. | Eigene Funktion `passwortSetzenFehlerText`: zu schwach, gleich wie vorher, Link abgelaufen → „Bitte neuen Link anfordern“. | S, 1 h |
| 7 | mittel | `src/AuthGate.jsx:21-23` | Ein **abgelaufener oder schon benutzter** Einladungs- oder Rücksetzlink kommt als `#error=access_denied&error_code=otp_expired` zurück. Das wird nirgends ausgewertet (git grep `otp_expired`/`error_description`: 0 Treffer). Der Eingeladene landet ohne ein Wort auf der normalen Anmeldemaske und hat noch kein Passwort. | Den Fehler im Hash beim Laden des Moduls lesen und anzeigen: „Der Link ist abgelaufen oder wurde schon benutzt. Bitte ‚Passwort vergessen?‘ nutzen oder die Disposition um eine neue Einladung bitten.“ | S, 1 h |
| 8 | mittel | `src/legacy/App.jsx:19907` (Mitarbeiter-Kopf), `:5587` (Desktop-Kopf) | Die Frage „Abmelden, obwohl noch etwas wartet?“ gibt es nur im Fuß der Büro-Schublade (`:3911-3916`). Der Abmelde-Knopf des Mitarbeiters und der Knopf im Desktop-Kopf rufen `onHome` direkt auf. Gibt ein Mitarbeiter ein **geliehenes** Handy mit wartenden Stunden zurück, bleiben sie dort geparkt (`ausstand:fremd`). Sie gehen erst raus, wenn er sich wieder auf genau diesem Gerät anmeldet, und er erfährt nichts davon. | Die Funktion `abmelden()` mit Rückfrage für alle Abmelde-Knöpfe nutzen. | S, 1 h |
| 9 | klein | `src/AuthGate.jsx:301`, `:149` | Die Weltwahl steht immer auf „Mitarbeiter“, und bei jedem Abmelden wird `ANMELDE_WELT_KEY` gelöscht. Jede Disposition muss bei jedem Login zuerst „Disposition“ antippen. Vergisst sie es, folgen eine volle Anmeldung, die Ablehnung, eine Abmeldung und eine Fehlermeldung, also ein zweiter Durchgang. | Die zuletzt gewählte Welt je E-Mail-Hash behalten (nur Welt, keine Rechte) oder die Welt nach dem Profil vorschlagen. | S, 1 h |
| 10 | klein | `src/lib/profil-laden.js:363` | Ein **deaktiviertes** Konto (`aktiv=false`) bekommt „Konto noch nicht freigeschaltet. Dieses Konto ist noch keiner Rolle zugeordnet. Bitte wende dich an die Disposition.“ Das stimmt nicht, und für eine deaktivierte Disposition ist es widersinnig. | Eigener Text für die Deaktivierung: „Dieses Konto wurde deaktiviert …“. | S, 0,5 h |
| 11 | klein | `src/lib/kontenFehler.js:116`, `:39` | Einladen und Konten verwalten: Bei `grund:"unbekannt"` (Text von Supabase Auth) oder `profil_abgelehnt` (Postgres-Text) geht der **englische Rohtext** des Servers auf den Bildschirm. | Rohtext nur in `serverWortlaut` (Diagnose) behalten; auf dem Bildschirm einen deutschen Satz mit HTTP-Status zeigen. | S, 1 h |
| 12 | klein | `src/lib/dokument/planFolger.js:399` (Schlüssel aus `App.jsx:1379`) | `josan:planfolger:geraet:<drole>|<E-Mail>`: Die **E-Mail-Adresse** jeder Disposition, die auf dem Gerät gearbeitet hat, steht im Namen des Schlüssels. Der Schlüssel überlebt das Abmelden; sein Wert ist nur eine Signatur (Regel, Hash, Version). Das ist kein Leck zwischen Konten, weil der Schlüssel je Konto getrennt ist, aber personenbezogener Rest auf dem Gerät. | Die Profil-ID oder einen Hash statt der E-Mail nehmen und beim Abmelden `josan:planfolger:geraet:*` löschen. | S, 0,5 h |
| 13 | klein | `src/lib/storage.js:958` ff., `:1160`, `:2043` | Offline-Warteschlange (`ausstand:schreiben`, `ausstand:fremd`, `ausstand:papierkorb`, `ausstand:basis`, `ausstand:ueberschrieben`): Die **Logik** trennt die Konten richtig. Gesendet, angezeigt und wiederhergestellt wird nur, was zum angemeldeten Konto gehört. Die **Inhalte** fremder Konten liegen aber im Klartext auf dem Gerät (lesbar über die Entwicklerwerkzeuge), und `ausstand:basis`/`ueberschrieben` haben keine Konto-Markierung. Das ist so gewollt (Doktrin B: nichts verlieren). | Dokumentieren. Optional `basis` und `ueberschrieben` mit `konto` markieren. | S, 1 h |
| 14 | klein | `src/AuthGate.jsx` (Formular Neues Passwort, ab ca. Zeile 1040) | „Neues Passwort“ hat **ein** Feld ohne Wiederholung. Ein Tippfehler bei der Einladung führt sofort zu „Passwort vergessen“. Außerdem meldet „Abbrechen“ den Eingeladenen ab, der noch kein Passwort hat. | Ein zweites Feld. „Abbrechen“ mit einem Hinweis versehen. | S, 0,5 h |
| 15 | klein | `supabase/functions/admin-accounts/index.ts:73` | `"POST attendu"` (Französisch). Die Oberfläche erreicht das nicht, denn sie sendet immer POST. | „POST erwartet“. | S, 0,1 h |

**Geprüft und in Ordnung:**
- **PIN-Anmeldung:** abgeschaltet seit R3.2 (`App.jsx:3265-3271`), mit deutscher Meldung.
- **Profil des Vorgängers:** Es läuft beim Wechsel im selben Tab nicht weiter (`AuthGate.jsx` `profilFuer`, BUGS-947). React-Query-Cache (`cacheIdentitaet`), Gedächtnis der Rechte (`kontoMelden`), `MEM` und die Versionen (`werteKontoAngleichen`) folgen dem Konto.
- **Abmelden mit dem Knopf** leert:
  - Profil und Welt;
  - Mappe;
  - `spiegel:*`;
  - die sessionStorage-Schlüssel für Demo, Auftrag und `josan_drole*`;
  - die Push-Zeile.

  Schlägt `signOut` fehl, wird die Sitzung lokal geschlossen (`sitzungOertlichSchliessen`).
- **Abgelaufene Sitzung:** Sie wird angesagt („Deine Sitzung ist abgelaufen …“), auch schon beim ersten 401 (n°339).
- **Passwort zurücksetzen:** neutrale Meldung („Falls ein Konto existiert …“), danach `signOut` global, mit ehrlichem Text, wenn das scheitert.
- **Einladung:**
  - Die Rollen-Schranke (Mitarbeiter gegen Disposition, nur ein Administrator vergibt `master`) liegt am Server.
  - Versand-Limit, doppelte E-Mail und `reinvite` haben deutsche Texte.
  - Ein 403 mit `uid` wird in der Oberfläche durch „Keine Berechtigung“ ersetzt.
- **Login-Maske:** Alle Texte in `AuthGate.jsx` sind deutsch (35 `tt()`-Texte geprüft).

## Fehlende Bildschirme (Bereich 31)

1. **Hinweis nach automatischer Abmeldung:** Die Abmeldung nach 25 min kommt ohne ein Wort zurück auf die Maske (`abmeldungGewollt=true`, den `grund:"inaktiv"` verwirft `onHome`). Es fehlt: „Du wurdest nach 25 Minuten ohne Aktivität abgemeldet.“
2. **Push nach erneuter Anmeldung wieder einschalten:** Es gibt weder einen Hinweis noch ein automatisches Neu-Abonnieren, nachdem das Abo durch die Abmeldung entfernt wurde (Befund 1).
3. **Abgelaufener oder benutzter Einladungs- bzw. Rücksetzlink:** Der Fehler aus dem Hash wird nicht angezeigt; es ist eine Sackgasse ohne Weg zurück (Befund 7).
4. **Konto deaktiviert:** Ein eigener Bildschirm fehlt; angezeigt wird „noch nicht freigeschaltet“ (Befund 10).
5. **Rückfrage „Es wartet noch etwas“ beim Abmelden** im Mitarbeiter-Kopf und im Desktop-Kopf (Befund 8).
6. **„Gerät für den nächsten Nutzer freigeben“:** Es gibt keine Funktion, die Gerätereste (`verlauf:offen`, `ausstand:*` fremd, `josan:planfolger:geraet:*`, Entwürfe wie `KraftstoffAnfrage`) sichtbar löscht oder zumindest anzeigt. Für Handys auf der Baustelle, die von Hand zu Hand gehen, gibt es keinen solchen Bildschirm.
7. **Feld zur Wiederholung** auf „Neues Passwort“ (Befund 14).

## Messungen

- **Sonde zum Spiegel (Befund 3).** Lokal gemessen, kein Prod-Wert.
  - Aufbau: vitest 4.1.11, Node-Umgebung, ein `localStorage`-Stub. `storage.js` wurde frisch importiert, um ein Neuladen nachzustellen.
  - Vorbelegung: `spiegel:state:k31probe` = Wert von „A“. `window.storage.kontoId()` gibt „konto-B“ zurück, `get` wirft `TypeError("Failed to fetch")`.
  - Ergebnis: `sGet("state:k31probe")` gibt **den Wert von A** zurück. Test grün, also ist der Befund bestätigt.
  - Datei im Scratchpad, nicht im Repo.
- Keine Zeitmessungen. Der Boot wird je Rolle in anderen Bereichen gemessen; Login ist hier nur eine Netz-Rundreise (`signInWithPassword`) plus die Profil-Lesung.

## Nicht geprüft / unsicher

- **Kein echter Login in Prod oder Staging** (nur lesend, keine Testkonten). „Jede Rolle kann sich anmelden“ ist aus dem Code abgeleitet, nicht gespielt.
- **Einstellungen von Supabase Auth in Prod** (Mindestlänge des Passworts, `secure_password_change`, Lebensdauer von JWT und Refresh-Token, Ablauf der OTP, Redirect-URLs) stehen nicht im Repo. Befund 5 hängt davon ab. Ist `secure_password_change` aktiv, scheitert „Passwort ändern“ ohne Reauth-Bildschirm.
- **Verhalten von iOS und Android:** Ob eine PWA nach 25 min eingefroren (dann Befund 1) oder beendet (dann Befund 2) ist, wurde nicht auf Geräten gemessen. Beide Wege sind fehlerhaft.
- **Kundenmodus-Sperre** (`kundenmodus-sperre.js`, `KUNDENMODUS_KEY`) beim Kontowechsel: nicht vertieft.
- **Singletons anderer Module** (Lohn, Zeitbefund usw.): Ob sie beim Kontowechsel im selben Tab etwas behalten, wurde nicht einzeln geprüft. Nur die zentralen Caches wurden geprüft (Query, MEM, Rechte, Profil).
- **IndexedDB-Warteschlange** (Schalter `v2:outbox_idb`, standardmäßig aus): beim Kontowechsel nicht geprüft.
