# K4 · Kapitel 06 „Die Anwendung für Mitarbeiter“: Prüfkatalog (Phase A)

**Quelle:** `docs/COCKPIT-TEST/beschreibung.txt`, Zeilen 270–312 (Stand 29.10.2026).
**Basis:** Prod-Kopf `ad11ace5f`.
**Bänke:**
- `src/__tests__/cockpit/k4-k06-ma-app.test.js`
- K06.17 nutzt die bestehende PGlite-Bank `src/__tests__/w4/rls-lesen-smoke-pglite.test.js` (EXIT 0, 8/8).

**Lesart:**
- GRÜN: Die Bank ist grün und bewacht den Punkt.
- ROT: Die Bank ist als `it.fails` markiert.
- FRAGE: Die Beschreibung widerspricht dem Code, oder es ist eine Fachfrage.

| Kxx.n | Aussage (kurz) | Rolle/Profil | Bildschirm | Handlung | Erwartung | Code (Datei:Zeile) | Bank | Ergebnis | Befund |
|---|---|---|---|---|---|---|---|---|---|
| K06.1 | Die MA-Ansicht bündelt die eigene Arbeit auf dem Handy. | MA | Reiterleiste | – | Reiter Heute, Plan, Stunden, Chat, Material, Anträge, Profil | `src/ma/maSchale.js:8`, `src/legacy/App.jsx:19915` | K06.1 | GRÜN | – |
| K06.2 | Heute: eigene Schicht mit Beginn/Ende, Treffpunkt, Funktion, offenen Punkten, Dokumenten. | MA | Heute (Schichtmappe) | öffnen | Die Felder stehen in der Mappe. | `src/components/SakraMappe.jsx:261/270/271`, `App.jsx:19964` | K06.2 | GRÜN | – |
| K06.3 | Von Heute aus öffnet sich der Schichtchat. | MA | Heute → Chat | „Zum Schicht-Chat“ | Reiter Chat | `SakraMappe.jsx:512-513` | K06.3 | GRÜN | Hinweis: Der Knopf öffnet den Reiter Chat (Segment „Schichten“), nicht direkt den Faden dieser einen Schicht (`MaChat` liest kein `schichtZiel`). Für Phase B am Schirm prüfen. |
| K06.4 | Offene oder nicht gemessene Angaben sind erkennbar und nie als erledigt zu lesen. | MA | Heute | – | „nicht angegeben“ / „Nicht gemessen“ statt Leere | `SakraMappe.jsx:64/109`, `LageMitarbeiter.jsx` | K06.4 | GRÜN | – |
| K06.5 | Der Plan zeigt Baustelle, Kunde, Zeitraum, Ansprechpartner und Team. | MA | Plan | Karte ansehen | alle Angaben auf der Karte | `App.jsx:20901-20915` (MaPlan) | K06.5 | GRÜN | – |
| K06.6 | Teilnahme bestätigen oder mit Begründung ablehnen. | MA | Plan | ✕ Ablehnen | Ohne Grund wird die Ablehnung nicht angenommen. | `src/modules/bestaetigung/versionierung.js:78`, `SchichtBestaetigung.jsx:144` | K06.6 | GRÜN | – |
| K06.7 | Eine wesentliche Änderung kann eine neue Bestätigung verlangen. | MA | Plan | – | Datum, Baustelle, Treffpunkt oder Funktion geändert → neu bestätigen; nur Uhrzeit → Hinweis | `versionierung.js:34`, `App.jsx:21170` | K06.7 | GRÜN | – |
| K06.8 | Routenaufruf, Kontaktaktionen und Kalenderexport. | MA | Plan | 🗺 Route / Telefon / .ics | Link, `tel:`, Datei `.ics` | `App.jsx:20934/20862` | K06.8 | GRÜN | – |
| K06.9 | Stunden: Netto nach Tag, Woche, Monat; Urlaubskonto einsehen. | MA | Stunden | Segment wählen | Tag/Woche/Monat, Urlaubskonto | `App.jsx:21221ff.` (MaStunden) | K06.9 | GRÜN | – |
| K06.10 | Chat mit den zugeordneten Kollegen und den Bürobereichen. | MA | Chat | Segment | „Schichten“ und „Disposition“ mit Themen | `App.jsx:21385ff.` (MaChat) | K06.10 | GRÜN | – |
| K06.11 | Material: Übernommenes, offene Rückgaben, schichtbezogene Angaben. | MA | Material | – | „BEI MIR“, offene Rückgaben, Wochen | `App.jsx:20043`, `MaterialMaBereich.jsx` | K06.11 | GRÜN | – |
| K06.12 | Anträge: Urlaub, Krankheit, Kraftstoff, Weiteres; Stand verfolgen. | MA | Anträge | Antrag stellen | 4 Eingänge, Status-Chip je Antrag | `App.jsx:21467ff.` (MaAntraege) | K06.12 | GRÜN | – |
| K06.13 | Profil: Kontakt- und Startangaben, Verfügbarkeit, Notfallkontakt, Darstellung pflegen. | MA | Profil | Felder ändern | Felder vorhanden; Änderung landet in den Stammdaten | `App.jsx:21562ff.` (MaProfil) | K06.13 | GRÜN | – |
| K06.13b | Profil: Sprache pflegen. | MA | Profil | Sprache wählen | ? | `src/i18n.js:1-11` (nur Deutsch, Entscheid des Inhabers 26.10.2026) | K06.13b (`it.fails`) | **FRAGE** | F1 |
| K06.14 | Verfügbarkeit ist keine Genehmigung. | MA / Dispo | Profil, Plan | „nicht verfügbar“ eintragen | Nur ein **genehmigter** Antrag macht abwesend; die Verfügbarkeit (`state:verf`) speist die Abwesenheiten nicht. | `src/lib/woche.js:1183`, `src/modules/abwesenheit/regeln.js:32` | K06.14 | GRÜN | – |
| K06.15 | Krankmeldung, Baustellen-Problem und nachträgliche Absage lösen je einen eigenen Vorgang aus. | MA | Anträge, Heute, Plan | melden | Antrag `krank`; Abweichung melden; Absage → Stufe „Ersatz“ | `App.jsx` (MaAntraege, `heute.abweichung.tor`), `versionierung.js:144` | K06.15 | GRÜN | – |
| K06.16 | Die Stundenübersicht zeigt keine Lohnkalkulationen oder Zuverlässigkeitsnoten. | MA | Stunden | – | kein €, kein Satz, keine Note | MaStunden | K06.16 | GRÜN | – |
| K06.17 | Der Zugriff auf sensible Informationen richtet sich nach dem Dokument- und Berechtigungskontext. | MA | alle | lesen | Der MA liest SEINE Teile, nichts eines Kollegen, keine € ohne Recht | RLS W4 (Migrationen 20261027040xxx) | `w4/rls-lesen-smoke-pglite` (EXIT 0) | GRÜN | – |

## FRAGEN

- **F1 (K06.13b):** Die Beschreibung sagt, Mitarbeiter pflegen im Profil ihre **Sprache**.
  - Seit dem 26.10.2026 spricht die App nach Entscheid des Inhabers nur Deutsch (`src/i18n.js`). Der MA kann keine Sprache wählen.
  - Das Feld `sprache` der Stammdaten wird von der Oberfläche ignoriert.
  - Frage: Soll die Beschreibung „Sprache“ streichen, oder kommt die Sprachwahl zurück?

## Hinweis außerhalb des Katalogs (bekannt, nicht aus dem Text)

- **Kaltstart der MA-App:** ≈ 13,9 s statt ≤ 5 s (bekannt, Brief).
  - Die Beschreibung nennt keine Zeit, deshalb gibt es keinen eigenen Punkt.
  - Laufende Zweige: `feat/ma-start-plan`, `fix/ma-app-spinner`. Die Messung gehört zu `scripts/k4/boot-messung.mjs` bzw. zur Boot-Bank, nicht zu diesem Testzweig.

## Schirm-Abläufe für Phase B (noch NICHT ausführen)

- **K06.2–K06.4:** 390 px, MA-Testkonto mit Schicht heute → Heute.
  - Uhrzeit, Treffpunkt und Funktion sind sichtbar; ein leerer Treffpunkt zeigt „nicht angegeben“.
  - „Zum Schicht-Chat“ öffnet den Chat; dabei prüfen, ob es der Faden der Schicht ist.
- **K06.6/K06.7:** Plan → Schicht → ✕ Ablehnen ohne Grund (wird verweigert), dann mit Grund (Status „abgelehnt“). Dispo ändert die Baustelle → MA sieht „Geänderte Schichten bitte neu bestätigen“.
- **K06.8:** Plan → 🗺 Route öffnet Karten; Telefon-Link; „Kalender“ lädt eine `.ics`-Datei.
- **K06.9/K06.16:** Stunden → Tag/Woche/Monat wechseln; kein €-Betrag sichtbar.
- **K06.12:** Anträge → Urlaub stellen → Status-Chip „eingereicht“.
- **K06.13:** Profil → Telefon ändern → Toast „Stammdaten angepasst“.
- **K06.14:** Verfügbarkeit „nicht verfügbar“ → in der Dispo keine Abwesenheit, nur der Hinweis.
- **Desktop:** dieselben Abläufe in der MA-Ansicht (`viewAs`) nur lesend; die Knöpfe sind gesperrt.
