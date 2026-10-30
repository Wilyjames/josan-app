# Cockpit-Test · Kapitel 09 — Personalverwaltung und Qualifikationen

Auftrag #20 6524717732 (Schirm-Test nach der Josan-Cockpit-Beschreibung). Agent K3-COCKPIT-09.
Quelle: `docs/COCKPIT-TEST/beschreibung.txt` (Zweig `docs/cockpit-test` @ `d199b2bca`), Seite 09/32.
Basis: r363 `ad11ace5f`. Staging: `josan-app-staging` (Worker), Konten `p-rolle-<rolle>@josan-test.invalid`.

Bänke:
- `src/__tests__/cockpit/k3-k09-personal.test.js` (vitest, Logik und Tür)
- `src/__tests__/cockpit/k3-k09-schutz-pglite.test.js` (PGlite, alle Migrationen, REST-Tür je Profil)
- `src/__tests__/cockpit/k3-k09-anfordern-schirm.test.jsx` (Render des Radars)

Fotos (390 px und 1280 px) sind maskiert, ohne Namen und ohne Adressen. Sie liegen nicht im Repo (keine generierten Artefakte).

## Prüfkatalog

| Punkt | Rolle / Profil | Bildschirm | Handlung | Erwartet (Beschreibung) | Bank | Schirm (Staging, 390 px + Desktop) | Ergebnis |
|---|---|---|---|---|---|---|---|
| K09.1 | Verwaltung | Personal & Kosten › Dokumente & Befähigungen | Übersicht und Unterlagenkasten einer Person öffnen | Die Akte bündelt Unterlagen, Gültigkeit und Verwaltungsangaben. | GRÜN `personal` K09.1 | GRÜN: „ÜBERSICHT — ALLE MITARBEITER × DOKUMENTTYPEN“, „UNTERLAGENKASTEN — JE MITARBEITER“ mit Funktionen, Ablauf und Status | GRÜN |
| K09.2 | Verwaltung | Dokumente & Befähigungen › „Läuft demnächst ab“ | Liste lesen | Bald ablaufende Nachweise erscheinen rechtzeitig. | GRÜN `personal` K09.2 | GRÜN: „LÄUFT DEMNÄCHST AB (78)“ mit „läuft ab · n Tage“ / „überfällig“, dazu „Nachweise, die vor einer geplanten Schicht ablaufen (20)“ | GRÜN |
| K09.3 | Mitarbeiter → Verwaltung | MA-App › Profil › „MEINE NACHWEISE“; Verwaltung › Unterlagenkasten › „📥 Eingereichte Nachweise“ | Nachweis einreichen, übernehmen | Mitarbeiter reichen ein; die Stelle übernimmt, der Nachweis ist zunächst „noch nicht kontrolliert“. | GRÜN `personal` K09.3 (ungeprüft) und K09.3 (`nachweisUebernehmen`) | GRÜN: Eingabe „Bezeichnung / Ablaufdatum / Datei“ in der MA-App (Konto VT2609). Nicht abgeschickt: kein Eintrag in eine Personalakte auf Staging. | GRÜN |
| K09.4 | Verwaltung | Unterlagenkasten | Prüfstand lesen | Die zuständige Stelle prüft; erst danach zählt der Nachweis. | GRÜN `personal` K09.4 | GRÜN: Prüfstand („unklar“) steht am Dokument; „✓ geprüft“ nicht geklickt, um nichts zu überschreiben | GRÜN |
| K09.5 | Verwaltung | Radar „Wer ist nicht planbar“ | Gründe lesen | Ein Upload ist kein geprüfter Nachweis. | GRÜN `personal` K09.5 | GRÜN: ungeprüfte bzw. „unklar“ markierte Nachweise stehen als Sperrgrund im Radar | GRÜN |
| K09.6 | Verwaltung | Unterlagenkasten | Dokument mit Datum, ohne Prüfung | Ein Datum allein bestätigt keine Prüfung. | GRÜN `personal` K09.6 | GRÜN (wie K09.5) | GRÜN |
| K09.7 | Verwaltung | Radar | Gründe lesen | fehlt / abgelaufen mit Datum / nicht kontrolliert werden unterschieden. | GRÜN `personal` K09.7 | GRÜN: „(fehlt)“, „(abgelaufen 19.07.2026)“, Prüfstand | GRÜN |
| K09.8 | Verwaltung, Einsatzleitung | Radar, Unterlagenkasten je Funktion, Wochenplan-Tür | Funktions-Schein abgelaufen | Die Sperre betrifft nur diese Funktion. | GRÜN `personal` K09.8 (Logik, Matrix, Tür) | GRÜN: 7 Personen „— nicht planbar als SI“, nur diese Funktion; Unterlagenkasten zeigt „🧩 100 SI GESPERRT“ je Funktion | GRÜN · siehe FRAGE K09.8b |
| K09.8b | Verwaltung | Dokumenttypen-Register; Wochenplan › Planungsqualität | Typen und Zähler lesen | Funktions-Prüfungsscheine sperren nur ihre Funktion. | — (Daten) | Auf Staging tragen alle 11 Funktions-Prüfungsscheine und der allgemeine „Prüfungsschein“ `pflicht: true` zusätzlich zur Funktionsliste. `pflicht` gewinnt (`logic.js` `istVoraussetzung`/`betroffeneFunktionen`). Sichtbar: Die Planungsqualität zählt „50 × Prüfungsschein 425 WS HFE …“ für **jeden** Funktions-Schein. Der Code legt diese Typen mit `pflicht: false` an (`repository.js` `PRUEFUNGSSCHEIN_TYPEN_STANDARD`). | **FRAGE** |
| K09.9 | Verwaltung | Radar | Pflichtdokument fehlt | Pflichtunterlagen sperren alle Funktionen. | GRÜN `personal` K09.9 | GRÜN: „GESPERRT“ bei fehlender Bahnarzt-Untersuchung | GRÜN |
| K09.10 | Verwaltung | Hinweis über dem Register | Regel lesen (nicht umschalten) | „nur abgelaufen“ und „auch fehlend“ sind unterscheidbar. | GRÜN `personal` K09.10 | GRÜN: Staging steht auf „auch fehlend“, der Hinweis sagt es | GRÜN |
| K09.11 | Verwaltung | Radar | fehlender Schein einer fremden Funktion | Nicht jedes fehlende Dokument sperrt jede Planung. | GRÜN `personal` K09.11 | GRÜN in der Logik; auf Staging überdeckt von K09.8b | GRÜN · siehe K09.8b |
| K09.12 | Verwaltung, Einsatzleitung | Schulungen; Wochenplan-Tür | Schulung bzw. Urlaub | Schulungen und Abwesenheiten wirken auf die Planung. | GRÜN `personal` K09.12 | GRÜN: „Während der Schulung (von–bis) ist der Mitarbeiter NICHT planbar — die Planung verweigert die Zuweisung mit Grund und Daten.“ | GRÜN |
| K09.13 | Verwaltung | Radar „Wer ist nicht planbar“ | „📨 Dokument anfordern“ | Offene Unterlagen werden verfolgt; jeder Knopf nennt sein Dokument. | ROT auf `ad11ace5f`, GRÜN auf dem Fix: `anfordern-schirm` | ROT: bis zu 16 gleiche Knöpfe ohne Dokumentnamen, am Handy ohne Tooltip | **ROT** `src/modules/verwaltung/components/VerwaltungBereich.jsx:207` (Aufruf `:353`). Fix `fix/cockpit-k09-anfordern-name` @ `dd4537712`, RENDU #36 6525931388. Schirm-Nachspiel nach dem Staging-Deploy. |
| K09.14 | Verwaltung | Dokumenttypen-Register | Warnstufen lesen | Eine Frist ist eine betriebliche Regel. | GRÜN `personal` K09.14 | GRÜN: Warnstufen je Typ (60/30/7, 90/45/10 …), keine „gesetzlich“-Aussage | GRÜN |
| K09.15 | Verwaltung; QM | Medizin. Unterlagen | Liste öffnen | Medizinische Dokumente liegen in einem besonders geschützten Bereich. | GRÜN `schutz` K09.15 | GRÜN: Verwaltung: „Art. 9 DSGVO — besondere Kategorie … Öffnen (protokolliert)“. QM: „🔒 Medizinische Unterlagen sind nur mit dem Recht „Gesundheitsdaten lesen“ sichtbar.“ | GRÜN |
| K09.15b | Lohn, QM, Einsatzleitung, Teamleitung | — (Server) | `state:verwaltung` ganz lesen | — | Messung `schutz` | Diese vier lesen Dateiname und Notiz eines medizinischen Dokuments, die Datei selbst nicht | **FRAGE** |
| K09.16 | Einsatzleitung, Teamleitung, Lohn, Fuhrpark | Menü | Personal-Bereich suchen | Plan- oder Baustelleneinsicht ist kein Verwaltungszugriff. | GRÜN `schutz` K09.16 | GRÜN: Keines der vier Profile hat „Dokumente & Befähigungen“ oder „Medizin. Unterlagen“ im Menü | GRÜN |
| K09.17 | alle | — (Server) | Bewertungsnotiz lesen | Interne Bewertungen haben ihren eigenen Schutz. | GRÜN `schutz` K09.17 | — (kein Schirm) | GRÜN |
| K09.18 | alle | — (Server) | fremden Notfallkontakt lesen | Notfallkontakte haben ihren eigenen Schutz. | GRÜN `schutz` K09.18 | — (kein Schirm) | GRÜN |
| K09.19 | Mitarbeiter | MA-App › Profil | Hinweis lesen | — | Messung `schutz` K09.18 | Hinweis „Den Notfallkontakt sehen nur Geschäftsführung, Einsatzleitung und Administrator“ (`App.jsx:21835`, `:21898`); der Server gibt ihn an master, chefin, teamleiter, verwaltung, **nicht** an die Einsatzleitung | **FRAGE** |
| K09.20 | Einsatzleitung | Wochenplan | Plan lesen | Der Status der Personalakte wirkt auf die Planbarkeit. | GRÜN `personal` K09.8 (Tür) | GRÜN: „PLANUNGSQUALITÄT“ nennt fehlende Nachweise je Schicht | GRÜN |
| K09.21 | Verwaltung | PSA & Kleidung | Bestand lesen | PSA hängt am Personalbestand. | GRÜN `personal` K09.21 | GRÜN: „PSA UNTER MINDESTBESTAND (0)“, Bestand je Artikel | GRÜN |

## Fragen an den Koordinator

- **K09.8b:** Sollen die Funktions-Prüfungsscheine auf Staging (und, falls gleich, auf Prod) wieder nur ihre Funktion sperren, also `pflicht: false`, wie der Code sie anlegt? Oder ist „Pflicht für alle“ eine Einstellung des Inhabers? Das ist eine Datenfrage; der Code bleibt unverändert.
- **K09.15b:** Dürfen Lohn, QM, Einsatzleitung und Teamleitung Dateiname und Notiz eines medizinischen Dokuments lesen (die Datei selbst nicht)?
- **K09.19:** Wer soll den Notfallkontakt sehen? Ist der Hinweistext richtig (GF, Einsatzleitung, Admin), oder die Server-Regel (GF, Admin, Teamleitung, Verwaltung)? Rechte ändere ich nicht.

## Fragen an den Inhaber (FR, eine Zeile je Frage)

- K09.8b : Sur le staging, les 11 Prüfungsscheine de fonction (et le « Prüfungsschein » générique) sont marqués « Pflicht » en plus de leur fonction, donc un Schein HIB manquant bloque aussi un Sipo pur : est-ce voulu, ou faut-il les remettre « par fonction » comme le code les crée ?
- K09.15b : Lohn, QM, Einsatzleitung et Teamleitung lisent le nom de fichier et la note d'un document médical (pas le fichier lui-même) : est-ce voulu ?
- K09.19 : L'app dit au Mitarbeiter que son contact d'urgence n'est vu que par GF, Einsatzleitung et Administrateur ; le serveur le montre à GF, Admin, Teamleitung et Verwaltung, pas à l'Einsatzleitung : qui doit le voir ?

## Stand

- 30.10.2026: 23 Punkte. GRÜN 19 (Bank und Schirm), ROT 1 (K09.13, Fix im RENDU), FRAGE 3 (K09.8b, K09.15b, K09.19).
