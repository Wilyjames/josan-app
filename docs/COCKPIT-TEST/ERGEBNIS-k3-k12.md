# Cockpit-Test · Kapitel 12 · Dokumente, Akten und Verlauf (K3-COCKPIT-12)

Auftrag: Inhaber #20 6524717732, über den Koordinator. Quelle: `docs/cockpit-test` @ `d199b2bca`, Beschreibung S. 12 (Grundlage Q1, Q2, Q8, Q17).
Testzweig: `test/cockpit-k3-k12`, Basis r363 `ad11ace5f`. Staging: `josan-app-staging.josan-cockpit.workers.dev`, Konten `p-rolle-<rolle>@josan-test.invalid`, Stand 30.10.2026.

Bänke:
- `src/__tests__/cockpit-k12/k12-dokumente-akten-verlauf.test.js` (vitest, Logik und Schirm-Quelltext)
- `src/__tests__/cockpit-k12/k12-server-pglite.test.js` (PGlite, Papierkorb und event_log): EXIT 0, 4 grün
- Schirm: `scripts/cockpit-k12/schirm-k12.mjs` (Playwright, Staging, 390 px und 1280 px, nur lesen, Namen im Foto maskiert; `K12_WARTE=10000` empfohlen). Die Fotos bleiben lokal und kommen nicht ins Repo.

**Stand: 18 Punkte. Bank grün 17 (K12.8b `it.fails`), Schirm grün 14 (2 n/a). Ergebnis: GRÜN 14, ROT 1 (K12.15b, Fix 2× GRÜN, wartet auf Train und Deploy), FRAGE 1, offen 2 (K12.11/K12.12, Schirm wartet auf FRAGE 2).** GRÜN = Bank UND Schirm grün (Koordinator #20 6525754955).

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Bank | Schirm | Ergebnis | Befund | Fix-Zweig | Lücke |
|---|---|---|---|---|---|---|---|---|---|---|
| K12.1 | Mitarbeiter → Kraftstoff, LNB, Admin | Datencenter | Tankbeleg eines MA suchen, „Mein Bereich“ und „Ganzes Haus“ | Die Akte ist für andere Berechtigte auffindbar | GRÜN | GRÜN | GRÜN | Bank; Schirm Kraftstoff 390/1280: „Tankbelege (n)“ in beiden Sichten (bei 2,5 s Wartezeit noch leer, ab 10 s geladen) | – | – |
| K12.2 | Admin | Datencenter | Liste ansehen | LN, Tankbelege, Mitarbeiter-Dokumente, Fahrzeug-Dokumente und Baustellen-Fotos je in ihrer Kategorie, mit Herkunft | GRÜN | GRÜN | GRÜN | Bank; Schirm 390/1280 | – | – |
| K12.3 | Admin | Menü → Datencenter | Öffnen | Übergreifender Zugang, „Ganzes Haus“ | GRÜN | GRÜN | GRÜN | Bank; Schirm 390/1280 | – | – |
| K12.4 | Einsatzleitung, Admin | Baustellen-Postfach | Öffnen | Die Unterlagen der Baustelle stehen beisammen | GRÜN | GRÜN | GRÜN | Bank (Foto → `postfach`-Schlüssel); Schirm 390/1280 | – | – |
| K12.5 | Fuhrpark, Admin | Fahrzeugpostfach | Öffnen | Die Unterlagen des Fahrzeugs | GRÜN | GRÜN | GRÜN | Bank (`fzpostfach`, Fahrzeug-ID); Schirm 390/1280 | – | – |
| K12.6 | Admin, Kraftstoff | Datencenter | Kacheln lesen | NEU, IN BEARBEITUNG (offen), BEARBEITET (erledigt), ARCHIVIERT getrennt; „Nur unerledigte“ | GRÜN | GRÜN | GRÜN | Bank; Schirm 390/1280 | – | – |
| K12.7 | Admin | Datencenter | Dokument umbenennen (Bank) | Datei und Herkunft bleiben, die Quelle ist unverändert | GRÜN | GRÜN | GRÜN | Bank. Schirm nur lesend: Admin 390/1280 öffnet „Details“, die Fiche zeigt Herkunft, Versionen und „Wer nutzt es“ (Zugänge); nicht umbenannt, weil das eine bestehende Akte überschreibt | – | – |
| K12.8 | Admin, GF, Verwaltung, MA | Datencenter › Papierkorb; Dokumente & Befähigungen › Papierkorb | Entfernen, wiederherstellen, endgültig leeren | Entfernen → Papierkorb; Wiederherstellen Admin/GF; endgültig nur Administrator; kein „endgültig löschen“ am Schirm; MA sieht keinen Papierkorb; Verwaltung liest, stellt nicht wieder her | GRÜN | GRÜN | GRÜN | Bank + PGlite; Schirm Admin, Verwaltung, MA 390/1280 | – | – |
| K12.8b | Admin | Dokumente & Befähigungen › Papierkorb | Hinweis lesen | „Endgültig entfernt … nach 30 Tagen“ wird auch ausgeführt | ROT (it.fails) | n/a | FRAGE | `PapierkorbAnsicht.jsx:59` verspricht 30 Tage; `papierkorb_frist_leeren()` (`20261030270000_ext21_papierkorb.sql:366`) wird von keinem `cron.schedule` gerufen. Bank `it.fails` | – | – |
| K12.9 | – | – | – | Nicht jedes Objekt hat denselben Lebenszyklus | GRÜN | n/a | GRÜN | Bank | – | – |
| K12.10 | Mitarbeiter | MA › Heute / Chat › Schwarzes Brett | „Lesen und bestätigen“ öffnen, NICHT bestätigen | Die Unterlage (Text, Anhang) ist vor der Bestätigung offen; „noch nicht bestätigt“ wird genannt | GRÜN | GRÜN | GRÜN | Bank; Schirm 390 (Lauf 1) und 1280 | – | – |
| K12.11 | Mitarbeiter, Dispo | Schwarzes Brett | Lesen bestätigen | Lesestand, Inhaltsstand und Bestätigung gehören zusammen | GRÜN | offen | offen (Schirm) | Bank (`lesungGueltig`). Am Schirm nicht gespielt: Bestätigen schreibt; siehe FRAGE unten | – | – |
| K12.12 | Dispo → MA | Schwarzes Brett | Text ändern | Alte Bestätigung zählt nicht mehr, bleibt gespeichert; MA sieht „geändert“ | GRÜN | offen | offen (Schirm) | Bank (`aushaengeZuBestaetigen` → „geaendert“). Am Schirm nicht gespielt, siehe FRAGE | – | – |
| K12.13 | Admin | Verlauf | Zeile lesen | Bearbeiter, Rolle, Zeitpunkt, fachlicher Kontext | GRÜN | GRÜN | GRÜN | Bank; Schirm 390/1280 (Konto · Rolle, „TT.MM.JJJJ, hh:mm“, Bereich, Bezug) | – | – |
| K12.14 | Admin | Verlauf | Zeile lesen | Grund und Zustandsänderung vorher → nachher | GRÜN | GRÜN | GRÜN | Bank; Schirm („… → …“ in der Zeile) | – | – |
| K12.15 | Admin | Verlauf › „Diese Eintragung richtigstellen“ | Richtigstellen (Bank) | Neue Zeile; das Original bleibt und ist markiert; kein Löschen, auch serverseitig nicht | GRÜN | GRÜN | GRÜN | Bank + PGlite (event_log: kein UPDATE/DELETE für angemeldete Konten); Schirm: Knopf da, kein Löschknopf | – | – |
| K12.15b | Admin | Verlauf | Kopftext lesen | Der Kopf widerspricht der Richtigstellung nicht | GRÜN im Fix-Zweig | ROT (bis Deploy) | ROT | `src/modules/verlauf/components/VerlaufView.jsx:420` „Nur Lesen: ein Verlauf wird nie korrigiert.“ über „Diese Eintragung richtigstellen“ (Schirm 390/1280). RENDU #36 6525292757; Prüfer: K3-PRÜFER-J GRÜN 6525810819, K3-PRÜFER-W1H GRÜN 6526968330 (Ausnahme 2×K3); bereit für den Train, erneut spielen nach dem Staging-Deploy | `fix/cockpit-k12-verlauf-kopf` | – |
| K12.16 | alle | alle Schirme | Texte lesen | Keine Behauptung externer Zertifizierung oder pauschal rechtssicherer Archivierung | GRÜN | GRÜN | GRÜN | Bank (alle `tt()`-Texte der JSX); Schirm Datencenter | – | – |

## FRAGE an den Koordinator

1. **K12.8b · Papierkorb-Frist.** Der Schirm verspricht „Endgültig entfernt werden sie nach 30 Tagen oder ausdrücklich durch den Administrator.“ Dazu läuft weder ein Cron, noch gibt es für den Administrator einen Knopf (`papierkorb_leeren` ist nur als RPC da). Soll ein täglicher pg_cron die Frist ausführen und der Administrator einen Knopf „Endgültig löschen“ bekommen? Oder soll der Text geändert werden? Beides berührt endgültiges Löschen; ich rate nicht.
2. **K12.11/K12.12 am Schirm.** Ganz am Schirm lassen sich diese Punkte nur mit Schreibgesten spielen: als Teamleitung einen Aushang „TEST-COCKPIT …“ anlegen, als MA bestätigen, den Text ändern und als MA „geändert“ sehen. Das ist ein eigener Testeintrag, er löst aber Glocken bei allen Mitarbeitern auf Staging aus, und das Ändern ist ein Überschreiben (dem eigenen Eintrag). Darf ich das spielen? Bis dahin sind beide Punkte über die Bank GRÜN.

## Fragen an den Inhaber (FR, für STAND.md)

- K12.8b : La corbeille annonce « suppression définitive après 30 jours ou par l'administrateur », mais aucune tâche planifiée ne l'exécute et l'administrateur n'a pas de bouton : faut-il (a) planifier la purge quotidienne et ajouter le bouton, (b) seulement la purge, ou (c) corriger le texte ? (recommandation : (a), la purge quotidienne après 30 jours plus un bouton « Endgültig löschen » réservé à l'administrateur, comme le texte le promet déjà)
- K12.11/K12.12 : Pour jouer à l'écran « version modifiée → confirmation de lecture à refaire », je dois créer un Aushang « TEST-COCKPIT » sur le staging puis modifier son texte (cela sonne chez tous les salariés de test) : est-ce autorisé ? (recommandation : oui, avec un seul Aushang « TEST-COCKPIT » visé au seul groupe de test si possible, sinon garder la preuve par le banc)

## Beobachtungen außerhalb von Kapitel 12 (an Leitstand-3)

- **MA-Konto zeitweise „Kein Mitarbeiter-Datensatz“.** `p-rolle-mitarbeiter` zeigte bei 390 px in 2 von 4 Anmeldungen „Dieses Konto ist mit keinem Mitarbeiter verknüpft“, bei 1280 px im selben Lauf die volle MA-App. Derselbe Befund wie **K29.29** (#43 6525677224): `app_state_eigen_lesen` läuft auf Staging in den Statement-Timeout 57014, und der Lesefehler wird als `keine_akte` angezeigt. Er wird dort geführt, nicht hier doppelt.
- **Verlauf mit Zeitstempeln in der Zukunft.** Auf Staging stehen 149 Zeilen vom 26.11.2026, 05:40 („Mitteilungen zurückgezogen“, p-rolle-master). Sie wurden mit der Uhr des Clients geschrieben (`logEreignis`: `ts || new Date()`), wahrscheinlich bei der Uhr-Simulation des LAUF 4. In der Anzeige stehen sie unter dem 30.10. Kein Befund zu K12.13, aber der Zeitpunkt im Verlauf ist die Uhr des Geräts, nicht die des Servers.
