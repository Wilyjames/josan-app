# Inhaber-Anforderungen seit 27.10.2026 · Gesamtliste mit Stand

Erstellt von **K1-INHABER-LISTE** am 30.10.2026 ~19:15Z im Auftrag #43 6530794733. Nur gelesen, kein Code geändert.

## Zählung je Stand

| Stand | Chat/Kanäle | QCM | Summe |
|---|---:|---:|---:|
| IN PROD | 60 | 28 | 88 |
| IM TRAIN | 12 | 6 | 18 |
| ZWEIG | 14 | 57 | 71 |
| ORGANISATION | 36 | 5 | 41 |
| OFFEN | 11 | 109 | 120 |
| **Summe** | **133** | **205** | **338** |

## So ist die Liste zu lesen

- **IN PROD:** Der Beleg-Commit ist Vorfahr von r363.1b `3dad955a1` (Prod seit 30.10 17:36Z). In Klammern steht das erste Release, das ihn enthält. „Bestand“ heißt: Die Antwort verlangt keine Änderung, der heutige Prod-Stand erfüllt sie.
- **IM TRAIN:** Der Commit ist in r363.2m `b8bed05fb` oder r363.3m. r363.3m `6d694684f` war der Übergabe-Zwischenstand; der aktuelle Kopf ist `99a552090` (6530974086). Noch nicht in Prod.
- **ZWEIG:** Ein Zweig existiert, mit Urteilsstand laut `docs/MONTAGE/ZUORDNUNG-106.md` (`docs/montage`) und den RENDU-/Urteils-Posts.
- **ORGANISATION:** Als Regel umgesetzt (Kanäle, Leitstände, INHABER-ENTSCHEIDE) oder eine Handlung des Inhabers selbst.
- **OFFEN:** Kein Zweig und keine Arbeit, oder nur halb umgesetzt. Dabei steht, was fehlt, und der Besitzer. QCM-Lose mit ÜBERNAHME, aber ohne RENDU, zählen als OFFEN „in Arbeit“.
- Quellen: Chat des Inhabers mit dem Koordinator (nur seine Texte), Inhaber-Aufträge über Deploy, Kanäle #20/#36/#43 seit 27.10, `docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md` und `ORGANISATION.md` (`origin/docs/inhaber-entscheide`), QCM-VERTEILUNG, VOLLSTÄNDIGKEIT, LÜCKEN-QCM. Stand der Zweige: `git ls-remote origin` ~19:00Z.
- Keine Namen echter Personen, keine PIN- oder Passwort-Werte. Bilder sind nur vermerkt.

## A. Chat und Kanäle (Wortlaut des Inhabers, sinngemäß)

| Nr | Zeit (Z) | Kurzfassung | Art | Stand | Beleg | Fehlt / Besitzer |
|---|---|---|---|---|---|---|
| I-001 | 27.10 00:01 (Deploy) | Die ganze App „in die Tiefe“ auf Tabellen umstellen, alle Gruppen, auch Notifications und Planung; Module lesen direkt aus den Tabellen (27.10 04:48 erneut). | Anforderung | **OFFEN** | `106cb2bac` (Release 3), `c19dd136e` (r360); Tabellen an für 43 Domänen, F2 Gruppen 1–7 | Fehlt: Lese-Umschaltung Verlauf (F1), F2 Gruppe 8 Büro-Lohn, Lohnsätze „nur Tabelle“. Besitzer: Deploy (Schalter nach Runbook), Runbooks LOS-S1/S2 K1-QCM-LOS-A/-B |
| I-002 | 27.10 00:17 (Deploy) | OK für Prod Release 2. | Entscheid | **IN PROD** | Deploy-Nachricht 00:17Z „Release 2 live“; Nachfolger `106cb2bac` (Release 3) |  |
| I-003 | 27.10 00:22 | OK für die Korrektur der Fiches (S0x), Spiegel in Prod und das Einschalten der Tabellen. | Entscheid | **IN PROD** | `106cb2bac` (Release 3); Deploy 00:22Z/04:37Z |  |
| I-004 | 27.10 04:37 (Deploy) | OK Release 3 komplett in Prod; OK, die Sicherungs-Schlüssel in Prod zu löschen (mit Export). | Entscheid | **IN PROD** | `106cb2bac` (Release 3); Deploy 04:37Z |  |
| I-005 | 27.10 04:36 | „Material“ und „Material-QR“ sind zwei verschiedene Dinge, beide bleiben. | Entscheid | **IN PROD** | `cf92c8adf` (3.2.1) |  |
| I-006 | 27.10 04:37 (Deploy) und laufend | „Weiter, bis alles fertig und korrigiert ist.“ | Organisationsregel | **ORGANISATION** | Regel in allen Aufträgen; 6530794733 R6 |  |
| I-007 | 27.10 04:48 | Dateien auf den Datei-Speicher (Storage) umstellen; Zeitpunkt „so früh wie möglich“, dann „morgen Mittag“ (27.10 17:19/17:20). | Anforderung | **OFFEN** | `30834e717` (r360); Modi kv/dual/storage im Code; Prod steht auf dual seit 27.10 14:08Z | Fehlt: Umlegen auf „storage“ in Prod (Deploy hat es nach 3.5 mit eigenem OK verschoben; QCM F13 ist das OK). Besitzer: Deploy; Runbook LOS-S2 K1-QCM-LOS-B |
| I-008 | 27.10 04:48 | Server muss den Inhalt gemeinsamer Schlüssel prüfen (MA darf z. B. die Tankbeleg-Zuordnung nicht ersetzen). | Anforderung | **IN PROD** | `46c055692` (r360) |  |
| I-009 | 27.10 04:48 | Personenbezogene Daten einschränken, die heute alle lesen (Ereignisprotokoll, Verwaltung, Bewertung, Fuhrpark, Kraftstoff-Anträge). | Anforderung | **IN PROD** | `1f0b047ec` (3.5.2), `629c1ccfa` (3.5.2) |  |
| I-010 | 27.10 05:29 | Der MA sieht seinen eigenen „Verdienst €“ nicht. | Entscheid | **IN PROD** | `5d21c99b2` (3.2.1) |  |
| I-011 | 27.10 05:29 | Der Fuhrpark ändert Führerscheine und Befähigungen weiter (seine Rolle). | Entscheid | **IN PROD** | `e944ea4c4` (3.2.1) |  |
| I-012 | 27.10 05:32/05:37 | Alle Rechte müssen in der App wirklich einstellbar sein; Rechte ändern darf nur der Administrator. | Anforderung | **IN PROD** | `9aa151c94` (3.2.1), `b12945439` (3.2.1) |  |
| I-013 | 27.10 06:03 | Abwesenheiten und Urlaub mit ihrer Wirkung auf Wochenplan und Lohn überall prüfen und korrigieren, für das nächste Release (nicht 3.1). | Anforderung | **IN PROD** | `1ac7207c3` (3.2.1), `1841771ec` (3.3.1) |  |
| I-014 | 27.10 06:03 (Rest) | Rest zu Abwesenheit: Zweig `fix/abwesenheit-wirkung` `58030daed` (27.10, gemeinsame Wirkungs-Funktion) ist weder in Prod noch in einem Train noch in ZUORDNUNG-106. | Anforderung | **OFFEN** | `58030daed`, `git cherry` 1 Commit nicht in Prod | Fehlt: Zuordnung (überholt mit Beleg oder Train). Vorschlag: K1-RETTUNG |
| I-015 | 27.10 07:27 | Alles muss die 16 Rollen der App berücksichtigen. | Organisationsregel | **ORGANISATION** | Rundgang 16/16 vor jedem Prod (Deploy); `9aa151c94` (3.2.1) |  |
| I-016 | 27.10 07:41 | Die alten PINs später ganz löschen (Datenlöschung). | Entscheid | **OFFEN** | PINs sind seit 3.1 nur für den Admin sichtbar; Löschskript liegt vor, „nicht ausgeführt, nur mit Inhaber-OK“ (Deploy) | Fehlt: Lauf mit Vorschau, Sicherung, Rückweg. Kein Los. Vorschlag: Deploy (Lauf) + K1-INHABER-REST (Skript prüfen) |
| I-017 | 27.10 07:44 | Dem Administrator wird nichts verweigert, er sieht alles. | Anforderung | **IN PROD** | `9c24613e7` (3.2.1) |  |
| I-018 | 27.10 07:44 | Die Verwaltung kann MA anlegen und ihnen die Einladung schicken. | Anforderung | **IN PROD** | `c8dffe579` (3.3.1) |  |
| I-019 | 27.10 07:44 | QM sieht alle Menüs, nur lesend. | Anforderung | **IN PROD** | `4692b9c7b` (3.5.2) |  |
| I-020 | 27.10 07:48/07:49 | Der Administrator kann einem Profil Module von Hand zuweisen (lesen, schreiben oder beides); je Rolle ist richtig. | Anforderung | **IN PROD** | `dda321b32` (3.2.1) |  |
| I-021 | 27.10 15:04 | Falsches Apostroph in einem MA-Namen in den Stammdaten korrigieren (Datenkorrektur). | Entscheid | **IN PROD** | Deploy-Nachricht 27.10 „Namenskorrektur, sonst nichts“ |  |
| I-022 | 27.10 15:19/16:56/17:05 | Alle Vorlagen prüfen (Nachweis-PDF, Baustellen-Checkliste, Baustellen-Kontrolle), sehr wichtig; in 3.3 statt 3.4. | Anforderung | **IN PROD** | `1bcf4a563` (3.3.1), `4d1e3a126` (3.5.2) |  |
| I-023 | 27.10 15:42/15:45 | Mit allen Fenstern sprechen und synchron sein; Sitzungen ohne Nutzen archivieren. | Organisationsregel | **ORGANISATION** | 6530794733 R5; 6530696303 |  |
| I-024 | 27.10 12:01 (Deploy) | Dringend: CSS/Responsive der ganzen App (alle Ansichten, alle Breiten bis Mobil, Texte); Spalten im Kosten-Inventar springen (Screenshot). | Anforderung | **IN PROD** | `5493a4ef6` (3.2.1), `83a959a7d` (3.2.1) |  |
| I-025 | 27.10 16:14 | Update 3.2 ist beim CSS eine Katastrophe, Schrift viel zu grob. | Bemerkung | **IN PROD** | `ec955bad5` (3.2.1); Hotfix 3.2.1 |  |
| I-026 | 27.10 17:04 | Eine Notification „gelesen“ gilt je Profil. | Entscheid | **IN PROD** | `5ba4964e6` (3.3.1) |  |
| I-027 | 27.10 21:07/21:11 | Bildschirm-Test auf Staging der Kreisläufe: LN mit Unterschrift und Papier, Kraftstoff, Unterkunft, MA-Bestätigungen, Lohn Baustelle und Büro, Material-Ausgabe, bis Statistik/Rentabilität; fehlende Schirme, Migrationen, Tabellen finden. | Anforderung | **IN PROD** | `aa30e9fac` (3.5.2), `1380f2ed9` (3.5.2); Befunde des Écran-Testers in r34 behoben |  |
| I-028 | 27.10 21:12 | MA-Konto auf Staging verknüpfen (für den Test). | Entscheid | **ORGANISATION** | Staging-Testaufbau, kein App-Code |  |
| I-029 | 27.10 21:13–23:01 | KI-Assistent über Cloudflare jetzt, zuerst Staging, dann auch Prod (Schlüssel hat der Inhaber gesetzt). | Anforderung | **IN PROD** | `37183307b` (3.3.1); 3.3.1 + KI |  |
| I-030 | 27.10 21:37 | Weitere Fehler dieser Art (Glocken) suchen und korrigieren; Aufräumen nur auf Entscheid. | Anforderung | **IN PROD** | `b6562bf61` (3.5.2) |  |
| I-031 | 27.10 21:47 | „Kein Projekt gefunden“: die Checkliste nimmt die Projektnummer der Baustelle, solange es kein Projekt gibt. | Bemerkung | **IN PROD** | `cec228aad` (3.5.2) |  |
| I-032 | 27.10 22:02 | Wird eine Baustelle entfernt, wird alles, was zu ihr gehört, in der App mit entfernt. | Anforderung | **IN PROD** | `b0ad98eca` (3.5.2), `e44e5ec2d` (3.5.2); eigenes Recht dazu: QCM C8 |  |
| I-033 | 27.10 22:14 | Unterkunft-Suche aus der App mit Weiterleitung zu Buchungsportalen wieder möglich machen (Bild). | Bemerkung | **IN PROD** | `3c71bf6d7` (3.5.2) |  |
| I-034 | 27.10 23:11–23:13 | Dokumente und Tankbeleg-Zuordnung nicht auf später schieben, parallel umziehen. | Bemerkung | **IM TRAIN** | `833257424` (r363.3m @99a552090); Dokumente-Köpfe; Tankbeleg-Rechte `46c055692` (r360) |  |
| I-035 | 27.10 23:56 | Rechnung: der erste Klick der Zuordnung muss ganz speichern (R1); geteilte Rechnung schon vorher anzeigen (R2). | Anforderung | **IN PROD** | `1380f2ed9` (3.5.2) |  |
| I-036 | 27.10 23:35 und laufend | Im anderen Konto viele Agenten starten. | Organisationsregel | **ORGANISATION** | Kapazitätsregeln 6528541010, 6530666261 |  |
| I-037 | 28.10 00:50/10:10/11:04/20:48 | Jede Sitzung behebt die Fehler, die sie sieht, sofort selbst; eine Sitzung, die sich weigert, wird ersetzt. | Organisationsregel | **ORGANISATION** | 6466281611, 6467327768, 6480324308 |  |
| I-038 | 28.10 03:02 (Deploy) | OK für Prod 3.4 und 3.5, sobald alle Bedingungen erfüllt sind. | Entscheid | **IN PROD** | `ea48ef205` (3.5.3) |  |
| I-039 | 28.10 03:18 | Wochenplan nur sperren, wenn der Baustellen-Lohnmonat zu ist, nicht wegen des Büro-Monats (nach Vorschlag). | Entscheid | **IN PROD** | `b0ad98eca` (3.5.2), `47367ff2c` (3.5.5) |  |
| I-040 | 28.10 06:50 | CSS ist zu korrigieren (Bild). | Bemerkung | **IN PROD** | `1825a8bc7` (3.5.2) |  |
| I-041 | 28.10 09:16–09:25 | Eigene Büro-Stammdaten für Büro-MA ohne App-Konto; ihr Lohn wird in der App abgerechnet; Dispo-Konten mit Name, Nummer, Funktion, Mail, Geburtsdatum übernehmen. | Anforderung | **IN PROD** | `c5e81b1d6` (3.5.3) |  |
| I-042 | 28.10 09:25 | Übernahme der Büro-Konten per Knopf (Inhaber/master) statt automatisch beim Deploy. | Entscheid | **IN PROD** | `c5e81b1d6` (3.5.3) |  |
| I-043 | 28.10 09:44 | Büro-Person anlegen, ändern, austreten lassen, zwischen Büro und Baustelle wechseln: master, chefin, verwaltung und auch lohn. | Entscheid | **IN PROD** | `7a65280e7` (3.5.5) |  |
| I-044 | 28.10 11:39 und 14:51 | LN kann man immer senden, auch im geschlossenen Monat; der geschlossene Lohn bleibt zu. Rücknahmen ebenso, ohne Lohnwirkung. | Entscheid | **IN PROD** | `8d524fc3a` (3.5.3), `9720eda8e` (3.5.4) |  |
| I-045 | 28.10 11:55 | Der MA darf seine Zeiterfassung schreiben; der Lohn-Manager prüft und ändert nach Belieben (Screenshot). | Entscheid | **IN PROD** | `6db7e5fc2` (3.5.2) |  |
| I-046 | 28.10 11:56 | Der Sakra ist Chef der Baustelle und schreibt die Einträge der MA, die mit ihm dort waren. | Entscheid | **IN PROD** | `b6e5d62f0` (3.5.2) |  |
| I-047 | 28.10 12:15 (Deploy) | Einen Papierkorb schaffen, durch den Gelöschtes zuerst geht; später erweitert auf weitere Listen (14:50). | Anforderung | **IN PROD** | `919ac7397` (3.5.5), `89732fd64` (r360), `f3d1043d5` (3.5.4) |  |
| I-048 | 28.10 12:50 | Papierkorb nicht abwarten, 3.5 vorher deployen. | Entscheid | **ORGANISATION** | Reihenfolge-Entscheid; Papierkorb danach in Prod (s. o.) |  |
| I-049 | 28.10 13:20 (Deploy) | „ok corrige alors“: der langsame Trigger der Dokumente-Notbremse wird korrigiert. | Entscheid | **IN PROD** | `f3d1043d5` (3.5.4) |  |
| I-050 | 28.10 14:50 | Büro-Lohn richtet sich nach dem Stundenkonto der Büro-Leute. | Entscheid | **IN PROD** | `880bb1fe6` (3.5.4), `47367ff2c` (3.5.5) |  |
| I-051 | 28.10 15:03 | Scrollen in allen neuen Schirmen, auch in den Stammdaten-Unterseiten (Bild). | Anforderung | **IN PROD** | `682917002` (3.5.4), `795670db1` (3.5.5) |  |
| I-052 | 28.10 15:04/15:06 | Im Büro-Personal einen MA löschen können. | Anforderung | **IN PROD** | `8c601ff8f` (3.5.4); weich löschen |  |
| I-053 | 28.10 16:05/16:06 | Büro: keine Zuschläge; Urlaub, Krank, Feiertag bezahlt nach Vertrag (Soll/Tag × Grundlohn). | Entscheid | **IN PROD** | `880bb1fe6` (3.5.4) |  |
| I-054 | 28.10 16:15 | lohn darf den Einsatzbereich Baustelle ↔ Büro ändern, die Zeile folgt in beide Richtungen. | Entscheid | **IN PROD** | `8ab0ae18a` (3.5.5) |  |
| I-055 | 28.10 16:15 | Datenschutz: Retest-Zweig mit Bildern löschen; Bilder nur mit reinen Testdaten. | Organisationsregel | **ORGANISATION** | 6474324135, 6476582330 |  |
| I-056 | 28.10 18:22 | Büro-Anlegen: Stundenlohn ab dem ersten offenen Lohnmonat, nichts halb speichern („1 et 2“). | Entscheid | **IN PROD** | `7e83d24e5` (3.5.5) |  |
| I-057 | 28.10 18:21–18:59 | Die App so schnell wie möglich machen; offene Punkte des Audits in 3.5.5 behandeln. | Anforderung | **IN PROD** | `de20c45fb` (3.5.5); Rest Schnelligkeit s. 30.10 11:42 |  |
| I-058 | 28.10 18:54 | 3.5.5 ist die letzte Korrektur-Version, danach Umzug Domäne für Domäne. | Entscheid | **ORGANISATION** | 6477802714 |  |
| I-059 | 28.10 20:08 | Die Rolle lohn macht ihren Büro-Lohn ohne Problem (Ende-zu-Ende). | Anforderung | **IN PROD** | `7a65280e7` (3.5.5) |  |
| I-060 | 28.10 20:24 | APK: Herunterziehen lädt die App ungewollt neu, das darf nicht sein. | Bemerkung | **IN PROD** | `b216b8bfb` (3.5.5) |  |
| I-061 | 28.10 20:24 | APK: Start der MA-Profile dauert sehr lange. | Bemerkung | **OFFEN** | `ea8c06327` (r363.1b), `29d46975c` (r363); Spinner-Fix und Messung | Fehlt: Ziel 5 s (QCM MSP.1), `perf/k3-ma-schale` `85525ccf1` und `fix/perf-boot-5s` `0abb6dc2b` warten auf Urteil. Besitzer: K3-QCM-1 (LOS-M2) |
| I-062 | 28.10 20:38–20:46 | Drittes Konto übernimmt bei Ende der Nutzung; ein Relais-Agent in Konto 3, Takt 10–15 min und nur wenn nötig. | Organisationsregel | **ORGANISATION** | 6480222755 |  |
| I-063 | 28.10 21:40 | Tests so schnell wie möglich, auch nach dem Deploy. | Organisationsregel | **ORGANISATION** | 6481354211 |  |
| I-064 | 28.10 22:19 | MA-Oberfläche erst nach 3.5.5 aus App.jsx lösen, mit eigenem OK (später QCM F5: verschieben, messen). | Entscheid | **ORGANISATION** | 6482119818; QCM F5 |  |
| I-065 | 29.10 05:19–08:13 und 30.10 17:08–17:30 | Modell der Agenten: Vorgabe des Inhabers, inzwischen je Rolle durch den Koordinator; lokale K1-Agenten ausgenommen. | Organisationsregel | **ORGANISATION** | INHABER-ENTSCHEIDE KL548–KL548d, 6528733293 |  |
| I-066 | 29.10 07:43 | Frage, ob Staging und Prod gleich sind und ob seine eigenen Zugangs-Änderungen erhalten bleiben (später entschieden mit QCM C1.a). | Bemerkung | **ZWEIG** | `fix/rechte-zurueck-27-10` `26a405648`, wartet auf Urteil (ZUORDNUNG-106) |  |
| I-067 | 29.10 07:46 und 30.10 12:15 | Keine Kollisionen mehr; „Hunderte Konflikte sind nicht normal“. | Anforderung | **IM TRAIN** | `acbf13e2f` (r363.3m @99a552090), `d7d09a707` (r363.3m @99a552090); Kollisions-Spur `d5b5193e5` (r360) | Rest: `fix/koll-rest` (Train r363.4), Verlauf-Schalter F1 |
| I-068 | 29.10 08:06/08:08 | Alle Pakete (S1, A, B, C, D, S2, D2, E, F, Z) für den Umzug in Tabellen. | Entscheid | **IN PROD** | `c19dd136e` (r360), `816978b91` (r363); Pakete r356–r362 |  |
| I-069 | 29.10 08:17–08:19 | „Tout doit être flexible“: was die App vorgibt, ist Standard, der Inhaber kann es ändern; Entzogenes kommt nur zurück, wenn er es entscheidet. | Organisationsregel | **ORGANISATION** | 6491588186, 6491613069, 6493013719; `46c055692` (r360) |  |
| I-070 | 29.10 08:26 | Ja zum technischen Kollisions-Zähler (aus, ohne Inhalt). | Entscheid | **IN PROD** | `0a015512c` (r360) |  |
| I-071 | 29.10 08:40 | Nur-Lese-Reiter erzeugen Dokumente neu; master/chefin schreiben Lohnkosten beim Öffnen: beheben. | Anforderung | **IN PROD** | `b01d3fb3f` (r360), `2a47734ea` (3.5.5) |  |
| I-072 | 29.10 08:40/09:21 | Doppelter Name beim Anlegen eines MA (Einladungs-Panel hakte, Baustellen-MA). | Bemerkung | **IN PROD** | `4354d471b` (r360) |  |
| I-073 | 29.10 08:40 | Kollisionsschutz beim Duplizieren mit zwei Geräten prüfen; instabilen Test unter Last beheben. | Anforderung | **IN PROD** | `957627cc6` (r360), `3e329b1ee` (r360) |  |
| I-074 | 29.10 09:02–09:13 | Direkte Kommunikation ohne Relais; Kanäle #20/#36/#43; ANGENOMMEN/FREI. | Organisationsregel | **ORGANISATION** | 6492591062 |  |
| I-075 | 29.10 09:22 bis 30.10 07:03 | Mehr Agenten und mindestens 3 Prüfer je Konto, damit es schneller geht. | Organisationsregel | **ORGANISATION** | 6494585864, 6494586545, 6530666261 |  |
| I-076 | 29.10 11:09–13:11 | Die am 28.10 gelöschten Dokumente zurückholen (über Deploy, dann Konto 4 mit lokaler Sitzung); kein Zurückspielen des ganzen Projekts. | Anforderung | **IN PROD** | Rettung über Deploy, 148 Dokumente zurück; 6495507401, 6497614810 |  |
| I-077 | 29.10 13:53–14:00 | Letzter Train vor der Sitzung; alles aktiviert, geprüft, grün, alles parallel. | Organisationsregel | **ORGANISATION** | r358 in Prod |  |
| I-078 | 29.10 14:20 | Alles, was in der Eile liegen blieb, wieder einbauen und in Prod bringen. | Anforderung | **OFFEN** | ZUORDNUNG-106 (6530996467): 41 warten auf Urteil, 18 FEHLER | Fehlt: Trains r363.3/r363.4s. Besitzer: K3-TRAIN-2, K3-ZUORDNUNG, K1-RETTUNG |
| I-079 | 29.10 14:21 | Die Tests der 16 Profile an Agenten in K3/K4 abgeben. | Organisationsregel | **ORGANISATION** | Shard-Läufer 6494679289 |  |
| I-080 | 29.10 15:39 | Dokumente zuerst nur als Kopf lesen statt 6 MB. | Anforderung | **IM TRAIN** | `833257424` (r363.3m @99a552090); Köpfe `f952af22b` (3.5.3) |  |
| I-081 | 29.10 15:39 | Notifications und Konfiguration ebenso erleichtern. | Anforderung | **IN PROD** | `1f1f69070` (r360) |  |
| I-082 | 29.10 15:39 | Kopien im Speicher beim Abmelden leeren; 2 interne Werkzeuge lesen nicht mehr die alte Notif-Kopie. | Anforderung | **IN PROD** | `30834e717` (r360), `37f53326f` (r360) |  |
| I-083 | 29.10 15:39 | 2 Einstellungen des automatischen Neuladens (Feinschliff, 2-min-Takt). | Anforderung | **ZWEIG** | `fix/tout-feinschliff` `00a5bad51`, beide Urteile fehlen (ZUORDNUNG-106); QCM F2 |  |
| I-084 | 29.10 15:39 | Lohnsätze von „doppelt“ auf „nur Tabelle“ umlegen. | Anforderung | **OFFEN** | `acbf13e2f` (r363.3m @99a552090); Voraussetzung koll-lohnsaetze | Fehlt: Schalter in Prod nach dem Train. Besitzer: Deploy (Runbook `docs/k3-runbook-lohnsaetze`) |
| I-085 | 29.10 15:39 / 20:01 / 22:30 | F2 Domäne für Domäne, zuletzt Gruppe 8 (Büro-Lohn). | Anforderung | **OFFEN** | Gruppen 1–7 in Prod; Runbook Gruppe 8 FERTIG 6524364664 | Fehlt: Gruppe 8 in Prod; Delta-Urteil `fix/kv-spiegel-f2-domaenen` `5a972e091`. Besitzer: Deploy + Prüfer (2 Konten) |
| I-086 | 29.10 15:39 / 22:30 | Dubletten (6 E-Mail, 11 Namen): der Inhaber entscheidet Paar für Paar mit dem Deploy. | Entscheid | **IM TRAIN** | `bcabbb672` (r363.3m @99a552090); Werkzeug; Lauf QCM C12/D1/D1.b/D14 |  |
| I-087 | 29.10 15:39 | Start der App echt messen (3 Läufe je Rolle, auch Telefon). | Anforderung | **IN PROD** | `29d46975c` (r363); Stand aller 16 Rollen im Train `070a297a9` |  |
| I-088 | 29.10 15:39 | Offene Fragen (Kraftstoff, Dokumente, Staging-Daten, Vergütung) und weitere Entscheide als QCM. | Organisationsregel | **ORGANISATION** | QCM 206 beantwortet, 6527934779 |  |
| I-089 | 29.10 15:39 / 20:07 | Der Inhaber prüft selbst 3 wiederhergestellte Dokumente; Löschzeitpunkt der Verlauf-Sicherungen entscheiden. | Organisationsregel | **ORGANISATION** | Handlung des Inhabers; QCM D3 |  |
| I-090 | 29.10 16:16–16:37 | Zusatz-Agenten für die Korrektur des erzwungenen Abmeldens und für das Kopf-Lesen. | Anforderung | **ZWEIG** | Runbook `docs/montage-logout` `b6046e2fd` (K1-LOGOUT), kein Urteil; Kopf-Lesen s. o. | Ausführung durch Deploy |
| I-091 | 29.10 16:30 bis 30.10 07:21 | Übergabe- und Reprise-Unterlagen alle 30 min aktualisieren. | Organisationsregel | **ORGANISATION** | docs/inhaber-entscheide, Reprise-Prompt |  |
| I-092 | 29.10 18:48 (Deploy) | „allons au r360“. | Entscheid | **IN PROD** | `c19dd136e` (r360) |  |
| I-093 | 29.10 20:01 | Überwachung der Fäden in Konto 4 starten. | Organisationsregel | **ORGANISATION** | Leitstand K4 |  |
| I-094 | 29.10 20:04 | Backfill-Serverfunktion aktivieren. | Entscheid | **IN PROD** | `816978b91` (r363) |  |
| I-095 | 29.10 22:30 | Kleiner Schritt für den MA-Start (Konto 4), vorher/nachher gemessen, sofort. | Anforderung | **ZWEIG** | `perf/k3-ma-schale` `85525ccf1`: GRÜN K3 6526022444, K1-PRÜFER-H nimmt 6530609909; nicht in ZUORDNUNG-106 (Präfix perf/) |  |
| I-096 | 29.10 23:51 (Deploy) | Zustimmung Staging und Prod r362; nichts Ungetestetes in Prod. | Entscheid | **IN PROD** | `816978b91` (r363) |  |
| I-097 | 30.10 07:42 | Bilanz ChatGPT-Audit und eigenes Audit; komplettes Business-Audit der App (fehlende Schirme, Schnelligkeit) mit vielen Agenten. | Anforderung | **IM TRAIN** | `08831f23e` (r363.3m @99a552090), `4cee33994` (r363.3m @99a552090) |  |
| I-098 | 30.10 07:57 | Audit-Lücken schließen; die Schreib-Quittung aktivieren. | Anforderung | **IM TRAIN** | `40403621f` (r363.3m @99a552090); Schalter danach Deploy |  |
| I-099 | 30.10 09:31 | Hotfix: Meldung „N Änderung(en) warten“ nie mehr anzeigen (Bild). | Anforderung | **IM TRAIN** | `36d9f1846` (r363.2m) |  |
| I-100 | 30.10 10:36 / 11:37 (Deploy) | Hotfix: Unterschriften von Bauüberwacher und Sakra werden nicht gespeichert; „corrige tout“. | Anforderung | **IM TRAIN** | `7a2a4873d` (r363.2m), `e48b4cb2b` (r363.2m); Schalter dokumente:cas=fiche in Prod 6522018209 |  |
| I-101 | 30.10 11:05 | LN-Manager und Lohn-Manager kommen nicht durch. | Bemerkung | **IM TRAIN** | `5edc7d06b` (r363.2m), `4d09efa64` (r363.2m) |  |
| I-102 | 30.10 11:38 | Das Unterschriftsfeld von Sakra/Bauüberwacher passt nicht auf den Bildschirm. | Bemerkung | **ZWEIG** | `fix/signatur-pad-layout` `2ada75234`: FEHLER 21 (Auflage vor Deploy) |  |
| I-103 | 30.10 11:41 / 15:38 | Der Lohn-Manager gibt die Zuschlagsätze selbst ein; ein Panel für alle Lohn-Einstellungen in % und €/h. | Anforderung | **ZWEIG** | `feat/lohn-zuschlaege-selbst` `a7a5c7d9a` wartet (zwei GRÜN fehlen); `feat/lohn-einstellungen-panel` `ebf2bd5bd` FEHLER 18 |  |
| I-104 | 30.10 11:42 | Alle MA haben von Natur aus die Funktion Helfer. | Anforderung | **IM TRAIN** | `d0db62440` (r363.3m); Delta QCM B8 `1e34fd719` wartet |  |
| I-105 | 30.10 11:42 | Der Ausgabe-QR für Material gilt je Baustelle, nicht je Material. | Anforderung | **ZWEIG** | `fix/material-qr-je-baustelle` `f801eb713` wartet auf 2. Konto |  |
| I-106 | 30.10 11:42 | Die App ist immer noch sehr langsam: Kraftstoff, Material, Lohn. | Bemerkung | **OFFEN** | `f3fb689cc` (r363.3m @99a552090), `e49b7a9b7` (r363.3m @99a552090); Lohn und Material | Fehlt: Kraftstoff. `perf/kraftstoff` `ad2242f60` steht in keinem Train und nicht in ZUORDNUNG-106 (Präfix perf/). Vorschlag: K1-RETTUNG |
| I-107 | 30.10 11:43 | Ziele müssen an alle MA gesendet werden können. | Anforderung | **ZWEIG** | `fix/ziele-alle-abteilungen` `9c738092d` wartet (nur K4); QCM E5 |  |
| I-108 | 30.10 11:43 | Der Stundenlohn einer MA lässt sich nicht eingeben. | Bemerkung | **IM TRAIN** | `d7d09a707` (r363.3m @99a552090) |  |
| I-109 | 30.10 11:44 | Der Material-Manager bekommt „Quelle fehlt: state.notation“. | Bemerkung | **ZWEIG** | `fix/quelle-fehlt-notation` `d082e332d`, beide Urteile fehlen |  |
| I-110 | 30.10 11:46 | Rechte gelten je Profil, nicht je Person mit mehreren Konten. | Entscheid | **IN PROD** | Bestand: 0 Tabellen mit Recht je Konto (6524456733); QCM C14 |  |
| I-111 | 30.10 11:59/12:00 | Hotfix: Rückgabe in der Materialverfolgung geht nicht („1 Eingabe kann nicht geschickt werden“). | Anforderung | **ZWEIG** | `fix/material-rueckgabe` `946d272f4` (NOTFALL 14) wartet auf K3- oder K1-Urteil |  |
| I-112 | 30.10 12:02 | Hotfix: die MA-App dreht sich und geht nicht. | Anforderung | **IN PROD** | `ea8c06327` (r363.1b), `03be61857` (r363.1b) |  |
| I-113 | 30.10 12:03/12:20 | Alle Lücken des Audits müssen korrigiert werden. | Anforderung | **OFFEN** | Lücken-Zweige: FEHLER 8, 10, 14, 15; `fix/luecken-statistik` wartet | Fehlt: Deltas und Urteile. Besitzer: FEHLER-1, K1-BAU-FEHLER, K1-PRÜFER-N/O |
| I-114 | 30.10 12:07 | Die Material-Ausgabe der MA funktioniert nicht. | Bemerkung | **ZWEIG** | `fix/material-rueckgabe` `946d272f4` (Bank ①: 403 der MA-Schreibung), wartet |  |
| I-115 | 30.10 12:21/12:22 | Die Zugänge je Profil vom 27.10 zurück (nicht die Tabellen). | Entscheid | **ZWEIG** | `fix/rechte-zurueck-27-10` `26a405648`, wartet auf zweites Konto; QCM C1 |  |
| I-116 | 30.10 12:23, 16:46, 18:16 | Vollständige Liste von allem Verlangten mit Stand. | Organisationsregel | **ORGANISATION** | diese Datei |  |
| I-117 | 30.10 13:11 | MA-App: erstes Fenster ist der Plan, aktuelle KW, Baustelle des Tages vorn. | Anforderung | **IM TRAIN** | `8fb5c5c4d` (r363.3m) |  |
| I-118 | 30.10 13:11 | Der Sakra kann die LN-Digitalisierung selbst ändern, wenn sich auf der Baustelle etwas ändert. | Anforderung | **ZWEIG** | `feat/sakra-ln-aendern` `f69c47201`: FEHLER 19 |  |
| I-119 | 30.10 13:12–14:02 | Agenten ohne Nutzen archivieren oder neu zuweisen; Arbeit auf 3 Konten; mindestens 3 Prüfer je Konto; Synchronisierung optimieren; alles Gestoppte dort neu starten, wo es stand, ohne Laufendes zu unterbrechen. | Organisationsregel | **ORGANISATION** | 6525765592, 6530794733 R4/R5 |  |
| I-120 | 30.10 13:21 | Die AZK-Einstellungen mit Grundlohn usw. nicht vergessen. | Anforderung | **ZWEIG** | `feat/azk-einstellungen` `4b74d1c19`: FEHLER 6 |  |
| I-121 | 30.10 13:58–15:26 | Alle Entscheidungsfragen als QCM stellen. | Organisationsregel | **ORGANISATION** | 6527934779 |  |
| I-122 | 30.10 14:01 | Cockpit-Beschreibung (PDF): Test Schirm für Schirm, Punkt für Punkt auf Staging, per Bank und am Schirm, alles korrigieren, alles grün, auf 3 Konten. | Anforderung | **OFFEN** | `test/cockpit-*` (K1 K01, K02, K17; K3 0304–29; K4 16, 19, 28) | Fehlt: übrige Kapitel und Fix-Zweige. Besitzer: K1-COCKPIT-01, K3-SCHIRM-1, Leitstand K4 |
| I-123 | 30.10 16:34 | Der Deploy fragt nicht erneut nach Bestätigung: die QCM-Antwort ist das OK. | Entscheid | **ORGANISATION** | 6527972049 |  |
| I-124 | 30.10 16:38–16:45 | Plan gegen alles prüfen; zweiten Deploy bei Bedarf; Audit über alle Konten; jeder kann übernehmen; nichts blockiert wegen einer Entscheidung (Wortlaut, sonst Vorschlag). | Organisationsregel | **ORGANISATION** | 6528170657, 6528208618 |  |
| I-125 | 30.10 16:48 | Zweiten Train bei K4 jetzt starten. | Entscheid | **ORGANISATION** | 6528267634 (r363.3-k4) |  |
| I-126 | 30.10 16:49/16:50 | Montage-Einheit, die nur bei Bedarf arbeitet und Trains in der richtigen Reihenfolge zum Deploy schickt; bessere Fehlerbehandlung; Hilfe für Deploy bei Bedarf. | Organisationsregel | **ORGANISATION** | 6528360663 (K1-MONTAGE, FEHLER-1) |  |
| I-127 | 30.10 16:55–17:44 | K3-Arbeit nach K1 holen und genau dort weitermachen; höchstens 9 Agenten je K3/K4; K1 trägt die größte Last. | Organisationsregel | **ORGANISATION** | 6528472039, 6528541010, 6529734576 |  |
| I-128 | 30.10 18:17 (Deploy) | K3 übernimmt die Zuordnung der 106 Zweige und den nächsten Sammel-Train; „rien ne doit être perdu“. | Entscheid | **ORGANISATION** | 6530252438; ZUORDNUNG-106 vollständig 6530996467 |  |
| I-129 | 30.10 18:35 (Deploy) | Kapazität K3/K4; alle gesehenen Fehler beheben; alle Entscheide, Bemerkungen, Anforderungen in die App; Unterbrochenes neu starten; Ausfallregel 1 h 30. | Organisationsregel | **ORGANISATION** | 6530625404, 6530666261, 6530696303 |  |
| I-130 | 30.10 18:37 (Deploy) | Wer fertig ist, wird sofort archiviert. | Organisationsregel | **ORGANISATION** | 6530696303 |  |
| I-131 | 30.10 18:42 | Nichts wegwerfen; kaputte Trains zerlegen und die Korrekturen nutzen; Reihenfolge klären; nicht wegen einer Entscheidung anhalten; in 2 Tagen alles fertig. | Organisationsregel | **ORGANISATION** | 6530794733 (R1–R6) |  |
| I-132 | 30.10 18:50 | Bericht der Leitstände über ihre Agenten alle 30–45 min. | Organisationsregel | **ORGANISATION** | 6530916797 |  |
| I-133 | 30.10 18:55 | Was fertig ist, deployen lassen und sofort zum nächsten Train. | Organisationsregel | **ORGANISATION** | 6531064708 |  |

## B. QCM vom 30.10 (~16:31Z, 205 ID-Zeilen, alle beantwortet)

Wortlaut von Frage, Antwort und Notiz: `docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md`. „Notiz“ = der Inhaber hat eine eigene Vorgabe geschrieben; sie gilt.

| Nr | ID | Los | Kurzfassung (zu bauen) | Antwort | Art | Stand | Beleg | Besitzer |
|---|---|---|---|---|---|---|---|---|
| Q-001 | C1 |  | Rechte-Migration + Datenlauf (Vorschau, Sicherung, Rückweg) | a) Oui, avec les choix C1.a à C1.f et après correction des deux points rouges du contrôleu | Entscheid | **ZWEIG** | `fix/rechte-zurueck-27-10` `26a405648`, wartet auf zweites Konto (ZUORDNUNG-106) | K1-RECHTE-27 |
| Q-002 | F1 | LOS-S1 | Schalter Verlauf (Runbook, Staging → Prod, 14 Tage) | a) Oui : test, puis production, puis passage complet au nouveau stockage sous 14 jours | Entscheid | **ZWEIG** | `fix/verlauf-trocken-distinct` `806cbe167` (Werkzeug/Runbook) wartet auf 2. Konto; Umlegen Deploy, 14 Tage ab Prod dual (RENDU 6529448442) | Deploy (Schalter); Beleg K1-QCM-LOS-A |
| Q-003 | A1 |  | Code Erlös: RA-Nummer → Schicht, Geldeingang → Baustelle | z) Je ne sais pas / à discuter (abweichend) · Notiz | Entscheid | **ZWEIG** | `feat/erloes-schicht-baustelle` `0a6fcabfc`, beide Urteile fehlen | K1-ERLOES |
| Q-004 | B1 |  | Lohn-Zuschläge B1.1–B1.7 | a) Oui, toutes les recommandations B1.1 à B1.7 | Entscheid | **ZWEIG** | `feat/lohn-zuschlaege-selbst` `a7a5c7d9a`, zwei GRÜN fehlen | K1-QCM-B |
| Q-005 | F3 | LOS-S1 | Schalter Dokumente neuer Speicher, kurze Doppelphase | a) Maintenant, avec une courte phase double | Entscheid | **IM TRAIN** | `833257424` (r363.3m @99a552090); Umlegen Deploy (RENDU 6529448442) | K3-TRAIN-2, dann Deploy (Schalter) |
| Q-006 | A2 | LOS-A1 | Code: Umbenennen „Marge assurée“ → „Restbudget“ | a) Le renommer « Budget restant » maintenant, vrais coûts plus tard | Entscheid | **ZWEIG** | `feat/qcm-los-a1` `3074351c0`, RENDU 6530254599, beide Urteile fehlen | K1-QCM-LOS-A |
| Q-007 | A3 |  | keine Code-Arbeit: keine (wie heute) | a) Garder comme aujourd'hui (abweichend) | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-008 | A4 | LOS-A1 | Code: Lohnkosten-Archiv automatisch beim Lohn-Monatsabschluss | a) Automatiquement, pour toutes les périodes, à la clôture du mois de paie | Entscheid | **ZWEIG** | `feat/qcm-los-a1` `3074351c0`, RENDU 6530254599, beide Urteile fehlen | K1-QCM-LOS-A |
| Q-009 | A5 | LOS-A2 | Code + Server: Löschsperre bei genehmigten Nachträgen | b) Bloquer la suppression tant qu'il y a des avenants approuvés (corbeille) et vérifier l' | Entscheid | **OFFEN** | in Arbeit: `feat/qcm-los-a2` WIP, ÜBERNAHME 6529657753, kein RENDU | K1-QCM-LOS-B |
| Q-010 | A6 | LOS-A2 | Code: Miete taggenau anteilig, überall gleich | a) Au jour près (prorata), même règle partout | Entscheid | **OFFEN** | in Arbeit: `feat/qcm-los-a2` WIP, ÜBERNAHME 6529657753, kein RENDU | K1-QCM-LOS-B |
| Q-011 | A7 | LOS-A1 | Code: Abschluss laufender Monat mit Warnung | a) Autoriser avec un avertissement | Entscheid | **ZWEIG** | `feat/qcm-los-a1` `3074351c0`, RENDU 6530254599, beide Urteile fehlen | K1-QCM-LOS-A |
| Q-012 | B1.1 |  | Delta Zuschläge: je Einsatz | a) Par mission (comme aujourd'hui) (abweichend) | Entscheid | **ZWEIG** | `feat/lohn-zuschlaege-selbst` `a7a5c7d9a`, zwei GRÜN fehlen | K1-QCM-B |
| Q-013 | B1.2 |  | Panel Lohnmanager (% und €/h) | a) Sur le compte ; majoration payée seulement si l'heure est payée · Notiz | Entscheid | **ZWEIG** | `feat/lohn-einstellungen-panel` `ebf2bd5bd`: FEHLER 18 | K1-LOHN-PANEL |
| Q-014 | B1.3 |  | Brutto (Prüfung im Delta) | a) Brut | Entscheid | **ZWEIG** | `feat/lohn-zuschlaege-selbst` `a7a5c7d9a`, zwei GRÜN fehlen | K1-QCM-B |
| Q-015 | B1.4 |  | Delta: 8 h für alle | a) 8 h pour tous (abweichend) | Entscheid | **ZWEIG** | `feat/lohn-zuschlaege-selbst` `a7a5c7d9a`, zwei GRÜN fehlen | K1-QCM-B |
| Q-016 | B1.5 |  | addieren (Prüfung im Delta) | a) On additionne | Entscheid | **ZWEIG** | `feat/lohn-zuschlaege-selbst` `a7a5c7d9a`, zwei GRÜN fehlen | K1-QCM-B |
| Q-017 | B1.6 |  | Delta: kein Samstagszuschlag | b) Non (abweichend) | Entscheid | **ZWEIG** | `feat/lohn-zuschlaege-selbst` `a7a5c7d9a`, zwei GRÜN fehlen | K1-QCM-B |
| Q-018 | B1.7 |  | Recht Sätze ändern (drei + heutige Lohn-Schreiber) | b) Ces trois, plus tous ceux qui modifient la paie aujourd'hui | Entscheid | **ZWEIG** | `feat/lohn-zuschlaege-selbst` `a7a5c7d9a`, zwei GRÜN fehlen | K1-QCM-B |
| Q-019 | B2 |  | Code AZK: nur melden, Grenzen je MA mit Startdatum | a) Seulement signaler (comme aujourd'hui), limites réglées par salarié avec date de début | Entscheid | **ZWEIG** | `feat/azk-einstellungen` `4b74d1c19`: FEHLER 6 (Deckung von B2 im Delta prüfen) | K1-AZK |
| Q-020 | B3 | LOS-B1 | Code: Schulung nur bei Vollzeit bezahlt | z) Je ne sais pas / à discuter (abweichend) · Notiz | Entscheid | **OFFEN** | in Arbeit: `feat/qcm-los-b1` WIP, ÜBERNAHME 6529976050, kein RENDU | K1-QCM-LOS-A |
| Q-021 | B4 |  | Urlaub nach Vertrag, 1/12 je Monat, im Lohn-Panel | a) Jours de travail du contrat dans la fiche, droit au prorata de 1/12 par mois (§ 5 BUrlG · Notiz | Entscheid | **ZWEIG** | `feat/lohn-einstellungen-panel` `ebf2bd5bd`: FEHLER 18 | K1-LOHN-PANEL |
| Q-022 | B5 | LOS-B1 | Code: unbezahlte Abwesenheit anteilig, Alarm ab 7. Krankheitswoche | a) Réduction au prorata pour l'absence non payée ; alerte à la Paie dès la 7e semaine, san | Entscheid | **OFFEN** | in Arbeit: `feat/qcm-los-b1` WIP, ÜBERNAHME 6529976050, kein RENDU | K1-QCM-LOS-A |
| Q-023 | B6 | LOS-B1 | Code: Vier-Augen im Büro Pflicht | b) Quatre yeux obligatoires (abweichend) | Entscheid | **OFFEN** | in Arbeit: `feat/qcm-los-b1` WIP, ÜBERNAHME 6529976050, kein RENDU | K1-QCM-LOS-A |
| Q-024 | B7 | LOS-R1 | Recht: Lohn liest/schreibt Urlaubstage, Verwaltung genehmigt auch | b) Les deux (abweichend) · Notiz | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-025 | B8 |  | Helfer-Funktion, kein Name violett | z) Je ne sais pas / à discuter (abweichend) · Notiz | Entscheid | **ZWEIG** | `feat/funktion-helfer-standard` Delta `1e34fd719` wartet; Grundstand `d0db62440` (r363.3m) | K1-QCM-B |
| Q-026 | B9 | LOS-M1 | Code: Startpunkt sofort, Glocke an Kraftstoff und Dispo | a) Tout de suite, avec notification au Carburant et à la Dispo | Entscheid | **OFFEN** | ÜBERNAHME 6530885452 | K3-QCM-1 |
| Q-027 | B10 |  | keine Code-Arbeit: keine (später nach B1) | a) Pas maintenant, à revoir après B1 | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-028 | C1.a |  | Rückkehr 27.10 inkl. eigener Entzüge | b) Les annuler aussi (les droits reviennent) (abweichend) | Entscheid | **ZWEIG** | `fix/rechte-zurueck-27-10` `26a405648`, wartet auf zweites Konto (ZUORDNUNG-106) | K1-RECHTE-27 |
| Q-029 | C1.b |  | Schutz „eigene Zeilen“ fällt (neue Migration, 3 Wachen) | b) La retirer (abweichend) | Entscheid | **ZWEIG** | `fix/rechte-zurueck-27-10` `26a405648`, wartet auf zweites Konto (ZUORDNUNG-106) | K1-RECHTE-27 |
| Q-030 | C1.c |  | „Menü weg = Ansicht weg“ fällt | b) La retirer (abweichend) | Entscheid | **ZWEIG** | `fix/rechte-zurueck-27-10` `26a405648`, wartet auf zweites Konto (ZUORDNUNG-106) | K1-RECHTE-27 |
| Q-031 | C1.d.1 |  | Rückkehr 27.10 | a) Revenir comme le 27.10 | Entscheid | **ZWEIG** | `fix/rechte-zurueck-27-10` `26a405648`, wartet auf zweites Konto (ZUORDNUNG-106) | K1-RECHTE-27 |
| Q-032 | C1.d.2 |  | Rückkehr 27.10 | a) Revenir comme le 27.10 | Entscheid | **ZWEIG** | `fix/rechte-zurueck-27-10` `26a405648`, wartet auf zweites Konto (ZUORDNUNG-106) | K1-RECHTE-27 |
| Q-033 | C1.d.3 |  | Rückkehr 27.10 | a) Revenir comme le 27.10 | Entscheid | **ZWEIG** | `fix/rechte-zurueck-27-10` `26a405648`, wartet auf zweites Konto (ZUORDNUNG-106) | K1-RECHTE-27 |
| Q-034 | C1.d.4 |  | Rückkehr 27.10 | a) Revenir comme le 27.10 | Entscheid | **ZWEIG** | `fix/rechte-zurueck-27-10` `26a405648`, wartet auf zweites Konto (ZUORDNUNG-106) | K1-RECHTE-27 |
| Q-035 | C1.d.5 |  | Rückkehr 27.10 | a) Revenir comme le 27.10 | Entscheid | **ZWEIG** | `fix/rechte-zurueck-27-10` `26a405648`, wartet auf zweites Konto (ZUORDNUNG-106) | K1-RECHTE-27 |
| Q-036 | C1.e |  | Standardwert der 3 Leserechte | a) Oui | Entscheid | **ZWEIG** | `fix/rechte-zurueck-27-10` `26a405648`, wartet auf zweites Konto (ZUORDNUNG-106) | K1-RECHTE-27 |
| Q-037 | C2 | LOS-L2 | Recht: eigenes Recht LN-Postfach für die 9 Profile | a) Droit séparé donné aux 9 mêmes profils ; vous retirez ensuite vous-même à l'écran Droit | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-C |
| Q-038 | C3 | LOS-R1 | Rechte-Rücknahme: EL ohne Einzellohn | b) L'EL voit heures et totaux par chantier, pas le salaire de chaque personne (⚠ retrait) | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-039 | C4 | LOS-R1 | Code: Hinweis „Lohn nicht sichtbar“ beim TL | c) Laisser, avec le message « salaire non visible » | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-040 | C5 | LOS-R1 | Recht: EL nur Aufgaben zuweisen | b) Seulement attribuer des tâches | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-041 | C6 | LOS-R1 | Recht: Statistik + Fuhrpark lesen Kraftstoff-€ | a) Leur donner la lecture des euros carburant (abweichend) | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-042 | C7 | LOS-R1 | Code: Warnung „kleine Gruppe“ | a) Avertissement « petit groupe : on peut reconnaître une personne » | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-043 | C8 | LOS-R2 | Recht: „Baustelle überall löschen“ eigenes Recht | a) Droit séparé, donné aux mêmes profils qu'aujourd'hui, puis vous ajustez | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-A |
| Q-044 | C9 | LOS-R2 | Recht: Kontrollen vorbereiten (EL, QM, PL), QM-Schirm | a) Nouveau droit pour EL, QM et chef de projet, écran QM comme écran métier | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-A |
| Q-045 | C10 | LOS-R2 | Code: Lohnsperren-Liste ohne Beträge für QM/EL | a) Oui, une liste sans montants | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-A |
| Q-046 | C11 | LOS-R2 | Code + Recht: eine Quelle schreiben/senden, Hinweis „Senderecht fehlt“ | a) Oui ; d'ici là un message « droit d'envoi manquant » | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-A |
| Q-047 | C12 | LOS-D1 | Server-Kontrolle + Bereinigung nach Zählliste | a) Non : contrôle par le serveur, puis nettoyage des doublons d'après une liste chiffrée | Entscheid | **OFFEN** | Verteilung 6530666261; nur Skript/Vorschau/Sicherung, Lauf durch Deploy | K1-QCM-LOS-B |
| Q-048 | C13 | LOS-R3 | Regel fixen, dann Zählung und Bereinigung (⚠ retrait) | a) Corriger la règle, puis nettoyer après un comptage en lecture seule (⚠ retrait des anci | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-049 | C14 | LOS-R3 | Rechte nur aktives Profil (⚠ retrait) | a) Le profil actif (⚠ retrait des droits des autres profils pendant ce temps) | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-050 | C15 | LOS-R3 | 9 Server-Türen in einem Los, zuerst anonym | a) Tout fermer en un lot, en commençant par l'accès anonyme | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-051 | C16 | LOS-R3 | Code: Zusatzbestätigung Werksreset in Prod | a) Confirmation supplémentaire en production, texte « données réelles », un seul droit com | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-052 | D1 | LOS-D1 | Datenlauf: 6 leere Testakten in den Papierkorb | a) Les supprimer via la corbeille, après sauvegarde et aperçu | Entscheid | **OFFEN** | Verteilung 6530666261; nur Skript/Vorschau/Sicherung, Lauf durch Deploy | K1-QCM-LOS-B |
| Q-053 | D2 | LOS-D2 | Liste lesend, dann Kette für Kette durch LN-Management | a) Liste en lecture seule, puis mise à jour chaîne par chaîne par le LN-Management | Entscheid | **OFFEN** | Verteilung 6530666261; nur Skript/Vorschau/Sicherung, Lauf durch Deploy | K1-QCM-LOS-A |
| Q-054 | D3 |  | keine Code-Arbeit: keine (Sicherung bis Lohnabschluss 2026 behalten) | a) La garder (lecture seule) au moins jusqu'à la clôture de paie 2026 | Entscheid | **ORGANISATION** | Deploy merkt die Aufbewahrung vor |  |
| Q-055 | D4 | LOS-L1 | Code LN: signierte Version einfrieren, Folge-LN, Archivieren = Kette | a) Figer la version signée ; nouveaux jours dans un LN de suite ; « Archiver » retire tout | Entscheid | **OFFEN** | ÜBERNAHME 6530730094, noch kein Zweig | K1-QCM-LOS-C |
| Q-056 | D5 | LOS-L1 | Liste betroffener LN, Papier-Neusignatur | a) Liste chiffrée des LN concernés, re-signature papier, PDF de retour comme preuve en att | Entscheid | **OFFEN** | ÜBERNAHME 6530730094, noch kein Zweig | K1-QCM-LOS-C |
| Q-057 | D6 | LOS-L1 | Code: „Digital“ mit klarem Hinweis | a) Laisser « Numérique » avec un message clair, maintenant | Entscheid | **OFFEN** | ÜBERNAHME 6530730094, noch kein Zweig | K1-QCM-LOS-C |
| Q-058 | D7 |  | keine Code-Arbeit: keine (beides je nach Fall) | c) Les deux selon les cas | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-059 | D8 | LOS-Q1 | prüfen: QM-Kontrolle je Besuch | a) Par visite | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-C |
| Q-060 | D9 | LOS-L1 | Code: Foto statt PDF beim LN-Versand | a) Oui | Entscheid | **OFFEN** | ÜBERNAHME 6530730094, noch kein Zweig | K1-QCM-LOS-C |
| Q-061 | D10 |  | keine Code-Arbeit: keine (vorerst akzeptieren) | a) Accepter pour l'instant, contrôle plus strict en lot séparé plus tard | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-062 | D11 | LOS-D2 | Datenlauf Kasten-Notizen Wochenwechsel | a) Oui, avec sauvegarde, essai et comptage avant/après | Entscheid | **OFFEN** | Verteilung 6530666261; nur Skript/Vorschau/Sicherung, Lauf durch Deploy | K1-QCM-LOS-A |
| Q-063 | D12 | LOS-D2 | Datenlauf: nur leere Zeilen kopieren | a) Seulement les lignes vides, avec essai | Entscheid | **OFFEN** | Verteilung 6530666261; nur Skript/Vorschau/Sicherung, Lauf durch Deploy | K1-QCM-LOS-A |
| Q-064 | D13 | LOS-D2 | Datenlauf Identität stufenweise | a) Oui, par étapes | Entscheid | **OFFEN** | Verteilung 6530666261; nur Skript/Vorschau/Sicherung, Lauf durch Deploy | K1-QCM-LOS-A |
| Q-065 | D14 | LOS-D1 | Zählliste ohne Namen, Handkorrektur | a) Liste chiffrée pour vous (sans noms), puis correction à la main | Entscheid | **OFFEN** | Verteilung 6530666261; nur Skript/Vorschau/Sicherung, Lauf durch Deploy | K1-QCM-LOS-B |
| Q-066 | D15 | LOS-D1 | Datenlauf: Testkonten in Prod löschen | a) Supprimer après sauvegarde et aperçu de la liste | Entscheid | **OFFEN** | Verteilung 6530666261; nur Skript/Vorschau/Sicherung, Lauf durch Deploy | K1-QCM-LOS-B |
| Q-067 | E1 | LOS-N1 | Server-Regel Glocken (MA nur an Dispo/sich) | a) Salarié seulement vers la Dispo et vers lui-même ; pas d'écrasement entre expéditeurs | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-A |
| Q-068 | E2 | LOS-N1 | Code + Migration: Server-Glocken entfernen | a) L'app seule, et retirer les anciennes cloches du serveur | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-A |
| Q-069 | E3 | LOS-N1 | Job: Info nach 30 T archivieren, kritisch nach 7 T hoch | a) Archiver les infos après 30 jours, faire remonter les alertes critiques après 7 jours | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-A |
| Q-070 | E4 | LOS-Q1 | Code: QM-Arbeitsliste Abweichungen | a) Oui | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-C |
| Q-071 | E5 |  | Hotfix 3 Ziele alle Abteilungen | a) Oui, TL inclus, l'écran indique « sans Direction/Admin » ; écran de réponse salarié plu | Entscheid | **ZWEIG** | `fix/ziele-alle-abteilungen` `9c738092d` wartet (nur K4) | K1 |
| Q-072 | E6 |  | keine Code-Arbeit: keine (Frage behalten) | a) La garder | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-073 | F2 | LOS-S1 | Schalter TOUT-2 im nächsten Train | a) Oui, dans le prochain train après contrôle | Entscheid | **ZWEIG** | `fix/tout-feinschliff` `00a5bad51`, beide Urteile fehlen (RENDU 6529448442) | K3-TOUT-2; Prüfer 2 Konten |
| Q-074 | F4 | LOS-M2 | Code MA-App leicht (nach Spinner-Fix) | a) Oui, après la correction « l'app tourne sans fin » et un essai | Entscheid | **OFFEN** | ÜBERNAHME 6530891944; F4 erst nach Spinner-Fix | K3-QCM-1 |
| Q-075 | F5 |  | keine Code-Arbeit: keine (verschoben, messen) | c) Reporter, mesurer après les autres travaux, puis redécider | Entscheid | **ORGANISATION** | verschoben: messen, dann neu entscheiden |  |
| Q-076 | F6 | LOS-T1 | Code Perf: 15 Schirme erst beim Öffnen | a) Oui aux deux | Entscheid | **OFFEN** | ÜBERNAHME 6530852747 | K3-QCM-2 |
| Q-077 | F7 | LOS-S2 | Betrieb: tägliche Zählerlesung Prod | a) Oui, chaque jour | Entscheid | **ZWEIG** | `feat/qcm-los-s2` `86bd720b6`, RENDU 6529628991 (nur Beleg/Runbook), beide Urteile fehlen; Schalter beim Deploy | K1-QCM-LOS-B |
| Q-078 | F8 | LOS-T1 | Repo: Prod-Sicherungen entfernen, Kopie außerhalb | a) Les retirer des fichiers actuels, avec une copie hors du dépôt | Entscheid | **OFFEN** | ÜBERNAHME 6530852747 | K3-QCM-2 |
| Q-079 | F9 | LOS-T1 | Code: Demo-Modus sperren | a) Bloquer son activation tant qu'un module lit le nouveau stockage, puis le limiter à l'a | Entscheid | **OFFEN** | ÜBERNAHME 6530852747 | K3-QCM-2 |
| Q-080 | F10 | LOS-T1 | Code: Reload nur im Leerlauf | a) Seulement quand l'app n'est pas utilisée | Entscheid | **OFFEN** | ÜBERNAHME 6530852747 | K3-QCM-2 |
| Q-081 | F11 | LOS-S2 | Migration Domänen → Tabellen | a) Passage aux tables domaine par domaine, avec procédure, contrôle et sauvegarde | Entscheid | **ZWEIG** | `feat/qcm-los-s2` `86bd720b6`, RENDU 6529628991 (nur Beleg/Runbook), beide Urteile fehlen; Schalter beim Deploy | K1-QCM-LOS-B |
| Q-082 | F12 | LOS-S2 | 3 Schalter (Sendewarteschlange, Chat-Bilanz, Schreibquittung) | a) Oui, chacun après son test, avec retour arrière | Entscheid | **ZWEIG** | `feat/qcm-los-s2` `86bd720b6`, RENDU 6529628991 (nur Beleg/Runbook), beide Urteile fehlen; Schalter beim Deploy | K1-QCM-LOS-B |
| Q-083 | F13 | LOS-S2 | Dateien → eigener Speicher | a) Oui, après contrôle et sauvegarde, avec retour arrière | Entscheid | **ZWEIG** | `feat/qcm-los-s2` `86bd720b6`, RENDU 6529628991 (nur Beleg/Runbook), beide Urteile fehlen; Schalter beim Deploy | K1-QCM-LOS-B |
| Q-084 | F14 | LOS-S1 | Deploy: zwei Server-Funktionen | a) Oui | Entscheid | **OFFEN** | RENDU 6529448442: ENTSCHIEDEN, Deploy nimmt die 2 Funktionen aus seiner Vorlage | Deploy |
| Q-085 | F15 | LOS-P1 | Code: Option „Start auf Plan“ im Profil EL | a) Oui, en option dans son profil (désactivée par défaut) | Entscheid | **OFFEN** | ÜBERNAHME 6530854876 | K3-QCM-2 |
| Q-086 | HF.1 | LOS-S1 | Deploy: Serverregel Signaturen im nächsten grünen Train | a) Oui, avec le correctif dans le prochain train vert | Entscheid | **IM TRAIN** | `7a2a4873d` (r363.2m); Migration 099500 | Deploy (r363.2m) |
| Q-087 | HF.2 |  | Inhaber prüft nach Livegang | a) Oui, je vérifie et je confirme | Entscheid | **ZWEIG** | `fix/material-rueckgabe` `946d272f4` (NOTFALL 14) wartet; danach prüft der Inhaber | K1 · nichts zu tun |
| Q-088 | HF.3 |  | Inhaber: erledigt | a) Oui, c'est fait / je le fais faire | Entscheid | **ORGANISATION** | Inhaber: erledigt / lässt erledigen |  |
| Q-089 | U1 |  | Übertrag vollständig, Verfall 31.03. | a) Oui, report complet automatique · Notiz | Entscheid | **ZWEIG** | `fix/k1-urlaub-jahreswechsel` `b621430c6`: FEHLER 17 | K1-URLAUB-JAHR |
| Q-090 | U2 |  | Verfall erst nach Warnung je Konto | a) Oui : avertissement par compte, l'expiration ne vaut qu'après avertissement | Entscheid | **ZWEIG** | `fix/k1-urlaub-jahreswechsel` `b621430c6`: FEHLER 17 | K1-URLAUB-JAHR |
| Q-091 | U3 |  | Übertrag zuerst verbrauchen | a) Oui, le report d'abord | Entscheid | **ZWEIG** | `fix/k1-urlaub-jahreswechsel` `b621430c6`: FEHLER 17 | K1-URLAUB-JAHR |
| Q-092 | Z2 |  | keine Code-Arbeit: keine (wie heute) | a) Tout reporter (comme aujourd'hui) | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-093 | Z3 |  | keine Code-Arbeit: keine (wie heute) | a) Toujours entier (comme aujourd'hui) | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-094 | Z4 |  | keine Code-Arbeit: keine (wie heute) | a) Non, seulement la récupération (comme aujourd'hui) | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-095 | Z6 | LOS-B2 | Code: Monatslohn, eigenes Los | a) Oui, lot séparé | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-096 | ABW.1 | LOS-U1 | Code: Spalte Resturlaub (nur mit Leserecht) | a) Oui, seulement pour ceux qui ont déjà le droit de lire les comptes de congés | Entscheid | **OFFEN** | in Arbeit: `feat/qcm-los-u1` WIP, ÜBERNAHME 6530288876, kein RENDU | K1-QCM-LOS-A |
| Q-097 | ABW.2 |  | keine Code-Arbeit: keine | a) Laisser (l'export montre ce que l'écran montre) | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-098 | ABW.3 | LOS-U1 | Code: Krankheit in Kalendertagen | a) Oui, jours calendaires pour la maladie | Entscheid | **OFFEN** | in Arbeit: `feat/qcm-los-u1` WIP, ÜBERNAHME 6530288876, kein RENDU | K1-QCM-LOS-A |
| Q-099 | ABW.4 | LOS-U1 | Code: Korrektur „genommen“ nach Jahreswechsel-Los | a) Oui, après le lot « passage d'année » ; les valeurs actuelles restent comme départ | Entscheid | **OFFEN** | in Arbeit: `feat/qcm-los-u1` WIP, ÜBERNAHME 6530288876, kein RENDU | K1-QCM-LOS-A |
| Q-100 | ABW.5 |  | keine Code-Arbeit: keine | a) Non, ne rien réécrire ; un enregistrement de la fiche suffit si besoin | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-101 | W1D.1 | LOS-B2 | Server: Überlappungen ablehnen | a) Refuser au serveur | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-102 | W1D.2 |  | keine Code-Arbeit: keine (10 h / 12 h) | a) Garder 10 h / 12 h | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-103 | W1D.3 | LOS-B2 | Code: Warnung Baustelle am selben Tag (Folge-Los) | a) Oui, dans un lot suivant | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-104 | KL.1 | LOS-DOC1 | Doku „master“-Rolle im Lohnbuch | a) Garder et documenter | Entscheid | **ZWEIG** | `feat/qcm-los-doc1` `cfe9cf8a0`, RENDU 6531058090, Urteile fehlen | K1-QCM-DOC |
| Q-105 | W2E.1 |  | keine Code-Arbeit: keine | a) Garder : salariés validés, chantier seulement | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-106 | B8.b |  | Zählung Prod lesend, dann Entscheid | a) Compter d'abord en production (lecture seule), puis décider | Entscheid | **ZWEIG** | `feat/funktion-helfer-standard` Delta `1e34fd719` wartet; Grundstand `d0db62440` (r363.3m) | K1-QCM-B |
| Q-107 | B8.c |  | Delta „nein“ | c) Non (abweichend) | Entscheid | **ZWEIG** | `feat/funktion-helfer-standard` Delta `1e34fd719` wartet; Grundstand `d0db62440` (r363.3m) | K1-QCM-B |
| Q-108 | W1I.1 |  | 12 Wochen | a) 12 semaines | Entscheid | **IM TRAIN** | `7f76fd421` (r363.3m @99a552090) | K1 |
| Q-109 | W1I.2 |  | ohne laufende Woche | a) Oui, sans la semaine en cours (jusqu'au calcul par jour) | Entscheid | **IM TRAIN** | `7f76fd421` (r363.3m @99a552090) | K1 |
| Q-110 | W1I.3 | LOS-M1 | Code: MA sieht eigene Bürotage (nur Datum) | a) Oui, seulement ses propres jours, date seulement | Entscheid | **OFFEN** | ÜBERNAHME 6530885452 | K3-QCM-1 |
| Q-111 | W1I.4 | LOS-B2 | Code: Büro-MA nur Werktage (Notiz) | a) Garder votre décision du 27.10 pour l'instant · Notiz | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-112 | W1I.5 | LOS-B1 | Code: Schulungstage gutschreiben, wenn bezahlt | a) Oui, si la formation est du temps de travail payé | Entscheid | **OFFEN** | in Arbeit: `feat/qcm-los-b1` WIP, ÜBERNAHME 6529976050, kein RENDU | K1-QCM-LOS-A |
| Q-113 | C1.f |  | behalten (Teil C1) | a) Garder aussi ces changements (même choix que C1.a « garder ») | Entscheid | **ZWEIG** | `fix/rechte-zurueck-27-10` `26a405648`, wartet auf zweites Konto (ZUORDNUNG-106) | K1-RECHTE-27 |
| Q-114 | C2.b |  | keine Code-Arbeit: keine (behalten) | a) Garder pour les deux | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-115 | A5.b | LOS-A2 | Recht: Nachtrag stornieren statt löschen (⚠ retrait) | a) Remplacer la suppression par une annulation tracée (⚠ retrait de la suppression) | Entscheid | **OFFEN** | in Arbeit: `feat/qcm-los-a2` WIP, ÜBERNAHME 6529657753, kein RENDU | K1-QCM-LOS-B |
| Q-116 | R1 | LOS-R2 | Rechte Lohnsätze lesen/schreiben, ohne QM (⚠ retrait) | a) Oui : lecture et saisie par des droits propres, donnés à ceux qui les ont aujourd'hui s | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-A |
| Q-117 | S1 | LOS-R4 | MA-Schutz nach Kontotyp, MA-Rechte einstellbar | a) Oui : protection selon le type de compte, droits salarié réglables, tests adaptés et re | Entscheid | **ZWEIG** | `fix/ma-schutz-mitarbeiter` `9e13ac910`, RENDU 6530532828, Urteile fehlen (K1-PRÜFER-Q nimmt 6531035740) | K1-MA-SCHUTZ |
| Q-118 | S1.b | LOS-R4 | Spalte „Mitarbeiter“ sperren (außer Sakra) | a) Oui, en plus de S1, sauf pour les droits prévus pour les salariés (ex. Sakra) | Entscheid | **ZWEIG** | `fix/ma-schutz-mitarbeiter` `9e13ac910`, RENDU 6530532828, Urteile fehlen (K1-PRÜFER-Q nimmt 6531035740) | K1-MA-SCHUTZ |
| Q-119 | S2 |  | Sakra ändert LN: Freigabe bleibt, LN-Mgmt informiert | a) Non, elle reste ; le LN-Management est prévenu | Entscheid | **ZWEIG** | `feat/sakra-ln-aendern` `f69c47201`: FEHLER 19 | K1-PRÜFER-F |
| Q-120 | S3 |  | keine Code-Arbeit: keine (enge Regel) | a) Laisser (règle étroite) | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-121 | K05.22 |  | TL verliert Plan-Schreiben am Server (⚠ retrait) | b) Retirer l'écriture du plan au chef d'équipe (⚠ retrait) (abweichend) | Entscheid | **ZWEIG** | `fix/cockpit-k4-k05-plan-schreiben` `332ce2760`, wartet auf zweites Konto | K1-RECHTE-27 |
| Q-122 | W1K.3 | LOS-P1 | Code: „wer plant gerade“ für Leseprofile | a) Rendre l'indication aux profils en lecture seule | Entscheid | **OFFEN** | ÜBERNAHME 6530854876 | K3-QCM-2 |
| Q-123 | W1K.1 |  | keine Code-Arbeit: keine | a) Laisser jusqu'au calcul côté serveur | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-124 | FP.1 | LOS-F1 | Recht: Fahrer liest ADAC-Karte und Versicherung | a) Oui, lecture seule, ces deux types de documents seulement | Entscheid | **OFFEN** | ÜBERNAHME 6530844990 | K3-QCM-3 |
| Q-125 | REP.6 |  | keine Code-Arbeit: keine | a) Laisser (règle actuelle) | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-126 | W1M.1 |  | keine Code-Arbeit: keine | a) Garder la relecture | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-127 | D1.b | LOS-D1 | Datenlauf: Dubletten in den Papierkorb | a) Mettre le doublon à la corbeille (avec sauvegarde, réversible) ; pour les doublons avec | Entscheid | **OFFEN** | Verteilung 6530666261; nur Skript/Vorschau/Sicherung, Lauf durch Deploy | K1-QCM-LOS-B |
| Q-128 | QR.1 |  | keine Code-Arbeit: keine | a) Garder le refus (décision précédente) | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-129 | MAT.1 |  | keine Code-Arbeit: keine | a) Garder la validation par le magasin | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-130 | MAT.2 |  | keine Code-Arbeit: keine | a) Garder (sans les quantités en attente) | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-131 | PK.1 | LOS-P1 | Code: Liste der Ersatzleute | a) Oui, seulement la liste des remplaçants ; le reste comme votre décision | Entscheid | **OFFEN** | ÜBERNAHME 6530854876 | K3-QCM-2 |
| Q-132 | PK.2 | LOS-P1 | Migration: Dispo-Nachrichten in Tabelle | a) Passer à une table d'abord, sans effacer | Entscheid | **OFFEN** | ÜBERNAHME 6530854876 | K3-QCM-2 |
| Q-133 | KAS.1 |  | Code: „Kasten leeren“ als 2. Wahl | a) Oui, comme deuxième choix dans le message de refus | Entscheid | **IM TRAIN** | `b5b8635ac` (r363.3m) | K1 |
| Q-134 | FG.1 |  | keine Code-Arbeit: keine (jetzt nicht) | a) Pas maintenant (les trajets à la main sont déjà visibles et sonnent) | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-135 | REP.1 | LOS-F1 | Code: TÜV abgelaufen sperrt Zuweisung | a) Oui, après adaptation des données de test | Entscheid | **OFFEN** | ÜBERNAHME 6530844990 | K3-QCM-3 |
| Q-136 | REP.2 |  | Server: Reparatur-Freigabe | a) Oui, lot séparé | Entscheid | **ZWEIG** | `fix/k3-reparatur-freigabe` `adbc7bd38`: FEHLER 7 | K1-BAU-FEHLER |
| Q-137 | REP.4 | LOS-F1 | Code: Datum höchstens heute + 5 J | a) Au plus aujourd'hui + 5 ans | Entscheid | **OFFEN** | ÜBERNAHME 6530844990 | K3-QCM-3 |
| Q-138 | REP.5 | LOS-F1 | Code: eine Alarmskala 60/30/7 | a) Oui, une seule échelle 60/30/7 | Entscheid | **OFFEN** | ÜBERNAHME 6530844990 | K3-QCM-3 |
| Q-139 | E4.b | LOS-Q1 | Glocke QM je neue Abweichung | a) Oui, règle propre | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-C |
| Q-140 | N1 | LOS-N2 | Glocke Notfall auch an Sakra | a) Oui, lot séparé | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-C |
| Q-141 | N2 |  | keine Code-Arbeit: keine | a) Laisser ; vous pouvez rendre le droit à l'écran Droits | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-142 | N3 | LOS-M1 | Code: Abwesenheit → künftige Einsätze „abgelehnt“ | a) Oui pour les missions futures ; le jour même reste un message | Entscheid | **OFFEN** | ÜBERNAHME 6530885452 | K3-QCM-1 |
| Q-143 | W1K.2 | LOS-N2 | Server-Job: Glocken ohne offenen Browser | a) Oui, tâche serveur (1–2 jours de travail) | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-C |
| Q-144 | ABW.6 | LOS-N2 | Glocken der Anträge nach Rechte-Schirm | a) Oui, lot suivant pour tous les types | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-C |
| Q-145 | FP.2 | LOS-F1 | Glocke Fuhrpark auch an Protokoll-Halter | a) Oui | Entscheid | **OFFEN** | ÜBERNAHME 6530844990 | K3-QCM-3 |
| Q-146 | O1 |  | MA sendet eigene AU | a) Oui, pour sa propre absence seulement | Entscheid | **ZWEIG** | `fix/k3-ma-antraege` `3e34f607a`, wartet auf Urteil | K1-PRÜFER-E |
| Q-147 | O2 |  | keine Code-Arbeit: keine | a) Non, garder retour réseau + bouton | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-148 | O3 | LOS-M2 | Code: Schutz veralteter Offline-Eingaben | a) Oui, lot suivant | Entscheid | **OFFEN** | ÜBERNAHME 6530891944; F4 erst nach Spinner-Fix | K3-QCM-1 |
| Q-149 | L1 | LOS-R4 | Code: Text „kein Leserecht“ | a) L'app affiche « pas de droit de lecture » | Entscheid | **ZWEIG** | `fix/ma-schutz-mitarbeiter` `9e13ac910`, RENDU 6530532828, Urteile fehlen (K1-PRÜFER-Q nimmt 6531035740) | K1-MA-SCHUTZ |
| Q-150 | MSP.1 | LOS-M2 | Code Perf: MA-App Start 5 s | a) Oui, lot séparé avec l'équipe démarrage | Entscheid | **OFFEN** | ÜBERNAHME 6530891944; F4 erst nach Spinner-Fix | K3-QCM-1 |
| Q-151 | MSP.2 |  | keine Code-Arbeit: keine | a) Ne rien faire (téléphones à l'heure allemande) | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-152 | MSP.3 |  | Code: Offline-Start auch auf Plan | a) Oui, après le correctif « spinner » | Entscheid | **ZWEIG** | `fix/k1-offline-plan` `cc278c65e`: FEHLER 16, ein GRÜN 6531015830 | K1-OFFLINE |
| Q-153 | MSP.4 |  | keine Code-Arbeit: keine | a) Non, seulement le profil Salarié | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-154 | MSP.5 |  | keine Code-Arbeit: keine | a) Non, garder lundi → dimanche | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-155 | MSK.A | LOS-M2 | Code: „Heute“ + nächster Einsatz | a) Oui, après F4 et le correctif « téléphone partagé » | Entscheid | **OFFEN** | ÜBERNAHME 6530891944; F4 erst nach Spinner-Fix | K3-QCM-1 |
| Q-156 | MSK.C |  | keine Code-Arbeit: keine | a) Laisser | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-157 | MAT.3 |  | Inhaber lässt iPhone-QR testen | a) Oui, je fais faire le test | Entscheid | **ORGANISATION** | Inhaber lässt den iPhone-Test machen |  |
| Q-158 | F8.b |  | später | a) Oui, plus tard | Entscheid | **OFFEN** | „plus tard“, kein Los | kein Los → Vorschlag K1-QCM-LOS-B (nach LOS-T1/F8) |
| Q-159 | F11.b | LOS-S2 | Lese-Umschaltungen der Reihe nach | a) Oui, cet ordre, chacune avec son accord et son retour arrière | Entscheid | **ZWEIG** | `feat/qcm-los-s2` `86bd720b6`, RENDU 6529628991 (nur Beleg/Runbook), beide Urteile fehlen; Schalter beim Deploy | K1-QCM-LOS-B |
| Q-160 | F12.b |  | Migrationskopien aufräumen (nach Prod-Version) | a) Dans la version qui suit la mise en service en production | Entscheid | **OFFEN** | in der Version nach der Inbetriebnahme, kein Los | kein Los → Vorschlag K1-QCM-LOS-B (Runbook LOS-S2) |
| Q-161 | F12.c | LOS-S2 | Sendewarteschlange Gerät für Gerät | a) Oui, 2–3 postes du bureau d'abord | Entscheid | **ZWEIG** | `feat/qcm-los-s2` `86bd720b6`, RENDU 6529628991 (nur Beleg/Runbook), beide Urteile fehlen; Schalter beim Deploy | K1-QCM-LOS-B |
| Q-162 | SF.1 | LOS-B2 | Code: Sammelhistorie (nach nächster Version) | a) Oui, lot séparé après la prochaine version | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-163 | P1 |  | Testregel für Schirm-Spieler | a) Oui, écritures de test et chantier de test sur le serveur de test seulement | Entscheid | **ORGANISATION** | Testregel für die Schirm-Spieler |  |
| Q-164 | K0304.11b | LOS-A1 | Code: Befund/Aufgabe im abgeschlossenen Monat | a) Autoriser constat et tâche dans un mois clos, sans toucher aux chiffres du mois | Entscheid | **ZWEIG** | `feat/qcm-los-a1` `3074351c0`, RENDU 6530254599, beide Urteile fehlen | K1-QCM-LOS-A |
| Q-165 | K05.23 | LOS-DOC1 | Text Beschreibung | a) Aucun : corriger la description, les droits viennent seulement du profil | Entscheid | **ZWEIG** | `feat/qcm-los-doc1` `cfe9cf8a0`, RENDU 6531058090, Urteile fehlen | K1-QCM-DOC |
| Q-166 | K05.4b | LOS-R3 | Migration: Rolle „planer“ standardmäßig aus (⚠ retrait) | a) Le désactiver par défaut et le documenter, sans toucher aux profils existants (⚠ retrai | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-167 | K24.8 | LOS-DOC1 | Text Beschreibung | a) Allemand seul, corriger la description | Entscheid | **ZWEIG** | `feat/qcm-los-doc1` `cfe9cf8a0`, RENDU 6531058090, Urteile fehlen | K1-QCM-DOC |
| Q-168 | K07.12 | LOS-P1 | Code: offen = Orange | a) Orange, comme la description | Entscheid | **OFFEN** | ÜBERNAHME 6530854876 | K3-QCM-2 |
| Q-169 | K08.18b |  | wie jetzt „noch nicht erfasst“ | a) « noch nicht erfasst » (comme maintenant), texte combiné plus tard | Entscheid | **IM TRAIN** | `b99faba8c` (r363.3m @99a552090) | K1 |
| Q-170 | K08.7/8/10/13 |  | Schirm-Test 02.11 morgens | a) Oui, le 02.11 au matin | Entscheid | **OFFEN** | Termin 02.11 morgens (Schirm) | kein Los → Vorschlag K3-SCHIRM-1 |
| Q-171 | K09.15b | LOS-PA1 | Recht: Name/Notiz med. Dokument verbergen (⚠ retrait) | a) Masquer nom et note médicaux pour les profils sans droit santé (⚠ retrait de vue) | Entscheid | **OFFEN** | ÜBERNAHME 6530848120 | K3-QCM-3 |
| Q-172 | K09.19 | LOS-PA1 | Text nach Serverregel | a) Corriger le texte selon la règle du serveur, sans toucher aux droits | Entscheid | **OFFEN** | ÜBERNAHME 6530848120 | K3-QCM-3 |
| Q-173 | K09.8b | LOS-PA1 | Datenlauf: Scheine „je Funktion“ | a) Les remettre « par fonction » (obligatoire décoché), avec sauvegarde, en test puis en p | Entscheid | **OFFEN** | ÜBERNAHME 6530848120 | K3-QCM-3 |
| Q-174 | K10.12b | LOS-L2 | Code: keine 2. Annahme | a) Non, l'acceptation du tableau suffit et la boîte la reprend | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-C |
| Q-175 | K10.16b | LOS-L2 | Code: neue Freigabe bei Änderung | a) Non, nouvelle validation dès qu'un contenu validé change | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-C |
| Q-176 | K10.3b | LOS-L2 | Code: „Annehmen“ grau ohne Zuordnung | a) Non, griser « Accepter » tant que le rattachement manque | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-C |
| Q-177 | K10.4b | LOS-L2 | Code: „Prüfen“ | a) Oui, « Vérifier » | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-C |
| Q-178 | K10.6b | LOS-L2 | Code + Recht: MA signiert erst nach Freigabe (⚠ retrait) | a) Seulement après validation, comme la description (⚠ retrait de la signature en brouillo | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-C |
| Q-179 | K11.15 | LOS-DOC1 | Text Schirm + Beschreibung (KI bleibt) | a) Garder l'IA et corriger la phrase d'écran et la description | Entscheid | **ZWEIG** | `feat/qcm-los-doc1` `cfe9cf8a0`, RENDU 6531058090, Urteile fehlen | K1-QCM-DOC |
| Q-180 | K12.11/K12.12 |  | Schirm-Test mit einem Aushang | a) Oui, une seule affiche, visée au seul groupe de test si possible | Entscheid | **OFFEN** | Schirm-Test K12, eine Anzeige an die Testgruppe | kein Los → Vorschlag K3-SCHIRM-1 |
| Q-181 | K12.8b | LOS-T1 | Job: Papierkorb-Purge 30 T + Admin-Knopf | a) Purge quotidienne après 30 jours (avec sauvegarde) et bouton « Supprimer définitivement | Entscheid | **OFFEN** | ÜBERNAHME 6530852747 | K3-QCM-2 |
| Q-182 | K15.2b | LOS-F1 | Code: Übernahme „Werkstatt/stillgelegt“ ablehnen (⚠ retrait) | a) Refuser la prise en charge, comme pour le covoiturage (⚠ retrait) | Entscheid | **OFFEN** | ÜBERNAHME 6530844990 | K3-QCM-3 |
| Q-183 | K16.3b | LOS-DOC1 | Text Beschreibung | a) Oui, corriger la description ; pas de formulaire salarié | Entscheid | **ZWEIG** | `feat/qcm-los-doc1` `cfe9cf8a0`, RENDU 6531058090, Urteile fehlen | K1-QCM-DOC |
| Q-184 | K17.8 | LOS-A2 | Code: Unterkunft je Nacht/Woche → Monatskosten | a) Oui, convertir en coût mensuel selon le cycle | Entscheid | **OFFEN** | in Arbeit: `feat/qcm-los-a2` WIP, ÜBERNAHME 6529657753, kein RENDU | K1-QCM-LOS-B |
| Q-185 | K18.25 | LOS-B2 | Code: feste Zeile unter Summe und Export-Kopf | a) Oui, une ligne fixe sous le total et dans l'en-tête de l'export | Entscheid | **OFFEN** | Verteilung 6530666261, noch nicht begonnen | K1-QCM-LOS-B |
| Q-186 | K19.8b |  | keine Code-Arbeit: keine (möglich, nicht Pflicht, prüfen) | a) Possible, pas obligatoire | Entscheid | **IN PROD** | Bestand, keine Änderung verlangt (Stand `3dad955a1`) |  |
| Q-187 | K20.15 | LOS-G1 | Code: Frist Pflicht | a) Échéance obligatoire, effet attendu facultatif | Entscheid | **OFFEN** | ÜBERNAHME 6530801974 | K4-QCM-1 |
| Q-188 | K21.17 | LOS-G1 | Code: RE-Nummer Pflicht | a) Numéro de facture obligatoire, encaissement facultatif | Entscheid | **OFFEN** | ÜBERNAHME 6530801974 | K4-QCM-1 |
| Q-189 | K21.13 | LOS-G1 | Code: Anhang + Link Einsätze/LN | a) Oui, pièce jointe et lien missions/LN | Entscheid | **OFFEN** | ÜBERNAHME 6530801974 | K4-QCM-1 |
| Q-190 | K23.13b | LOS-G1 | Code: Kachelzahlen automatisch anhängen | a) Les chiffres de la tuile du service joints automatiquement, sans saisie | Entscheid | **OFFEN** | ÜBERNAHME 6530801974 | K4-QCM-1 |
| Q-191 | K23.7 | LOS-G1 | Code: 3× in 4 Wochen → Aufgabe TL | a) Même fait 3 fois en 4 semaines → une tâche au chef d'équipe « problème d'organisation à | Entscheid | **OFFEN** | ÜBERNAHME 6530801974 | K4-QCM-1 |
| Q-192 | K23.9 | LOS-G1 | Code: Frist Pflicht für fremde Abteilung | a) Obligatoire pour une tâche donnée à un autre service, facultative pour ses propres tâch | Entscheid | **OFFEN** | ÜBERNAHME 6530801974 | K4-QCM-1 |
| Q-193 | K25.6 | LOS-DOC1 | Text Beschreibung | a) Corriger la description | Entscheid | **ZWEIG** | `feat/qcm-los-doc1` `cfe9cf8a0`, RENDU 6531058090, Urteile fehlen | K1-QCM-DOC |
| Q-194 | K26.7d | LOS-NB1 | Recht: nur Zusammenfassung (⚠ retrait) | a) Non : leur donner seulement un résumé sans détail par personne (⚠ retrait de vue) | Entscheid | **OFFEN** | Verteilung 6530666261/6530696303 | K4-QCM-1 |
| Q-195 | K26.7e | LOS-PA1 | Recht Notfallkontakt nach K09.19 (⚠ retrait) | a) Non : le limiter à la liste retenue en K09.19 (⚠ retrait) | Entscheid | **OFFEN** | ÜBERNAHME 6530848120 | K3-QCM-3 |
| Q-196 | K27.15b | LOS-NB1 | Server rechnet, Schema nicht an MA-App | a) Calculer au serveur et ne plus envoyer le barème | Entscheid | **OFFEN** | Verteilung 6530666261/6530696303 | K4-QCM-1 |
| Q-197 | K27.3b | LOS-NB1 | Text Beschreibung | a) Garder le bouton et corriger la description | Entscheid | **OFFEN** | Verteilung 6530666261/6530696303 | K4-QCM-1 |
| Q-198 | K27.4b | LOS-NB1 | Code: Krankheit/Firmenstorno zählen nicht | a) Non pour la maladie et l'annulation par l'entreprise ; remplacement à décider | Entscheid | **OFFEN** | Verteilung 6530666261/6530696303 | K4-QCM-1 |
| Q-199 | K27.6b | LOS-NB1 | Server-Prüfung Notenkorrektur | a) Non, vérifier aussi au serveur | Entscheid | **OFFEN** | Verteilung 6530666261/6530696303 | K4-QCM-1 |
| Q-200 | K30.13 | LOS-DOC2 | Glossar | a) Élargir le glossaire | Entscheid | **OFFEN** | kein Zweig | K1 (6530696303), ohne benannten Agenten → Vorschlag K1-QCM-DOC |
| Q-201 | K30.15 | LOS-DOC2 | Glossar | a) Oui, compléter le glossaire | Entscheid | **OFFEN** | kein Zweig | K1 (6530696303), ohne benannten Agenten → Vorschlag K1-QCM-DOC |
| Q-202 | K30.2 | LOS-DOC2 | Glossar | a) Corriger le glossaire | Entscheid | **OFFEN** | kein Zweig | K1 (6530696303), ohne benannten Agenten → Vorschlag K1-QCM-DOC |
| Q-203 | K30.8 | LOS-DOC2 | Glossar | a) Garder les mots de l'écran et adapter le glossaire | Entscheid | **OFFEN** | kein Zweig | K1 (6530696303), ohne benannten Agenten → Vorschlag K1-QCM-DOC |
| Q-204 | L2 | LOS-A1 | Code: Statistik-Seite mit Warnband | b) La page avec un bandeau d'avertissement | Entscheid | **ZWEIG** | `feat/qcm-los-a1` `3074351c0`, RENDU 6530254599, beide Urteile fehlen | K1-QCM-LOS-A |
| Q-205 | L3 | LOS-T1 | Code: Band schweigt bei doppelter Störung | a) Oui, le bandeau se tait | Entscheid | **OFFEN** | ÜBERNAHME 6530852747 | K3-QCM-2 |

## C. Hinweise

- **Bilder ohne auswertbaren Text:** 28.10 01:16Z, 29.10 23:12Z („qu'en est-il ?“), 30.10 12:05Z, 30.10 17:10Z (Modell-Frage). Weitere Bilder sind bei den Punkten vermerkt (Unterkunft-Suche, CSS, Scrollen, Meldung „warten“, Kosten-Inventar, Zeiterfassung).
- **Ohne erkennbaren Bezug:** 27.10 17:23Z „1) on doit pouvoir choisir 2) oui“. Der Zusammenhang ist aus dem Chat nicht sicher abzuleiten; nicht als eigener Punkt gezählt.
- **Zurückgenommen:** 27.10 20:30Z „Oktober darf nicht abgeschlossen sein“, gleich danach „non laisse, c'est une erreur de ma part“. Nicht gezählt.
- **Reine Fragen** nach Stand, Uhrzeit oder Plan sind nicht gezählt, wenn sie nichts verlangen.
- **Lücke im Inventar:** Das Deploy-Inventar 6530209903 und ZUORDNUNG-106 erfassen nur `fix/*` und `feat/*`. `perf/kraftstoff` `ad2242f60` und `perf/k3-ma-schale` `85525ccf1` (beide 30.10) stehen deshalb nirgends; `fix/abwesenheit-wirkung` `58030daed` ist älter als der 29.10. Bitte K1-RETTUNG und K3-ZUORDNUNG.
- QCM-VERTEILUNG zählt 205 ID-Zeilen, der Kopf der Antwortdatei 206 Fragen (Sammelzeilen wie K08.7/8/10/13 zählen als eine).
