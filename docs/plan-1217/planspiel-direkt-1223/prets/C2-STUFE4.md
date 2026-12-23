# C2-STUFE4 · les étapes de niveau 2 à 4, sans fenêtre ouverte (23.12.2026)

Fenêtre C2-STUFE4, compte 2. Branche `c2/stufe4-1223`, base c0a636e28fb, lots 1 à 3 à `c70f78f9879`. Rien n'est posé ni allumé par moi.

## Lots prêts

| Lot | Migration | Clé (AUS) | Proposition | Essais |
|---|---|---|---|---|
| 1. Absence accordée contre Schicht bestätigt : le serveur fait l'Abgleich, comme l'app | 20261223147000 | `abwesenheit:abgleich_server_1223` | allumer | PGlite 6/6, UTC et Berlin |
| 2. Quatre gestes de niveau 4 de la Verwaltung, du fait à l'écriture | 20261223147100 | `vernetzung:server_lauf_1223` | allumer | PGlite 8/8, UTC et Berlin |
| 3. Le premier passage regroupe : une cloche par personne et par jour dès deux conflits ; un seul garde la cloche de l'app | 20261223147200, après 147000 | la même qu'au lot 1 | allumer dès que 147200 est posée | PGlite 7/7, UTC et Berlin |

**Pas essayé** : pg_cron (PGlite ne l'a pas), la vraie base, le bouton « Rückgängig » cliqué dans l'app sur un ordre exécuté par le serveur (seule la forme du résultat est vérifiée).
**À savoir pour le lot 1** : au premier passage, toutes les Schichten à venir déjà en conflit tombent d'un coup. Sans 147200, chacune sonne chez la personne ; avec elle, une seule cloche par jour.

## Décisions prises

- Dans le doute, le serveur n'écrit pas ; l'app reste là. Une Schicht passée ou commencée, une « Ausfallschicht bezahlt », un mois clos : jamais.
- « Krank » s'écrit « Abwesend » dans les cas et les cloches du serveur (santé).
- Semaine courante créée par le serveur : abandonné. Une semaine vide n'apporte rien, l'app la crée à la première ouverture.
- `nk.massnahme` et `dc.pruefungSpeichern` (niveau 4) restent à l'app ouverte : la première donne une tâche et un délai à une personne, la seconde ne change qu'une étiquette.
- Au niveau 3, la réponse Ja se donne dans une app ouverte, et cette app exécute aussitôt. Les relier au serveur n'apporterait presque rien.
- Partage proposé à C2-BLOCKADEN, sans réponse à ce jour : elle ferme les ordres dont le fait a disparu, retente les erreurs, montre le Ja et le responsable. Mon passage compte ces ordres (`fakt_weg`) et n'y touche pas.

## Les 103 gestes de niveau 4 que rien ne déclenche

Lus un par un d'après leur nom, une dizaine d'après leur code. Presque tous sont des outils de la main : écrire dans un chat, épingler, régler un droit ou une stratégie, restaurer.
Pour les faire partir seuls, il faudrait inventer une règle par geste, et le Chef ne veut pas de nouvelles règles (23.12.). Je ne les relie donc pas.
Le seul candidat dont l'app calcule déjà « c'est prêt » est la clôture de la semaine LN (`kwSchliessbar`, `src/modules/ln/postfach.js:1371`). Son code dit : « La clôture n'est jamais automatique, un humain décide. » Je la laisse.

**Défaut vu en passant, pas corrigé (moteur, compte 4)** : `ln.ln.postfachWoche.postfachKwSchliessen` (`src/lib/vernetzung/wirkung/lnReprise.js:71`) appelle la porte sans le nombre `offen`. La porte refuse alors toujours, elle rend `{ refus }` sans lever d'erreur, et le geste ne regarde pas ce retour : l'ordre serait marqué « ausgefuehrt » alors que rien n'est écrit. Lu dans le code, pas rejoué. Sans effet aujourd'hui, car rien ne déclenche ce geste. À vérifier aussi pour ses voisins du même fichier.

## Le compte, sur c0a636e28fb

1 565 étapes : 177 de paie (hors lot), 402 sans geste enregistré, 986 avec un geste. Sur ces 986, 626 sont au niveau 1 et 360 aux niveaux 2 à 4.

| Niveau le plus haut permis | Étapes | Avec un fait déclencheur | Sans : ne démarre jamais |
|---|---|---|---|
| 4 | 109 | 6 | 103 |
| 3 | 178 | 22 | 156 |
| 2 | 73 | 10 | 63 |

Avant ces lots, le serveur n'en exécutait aucune. Il en fait 4 une fois la clé allumée. Le lot 1 est un automatisme de l'app, hors de ce compte.
Le niveau de la table est le plafond du geste ; le niveau réglé par le bureau peut être plus bas.

## La table, triée par ce que le bureau y gagne

D'abord ce qui part seul, puis ce qui part après un Ja, puis les propositions, puis ce que rien ne déclenche.

| Niveau | Bereich | Étape | Geste | Qui l'exécute | Aboutit |
|---|---|---|---|---|---|
| 4 | verw | Zuordnungsvorschlag bestätigen (zwei Hinweise stimmen überein) | `dc.vorschlagBestaetigen` | serveur (clé AUS) et app ouverte | oui, 24 h après |
| 4 | verw | Zurückgestellte Auffälligkeit zurückholen (Datum erreicht) | `dc.zurueckholen` | serveur (clé AUS) et app ouverte | oui, 24 h après |
| 4 | verw | Abweichung schließen (Wirksamkeit bestätigt) | `nk.schliessen` | serveur (clé AUS) et app ouverte | oui, 24 h après |
| 4 | verw | PSA unter Mindestbestand nachbestellen (Bestellung „offen“) | `vw.psaBestand.psaBestellungSpeichern` | serveur (clé AUS) et app ouverte | oui, 24 h après |
| 4 | verw | Angeforderte Unterlage auf „In Bearbeitung“ setzen | `dc.pruefungSpeichern` | app de bureau ouverte | oui, 24 h après |
| 4 | verw | Maßnahme wie beim früheren Fall anlegen | `nk.massnahme` | app de bureau ouverte | oui, 24 h après |
| 3 | plan | Überfällige Anforderung erinnern | `pl.anforderungen.anforderungStellen.anforderungErinnern` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Korrektur als erledigt melden (Nachweis in der Kette vorhanden) | `audit.korrekturErledigt` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Korrektur für eine Lücke zuweisen | `audit.korrekturZuweisen` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Audit-Mappe zurückziehen (Zeitraum vorbei, seither unverändert) | `audit.mappeZurueckziehen` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Doppeltes Foto in den Papierkorb legen (gleiche Datei im selben Kasten) | `dateien.fotoLoeschen` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Doppelten Tankbeleg in den Papierkorb legen (gleiche Datei) | `dateien.tankbelegEntfernen` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Neue Dokumente ins Register eintragen | `dc.registerNachfuehren` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Zeiger auf ein Objekt schließen, das es nicht mehr gibt | `dc.zeigerSchliessen` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Ersetzte Fassung archivieren | `dok.archivieren` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Neue Fassung eines abgelehnten Dokuments anlegen | `dok.neueVersion` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Zurückerhaltenes Dokument als unterschrieben markieren | `dok.unterschrieben` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Abweichung bewerten | `nk.bewerten` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Abweichung wieder öffnen (erneut gemeldet) | `nk.wiedereroeffnen` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Bei einer überfälligen Tankanfrage nachfassen | `qm.nachfassen` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Abweichung zum Arbeitsunfall eröffnen (Ursache klären) | `unfall.nkErfassen` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Unfallmeldung im Verbandbuch als bearbeitet markieren (BG-Frist) | `unfall.verbandbuch` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Dokumenttyp nach 90 Tagen im Papierkorb endgültig löschen | `vw.dokumentTypen.dokumentTypEndgueltigLoeschen` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Unbenutzten Dokumenttyp in den Papierkorb legen | `vw.dokumentTypen.dokumentTypLoeschen` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Ablaufendes Dokument beim Mitarbeiter anfordern | `vw.nachweisAblauf.dokumentAnfordern` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Ersetztes Dokument aus der Akte nehmen (Archiv) | `vw.nachweisAblauf.dokumentLoeschen` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Neues Dokument ohne Auffälligkeit als geprüft markieren | `vw.nachweisAblauf.dokumentPruefen` | app de bureau ouverte | oui, après un Ja |
| 3 | verw | Bestand einer stornierten PSA-Ausgabe zurückbuchen | `vw.psaAusgabe.psaBestandZurueckbuchen` | app de bureau ouverte | oui, après un Ja |
| 2 | verw | Wirksamkeit der Korrektur festhalten | `audit.wirksamkeit` | app de bureau ouverte | non : proposition, le geste reste à la main |
| 2 | verw | LN-Dateien einer geprüften Woche freigeben (Speicher) | `dateien.lnFreigeben` | app de bureau ouverte | non : proposition, le geste reste à la main |
| 2 | verw | Erledigte Korrektur melden (Frist überschritten) | `nk.korrektur` | app de bureau ouverte | non : proposition, le geste reste à la main |
| 2 | verw | Sofortmaßnahme festhalten | `nk.sofortmassnahme` | app de bureau ouverte | non : proposition, le geste reste à la main |
| 2 | verw | Ursachen der Abweichung festhalten | `nk.ursache` | app de bureau ouverte | non : proposition, le geste reste à la main |
| 2 | verw | Wirksamkeit der Maßnahmen prüfen | `nk.wirksamkeit` | app de bureau ouverte | non : proposition, le geste reste à la main |
| 2 | verw | Ausgetretenen Mitarbeiter entfernen | `st.entfernen` | app de bureau ouverte | non : proposition, le geste reste à la main |
| 2 | verw | Fehlende Pflichtangaben einer Mitarbeiter-Akte ergänzen | `st.feldAendern` | app de bureau ouverte | non : proposition, le geste reste à la main |
| 2 | verw | Wochenkontingent für Mitarbeiter ohne Vertrag setzen | `st.wochenkontingent` | app de bureau ouverte | non : proposition, le geste reste à la main |
| 2 | verw | Unfallmeldung mit der Krankmeldung verknüpfen | `unfall.krankVerknuepfen` | app de bureau ouverte | non : proposition, le geste reste à la main |
| 4 | geld | Dossier entscheiden (Plan) | `gd.smart.dossierFall.app.dossierEntscheiden` | personne | non : aucun fait ne le déclenche |
| 4 | geld | Dossier aufschieben | `gd.smart.dossierFall.dossierAufschieben` | personne | non : aucun fait ne le déclenche |
| 4 | geld | Dossier entscheiden | `gd.smart.dossierFall.dossierEntscheiden` | personne | non : aucun fait ne le déclenche |
| 4 | geld | Lösung des Dossiers bestätigen | `gd.smart.dossierFall.dossierLoesungBestaetigen` | personne | non : aucun fait ne le déclenche |
| 4 | geld | Befund abschließen | `gd.statistik.befund.befundAbschliessen` | personne | non : aucun fait ne le déclenche |
| 4 | geld | Aufgabe mit dem Befund verknüpfen | `gd.statistik.befund.befundAufgabeVerknuepfen` | personne | non : aucun fait ne le déclenche |
| 4 | geld | Eigene Kosten löschen | `gd.statistik.eigeneKosten.eigeneKostenLoeschen` | personne | non : aucun fait ne le déclenche |
| 4 | geld | Kosten zuordnen (Befehl) | `gd.statistik.kostenZuordnung.befehle.kostenZuordnen` | personne | non : aucun fait ne le déclenche |
| 4 | geld | Kosten zuordnen | `gd.statistik.kostenZuordnung.kostenZuordnen` | personne | non : aucun fait ne le déclenche |
| 4 | geld | Kostenmodell einstellen | `gd.statistik.kostenZuordnung.kostenmodellSetzen` | personne | non : aucun fait ne le déclenche |
| 4 | geld | Kostenmodell einstellen | `gd.statistik.kostenmodell.kostenmodellSetzen` | personne | non : aucun fait ne le déclenche |
| 4 | geld | Leistungszeitraum setzen | `gd.statistik.leistungszeitraum.rechnungZeitraumSetzen` | personne | non : aucun fait ne le déclenche |
| 4 | geld | Leistungszeitraum übernehmen | `gd.statistik.leistungszeitraum.rechnungZeitraumUebernehmen` | personne | non : aucun fait ne le déclenche |
| 4 | geld | Wirtschafts-Regeln setzen | `gd.statistik.wirtschaftsAlarme.wirtschaftRegelnSetzen` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Profil des Kanals „Alle“ setzen | `km.chat.alleProfil.alleProfilSetzen` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Profil des Kanals „Alle“ setzen | `km.chat.alleProfil.dispoteam.alleProfilSetzen` | personne | non : aucun fait ne le déclenche |
| 4 | komm | In der Gruppe schreiben | `km.chat.gruppeUnterweisung.gruppeSenden` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Gruppe verwalten | `km.chat.gruppeUnterweisung.gruppeVerwalten` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Im Kanal „Alle“ gratulieren | `km.dispoteam.alleMitarbeiter.alleGratulieren` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Im Kanal „Alle“ reagieren | `km.dispoteam.alleMitarbeiter.alleReagieren` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Im Kanal „Alle“ schreiben | `km.dispoteam.alleMitarbeiter.alleSenden` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Nachricht anheften | `km.dispoteam.anheften.nachrichtAnheften` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Chat archivieren | `km.dispoteam.chatOrdnen.chatArchivieren` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Chat merken | `km.dispoteam.chatOrdnen.chatMerken` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Direktchat stummschalten | `km.dispoteam.chatOrdnen.dmStummSchalten` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Nachricht markieren | `km.dispoteam.chatOrdnen.nachrichtMarkieren` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Empfehlung als Aufgabe anlegen | `km.dispoteam.direktnachrichtEmpfangen.empfehlungAlsAufgabe` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Schulung zuweisen | `km.dispoteam.schulung.schulungZuweisen` | personne | non : aucun fait ne le déclenche |
| 4 | komm | In der Team-Gruppe schreiben | `km.dispoteam.teamGruppe.teamGruppeSenden` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Aufgabe prüfen | `km.todo.aufgabePruefen.aufgabePruefen` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Aufgabe zuweisen | `km.todo.aufgabeZuweisen.aufgabeZuweisen` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Eigene Aufgabe anlegen | `km.todo.selbstAufgabe.selbstAufgabeAnlegen` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Vorschlag als Aufgabe übernehmen | `km.todo.vorschlagUebernehmen.vorschlagUebernehmen` | personne | non : aucun fait ne le déclenche |
| 4 | komm | Organisation vorschlagen | `km.todo.zugewieseneAufgabeBearbeiten.organisationVorschlagen` | personne | non : aucun fait ne le déclenche |
| 4 | ln | Phase des Dossiers setzen | `ln.ln.dossierPhase.phaseSetzen` | personne | non : aucun fait ne le déclenche |
| 4 | ln | Rechnungsnummer der Schicht zuordnen | `ln.ln.erloes.erloesZuordnen` | personne | non : aucun fait ne le déclenche |
| 4 | ln | Nachricht anpinnen | `ln.ln.kanal.kanalPinnen` | personne | non : aucun fait ne le déclenche |
| 4 | ln | Im Sakra-Kanal senden | `ln.ln.kanal.kanalSenden` | personne | non : aucun fait ne le déclenche |
| 4 | ln | Ausnahme setzen | `ln.ln.postfachWoche.postfachAusnahmeSetzen` | personne | non : aucun fait ne le déclenche |
| 4 | ln | Ausnahme zurücknehmen | `ln.ln.postfachWoche.postfachAusnahmeZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 4 | ln | Erwartung im Postfach bestätigen | `ln.ln.postfachWoche.postfachErwartungBestaetigen` | personne | non : aucun fait ne le déclenche |
| 4 | ln | Kalenderwoche im Postfach schließen | `ln.ln.postfachWoche.postfachKwSchliessen` | personne | non : aucun fait ne le déclenche |
| 4 | ln | Datei löschen | `ln.ln.pruefung.dateiLoeschen` | personne | non : aucun fait ne le déclenche |
| 4 | ln | Datei wiederherstellen | `ln.ln.pruefung.dateiWiederherstellen` | personne | non : aucun fait ne le déclenche |
| 4 | ln | Akzeptanz zurücknehmen | `ln.ln.pruefung.lnAkzeptanzZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 4 | ln | Leistungsnachweis akzeptieren | `ln.ln.pruefung.lnAkzeptieren` | personne | non : aucun fait ne le déclenche |
| 4 | ln | Rechnung mit RE im Plan bestätigen | `ln.ln.rechnungBestaetigen.rechnungBestaetigenMitPlan` | personne | non : aucun fait ne le déclenche |
| 4 | ln | Zeitraum der Box akzeptieren | `ln.ln.zeitraum.boxAkzeptieren` | personne | non : aucun fait ne le déclenche |
| 4 | notation | Stellungnahme abschließen | `nt.notation.schuldfrage.stellungnahmeErledigen` | personne | non : aucun fait ne le déclenche |
| 4 | notation | Stellungnahme erfassen und anfordern | `nt.notation.stellungnahmeAnfordern.stellungnahmeErfassen` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Anforderung an Mitarbeiter stellen | `pl.anforderungen.anforderungStellen.anforderungStellen` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Phase des LN-Dossiers setzen | `pl.app.lnDossier.lnDossierPhaseSetzen` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Planungs-Strategie wählen | `pl.app.planMitAssistent.baremStrategieWaehlen` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Schreibrecht je Bereich umschalten | `pl.app.schreibrechte.schreibrechtUmschalten` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Zugang aktivieren oder deaktivieren | `pl.app.zugangEntziehen.zugangAktivUmschalten` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Rollen speichern | `pl.app.zugangVergeben.rollenSpeichern` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Rückmeldung validieren | `pl.bestaetigung.einsatzleitungNimmtAuf.rueckmeldungValidieren` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Planungsstrategie wählen | `pl.einsatzsteuerung.planungsregelnEinstellen.strategieWaehlen` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Unteraufgabe setzen | `pl.koordination.aufgabePflegen.aufgabeUnteraufgabeSetzen` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Aufgabe abnehmen | `pl.koordination.aufgabeZuweisenUndPruefen.aufgabePruefen` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Abnahme aufheben | `pl.koordination.aufgabeZuweisenUndPruefen.aufgabePruefungAufheben` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Aufgabe zuweisen | `pl.koordination.aufgabeZuweisenUndPruefen.aufgabeZuweisen` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Bericht archivieren | `pl.koordination.berichtLesenUndBearbeiten.berichtArchivieren` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Bericht wiederherstellen | `pl.koordination.berichtLesenUndBearbeiten.berichtWiederherstellen` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Entscheidung vertagen | `pl.koordination.entscheidungKorrigieren.entscheidungVertagen` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Entscheidung übernehmen | `pl.koordination.entscheidungsfeld.entscheidungUebernehmen` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Organisation akzeptieren | `pl.koordination.organisationAkzeptieren.organisationAkzeptieren` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Organisation vorschlagen | `pl.koordination.organisationVorschlagen.organisationVorschlagen` | personne | non : aucun fait ne le déclenche |
| 4 | plan | Ziel anlegen | `pl.koordination.zielSetzenUndPruefen.zielAnlegen` | personne | non : aucun fait ne le déclenche |
| 4 | projekte | Hausregeln ändern | `pj.projektierung.pflege.hausregelnAendern` | personne | non : aucun fait ne le déclenche |
| 4 | projekte | Dossier der Projektierung speichern | `pj.projektierung.planErneuern.dossierSpeichern` | personne | non : aucun fait ne le déclenche |
| 4 | projekte | Dossier der Projektierung speichern | `pj.projektierung.planLesen.dossierSpeichern` | personne | non : aucun fait ne le déclenche |
| 4 | projekte | Dossier der Projektierung speichern | `pj.projektierung.pruefung.dossierSpeichern` | personne | non : aucun fait ne le déclenche |
| 4 | projekte | Dossier der Projektierung speichern | `pj.projektierung.tafelAufgaben.dossierSpeichern` | personne | non : aucun fait ne le déclenche |
| 4 | res | Fahrt anlegen | `rs.fahrgemeinschaft.ablauf.fahrten.anlegen` | personne | non : aucun fait ne le déclenche |
| 4 | res | Mitfahrer aussteigen lassen | `rs.fahrgemeinschaft.ablauf.fahrten.aussteigen` | personne | non : aucun fait ne le déclenche |
| 4 | res | Mitfahrer einsteigen lassen | `rs.fahrgemeinschaft.ablauf.fahrten.einsteigen` | personne | non : aucun fait ne le déclenche |
| 4 | res | Fahrt löschen | `rs.fahrgemeinschaft.ablauf.fahrten.loeschen` | personne | non : aucun fait ne le déclenche |
| 4 | res | Fahrt wiederherstellen | `rs.fahrgemeinschaft.ablauf.fahrten.wiederherstellen` | personne | non : aucun fait ne le déclenche |
| 4 | res | Problem als geklärt markieren | `rs.fahrgemeinschaft.ablauf.probleme.geklaert` | personne | non : aucun fait ne le déclenche |
| 4 | res | Problem wieder öffnen | `rs.fahrgemeinschaft.ablauf.probleme.wiederOeffnen` | personne | non : aucun fait ne le déclenche |
| 4 | res | Einstellungen speichern | `rs.fuhrpark.ablauf.einstellungen.einstellungenSpeichern` | personne | non : aucun fait ne le déclenche |
| 4 | res | Abzug vorschlagen | `rs.fuhrpark.ablauf.schaden.abzugVorschlagen` | personne | non : aucun fait ne le déclenche |
| 4 | res | Aufrechnung freischalten | `rs.kraftstoff.ablauf.leitstandEntscheidung.aufrechnungFreischalten` | personne | non : aucun fait ne le déclenche |
| 4 | res | Beleg prüfen | `rs.kraftstoff.ablauf.leitstandPruefung.belegPruefen` | personne | non : aucun fait ne le déclenche |
| 4 | res | Tankbeleg wiederherstellen | `rs.kraftstoff.ablauf.papierkorb.tankbelegWiederherstellen` | personne | non : aucun fait ne le déclenche |
| 4 | res | Tankbeleg direkt löschen | `rs.kraftstoff.ablauf.postfachTankbeleg.tankbelegDirektLoeschen` | personne | non : aucun fait ne le déclenche |
| 4 | res | Miete archivieren | `rs.material.ablauf.miete.mieteArchivieren` | personne | non : aucun fait ne le déclenche |
| 4 | res | Miete speichern | `rs.material.ablauf.miete.mieteSpeichern` | personne | non : aucun fait ne le déclenche |
| 4 | res | Miete wiederherstellen | `rs.material.ablauf.miete.mieteWiederherstellen` | personne | non : aucun fait ne le déclenche |
| 4 | res | Zuordnung beenden | `rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.beenden` | personne | non : aucun fait ne le déclenche |
| 4 | terrain | Eskalation an die GF einstellen | `te.maHeute.terrainEskalation.terrainEskalationGfSetzen` | personne | non : aucun fait ne le déclenche |
| 4 | terrain | Freigabe des QM erteilen | `te.phasec.kontrolle.qmFreigabeErteilen` | personne | non : aucun fait ne le déclenche |
| 4 | verw | Recht für die Vertretung geben | `re.jeKonto` | personne | non : aucun fait ne le déclenche |
| 4 | verw | Module je Profil speichern | `re.module` | personne | non : aucun fait ne le déclenche |
| 4 | verw | ArbZG-Prüfung umschalten | `st.arbzg` | personne | non : aucun fait ne le déclenche |
| 4 | verw | Regelung „Planung nach Vertrag“ setzen | `st.regelung` | personne | non : aucun fait ne le déclenche |
| 4 | verw | Schreibrecht ändern | `st.schreibrechteSetzen` | personne | non : aucun fait ne le déclenche |
| 4 | verw | Dokumenttyp Pflicht ein/aus | `vw.dokumentRegister.dokumentTypPflichtUmschalten` | personne | non : aucun fait ne le déclenche |
| 4 | verw | Dokumenttyp Pflicht ein/aus | `vw.dokumentTypen.dokumentTypPflichtUmschalten` | personne | non : aucun fait ne le déclenche |
| 4 | verw | Funktionen setzen | `vw.funktionenZuordnen.funktionenSetzen` | personne | non : aucun fait ne le déclenche |
| 4 | verw | Funktionen eines neuen Mitarbeiters setzen | `vw.neueinstellung.funktionenSetzen` | personne | non : aucun fait ne le déclenche |
| 4 | verw | Schulung anlegen | `vw.schulung.schulungSpeichern` | personne | non : aucun fait ne le déclenche |
| 3 | geld | Dossier wieder öffnen | `gd.smart.dossierFall.dossierWiederOeffnen` | personne | non : aucun fait ne le déclenche |
| 3 | geld | Wörterbuch-Vorschlag annehmen (Plan) | `gd.smart.woerterbuch.app.woerterbuchAnnehmen` | personne | non : aucun fait ne le déclenche |
| 3 | geld | Wörterbuch-Vorschlag annehmen | `gd.smart.woerterbuch.woerterbuchAnnehmen` | personne | non : aucun fait ne le déclenche |
| 3 | geld | Befund zurücknehmen | `gd.statistik.befund.befundZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | geld | Status der Entscheidung setzen | `gd.statistik.entscheidungUmsetzen.entscheidungStatusSetzen` | personne | non : aucun fait ne le déclenche |
| 3 | geld | Entscheidung umsetzen (Befehl) | `gd.statistik.entscheidungUmsetzen.entscheidungUmsetzen` | personne | non : aucun fait ne le déclenche |
| 3 | geld | Wirkung der Entscheidung erfassen | `gd.statistik.entscheidungUmsetzen.entscheidungWirkungErfassen` | personne | non : aucun fait ne le déclenche |
| 3 | geld | Zuordnungen zurücksetzen | `gd.statistik.kostenZuordnung.zuordnungenZuruecksetzen` | personne | non : aucun fait ne le déclenche |
| 3 | geld | Leistungszeitraum zurücksetzen | `gd.statistik.leistungszeitraum.rechnungZeitraumZuruecksetzen` | personne | non : aucun fait ne le déclenche |
| 3 | geld | Zuordnungen zurücksetzen | `gd.statistik.zuordnungenZuruecksetzen.zuordnungenZuruecksetzen` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Faden der Abteilung archivieren | `km.chat.abteilungPostfach.abteilungArchivieren` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Nachricht im Kanal „Alle“ entfernen | `km.chat.alleModeration.alleEntfernen` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Nachricht im Kanal „Alle“ entfernen | `km.chat.alleModeration.alleNachrichtEntfernen` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Profil der Gruppe setzen | `km.chat.alleProfil.gruppeProfilSetzen` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Gruppe anlegen | `km.chat.gruppeUnterweisung.gruppeAnlegen` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Im Kanal „Alle“ als erledigt markieren | `km.dispoteam.alleMitarbeiter.alleErledigt` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Nachricht im Kanal „Alle“ löschen | `km.dispoteam.alleMitarbeiter.alleNachrichtLoeschen` | personne | non : aucun fait ne le déclenche |
| 3 | komm | An Anforderungen erinnern | `km.dispoteam.anfragen.anforderungenErinnern` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Postfach archivieren | `km.dispoteam.anfragen.postfachArchivieren` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Aufgabe direkt erledigen | `km.dispoteam.aufgabeErledigen.aufgabeErledigtDirekt` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Erinnerung der Gruppe erledigen | `km.dispoteam.ganzesTeam.gruppeErinnerungErledigt` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Schulung archivieren | `km.dispoteam.schulung.schulungArchivieren` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Team-Gruppe anlegen | `km.dispoteam.teamGruppe.teamGruppeAnlegen` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Nachricht der Team-Gruppe löschen | `km.dispoteam.teamGruppe.teamGruppeNachrichtLoeschen` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Team-Gruppe verlassen | `km.dispoteam.teamGruppe.teamGruppeVerlassen` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Umfrage anlegen | `km.dispoteam.umfrage.umfrageAnlegen` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Umfrage beenden | `km.dispoteam.umfrage.umfrageBeenden` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Erledigte Glocken aufräumen | `km.notifications.glockeDispoBearbeiten.erledigteAufraeumen` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Aufgabe wieder öffnen | `km.todo.aufgabeWiederoeffnen.aufgabeWiederoeffnen` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Aufgabe als erledigt melden | `km.todo.selbstAufgabe.aufgabeErledigtMelden` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Aufgabe starten | `km.todo.selbstAufgabe.aufgabeStarten` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Aufgabe als erledigt melden | `km.todo.vorschlagUebernehmen.aufgabeErledigtMelden` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Aufgabe starten | `km.todo.vorschlagUebernehmen.aufgabeStarten` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Aufgabe als erledigt melden | `km.todo.zugewieseneAufgabeBearbeiten.aufgabeErledigtMelden` | personne | non : aucun fait ne le déclenche |
| 3 | komm | Aufgabe starten | `km.todo.zugewieseneAufgabeBearbeiten.aufgabeStarten` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Anfrage als erledigt markieren | `ln.ln.anfordern.anfrageErledigen` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Leistungsnachweis beim Sakra anfordern | `ln.ln.anfordern.lnAnfordern` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Phase zurücknehmen | `ln.ln.dossierPhase.phaseZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Rechnungsnummer entfernen | `ln.ln.erloes.erloesEntfernen` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Nachricht zurücknehmen | `ln.ln.kanal.kanalZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Klärung abschließen | `ln.ln.klaerung.klaerungAbschliessen` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Klärung zu einem LN-Eintrag stellen | `ln.ln.klaerung.klaerungFragen` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Erwartung zurücknehmen | `ln.ln.postfachWoche.postfachErwartungZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Kalenderwoche wieder öffnen | `ln.ln.postfachWoche.postfachKwOeffnen` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Priorität setzen | `ln.ln.postfachWoche.postfachPrioritaetSetzen` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Leistungsnachweis entkoppeln | `ln.ln.pruefung.lnEntkoppeln` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Rechnung aufheben | `ln.ln.rechnung.rechnungAufheben` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Rechnung per Zeitraum zuordnen | `ln.ln.rechnung.rechnungZeitraumZuordnen` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Rechnung aufheben | `ln.ln.rechnungBestaetigen.rechnungAufheben` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Box neu zuordnen | `ln.ln.zeitraum.boxNeuZuordnen` | personne | non : aucun fait ne le déclenche |
| 3 | ln | Zuordnung der Box aufheben | `ln.ln.zeitraum.boxZuordnungAufheben` | personne | non : aucun fait ne le déclenche |
| 3 | notation | Fakt zur Bewertung vorschlagen | `nt.notation.vorschlagEntscheiden.faktVorschlagen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Anforderung zurückziehen | `pl.anforderungen.anforderungStellen.anforderungZurueckziehen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Genehmigung zurücknehmen | `pl.antraege.antragKorrigieren.genehmigungZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Bestätigung zurücknehmen | `pl.app.bestaetigungRuecknahme.waBestaetigungZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Phase des LN-Dossiers zurücknehmen | `pl.app.lnDossier.lnDossierPhaseZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Status einer Aufgabe setzen | `pl.app.lnEskalation.aufgabeStatusSetzen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Gleichzeitige Planänderung entscheiden | `pl.app.planKonflikt.planKonfliktEntscheiden` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Zugang löschen | `pl.app.zugangEntziehen.zugangLoeschen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Zugang einladen | `pl.app.zugangVergeben.zugangEinladen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Nachtrag einreichen | `pl.befehle.nachtragEinreichen.nachtragEinreichen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Nachtrag entscheiden | `pl.befehle.nachtragEntscheiden.nachtragEntscheiden` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Planungsfall erledigen | `pl.bestaetigung.abwesenheitKonflikt.planungsfallErledigen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Rückmeldung zurücknehmen | `pl.bestaetigung.einsatzleitungNimmtAuf.rueckmeldungZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Wochenbestätigung zurücknehmen | `pl.bestaetigung.wocheZuruecknehmen.wocheZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Antwort auf den Steuerfall zurücknehmen | `pl.einsatzsteuerung.steuerfall.fallAntwortZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Aufgabe löschen | `pl.koordination.aufgabePflegen.aufgabeLoeschen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Status einer Aufgabe setzen | `pl.koordination.aufgabePflegen.aufgabeStatusSetzen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Aufgabe kommentieren | `pl.koordination.aufgabeZuweisenUndPruefen.aufgabeKommentieren` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Bericht löschen | `pl.koordination.berichtGfVerwalten.berichtLoeschen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Status eines Berichts setzen | `pl.koordination.berichtLesenUndBearbeiten.berichtStatusSetzen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Aufschub zurücknehmen | `pl.koordination.entscheidungKorrigieren.entscheidungAufschubZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Entscheidung zurücknehmen | `pl.koordination.entscheidungKorrigieren.entscheidungZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Organisation zurücknehmen | `pl.koordination.organisationAkzeptieren.organisationZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Ziel löschen | `pl.koordination.zielSetzenUndPruefen.zielLoeschen` | personne | non : aucun fait ne le déclenche |
| 3 | plan | Ziel prüfen | `pl.koordination.zielSetzenUndPruefen.zielPruefen` | personne | non : aucun fait ne le déclenche |
| 3 | projekte | Dokumentation erstellen | `pj.dokumentation.erstellenSenden.erstellen` | personne | non : aucun fait ne le déclenche |
| 3 | projekte | Nachweis des Nachtrags setzen | `pj.projekte.ablauf.nachtragKreislauf.nachtragNachweisSetzen` | personne | non : aucun fait ne le déclenche |
| 3 | projekte | Dossier löschen | `pj.projektierung.pflege.dossierLoeschen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Regeln der Fahrgemeinschaft setzen | `rs.fahrgemeinschaft.ablauf.einstellungen.setzen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Fahrt ändern | `rs.fahrgemeinschaft.ablauf.fahrten.fahrgemeinschaft.aendern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Fahrgemeinschaft ändern | `rs.fahrgemeinschaft.ablauf.pflege.fahrgemeinschaften.aendern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Fahrgemeinschaft nach Storno auflösen oder prüfen | `rs.fahrgemeinschaft.ablauf.storno.stornoKaskade` | personne | non : aucun fait ne le déclenche |
| 3 | res | Vorschlag bestätigen | `rs.fahrgemeinschaft.ablauf.vorschlag.bestaetigen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Vorschlag entfernen | `rs.fahrgemeinschaft.ablauf.vorschlag.entfernen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Vorschlag speichern | `rs.fahrgemeinschaft.ablauf.vorschlag.speichern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Fahrzeug-Anfrage erledigen | `rs.fuhrpark.ablauf.anfrage.fahrzeugAnfrageErledigen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Kfz-Kosten löschen | `rs.fuhrpark.ablauf.einstellungen.kfzKostenLoeschen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Kfz-Kosten speichern | `rs.fuhrpark.ablauf.einstellungen.kfzKostenSpeichern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Versicherung löschen | `rs.fuhrpark.ablauf.einstellungen.versicherungLoeschen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Versicherung speichern | `rs.fuhrpark.ablauf.einstellungen.versicherungSpeichern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Fahrzeug-Dokument löschen | `rs.fuhrpark.ablauf.flotte.fahrzeugDokumentLoeschen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Fahrzeug löschen | `rs.fuhrpark.ablauf.flotte.loeschen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Protokoll widerrufen | `rs.fuhrpark.ablauf.flotte.protokollWiderrufen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Fahrzeug speichern | `rs.fuhrpark.ablauf.flotte.speichern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Reparatur freigeben | `rs.fuhrpark.ablauf.reparaturFreigabe.reparaturFreigeben` | personne | non : aucun fait ne le déclenche |
| 3 | res | Abzug zurückziehen | `rs.fuhrpark.ablauf.schaden.abzugZurueckziehen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Verbrauchsregeln speichern | `rs.kraftstoff.ablauf.einstellungen.verbrauchRegelnSpeichern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Wegtoleranz speichern | `rs.kraftstoff.ablauf.einstellungen.wegToleranzSpeichern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Woche archivieren | `rs.kraftstoff.ablauf.einstellungen.wocheArchivieren` | personne | non : aucun fait ne le déclenche |
| 3 | res | Chat senden | `rs.kraftstoff.ablauf.leitstandBelegverfolgung.chatSenden` | personne | non : aucun fait ne le déclenche |
| 3 | res | An fehlenden Tankbeleg erinnern | `rs.kraftstoff.ablauf.leitstandBelegverfolgung.erinnern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Kraftstoff-Anfrage annehmen | `rs.kraftstoff.ablauf.leitstandEntscheidung.annehmen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Freigabe korrigieren | `rs.kraftstoff.ablauf.leitstandEntscheidung.freigabeKorrigieren` | personne | non : aucun fait ne le déclenche |
| 3 | res | Doppelbeleg freigeben | `rs.kraftstoff.ablauf.leitstandPruefung.doppelbelegFreigeben` | personne | non : aucun fait ne le déclenche |
| 3 | res | Prüfung wieder öffnen | `rs.kraftstoff.ablauf.leitstandPruefung.pruefungWiederOeffnen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Mit Lexoffice abgleichen | `rs.kraftstoff.ablauf.lexoffice.lexofficeAbgleichen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Erneut für Lexoffice freigeben | `rs.kraftstoff.ablauf.lexoffice.lexofficeErneutFreigeben` | personne | non : aucun fait ne le déclenche |
| 3 | res | Für Lexoffice freigeben | `rs.kraftstoff.ablauf.lexoffice.lexofficeFreigeben` | personne | non : aucun fait ne le déclenche |
| 3 | res | Lohnabzug vorschlagen | `rs.kraftstoff.ablauf.rueckforderung.lohnabzugVorschlagen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Rückzahlung anfordern | `rs.kraftstoff.ablauf.rueckforderung.rueckzahlungAnfordern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Rückzahlung wieder öffnen | `rs.kraftstoff.ablauf.rueckforderung.rueckzahlungWiederOeffnen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Vorschlag entscheiden | `rs.material.ablauf.ausgabe.vorschlagEntscheiden` | personne | non : aucun fait ne le déclenche |
| 3 | res | QR-Code der Baustelle entziehen | `rs.material.ablauf.baustellen_qr.baustellenQrEntziehen` | personne | non : aucun fait ne le déclenche |
| 3 | res | QR-Code der Baustelle erzeugen | `rs.material.ablauf.baustellen_qr.baustellenQrErzeugen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Inventar löschen | `rs.material.ablauf.katalog.inventarLoeschen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Inventar speichern | `rs.material.ablauf.katalog.inventarSpeichern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Verbrauchsart setzen | `rs.material.ablauf.katalog.verbrauchsartSetzen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Bewegungen leeren | `rs.material.ablauf.uebergabe_nachsorge.chefin.bewegungenLeeren` | personne | non : aucun fait ne le déclenche |
| 3 | res | „Nicht erhalten“ zurücknehmen | `rs.material.ablauf.verbrauch.nichtErhaltenZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Verbrauch zurücknehmen | `rs.material.ablauf.verbrauch.verbrauchZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Verlust durch Mitarbeiter entscheiden | `rs.material.ablauf.verlust.verlustMaEntscheiden` | personne | non : aucun fait ne le déclenche |
| 3 | res | Verlust nachträglich stornieren | `rs.material.ablauf.verlust.verlustNachtraeglichStornieren` | personne | non : aucun fait ne le déclenche |
| 3 | res | Unterkunft belegen | `rs.unterkunft.ablauf.belegung.belegen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Belegung ändern | `rs.unterkunft.ablauf.belegung.belegungAendern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Unterkunft freigeben | `rs.unterkunft.ablauf.belegung.freigeben` | personne | non : aucun fait ne le déclenche |
| 3 | res | Nachfassen bestätigen | `rs.unterkunft.ablauf.belegung.nachfassBestaetigen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Parameter setzen | `rs.unterkunft.ablauf.einstellungen.parameterSetzen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Regeln der Unterkunft setzen | `rs.unterkunft.ablauf.einstellungen.unterkunftRegeln.setzen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Entscheidung festhalten | `rs.unterkunft.ablauf.entscheidung.entscheidungFesthalten` | personne | non : aucun fait ne le déclenche |
| 3 | res | Kandidat hinzufügen | `rs.unterkunft.ablauf.entscheidung.kandidatHinzufuegen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Schritt der Suche setzen | `rs.unterkunft.ablauf.entscheidung.schrittSetzen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Zuordnung anlegen | `rs.unterkunft.ablauf.entscheidung.unterkunftZuordnung.anlegen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Unterkunft ändern | `rs.unterkunft.ablauf.haus.unterkunft.aendern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Unterkunft löschen | `rs.unterkunft.ablauf.haus.unterkunft.loeschen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Unterkunft mit Vertrag anlegen | `rs.unterkunft.ablauf.haus.unterkunftMitVertragAnlegen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Problem erledigen | `rs.unterkunft.ablauf.problemBuero.problemErledigen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Problem übernehmen | `rs.unterkunft.ablauf.problemBuero.problemUebernehmen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Zahlung klären | `rs.unterkunft.ablauf.vertragZahlung.klaerung` | personne | non : aucun fait ne le déclenche |
| 3 | res | Zahlung korrigieren | `rs.unterkunft.ablauf.vertragZahlung.korrigieren` | personne | non : aucun fait ne le déclenche |
| 3 | res | Zahlungsplan erzeugen | `rs.unterkunft.ablauf.vertragZahlung.planErzeugen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Vertrag ändern | `rs.unterkunft.ablauf.vertragZahlung.unterkunftVertrag.aendern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Vertrag anlegen | `rs.unterkunft.ablauf.vertragZahlung.unterkunftVertrag.anlegen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Vertrag beenden | `rs.unterkunft.ablauf.vertragZahlung.unterkunftVertrag.beenden` | personne | non : aucun fait ne le déclenche |
| 3 | res | Zahlung löschen | `rs.unterkunft.ablauf.vertragZahlung.unterkunftZahlung.loeschen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Vertrag zur Fiche nehmen | `rs.unterkunft.ablauf.vertragZahlung.vertragZurFiche` | personne | non : aucun fait ne le déclenche |
| 3 | res | Zuordnung ändern | `rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.aendern` | personne | non : aucun fait ne le déclenche |
| 3 | res | Zuordnung anlegen | `rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.anlegen` | personne | non : aucun fait ne le déclenche |
| 3 | res | Zuordnung wieder öffnen | `rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.wiederOeffnen` | personne | non : aucun fait ne le déclenche |
| 3 | terrain | Leistungsnachweis archivieren | `te.phasec.dokumentArchiv.dokumentArchivieren` | personne | non : aucun fait ne le déclenche |
| 3 | terrain | Zustand des Dokuments setzen | `te.phasec.lnBuero.dokumentZustandSetzen` | personne | non : aucun fait ne le déclenche |
| 3 | terrain | Leistungsnachweis freigeben | `te.phasec.lnBuero.lnwFreigeben` | personne | non : aucun fait ne le déclenche |
| 3 | verw | Dokumenttyp endgültig löschen | `vw.dokumentRegister.dokumentTypEndgueltigLoeschen` | personne | non : aucun fait ne le déclenche |
| 3 | verw | Dokument endgültig löschen | `vw.nachweisAblauf.dokumentEndgueltigLoeschen` | personne | non : aucun fait ne le déclenche |
| 3 | verw | Dokument endgültig löschen | `vw.personalakteDokument.dokumentEndgueltigLoeschen` | personne | non : aucun fait ne le déclenche |
| 3 | verw | Urlaubskonten auf Personentage umstellen | `vw.urlaubKonto.urlaubEinheitUmstellen` | personne | non : aucun fait ne le déclenche |
| 2 | geld | Dossier anlegen (Plan) | `gd.smart.dossierFall.app.dossierAnlegen` | personne | non : aucun fait ne le déclenche |
| 2 | geld | Dossier anlegen | `gd.smart.dossierFall.dossierAnlegen` | personne | non : aucun fait ne le déclenche |
| 2 | geld | Befund anlegen | `gd.statistik.befund.befundAnlegen` | personne | non : aucun fait ne le déclenche |
| 2 | geld | DATEV-Einstellungen setzen | `gd.statistik.datevEinstellungen.datevEinstellungenSetzen` | personne | non : aucun fait ne le déclenche |
| 2 | geld | Eigene Kosten speichern | `gd.statistik.eigeneKosten.eigeneKostenSpeichern` | personne | non : aucun fait ne le déclenche |
| 2 | geld | Entscheidung korrigieren | `gd.statistik.entscheidungVorschlag.entscheidungKorrigieren` | personne | non : aucun fait ne le déclenche |
| 2 | geld | Entscheidung vorschlagen | `gd.statistik.entscheidungVorschlag.entscheidungVorschlagen` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Im Postfach der Abteilung antworten | `km.chat.abteilungPostfach.abteilungAntworten` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Antwort der Disposition senden | `km.chat.dispoAntwortet.dispoSenden` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Fakt in einen Faden senden | `km.chat.faktFaden.faktFadenSenden` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Aufgabe übernehmen | `km.dispoteam.anfragen.aufgabeUebernehmen` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Aufgabe geben | `km.dispoteam.aufgabeGeben.aufgabeGeben` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Nachricht weiterleiten | `km.dispoteam.chatOrdnen.weiterleiten` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Direktnachricht senden | `km.dispoteam.direktnachricht.direktnachrichtSenden` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Direktnachricht zurücknehmen | `km.dispoteam.direktnachricht.direktnachrichtZuruecknehmen` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Frage beantworten | `km.dispoteam.direktnachrichtEmpfangen.frageBeantworten` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Auf Direktnachricht reagieren | `km.dispoteam.direktnachrichtEmpfangen.reagierenDirekt` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Direktnachricht senden | `km.dispoteam.erinnerung.direktnachrichtSenden` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Erinnerung absagen | `km.dispoteam.erinnerung.erinnerungAbsagen` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Nachricht der Gruppe löschen | `km.dispoteam.ganzesTeam.gruppeNachrichtLoeschen` | personne | non : aucun fait ne le déclenche |
| 2 | komm | In der Gruppe reagieren | `km.dispoteam.ganzesTeam.gruppeReagieren` | personne | non : aucun fait ne le déclenche |
| 2 | komm | In der Gruppe schreiben | `km.dispoteam.ganzesTeam.gruppeSenden` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Gruppe stummschalten | `km.dispoteam.ganzesTeam.gruppeStumm` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Nachricht bearbeiten | `km.dispoteam.ganzesTeam.nachrichtBearbeiten` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Nachricht an den Mitarbeiter senden | `km.dispoteam.mitarbeiterFaden.maNachrichtSenden` | personne | non : aucun fait ne le déclenche |
| 2 | komm | Nachrichten aus dem Showroom übernehmen | `km.dispoteam.showroomUebernahme.nachrichtenUebernehmen` | personne | non : aucun fait ne le déclenche |
| 2 | ln | Sakra wegen fehlender LN anschreiben | `ln.ln.mahnen.sakraAnschreiben` | personne | non : aucun fait ne le déclenche |
| 2 | ln | Nachtrag abrechnen | `ln.ln.nachtragAbrechnen.nachtragAbrechnen` | personne | non : aucun fait ne le déclenche |
| 2 | ln | Leistungsnachweis drehen | `ln.ln.pruefung.lnDrehen` | personne | non : aucun fait ne le déclenche |
| 2 | ln | RE setzen | `ln.ln.rechnung.reSetzen` | personne | non : aucun fait ne le déclenche |
| 2 | ln | Art des Leistungsnachweises wählen | `ln.ln.selbstHochladen.lnArtWaehlen` | personne | non : aucun fait ne le déclenche |
| 2 | ln | Fehlende Unterschrift anfordern | `ln.ln.unterschrift.unterschriftAnfordern` | personne | non : aucun fait ne le déclenche |
| 2 | plan | Gesprächstermin festlegen | `pl.abwesenheit.gespraechTermin.gespraechTerminAnlegen` | personne | non : aucun fait ne le déclenche |
| 2 | plan | Gesprächstermin verschieben | `pl.abwesenheit.gespraechTermin.gespraechTerminVerschieben` | personne | non : aucun fait ne le déclenche |
| 2 | plan | Fall der Unterkunft beantworten | `pl.app.unterkunftBedarf.fallBeantworten` | personne | non : aucun fait ne le déclenche |
| 2 | plan | Fahrgemeinschafts-Vorschlag entscheiden | `pl.befehle.fahrgemeinschaft.fahrgemeinschaftBestaetigen` | personne | non : aucun fait ne le déclenche |
| 2 | plan | LN-Klärung beantworten | `pl.durchfuehrung.feststellen.lnKlaerungBeantworten` | personne | non : aucun fait ne le déclenche |
| 2 | plan | Adressen erfassen | `pl.einsatzsteuerung.entfernungsMatrix.adressenErfassen` | personne | non : aucun fait ne le déclenche |
| 2 | plan | Entfernung korrigieren | `pl.einsatzsteuerung.entfernungsMatrix.distanzKorrigieren` | personne | non : aucun fait ne le déclenche |
| 2 | plan | Gewichtung speichern | `pl.einsatzsteuerung.planungsregelnEinstellen.baremSpeichern` | personne | non : aucun fait ne le déclenche |
| 2 | plan | Steuerfall beantworten | `pl.einsatzsteuerung.steuerfall.fallBeantworten` | personne | non : aucun fait ne le déclenche |
| 2 | plan | Leitlinien und Schwellen speichern | `pl.koordination.gfSteuerung.gfLeitlinienSpeichern` | personne | non : aucun fait ne le déclenche |
| 2 | projekte | Aushang veröffentlichen | `pj.anschlaege.aushangVeroeffentlichen.aushangVeroeffentlichen` | personne | non : aucun fait ne le déclenche |
| 2 | projekte | Bautagebuch freigeben | `pj.bautagebuch.freigabe.freigeben` | personne | non : aucun fait ne le déclenche |
| 2 | projekte | Dokumentation für den Auftraggeber bereitstellen | `pj.bautagebuch.freigabe.fuerAuftraggeber` | personne | non : aucun fait ne le déclenche |
| 2 | projekte | Mehrleistung als Nachtrag erfassen | `pj.projekte.ablauf.nachtragKreislauf.mehrleistungAlsNachtrag` | personne | non : aucun fait ne le déclenche |
| 2 | projekte | Nachtrag ändern | `pj.projekte.ablauf.nachtragKreislauf.nachtragAendern` | personne | non : aucun fait ne le déclenche |
| 2 | projekte | Status des Nachtrags setzen | `pj.projekte.ablauf.nachtragKreislauf.nachtragStatusSetzen` | personne | non : aucun fait ne le déclenche |
| 2 | projekte | Datum des NT-Antrags festschreiben | `pj.projekte.ablauf.nachtragKreislauf.ntAntragDatumFestschreiben` | personne | non : aucun fait ne le déclenche |
| 2 | projekte | Offene Positionen anlegen | `pj.projektierung.besetzung.positionenAnlegen` | personne | non : aucun fait ne le déclenche |
| 2 | projekte | Schicht aus dem Sicherungsplan anlegen | `pj.projektierung.schichtAusPlan.schichtAusPlanAnlegen` | personne | non : aucun fait ne le déclenche |
| 2 | projekte | Material an das Lager melden | `pj.projektierung.wochenplan.lagerMelden` | personne | non : aucun fait ne le déclenche |
| 2 | projekte | Schichten als Serie anlegen | `pj.projektierung.wochenplan.schichtenSerieAnlegen` | personne | non : aucun fait ne le déclenche |
| 2 | projekte | Plan in den Wochenplan übernehmen | `pj.projektierung.wochenplan.wochenplanUebernehmen` | personne | non : aucun fait ne le déclenche |
| 2 | res | Problem der Fahrgemeinschaft melden | `rs.fahrgemeinschaft.ablauf.probleme.melden` | personne | non : aucun fait ne le déclenche |
| 2 | res | Anfrage zuordnen | `rs.fuhrpark.ablauf.anfrage.anfrageZuordnen` | personne | non : aucun fait ne le déclenche |
| 2 | res | Begründung der Woche speichern | `rs.kraftstoff.ablauf.einstellungen.wochenBegruendungSpeichern` | personne | non : aucun fait ne le déclenche |
| 2 | res | Unterkunft zuordnen (Befehl) | `rs.unterkunft.ablauf.belegung.befehle.unterkunftZuordnen` | personne | non : aucun fait ne le déclenche |
| 2 | res | Unterkunft zuordnen | `rs.unterkunft.ablauf.belegung.unterkunftZuordnen` | personne | non : aucun fait ne le déclenche |
| 2 | res | Rückblick setzen | `rs.unterkunft.ablauf.entscheidung.rueckblickSetzen` | personne | non : aucun fait ne le déclenche |
| 2 | res | Suche beauftragen | `rs.unterkunft.ablauf.wochenplanBedarf.sucheBeauftragen` | personne | non : aucun fait ne le déclenche |
| 2 | terrain | Dokument korrigieren | `te.phasec.lnBuero.dokumentKorrigieren` | personne | non : aucun fait ne le déclenche |
| 2 | verw | Zuordnungsvorschläge für neue Dokumente setzen | `dc.vorschlaegeAuto` | personne | non : aucun fait ne le déclenche |

## Message de Z2 (compte 4, 23.12)
La Zwilling-Steuerung dit maintenant quand il agit : seulement avec une app de bureau ouverte, et tes quatre pas au serveur dès que `vernetzung:server_lauf_1223` est allumée. Si ta liste change, écris-le ici ; la mienne est `src/modules/zwillingNeu/steuerung/auskunft.js#SERVER_SCHRITTE` (branche `c4/zwilling-steuerung-info-1223`).
