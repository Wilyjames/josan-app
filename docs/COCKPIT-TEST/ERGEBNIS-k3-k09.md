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

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Bank | Schirm | Ergebnis | Befund | Fix-Zweig | Lücke |
|---|---|---|---|---|---|---|---|---|---|---|
| K09.1 | Verwaltung | Dokumente & Befähigungen (Übersicht, Unterlagenkasten) | Person öffnen | Akte bündelt Unterlagen, Gültigkeit, Verwaltungsangaben | GRÜN | GRÜN | GRÜN | Übersicht „alle Mitarbeiter × Dokumenttypen“, Unterlagenkasten je Mitarbeiter | — | — |
| K09.2 | Verwaltung | Dokumente & Befähigungen › Läuft demnächst ab | Liste lesen | Bald ablaufende Nachweise rechtzeitig sichtbar | GRÜN | GRÜN | GRÜN | „LÄUFT DEMNÄCHST AB (78)“, „Nachweise, die vor einer geplanten Schicht ablaufen (20)“ | — | — |
| K09.3 | Mitarbeiter → Verwaltung | MA-App › Profil › Meine Nachweise; Unterlagenkasten › Eingereichte Nachweise | einreichen, übernehmen | Eingereicht, dann übernommen, zunächst „noch nicht kontrolliert“ | GRÜN | GRÜN | GRÜN | Eingabe in der MA-App vorhanden, nicht abgeschickt; `nachweisUebernehmen` legt ungeprüft an (Bank) | — | — |
| K09.4 | Verwaltung | Unterlagenkasten / Radar | Prüfstand lesen | Erst die Prüfung macht den Nachweis wirksam | GRÜN | GRÜN | GRÜN | Prüfstand „(unklar)“ als Sperrgrund sichtbar; „✓ geprüft“ nicht geklickt (nichts überschreiben) | — | — |
| K09.5 | Verwaltung | Radar „Wer ist nicht planbar“ | Gründe lesen | Upload ist kein geprüfter Nachweis | GRÜN | GRÜN | GRÜN | „Prüfungsschein 100 SI … (unklar)“ sperrt | — | — |
| K09.6 | Verwaltung | Radar | Dokument mit Datum, ungeprüft | Datum allein bestätigt keine Prüfung | GRÜN | GRÜN | GRÜN | wie K09.5 | — | — |
| K09.7 | Verwaltung | Radar | Gründe lesen | fehlt / abgelaufen (Datum) / nicht kontrolliert unterschieden | GRÜN | GRÜN | GRÜN | „(fehlt)“, „(abgelaufen 19.07.2026)“, „(unklar)“ | — | — |
| K09.8 | Verwaltung, Einsatzleitung | Radar, Unterlagenkasten je Funktion, Wochenplan-Tür | Funktions-Schein fehlt/abgelaufen | Sperre nur für diese Funktion | GRÜN | GRÜN | GRÜN | 7 Personen „— nicht planbar als SI“; Kasten „🧩 100 SI GESPERRT“ je Funktion. Siehe K09.8b | — | — |
| K09.8b | Verwaltung | Dokumenttypen-Register; Wochenplan › Planungsqualität | Typen lesen | Funktions-Scheine sperren nur ihre Funktion | — | FRAGE | FRAGE | Staging: 11 Funktions-Scheine + „Prüfungsschein“ `pflicht: true` neben der Funktionsliste; `pflicht` gewinnt (`verwaltung/logic.js` istVoraussetzung/betroffeneFunktionen); Planungsqualität „50 ×“ je Funktions-Schein. Code legt sie `pflicht: false` an (`repository.js` PRUEFUNGSSCHEIN_TYPEN_STANDARD) | — | — |
| K09.9 | Verwaltung | Radar | Pflichtdokument fehlt | Pflicht sperrt alle Funktionen | GRÜN | GRÜN | GRÜN | „GESPERRT“ bei fehlender Bahnarzt-Untersuchung | — | — |
| K09.10 | Verwaltung | Hinweis über dem Register | Regel lesen (nicht umschalten) | „nur abgelaufen“ / „auch fehlend“ unterscheidbar | GRÜN | GRÜN | GRÜN | Staging steht auf „auch fehlend“, Hinweis sagt es | — | — |
| K09.11 | Verwaltung | Radar | Schein fremder Funktion fehlt | Nicht jedes fehlende Dokument sperrt jede Planung | GRÜN | GRÜN | GRÜN | Logik grün; Staging-Daten überdeckt durch K09.8b | — | — |
| K09.12 | Verwaltung, Einsatzleitung | Schulungen; Wochenplan-Tür | Schulung/Urlaub | Schulung und Abwesenheit wirken auf die Planung | GRÜN | GRÜN | GRÜN | „Während der Schulung (von–bis) ist der Mitarbeiter NICHT planbar …“ | — | — |
| K09.13 | Verwaltung | Radar „Wer ist nicht planbar“ | „📨 Dokument anfordern“ | Jeder Knopf nennt sein Dokument | ROT (Basis) / GRÜN (Fix) | ROT | ROT | Bis zu 16 gleiche Knöpfe ohne Dokumentnamen, am Handy ohne Tooltip. `src/modules/verwaltung/components/VerwaltungBereich.jsx:207` (Aufruf `:353`). RENDU #36 6525931388; Prüfer GRÜN: K3-PRÜFER-H 6526127757, K3-PRÜFER-W1H 6527376572 (Ausnahme 2×K3); wartet auf Train und Staging; merge-tree gegen `fix/k3-verwaltung-mittel` @ `2e2039920` sauber. Erledigt erst nach Schirm-Nachspiel auf Staging | fix/cockpit-k09-anfordern-name @ dd4537712 | — |
| K09.14 | Verwaltung | Dokumenttypen-Register | Warnstufen lesen | Frist = betriebliche Regel | GRÜN | GRÜN | GRÜN | Warnstufen je Typ (60/30/7, 90/45/10 …), keine „gesetzlich“-Aussage | — | — |
| K09.15 | Verwaltung; QM | Medizin. Unterlagen | Liste öffnen | Medizinisches besonders geschützt | GRÜN | GRÜN | GRÜN | Verwaltung: „Art. 9 DSGVO … Öffnen (protokolliert)“; QM: „🔒 … nur mit dem Recht ‚Gesundheitsdaten lesen‘ sichtbar“ | — | — |
| K09.15b | Lohn, QM, Einsatzleitung, Teamleitung | — (Server) | state:verwaltung ganz lesen | — | FRAGE | — | FRAGE | Diese vier lesen Dateiname und Notiz eines medizinischen Dokuments (die Datei nicht) — PGlite gemessen | — | — |
| K09.16 | Einsatzleitung, Teamleitung, Lohn, Fuhrpark | Menü | Personal-Bereich suchen | Planeinsicht ≠ Verwaltungszugriff | GRÜN | GRÜN | GRÜN | Kein „Dokumente & Befähigungen“ / „Medizin. Unterlagen“ im Menü | — | — |
| K09.17 | alle | — (Server) | Bewertungsnotiz lesen | Bewertungen eigener Schutz | GRÜN | — (kein Schirm) | GRÜN | Notiz nur für Notation-Leser (master, chefin, einsatzleiter, teamleiter, lohn, qm) | — | — |
| K09.18 | alle | — (Server) | fremden Notfallkontakt lesen | Notfallkontakte eigener Schutz | GRÜN | — (kein Schirm) | GRÜN | nur master, chefin, teamleiter, verwaltung; MA nur den eigenen | — | — |
| K09.19 | Mitarbeiter | MA-App › Profil › Notfallkontakt | Hinweis lesen | — | FRAGE | FRAGE | FRAGE | Hinweis „sehen nur GF, Einsatzleitung und Administrator“ (`src/legacy/App.jsx:21835`, `:21898`) ≠ Server (master, chefin, teamleiter, verwaltung; nicht Einsatzleitung) | — | — |
| K09.20 | Einsatzleitung | Wochenplan | Plan lesen | Akte wirkt auf Planbarkeit | GRÜN | GRÜN | GRÜN | „PLANUNGSQUALITÄT“ nennt fehlende Nachweise je Schicht | — | — |
| K09.21 | Verwaltung | PSA & Kleidung | Bestand lesen | PSA hängt am Personalbestand | GRÜN | GRÜN | GRÜN | „PSA UNTER MINDESTBESTAND (0)“, Bestand je Artikel | — | — |

## Fragen an den Koordinator

- **K09.8b:** Sollen die Funktions-Prüfungsscheine auf Staging (und, falls gleich, auf Prod) wieder nur ihre Funktion sperren, also `pflicht: false`, wie der Code sie anlegt? Oder ist „Pflicht für alle“ eine Einstellung des Inhabers? Das ist eine Datenfrage; der Code bleibt unverändert.
- **K09.15b:** Dürfen Lohn, QM, Einsatzleitung und Teamleitung Dateiname und Notiz eines medizinischen Dokuments lesen (die Datei selbst nicht)?
- **K09.19:** Wer soll den Notfallkontakt sehen? Ist der Hinweistext richtig (GF, Einsatzleitung, Admin), oder die Server-Regel (GF, Admin, Teamleitung, Verwaltung)? Rechte ändere ich nicht.

## Fragen an den Inhaber

- K09.8b : Sur le staging, les 11 Prüfungsscheine de fonction (et le « Prüfungsschein » générique) sont marqués « Pflicht » en plus de leur fonction, si bien qu'un Schein HIB manquant bloque aussi un Sipo pur : est-ce voulu ? (recommandation : les remettre « par fonction », Pflicht décoché, comme le code les crée et comme l'ordre du 11.09 le demande)
- K09.15b : Lohn, QM, Einsatzleitung et Teamleitung lisent le nom de fichier et la note d'un document médical (pas le fichier lui-même) : est-ce voulu ? (recommandation : masquer nom et note médicaux pour les profils sans droit santé)
- K09.19 : L'app dit au Mitarbeiter que son contact d'urgence n'est vu que par GF, Einsatzleitung et Administrateur, alors que le serveur le montre à GF, Admin, Teamleitung et Verwaltung et pas à l'Einsatzleitung : qui doit le voir ? (recommandation : corriger le texte selon la règle du serveur, sans toucher aux droits)

## Stand

- 30.10.2026 16:10Z: 23 Punkte. Bank grün 19, Schirm grün 17 (2 Punkte nur Server, ohne Schirm), ROT 1 (K09.13, Fix im RENDU, Schirm-Nachspiel offen), FRAGE 3 (K09.8b, K09.15b, K09.19).
