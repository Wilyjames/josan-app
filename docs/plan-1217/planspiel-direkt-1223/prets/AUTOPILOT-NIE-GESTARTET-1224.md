# Autopilot : les pas prêts que rien ne lance (T5, lot 7) — ZWILLING-SMART-3, 24.12.2026

Pour le Chef. Rien n'est branché ici : c'est une liste. Lue dans le code de `c4/zwilling-smart-3-1224` (base `c4/zug27-stand-1702`), par le registre réel des gestes (`src/lib/vernetzung/gesten.js`), tous les domaines chargés comme si leurs clés étaient allumées. L'état des clés en production n'est pas lu.

## Les nombres

- 1167 gestes au registre.
- 138 ont de quoi partir seuls : une exécution ET un Rückgängig.
- 18 de ceux-là ont un déclencheur (un fait de l'app les lance, `lauf.js`).
- 19 ne partent que comme suite d'un autre Ablauf qui se termine (`ereignis.js`).
- **101 ne sont lancés par rien.** Ils ne servent que quand une personne fait le geste elle-même.

Ces nombres remplacent ceux de mon recensement de 17:38 (« 88 pas, environ 65 sans déclencheur »), qui étaient estimés ; ceux-ci sont comptés.

## Comment lire la liste

- « Plafond » : le niveau le plus haut que le code permet à ce geste (4 = seul, avec annonce et Einspruch ; 3 = après Ja).
- « ← candidat » : ma lecture seulement. Le geste ressemble à une suite qu'un fait de l'app pourrait lancer (une date passée, un objet terminé). Les autres sont des réglages, des droits ou des paroles : ils me paraissent rester à une personne. Ce tri n'est pas une règle ; le Chef décide.
- Pour chaque candidat il faudrait écrire un déclencheur (quel fait, lu où) : je ne l'ai pas fait et je n'en invente pas ici.

## Les 101 pas, par Bereich

### Plan (13)

| Pas | Plafond | Motif du plafond | |
|---|---|---|---|
| Phase des LN-Dossiers setzen | 4 |  |  |
| Planungs-Strategie wählen | 4 |  |  |
| Schreibrecht je Bereich umschalten | 4 |  |  |
| Zugang aktivieren oder deaktivieren | 4 |  |  |
| Rollen speichern | 4 |  |  |
| Rückmeldung validieren | 4 |  | ← candidat |
| Anforderung an Mitarbeiter stellen | 4 |  |  |
| Planungsstrategie wählen | 4 |  |  |
| Unteraufgabe setzen | 4 |  |  |
| Aufgabe abnehmen | 4 |  | ← candidat |
| Abnahme aufheben | 4 |  |  |
| Bericht archivieren | 4 |  | ← candidat |
| Bericht wiederherstellen | 4 |  |  |

### Ressourcen (14)

| Pas | Plafond | Motif du plafond | |
|---|---|---|---|
| Mitfahrer einsteigen lassen | 4 |  |  |
| Mitfahrer aussteigen lassen | 4 |  |  |
| Fahrt löschen | 4 |  |  |
| Fahrt wiederherstellen | 4 |  |  |
| Problem als geklärt markieren | 4 |  | ← candidat |
| Problem wieder öffnen | 4 |  |  |
| Einstellungen speichern | 4 |  |  |
| Abzug vorschlagen | 4 |  |  |
| Aufrechnung freischalten | 4 |  |  |
| Tankbeleg direkt löschen | 4 |  |  |
| Miete speichern | 4 |  |  |
| Miete archivieren | 4 |  | ← candidat |
| Miete wiederherstellen | 4 |  |  |
| Zuordnung beenden | 4 |  | ← candidat |

### Kommunikation (19)

| Pas | Plafond | Motif du plafond | |
|---|---|---|---|
| Profil des Kanals „Alle“ setzen | 4 |  |  |
| Profil des Kanals „Alle“ setzen (2) | 4 |  |  |
| Gruppe verwalten | 4 |  |  |
| In der Gruppe schreiben | 4 |  |  |
| Faden archivieren | 1 | Der Server archiviert beantwortete Fäden selbst, 30 Tage nach der letzten Antwort | ← candidat |
| Eigene Aufgabe anlegen | 4 |  |  |
| Vorschlag als Aufgabe übernehmen | 4 |  |  |
| Aufgabe zuweisen | 4 |  |  |
| Im Kanal „Alle“ schreiben | 4 |  |  |
| Im Kanal „Alle“ gratulieren | 4 |  |  |
| Im Kanal „Alle“ reagieren | 4 |  |  |
| Nachricht anheften | 4 |  |  |
| Chat archivieren | 4 |  | ← candidat |
| Chat merken | 4 |  |  |
| Direktchat stummschalten | 4 |  |  |
| Nachricht markieren | 4 |  |  |
| Empfehlung als Aufgabe anlegen | 4 |  |  |
| Schulung zuweisen | 4 |  |  |
| In der Team-Gruppe schreiben | 4 |  |  |

### Leistungsnachweise (13)

| Pas | Plafond | Motif du plafond | |
|---|---|---|---|
| Erwartung im Postfach bestätigen | 4 |  | ← candidat |
| Ausnahme setzen | 4 |  |  |
| Ausnahme zurücknehmen | 4 |  |  |
| Kalenderwoche im Postfach schließen | 4 |  | ← candidat |
| Phase des Dossiers setzen | 4 |  |  |
| Rechnungsnummer der Schicht zuordnen | 4 |  |  |
| Leistungsnachweis akzeptieren | 4 |  |  |
| Datei löschen | 4 |  |  |
| Datei wiederherstellen | 4 |  |  |
| Akzeptanz zurücknehmen | 4 |  |  |
| Im Sakra-Kanal senden | 4 |  |  |
| Nachricht anpinnen | 4 |  |  |
| Rechnung mit RE im Plan bestätigen | 4 |  | ← candidat |

### Projekte (5)

| Pas | Plafond | Motif du plafond | |
|---|---|---|---|
| Dokumentation für den Auftraggeber bereitstellen | 2 | Was an den Auftraggeber geht, gibt nur ein Mensch frei |  |
| Hausregeln ändern | 4 |  |  |
| Dossier der Projektierung speichern | 4 |  |  |
| Dossier der Projektierung speichern (2) | 4 |  |  |
| Nachtrag ändern | 4 |  |  |

### Verwaltung (11)

| Pas | Plafond | Motif du plafond | |
|---|---|---|---|
| Module je Profil speichern | 4 |  |  |
| Recht für die Vertretung geben | 4 |  |  |
| ArbZG-Prüfung umschalten | 4 |  |  |
| Baustellen ohne Einsatz seit 60 Tagen archivieren | 1 | Die Frage stellt der Server, sobald 60 Tage lang nichts geplant ist |  |
| Regelung „Planung nach Vertrag“ setzen | 4 |  |  |
| Dokumenttyp Pflicht ein/aus | 4 |  |  |
| Funktionen setzen | 4 |  |  |
| Funktionen eines neuen Mitarbeiters setzen | 4 |  |  |
| Dokumenttyp Pflicht ein/aus (2) | 4 |  |  |
| Schulung anlegen | 4 |  |  |
| Schreibrecht ändern | 4 |  |  |

### Terrain (1)

| Pas | Plafond | Motif du plafond | |
|---|---|---|---|
| Eskalation an die GF einstellen | 4 |  |  |

### Notation (2)

| Pas | Plafond | Motif du plafond | |
|---|---|---|---|
| Stellungnahme abschließen | 4 |  | ← candidat |
| Stellungnahme erfassen und anfordern | 4 |  |  |

### Geld (12)

| Pas | Plafond | Motif du plafond | |
|---|---|---|---|
| Kosten zuordnen | 4 |  |  |
| Kosten zuordnen (Befehl) | 4 |  |  |
| Eigene Kosten löschen | 4 |  |  |
| Leistungszeitraum übernehmen | 4 |  |  |
| Leistungszeitraum setzen | 4 |  |  |
| Aufgabe mit dem Befund verknüpfen | 4 |  |  |
| Befund abschließen | 4 |  | ← candidat |
| Kostenmodell einstellen | 4 |  |  |
| Dossier aufschieben | 4 |  |  |
| Dossier entscheiden | 4 |  |  |
| Lösung des Dossiers bestätigen | 4 |  | ← candidat |
| Dossier entscheiden (Plan) | 4 |  |  |

### Lohn (11)

| Pas | Plafond | Motif du plafond | |
|---|---|---|---|
| AZK-Korrektur buchen | 3 | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja |  |
| Büro-Monat schließen | 3 | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja |  |
| Büro-Eintrag in den Papierkorb legen | 3 | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja |  |
| Büro-Eintrag wiederherstellen | 3 | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja |  |
| Büro-Stunden prüfen (zweites Augenpaar nach Ja) | 3 | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja |  |
| Lohn eines Mitarbeiters für den Monat freigeben | 3 | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja |  |
| Lohn-Klärungsfall anlegen | 3 | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja |  |
| Klärungsfall verwerfen | 3 | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja |  |
| Klärungsfall verwerfen (2) | 3 | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja |  |
| Sonderfall des 8-Std.-Mindestbodens setzen | 3 | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja |  |
| Genehmigten Vorschuss vom Lohn abziehen | 3 | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja |  |

## Les 19 pas qui ne partent que comme suite

| Pas | Bereich | Plafond |
|---|---|---|
| Aufgabe zuweisen | Plan | 4 |
| Entscheidung vertagen | Plan | 4 |
| Entscheidung übernehmen | Plan | 4 |
| Organisation akzeptieren | Plan | 4 |
| Organisation vorschlagen | Plan | 4 |
| Ziel anlegen | Plan | 4 |
| Freigabe des QM erteilen | Terrain | 4 |
| Fahrt anlegen | Ressourcen | 4 |
| Beleg prüfen | Ressourcen | 4 |
| Tankbeleg wiederherstellen | Ressourcen | 4 |
| Organisation vorschlagen | Kommunikation | 4 |
| Aufgabe prüfen | Kommunikation | 4 |
| Kostenmodell einstellen | Geld | 4 |
| Wirtschafts-Regeln setzen | Geld | 4 |
| Zeitraum der Box akzeptieren | Leistungsnachweise | 4 |
| Bautagebuch freigeben | Projekte | 2 |
| Dossier der Projektierung speichern | Projekte | 4 |
| Dossier der Projektierung speichern | Projekte | 3 |
| Sperren der Lohn-Freigabe prüfen | Lohn | 4 |

## Ce que cette liste ne dit pas

- Elle ne dit pas quels niveaux sont réglés en production, ni quelles clés de domaine sont allumées.
- Lohn : plafonné à 3 par le code (« ausgeführt wird nur nach Ja »). Geld : `autopilot:geld_1214` et Lexoffice ne sont pas concernés et ne sont pas touchés.
- 178 autres gestes ont une exécution sans Rückgängig (plafond 3 au plus) et pas de déclencheur ; 816 n'ont pas d'exécution : ils signalent seulement. Ils ne sont pas listés ici.
