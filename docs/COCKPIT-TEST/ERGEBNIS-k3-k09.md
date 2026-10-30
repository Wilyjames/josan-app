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

| Punkt | Rolle / Profil | Bildschirm | Handlung | Erwartet (Beschreibung) | Bank | Schirm | Ergebnis |
|---|---|---|---|---|---|---|---|
| K09.1 | Verwaltung | Personal & Kosten › Dokumente & Befähigungen, Übersicht / Unterlagen einer Person | Person öffnen | Die Akte bündelt Unterlagen, Gültigkeit und Verwaltungsangaben. | personal K09.1 | Übersicht „alle Mitarbeiter × Dokumenttypen“, Unterlagen mit Ablaufdatum und Status | GRÜN |
| K09.2 | Verwaltung | Dokumente & Befähigungen › „Läuft demnächst ab“ | Liste lesen | Bald ablaufende Nachweise erscheinen rechtzeitig, mit Frist. | personal K09.2 | „LÄUFT DEMNÄCHST AB (78)“ mit „läuft ab · n Tage“ und „überfällig“, je Karte „Dokument anfordern“ | GRÜN |
| K09.3 | Mitarbeiter | MA-App › Meine Dokumente | Dokument einreichen | Ein eingereichtes Dokument ist zunächst nicht kontrolliert. | personal K09.3 | offen | offen |
| K09.4 | Verwaltung | Unterlagen einer Person | „✓ geprüft“ | Die zuständige Stelle prüft; erst danach zählt der Nachweis. | personal K09.4 | offen | offen |
| K09.5 | Verwaltung / Einsatzleitung | Radar, Wochenplan | gültiges, ungeprüftes Dokument | Ein Upload ist kein geprüfter Nachweis, er sperrt mit „noch nicht kontrolliert“. | personal K09.5 | offen | offen |
| K09.6 | Verwaltung | Unterlagen | Datum in der Zukunft, nicht geprüft | Ein Datum allein bestätigt keine Prüfung. | personal K09.6 | offen | offen |
| K09.7 | Verwaltung | Radar „Wer ist nicht planbar“ | Gründe lesen | Unterschieden werden fehlt / abgelaufen (mit Datum) / nicht kontrolliert. | personal K09.7 | „(fehlt)“ und „(abgelaufen 19.07.2026)“ am Schirm | GRÜN |
| K09.8 | Verwaltung / Einsatzleitung | Radar, Wochenplan-Zelle | Schein einer Funktion abgelaufen | Die Sperre betrifft nur diese Funktion, andere bleiben planbar. | personal K09.8 | Radar: „— nicht planbar als SI“ bei Personen, die nur der SI-Nachweis sperrt (7 auf Staging) | GRÜN (Code) · siehe FRAGE K09.8b |
| K09.8b | Verwaltung | Dokumenttypen-Register | Typen lesen | Funktions-Prüfungsscheine sperren nur ihre Funktion. | — | Auf Staging tragen alle 11 Funktions-Prüfungsscheine **und** der allgemeine „Prüfungsschein“ `pflicht: true` zusätzlich zu ihrer Funktionsliste. `pflicht` gewinnt (`logic.js` `istVoraussetzung`/`betroffeneFunktionen`): ein fehlender HIB-Schein sperrt einen reinen Sipo ganz. Der Code legt sie mit `pflicht: false` an (`repository.js` `PRUEFUNGSSCHEIN_TYPEN_STANDARD`). | **FRAGE** |
| K09.9 | Verwaltung | Radar | Pflichtdokument abgelaufen | Allgemeine Pflichtunterlagen sperren alle Funktionen. | personal K09.9 | „GESPERRT“ bei fehlender Bahnarzt-Untersuchung | GRÜN |
| K09.10 | Verwaltung / GF | Register-Hinweis, Einstellung „Dokumentregel“ | Regel lesen (nicht umschalten) | Das Regelwerk unterscheidet „nur abgelaufen“ und „auch fehlend“. | personal K09.10 | Staging steht auf „auch fehlend“; der Hinweis über dem Register sagt es | GRÜN |
| K09.11 | Verwaltung | Radar | fehlender Schein einer fremden Funktion | Nicht jedes fehlende Dokument sperrt jede Planung. | personal K09.11 | — | GRÜN (Bank) · Schirm siehe K09.8b |
| K09.12 | Einsatzleitung | Wochenplan | Person am Schulungs- bzw. Urlaubstag einplanen | Schulungen und Abwesenheiten wirken auf die Planung. | personal K09.12 | offen | offen |
| K09.13 | Verwaltung | Radar „Wer ist nicht planbar“ | „📨 Dokument anfordern“ | Offene Unterlagen werden verfolgt; jeder Knopf nennt sein Dokument. | anfordern-schirm, personal K09.13 | Bis zu 16 gleiche Knöpfe „Dokument anfordern“ je Person, ohne Dokumentnamen (390 px und Desktop). Am Handy gibt es keinen Tooltip. | **ROT** `src/modules/verwaltung/components/VerwaltungBereich.jsx:207` (Beschriftung ohne `typName`), Aufruf `:353` |
| K09.14 | Verwaltung | Dokumenttypen-Register | Warnstufen lesen | Eine Frist ist eine betriebliche Regel, keine gesetzliche. | personal K09.14 | Register zeigt die Warnstufen je Typ (z. B. 60/30/7) | GRÜN |
| K09.15 | Verwaltung / andere | Medizin. Unterlagen | Datei öffnen | Medizinische Dokumente liegen in einem besonders geschützten Bereich. | schutz K09.15 | offen | GRÜN (Bank) |
| K09.15b | Lohn, QM, Einsatzleitung, Teamleitung | — (Server) | `state:verwaltung` ganz lesen | — | Messung schutz | Diese vier lesen `state:verwaltung` ganz, also auch **Dateiname und Notiz** eines medizinischen Dokuments. Die Datei selbst lesen sie nicht. | **FRAGE** |
| K09.16 | Einsatzleitung u. a. | Menü | Medizin. Unterlagen suchen | Plan- oder Baustelleneinsicht ist kein Verwaltungszugriff. | schutz K09.16 | offen | GRÜN (Bank) |
| K09.17 | alle | — (Server) | Bewertungsnotiz lesen | Interne Bewertungen haben ihren eigenen Schutz. | schutz K09.17 | — | GRÜN |
| K09.18 | alle | — (Server) | fremden Notfallkontakt lesen | Notfallkontakte haben ihren eigenen Schutz. | schutz K09.18 | — | GRÜN |
| K09.19 | Mitarbeiter | MA-App › Profil › Notfallkontakt | Hinweis lesen | — | schutz K09.18 | Der Hinweis sagt „Sehen nur Geschäftsführung, Einsatzleitung und Administrator“ (`src/legacy/App.jsx:21835`, `:21898`). Der Server gibt den Notfallkontakt an master, chefin, **teamleiter, verwaltung**, die **Einsatzleitung nicht**. | **FRAGE** |
| K09.20 | Einsatzleitung | Wochenplan | gesperrte Person in eine Zelle setzen | Der Status der Personalakte wirkt auf die Planbarkeit. | personal K09.8 (Tür) | offen | offen |
| K09.21 | Verwaltung | PSA & Kleidung | Bestand lesen | PSA steht im Zusammenhang mit dem Personalbestand. | personal K09.21 | offen | offen |

## Fragen an den Koordinator

- **K09.8b:** Sollen die Funktions-Prüfungsscheine auf Staging (und, falls gleich, auf Prod) wieder nur ihre Funktion sperren, also `pflicht: false`, wie der Code sie anlegt? Oder ist „Pflicht für alle“ eine Einstellung des Inhabers? Das ist eine Datenfrage; der Code bleibt unverändert.
- **K09.15b:** Dürfen Lohn, QM, Einsatzleitung und Teamleitung Dateiname und Notiz eines medizinischen Dokuments lesen (die Datei selbst nicht)?
- **K09.19:** Wer soll den Notfallkontakt sehen? Ist der Hinweistext richtig (GF, Einsatzleitung, Admin), oder die Server-Regel (GF, Admin, Teamleitung, Verwaltung)? Rechte ändere ich nicht.

## Stand

Laufend.
