# K4 · Kapitel 05 „Rollen, Zuständigkeiten und Rechte“: Prüfkatalog (Phase A)

**Quelle:** `docs/COCKPIT-TEST/beschreibung.txt`, Zeilen 205–262 (Stand 29.10.2026).
**Basis:** Prod-Kopf `ad11ace5f`.
**Bänke:**
- `src/__tests__/cockpit/k4-k05-rechte-pglite.test.js` (PGlite mit allen Migrationen)
- `src/__tests__/cockpit/k4-k05-rechte-client.test.js`

**Lesart:**
- GRÜN: Die Bank ist grün und bewacht den Punkt.
- ROT: Die Bank ist als `it.fails` markiert, der Befund ist gefunden.
- FRAGE: Die Beschreibung widerspricht dem Code, oder es ist eine Fachfrage.

| Kxx.n | Aussage (kurz) | Rolle/Profil | Bildschirm | Handlung | Erwartung | Code (Datei:Zeile) | Bank | Ergebnis | Befund | Schirm (390 / Desktop) | Ergebnis Phase B |
|---|---|---|---|---|---|---|---|---|---|---|---|
| K05.1 | Ein persönliches Konto bestimmt den Zugriff. | alle | – (Server) | Recht prüfen | `authorize` liest die Rollen des Kontos aus `profiles`; ein inaktives Konto hat keine Rechte. | `supabase/migrations/20261026200600_a03_rollen_vereinigt.sql:86`, `20261028030000_w4_rechte_einheit.sql:68/104` | pglite K05.1 | GRÜN | – | grün / grün: alle 15 Dispo-Testkonten melden sich an und sehen je ihr eigenes Menü (Beleg menue-*.png) | **GRÜN** |
| K05.2 | Mehrere Profile können zu einem Konto gehören. | z. B. Kraftstoff + Fuhrpark | Profilwahl | mit 2 Profilen anmelden | Die Rechte werden addiert; die Summe trägt nie ein Recht, das keine der Rollen allein hat. | `20261028030000_w4_rechte_einheit.sql:90-97` (rollen_von) | pglite K05.2 | GRÜN | – | blockiert / blockiert: kein Testkonto trägt zwei Profile (keine „Profil wählen“-Seite bei allen 15 Konten) | blockiert (Testbestand) |
| K05.3 | Die Auswahl eines Profils verleiht keine zusätzlichen Rechte (Server). | Fuhrpark, MA | – (Server) | Jeton mit fremdem `user_role`/`drole`/`welt` | `authorize` bleibt `false`. | `rollen_von` liest nur `profiles` | pglite K05.3 | GRÜN | – | n/a / n/a: Server-Punkt (gefälschtes Jeton), am Schirm nicht spielbar; Bank deckt | n/a (Server) |
| K05.3b | Die Auswahl eines Anmelde-Reiters verleiht keine zusätzlichen Rechte (Client). | Mitarbeiter | Anmeldung, Reiter „Disposition“ | anmelden | `kein_dispo`, kein Zugang | `src/lib/profil-laden.js:323` | client K05.3b | GRÜN | – | grün / grün: MA-Konto über Reiter „Disposition“ → „Dieses Konto hat keinen Zugang zur Disposition…“, Formular bleibt, kein Menü | **GRÜN** |
| K05.4 | Mitarbeiter: eigene Einsätze, Bestätigungen, Stunden, Unterlagen, Anträge. | Mitarbeiter | MA-App | – | Rolle ohne Zeile in `role_permissions`; `app_state_ma_sitzung` erkennt die MA-Sitzung. Die Beschreibung verspricht nichts, das eine Zeile bräuchte. | `20261030130300_ext13_ma_sitzung_rollen_einmal.sql:26` | pglite K05.4 | GRÜN | Sicherheitsprüfung (#43 6524686668): kein MA-Versprechen braucht ein `role_permissions`-Recht. | grün / grün: MA-App mit Heute/Plan/Stunden/Chat/Material/Anträge/Profil (siehe K06) | **GRÜN** |
| K05.4b/c | Es gibt 16 Profile. | alle | Profilwahl | – | Genau die 16 Rollen des Clients (`ROLLE_ZU_DROLE`); jede außer MA hat Rechte am Server; die 15 Büro-Profile sind Dispo-Profile. | `src/lib/rechteSpeicher.js:16` | pglite K05.4b, client K05.4c | GRÜN | Am Server gibt es zusätzlich die Alt-Rolle `einsatzplaner` (34 Rechte, u. a. `plan.write`), die kein Profil der Beschreibung ist. Siehe FRAGE F2. | grün / grün: 15 Dispo-Konten + 1 MA-Konto melden sich an; Rechte-Matrix (nur angesehen) führt die Dispo-Profile Administrator … Qualitätsmanagement, kein „Sakra“ | **GRÜN** |
| K05.5 | Einsatzleitung: Woche planen, Schichten besetzen, Ausfälle, Durchführung. | Einsatzleitung | Wochenplan, Durchführung | – | `schreiben.plan`, `schreiben.durchfuehrung`, `schreiben.bestaetigung` | role_permissions | pglite K05.5 | GRÜN | – | grün / grün: Einsatzleitung → Wochenplan (+ Baustelle), Durchführung öffnen sich | **GRÜN** |
| K05.6 | Teamleiter: Koordination, Entscheidungen, Aufgaben, Ziele. | Teamleiter | Koordination, Ziele | – | `schreiben.koordination`, `schreiben.entscheidung`, `schreiben.ziele`, `ansicht.todosall` | role_permissions | pglite K05.6 | GRÜN | – | FRAGE / FRAGE: Koordination, Alle Aufgaben, Ziele öffnen sich; ein Menüpunkt „Entscheidungen“ fehlt dem Teamleiter (Module je Profil: „Schreiben“ ohne „Lesen“) — F3 | **FRAGE** (F3) |
| K05.7 | Geschäftsführung: Gesamtüberblick, Entscheidungen. | GF | Zahlen-Cockpit, Berichte | – | `ansicht.gfcockpit`, `schreiben.entscheidung`, `ansicht.berichte` | role_permissions | pglite K05.7 | GRÜN | – | grün / grün: Geschäftsführung → Zahlen-Cockpit, Berichte, Entscheidungen im Menü; Zahlen-Cockpit öffnet sich | **GRÜN** |
| K05.8 | Verwaltung: Personalakten, Nachweise, Fristen. | Verwaltung | Dokumente | – | `schreiben.verwaltung`, `ansicht.dokumente` | role_permissions | pglite K05.8 | GRÜN | – | grün / grün: Verwaltung → Dokumente & Befähigungen öffnet sich; Stammdaten im Menü | **GRÜN** |
| K05.9 | Lohnbuchhaltung: Stunden prüfen, Regeln, Monatsabschluss. | Lohn | Lohn, Monatsabschluss | – | `abschluss.write`, `schreiben.lohn`, `ansicht.lohn` | role_permissions | pglite K05.9 | GRÜN | – | grün / grün: Lohnbuchhaltung → Lohn, Lohn-Monat, Stundenlöhne; Lohn-Monat öffnet sich | **GRÜN** |
| K05.10 | LN-Management: LN vorbereiten, prüfen, zuordnen. | LN-Management | Leistungsnachweise | – | `ansicht.ln`, `schreiben.ln` | role_permissions | pglite K05.10 | GRÜN | – | grün / grün: LN-Management → Leistungsnachweise öffnet sich | **GRÜN** |
| K05.11 | Kraftstoff: Tankgeld, Belege, Salden. | Kraftstoff | Kraftstoff | – | `ansicht.fuel`, `schreiben.kraftstoff` | role_permissions | pglite K05.11 | GRÜN | – | grün / grün: Kraftstoff → Kraftstoff öffnet sich | **GRÜN** |
| K05.12 | Fuhrpark: Fahrzeuge, Zuordnungen, Fristen. | Fuhrpark | Fahrzeugliste | – | `ansicht.fzliste`, `schreiben.fuhrpark` | role_permissions | pglite K05.12 | GRÜN | – | grün / grün: Fuhrpark → Fahrzeugliste öffnet sich | **GRÜN** |
| K05.13 | Materialwirtschaft: Bestände, Ausgabe, Rückgabe. | Material | Material | – | `ansicht.material`, `schreiben.material` | role_permissions | pglite K05.13 | GRÜN | – | grün / grün: Material → Material, Material-QR; Material öffnet sich | **GRÜN** |
| K05.14 | Unterkunft: Belegung, Verträge, Zahlungen. | Unterkunft | Unterkunft | – | `ansicht.unterkunft`, `schreiben.unterkunft` | role_permissions | pglite K05.14 | GRÜN | – | grün / grün: Unterkunft öffnet sich | **GRÜN** |
| K05.15 | Fahrgemeinschaft: Fahrten zusammenstellen, bestätigen. | Fahrgemeinschaft | Fahrgemeinschaft | – | `ansicht.fahrgemeinschaft`, `schreiben.fahrgemeinschaft` | role_permissions | pglite K05.15 | GRÜN | – | grün / grün: Fahrgemeinschaft öffnet sich | **GRÜN** |
| K05.16 | Statistiker: Kostenzuordnung, Wirtschaftlichkeit. | Statistiker | Kosten-Zuordnung, Rentabilität | – | `ansicht.statzuord`, `ansicht.rentab` | role_permissions | pglite K05.16 | GRÜN | – | grün / grün: Statistiker → Kosten-Zuordnung öffnet sich, Rentabilität im Menü | **GRÜN** |
| K05.17 | Projektmanager: Projektakte, Budget, Nachträge. | PM | Projekte | – | `ansicht.projekte`, `schreiben.projekte`, `schreiben.nachtrag` | role_permissions | pglite K05.17 | GRÜN | – | grün / grün: Projektmanager → Projekte & Nachträge öffnet sich | **GRÜN** |
| K05.18 | QM: Abweichungen, Vorlagenfreigaben, Audit. | QM | Audit-Mappe | – | `ansicht.auditmappe`, `schreiben.qm_freigabe`, `schreiben.nichtkonformitaet` | role_permissions | pglite K05.18 | GRÜN | – | grün / grün: QM → Audit-Mappe öffnet sich; QM-Übersicht, Abweichungen im Menü | **GRÜN** |
| K05.19 | Administrator: Konten, Rechte, Systemzustand. | Admin | Rechte, Diagnose | – | `rechte.write`, `ansicht.diagnose`, `schreiben.plan` | role_permissions | pglite K05.19 | GRÜN | – | grün / grün: Administrator → System-Health öffnet sich; Rechte-Matrix in Stammdaten sichtbar (nur angesehen, kein Haken gesetzt: 174 vorher = 174 nachher) | **GRÜN** |
| K05.20 | Sakra ist ein Einsatzkontext mit schichtbezogenen Aufgaben, kein Büroprofil. | MA mit Funktion Sakra | MA-App, Schicht | Zeit einer fremden Zelle in SEINER Schicht | Kein Profil „Sakra“; das Recht hängt an der Schicht (`sakraDerSchicht`). | `src/modules/zeitbefund/maRecht.js:65/79`, `src/lib/lohn.js:908` | client K05.20 | GRÜN | – | grün / grün: p-vt2609-m06 sieht „⭐ Du bist Sakra dieser Schicht“ auf seiner Schichtkarte; kein Profil „Sakra“ in der Rollenliste | **GRÜN** |
| K05.21 | Die Standard-Schreibrechte des Plans liegen bei Admin, GF und Einsatzleitung. | Admin, GF, EL | Wochenplan | – | `schreiben.plan` = genau diese 3 (Server); Client `DISPO_PLAN_SCHREIBT` ebenso. | `src/lib/roles.js:922/1096` | pglite K05.21, client K05.21c | GRÜN | – | grün / grün: Administrator, GF, Einsatzleitung: „+ Baustelle“ und „Woche kopieren“; Verwaltung und Teamleiter: „🔒 Nur Lesen — der Wochenplan wird von der Einsatzplanung gepflegt“ | **GRÜN** |
| K05.22 | Der Teamleiter hat keine pauschale Schreibberechtigung für andere Abteilungen. | Teamleiter | Wochenplan | Woche speichern (RPC `plan_woche_schreiben`) | Der Server verweigert. | `supabase/migrations/20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql:184` (prüft nur `plan.write`); Seed `20260718990000_seed_config.sql:39` (`teamleiter` → `plan.write`) | pglite K05.22/22b (`it.fails`), 22c/22d grün | **ROT** | Siehe Befund unten. | grün / grün: p-rolle-teamleiter → Wochenplan „🔒 Nur Lesen“, kein „+ Baustelle“, keine Werkzeuge (nichts angelegt); die Server-Tür bleibt offen (Bank) | **ROT** (Bank, Server) |
| K05.23 | „Maßgeblich sind die Rollenmatrix und ggf. zulässige Kontoeinstellungen.“ | alle | Mein Konto | – | ? | `authorize` liest nur `role_permissions` und die Rollen aus `profiles`; `profiles.einstellungen` gibt keine Rechte | – | **FRAGE** | F1 | n/a / n/a: Fachfrage F1, am Schirm nichts zu spielen | **FRAGE** (F1) |

## Befund K05.22 (ROT)

**Fehler:**
- Die Server-Tür des Plans (`plan_woche_schreiben` → `_kern`, die Policies der Plan-Tabellen) prüft nur `plan.write`.
- Im Standard nach allen Migrationen tragen `plan.write`:
  - die drei Rollen mit `schreiben.plan`: administrator, geschaeftsfuehrung, einsatzleiter;
  - zusätzlich **teamleiter, kraftstoff, fuhrpark, materialwirtschaft und ln_manager**, dazu die Alt-Rolle einsatzplaner.

**Folge:**
- Der Client verbietet dem Teamleiter seit dem 24.10. das Schreiben (`DISPO_PLAN_SCHREIBT`, Ordre des Inhabers).
- Der Server erlaubt es aber weiter, etwa über einen alten Client, die Konsole oder die API.

**Ob Prod dieselben Zeilen trägt:** Das muss der Deploy lesend bestätigen (`select rolle from role_permissions where permission='plan.write'`).

**Fix-Weg:** Die Rechte-Regel verbietet, `plan.write` zu entziehen. Deshalb verlangt der Fix in einer neuen Migration an jeder Schreib-Tür des Plans **zusätzlich** `schreiben.plan`:
- `plan_woche_schreiben`, `plan_woche_schreiben_kern`;
- die Policies `plan.write` in `20260912140000_m1_planung_schichten_eigene_tabellen.sql:1226-1236`;
- `20261030340000_ext21_papierkorb_plan.sql:284`;
- `app_state` `backup:excel-import`.

**Aufwand:** M (≈ 4 h, mehrere Türen, PGlite-Bank je Tür). Nicht S, also kein Fix auf diesem Zweig. Die Migration braucht eine Nummer vom Leitstand.

## FRAGEN

- **F1 (K05.23):** „Gegebenenfalls zulässige Kontoeinstellungen“: Welche sind gemeint?
  - Am Server gibt es keine Rechte je Konto. `authorize` liest nur die Rollenmatrix und die Profile des Kontos.
  - Soll die Beschreibung den Satz streichen, oder ist ein Recht je Konto gewünscht? Das wäre eine Inhaber-Frage.
- **F2 (K05.4b):** Die Server-Rolle `einsatzplaner` (Enum `rolle`) hat 34 Rechte im Standard, darunter `plan.write`, ist aber kein Profil der Beschreibung und keine Client-Rolle.
  - Ist sie stillgelegt (keine Konten), oder braucht sie ein Profil?
  - Der Deploy soll lesend zählen: `select count(*) from profiles where rolle='einsatzplaner'`.

## Schirm-Abläufe für Phase B (noch NICHT ausführen)

- **K05.3b:** 390 px und Desktop. MA-Testkonto → Reiter „Disposition“ → anmelden. Erwartet: Hinweis „kein Disposition-Zugang“, keine Dispo-Menüs.
- **K05.2:** Konto mit 2 Profilen → Profilwahl → Profil A wählen → Menü nur A; Abmelden → Profil B → Menü B.
- **K05.22:** Teamleiter-Testkonto → Wochenplan → Zelle ändern. Erwartet: Nur-Lesen-Hinweis, kein Speichern. Nur in Phase B und nur am Schirm; der Server-Weg wird nicht am Schirm geprüft.
- **K05.5–K05.19:** je Profil anmelden und prüfen, dass der Menüpunkt der Hauptaufgabe sichtbar ist und sich öffnet.

## Phase B · Schirm auf Staging (30.10.2026, K4-SCHIRM-1)

- Staging-Build r363, 15 Dispo-Konten `p-rolle-*` und `p-rolle-mitarbeiter`, dazu `p-vt2609-m06` (nur lesend, K05.20); 390×844 und 1280×800.
- Anmeldung je Konto 4,7–9,3 s, keine 57014/503.
- Rechte-Schirm nur angesehen; die Rollenliste wurde geöffnet und mit Escape geschlossen, kein Haken verändert (174 = 174).
- Angelegt: **nichts**.
- Belege (nicht im Repo): Scratchpad `cockpit/schirm/k05/`.

### K05.22 am Schirm
- Der Client sperrt den Teamleiter sichtbar: „🔒 Nur Lesen“, kein „+ Baustelle“, kein „Woche kopieren“ (390 und Desktop). Module je Profil zeigt für den Teamleiter „Wochenplan: Lesen“.
- Der Befund bleibt ROT, weil die Server-Tür (`plan_woche_schreiben`) dem Teamleiter `plan.write` weiter erlaubt (Bank, Phase A). Am Schirm nicht geprüft und nicht zu prüfen (Schreibverbot).

### F3 (K05.6)
- Der Teamleiter hat Koordination, Alle Aufgaben, Ziele und Überwachung, aber keinen Menüpunkt „Entscheidungen“ (GF und Administrator haben ihn). Die Entscheidungen erreichen ihn nur über Koordination/Lage („Hier ist nichts zu entscheiden“). Module je Profil: „Entscheidungen: Schreiben“ ohne „Lesen“.
