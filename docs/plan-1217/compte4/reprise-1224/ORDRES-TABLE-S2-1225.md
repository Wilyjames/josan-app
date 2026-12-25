# TABLE ORDRE × PROFIL × EFFET RELU (S2, bureau)

Faits **400** / 413 ordres · restants **13**.
- **354** dits à Wily dans l'app montée (carte, Ja, effet relu ; 278 rendus ensuite par « Rückgängig »).
- **46** prouvés seulement par nos essais automatiques, avec les vraies portes de l'app : carte, Ja, effet relu. Dans l'app montée la carte s'arrête, le plus souvent parce que le monde inventé n'a pas la chose (aucun Vorfall, aucun Leistungsnachweis préparé). Pas encore vus à l'écran jusqu'au bout.
- Cinq de ces ordres finissent par une réponse ou un écran, c'est voulu : pfaendung (décision de COORD : Wily montre seulement l'écran), gibt_nicht et kb_karte (l'app ne le fait pas, Wily le dit), machbar et fahrtunterkunft (Wily répond).
- 2228 paires ordre × profil autorisées, 530 jouées. La même porte sert à tous les profils : seul le droit change, et le serveur le juge.

Monde inventé, aucun vrai nom. Refaire : `scripts/wily-tafel-1225/` (sammeln.py puis tafel.py).

## Restants

| Ordre | Titre | Ce que l'app a répondu |
|---|---|---|
| po_person_zeit | Uhrzeit der Schicht ändern | Wily répond, l'ordre ne part pas : W Wily 12:48 Falls du damit etwas melden oder ändern wolltest: Es ist noch nichts geändert. Fakten Piet Entwurf ist am Montag, 28.12.2026, nicht eingeplant. Es gibt dort  |
| po_runde | Alle fragen, die frei sind | Wily répond, l'ordre ne part pas : W Wily 11:39 Verstanden Gemeint : konnen Zeit : 30.12.2026 Baustelle : Musterstadt Gbf Person : Dario Beispiel Das habe ich als Auftrag verstanden. Fakten Es ist noch nic |
| ln_sammel | Leistungsnachweise in einer Datei | carte arrêtée : ausgeführt. Was geschehen ist: Alle in eine PDF-Datei legen nicht durchgeführt Die Dateien lassen sich gerade nicht lesen. Es wurde nichts erstellt. |
| lnmail_senden | Leistungsnachweise an den Kunden senden | carte arrêtée : Leistungsnachweise an den Kunden senden Entwurf — so nicht möglich Projekt Projekt Übung Drei Kunde Kunde Drei In diesem Zeitraum gibt es keinen Leistungsnachweis. Nein |
| dk_senden | Leistungsnachweis an die Sakra senden | carte arrêtée : Leistungsnachweis an die Sakra senden Entwurf — so nicht möglich Leistungsnachweis ohne Nummer, Musterstadt Gbf / Beispielhausen Bf, 13.07.2026 bis 08.01.2027 Stand zu er |
| lage-spaeter | Später | Wily répond, l'ordre ne part pas : W Wily 12:48 Da bin ich nicht sicher. Es ist nichts passiert. Fakten Die 1 finde ich in „Später“ nicht wieder. Was soll ich tun? Verfeinern Als Aufgabe an Verwaltung War  |
| zwilling-nacht-stoppen | Zwilling heute Nacht stoppen | carte arrêtée : Zwilling heute Nacht stoppen Entwurf — so nicht möglich Heute Nacht macht der Zwilling nichts allein. Es gibt nichts zu stoppen. Nein |
| qa-dossier-loesung | Lösung im Dossier bestätigen | carte arrêtée : Lösung im Dossier bestätigen Entwurf — so nicht möglich In keinem offenen Dossier wartet eine Lösung auf die Bestätigung. Nein |
| kg_fordern | Rückzahlung anfordern | carte arrêtée : Rückzahlung anfordern Entwurf — so nicht möglich Bei Cleo Musterfeld gibt es nichts zurückzufordern. Zurück muss Geld nur, wenn die Schicht ausgefallen ist. Nein |
| tb-auftrag | Auftrag übernehmen | carte arrêtée : Auftrag übernehmen Entwurf — so nicht möglich Kein Auftrag wartet darauf, dass du ihn übernimmst. Nein |
| entscheidung_fall | Entscheidung treffen | carte arrêtée : Entscheidung treffen Es fehlt noch etwas Entscheidung Rechnung zur Woche fehlt, Modellingen Hbf, Nummer 1 Mit welcher Begründung? Zum Beispiel: Vertag die Entscheidung „L |
| uebersetzen | Nachricht übersetzen | carte arrêtée : Nachricht übersetzen Entwurf — so nicht möglich Text Treffpunkt ist Tor 3 Die Übersetzung ist gerade ausgeschaltet. Nein |
| azk-ausgleichen | Minus aus dem Konto ausgleichen | carte arrêtée : Minus aus dem Konto ausgleichen Entwurf — so nicht möglich Monat Dezember 2026 Person Cleo Musterfeld Konto vorher 0 Std. Cleo Musterfeld hat im Dezember 2026 keine Beweg |

## Prouvés par essai, à voir encore dans l'app

| Ordre | Titre | Essai | Ce que l'app montée a répondu |
|---|---|---|---|
| bericht_anhang | Anhang entfernen | Ja | carte arrêtée : Anhang entfernen Entwurf — so nicht möglich An keinem Bericht hängt eine Datei. Nein |
| datei_stand_weg | Bearbeitungsstand entfernen | Ja puis Rückgängig | carte arrêtée : Bearbeitungsstand entfernen Entwurf — so nicht möglich Bei keinem Dokument ist ein Stand eingetragen. Nein |
| chat_aufgabe | Aufgabe aus den Nachrichten abhaken | Ja | carte arrêtée : Aufgabe aus den Nachrichten abhaken Entwurf — so nicht möglich In deinen Nachrichten ist keine Aufgabe offen. Nein |
| wirkung | Wirkung einer Maßnahme eintragen | Ja | carte arrêtée : Wirkung einer Maßnahme eintragen Entwurf — so nicht möglich Es ist noch keine Maßnahme in Umsetzung. Vorher lässt sich nichts messen. Nein |
| vorschlag_neu | Vorschlag berichtigen | Ja puis Rückgängig | carte arrêtée : Vorschlag berichtigen Entwurf — so nicht möglich Es gibt keinen Vorschlag, der noch offen ist. Geprüfte Vorschläge bleiben, wie sie sind. Nein |
| dk_abgelehnt | Vom Kunden abgelehnt | Ja | carte arrêtée : Vom Kunden abgelehnt Entwurf — so nicht möglich Leistungsnachweis ohne Nummer, Musterstadt Gbf / Beispielhausen Bf, 13.07.2026 bis 08.01.2027 Stand zu ergänzen Ablehnen k |
| dk_feld | Angabe im Leistungsnachweis ändern | Ja puis Rückgängig | carte arrêtée : Angabe im Leistungsnachweis ändern Entwurf — so nicht möglich Leistungsnachweis ohne Nummer, Musterstadt Gbf / Beispielhausen Bf, 13.07.2026 bis 08.01.2027 Stand zu ergän |
| ln_phase | Stand des Leistungsnachweises | Ja puis Rückgängig | carte arrêtée : Angabe im Leistungsnachweis ändern Es fehlt noch etwas Leistungsnachweise ohne Nummer, Modellingen Hbf / Übungstal Tunnel, 13.07.2026 bis 10.01.2027 Welcher Leistungsnach |
| fragen | Andere Abteilung fragen | Ja puis Rückgängig | Wily répond, l'ordre ne part pas : W Wily 12:51 Verstanden Zeit : 26.12.2026 „Freie Fahrzeuge“ gehört nicht zu deinem Bereich. Sehen können es: Fuhrpark oder Einsatzleitung. Das darf ich für dich nicht. So |
| nk-schliessen | Abweichung schließen | Ja puis Rückgängig | carte arrêtée : Abweichung schließen Entwurf — so nicht möglich Abweichung Probeheim Strecke: Absperrung unvollständig (Übung) Maßnahmen keine Das fehlt noch: Bewertung fehlt, Sofortmaßn |
| qa-freigabe-weg | QM-Freigabe zurückziehen | Ja puis Rückgängig | carte arrêtée : QM-Freigabe zurückziehen Entwurf — so nicht möglich Diese Vorlage ist nicht freigegeben. Nein |
| qa-dossier-weiter | Dossier weitergeben | Ja | carte arrêtée : Dossier weitergeben Entwurf — so nicht möglich Du hast kein offenes Dossier. Nein |
| qa-dossier-spaeter | Dossier verschieben | Ja puis Rückgängig | carte arrêtée : Dossier verschieben Entwurf — so nicht möglich Du hast kein offenes Dossier. Nein |
| lehre-auf | Lektion wieder öffnen | Ja puis Rückgängig | carte arrêtée : Lektion wieder öffnen Entwurf — so nicht möglich Es gibt keine geschlossene Lektion. Nein |
| lehre-zu | Lektion schließen | Ja puis Rückgängig | carte arrêtée : Lektion schließen Entwurf — so nicht möglich Es gibt keine offene Lektion. Nein |
| fz_frei | Freies Fahrzeug zuteilen | Ja puis Rückgängig | carte arrêtée : Freies Fahrzeug zuteilen Entwurf — so nicht möglich Person Nico Versuch Fahrzeug XX-UE 107, Kleinwagen 8 Zeitraum ab 25.12.2026, bis auf Weiteres Nico Versuch · Kein Führ |
| fahrt | Fahrt bestätigen | Ja puis Rückgängig | Wily répond, l'ordre ne part pas : W Wily 09:01 Da bin ich nicht sicher. Es ist nichts passiert. Fakten Musterstadt Gbf finde ich in „Fahrt bestätigen (vorbereitet)“ nicht wieder. Was soll ich tun? Verfein |
| unterweisung | Unterweisung zuweisen | Ja puis Rückgängig | carte arrêtée : Unterweisung zuweisen Entwurf — so nicht möglich Du verwaltest keine Unterweisung. Zuweisen kann, wer die Gruppe verwaltet. Nein |
| einladung | Zur App einladen | Ja | carte arrêtée : ausgeführt. Was geschehen ist: Die Einladung an person-pa-ma-01@bank.test senden nicht durchgeführt Dieser Bereich konnte nicht geladen werden. (HTTP 404) |
| uk_klaerung | Mietzahlung klären | Ja puis Rückgängig | carte arrêtée : Mietzahlung klären Entwurf — so nicht möglich Unterkunft Pension Probe Monat 12/2026 Für diesen Monat ist keine Fälligkeit eingetragen. Nein |
| uk_schluessel | Schlüssel eintragen | Ja puis Rückgängig | carte arrêtée : Schlüssel eintragen Entwurf — so nicht möglich Unterkunft Pension Probe Der Schlüssel steht beim Vertrag, und Pension Probe hat keinen laufenden Vertrag. Leg zuerst den V |
| fg_fahrer | Fahrer wechseln | Ja puis Rückgängig | carte arrêtée : ausgeführt. Was geschehen ist: Alba Testmann als Fahrer eintragen nicht durchgeführt Alba Testmann fährt am 30.12.2026 schon: Musterstadt Gbf (als Mitfahrer) — erst dort  |
| fg_autos | Autos zusammenstellen | Ja puis Rückgängig | carte arrêtée : Autos zusammenstellen Entwurf — so nicht möglich Tag 29.12.2026 Auto 1, Probeheim Strecke Fahrer Arvid Brachfeld, XX-UE 102, mit Elif Übungsberg, Abfahrt offen Ohne Auto  |
| vs_meldung | Meldung an die Versicherung vorbereiten | Ja puis Rückgängig | carte arrêtée : Meldung an die Versicherung vorbereiten Entwurf — so nicht möglich Fahrzeug XX-UE 104 Eingetragen XX-UE 104, Panne am 24.12.2026 · XX-UE 104, Panne am 24.12.2026 Mehrere  |
| konto_loeschen | Konto löschen | Ja | carte arrêtée : Konto löschen Entwurf — so nicht möglich Person Piet Entwurf Piet Entwurf hat noch kein Konto. Sag zum Beispiel: Lade Piet Entwurf zur App ein Nein |
| konto_sperren | Zugang sperren oder öffnen | Ja puis Rückgängig | carte arrêtée : Zugang sperren oder öffnen Entwurf — so nicht möglich Person Sverre Morgental Sverre Morgental hat noch kein Konto. Sag zum Beispiel: Lade Sverre Morgental zur App ein Ne |
| konto_rolle | Rolle ändern | Ja puis Rückgängig | carte arrêtée : Rolle ändern Entwurf — so nicht möglich Person Sverre Morgental Sverre Morgental hat noch kein Konto. Sag zum Beispiel: Lade Sverre Morgental zur App ein Nein |
| verlauf-richtig | Verlauf richtigstellen | Ja | carte arrêtée : Verlauf richtigstellen Entwurf — so nicht möglich An diesem Tag steht nichts im Verlauf. Nein |
| ablehnung-grund | Grund der Ablehnung ändern | Ja puis Rückgängig | carte arrêtée : Grund der Ablehnung ändern Entwurf — so nicht möglich Du hast keine Mitteilung abgelehnt. Nein |
| vorschlag-aufgabe | Vorschlag als Aufgabe übernehmen | Ja | Wily répond, l'ordre ne part pas : W Wily 12:50 Da bin ich nicht sicher. Es ist nichts passiert. Fakten Die 1 finde ich in „Vorschlag als Aufgabe übernehmen“ nicht wieder. Was soll ich tun? Verfeinern Als  |
| tb-hinweis | Datenschutzhinweis bestätigen | Ja | carte arrêtée : Datenschutzhinweis bestätigen Entwurf — so nicht möglich Datenschutz-Funktionen sind ausgeschaltet Nein |
| tb-schwarz | Tagesbericht schwärzen | Ja | carte arrêtée : Tagesbericht schwärzen Entwurf — so nicht möglich Wily braucht einen Tag. Zum Beispiel: Schwärze den Verlauf in meinem Tagesbericht vom 15.12. Nein |
| ln-zeit-um | Leistungszeitraum umhängen | Ja puis Rückgängig | carte arrêtée : Leistungszeitraum umhängen Entwurf — so nicht möglich Dafür ist noch kein Leistungszeitraum bestätigt. Zum Beispiel: Häng den Leistungszeitraum von Hanau in KW 51 auf Kas |
| bericht_stand | Bericht bearbeiten | Ja puis Rückgängig | carte arrêtée : Bericht bearbeiten Entwurf — so nicht möglich Hier ist gerade nichts offen. Nein |
| scanzu | Scan zuordnen | Ja | carte arrêtée : Scan zuordnen Entwurf — so nicht möglich Es liegt kein Scan ohne Baustelle da. Neue Scans lädst du bei den Leistungsnachweisen hoch. Nein |
| lektion | Lektion festhalten | Ja puis Rückgängig | carte arrêtée : Lektion festhalten Entwurf — so nicht möglich Baustelle Modellingen Hbf Gilt für den Kunden Kunde Drei Lektion Funkgeräte laden, weil sie leer waren Eine Lektion braucht  |
| ist-nach-plan | Planzeit als Ist-Zeit übernehmen | Ja puis Rückgängig | carte arrêtée : Planzeit als Ist-Zeit übernehmen Entwurf — so nicht möglich Person Bruno Probst-Probe Tag 24.12.2026 Hier ist schon eine Ist-Zeit eingetragen, oder die Planzeit fehlt. Ne |
| durchfuehrung | Durchführung eintragen | Ja puis Rückgängig | carte arrêtée : Durchführung eintragen Schon erledigt, nichts mehr zu tun Person Cleo Musterfeld Tag 24.12.2026 Baustelle Beispielhausen Bf Bisher durchgeführt Neu durchgeführt Das ist s |
| planungsfall | Planungsfall abschließen | Ja | carte arrêtée : Planungsfall abschließen Schon erledigt, nichts mehr zu tun Es ist kein Planungsfall offen. |
| azk-auszahlen | Überstunden auszahlen | Ja puis Rückgängig | carte arrêtée : Überstunden auszahlen Entwurf — so nicht möglich Monat Dezember 2026 Person Alba Testmann Konto vorher 0 Std. Alba Testmann hat im Dezember 2026 keine Bewegung auf dem Ar |
| azk-vortragen | Überstunden vortragen | Ja | carte arrêtée : Überstunden vortragen Entwurf — so nicht möglich Monat Dezember 2026 Person Joris Fernbach Konto vorher 5 Std. Joris Fernbach hat im Dezember 2026 keine Überstunden, über |
| lohn-monat-auf | Monat wieder öffnen | Ja | carte arrêtée : Monat wieder öffnen Entwurf — so nicht möglich Monat November 2026 November 2026 ist nicht abgeschlossen. Es gibt nichts zu öffnen. Nein |
| datev-datei | DATEV-Datei erstellen | Ja | carte arrêtée : DATEV-Datei erstellen Entwurf — so nicht möglich Monat November 2026 Für November 2026 ist noch kein Lohn freigegeben. Erst danach gibt es eine Datei. Sag zum Beispiel: G |
| monat-abschluss | Monat abschließen | Ja puis Rückgängig | carte arrêtée : Monat abschließen Entwurf — so nicht möglich Monat November 2026 Fehlt noch Lohn ohne schwere Auffälligkeit: 165 offen Der Monat ist noch nicht fertig. Wily kann das anfo |
| import-namen | Unbekannte Namen zuordnen | Ja puis Rückgängig | carte arrêtée : Unbekannte Namen zuordnen Entwurf — so nicht möglich Ab heute steht kein unbekannter Name im Plan. Nein |
| sicherung | Sicherung einspielen | Ja | Wily répond, l'ordre ne part pas : W Wily 09:48 Das gehört nicht zu deinem Bereich. Fakten Das macht der Administrator. Soll ich es weitergeben? Verfeinern An den Administrator War das hilfreich? Ja Nein N |

## Faits dans l'app montée

| Ordre | Titre | Phrase jouée | Profil | Effet | Profils qui ont le droit |
|---|---|---|---|---|---|
| einsatz_freigeben | Für den Urlaub freigeben | Gib Hanno Scheinbar für den Urlaub frei | einsatzleiter | fait, relu, rendu | 14 |
| funktion_aendern | Funktion ändern | Gib Alba Testmann zusätzlich die Funktion SA | verwaltung | fait, relu, rendu | 14 |
| po_wer_frei | Wer ist frei? | Wer ist am 28.12.2026 frei? | einsatzleiter | question répondue | 2 |
| po_person_tag | Schicht einer Person verlegen | Nimm Elif Übungsberg am 29.12.2026 aus dem Plan / ja / Verleg die Schicht von Elif Übungsberg vom 28.12.2026 a | einsatzleiter | fait, relu, rendu | 2 |
| po_dazu | Posten im Plan anlegen | Enno Sandmark braucht am 28.12.2026 noch einen zweiten SI | einsatzleiter | fait, relu, rendu | 2 |
| po_kann_nicht | Ersatz einplanen | Bruno Probst-Probe kann am 28.12.2026 nicht / Ersatz suchen und einplanen | einsatzleiter | fait, relu, rendu | 2 |
| po_reicht | Aus dem Plan nehmen | Für Musterstadt am 28.12.2026 reichen zwei Leute / Nimm Bruno Probst-Probe am 28.12.2026 aus dem Plan | einsatzleiter | fait, relu, rendu | 2 |
| po_ersatz | Ersatz einplanen | Ersetze Bruno Probst-Probe am 29.12.2026 durch Ida Fantasius | einsatzleiter | fait, relu, rendu | 2 |
| po_zurueck | Entfernte Schicht zurückholen | Hol die Schicht von Alba Testmann am 30.12.2026 wieder zurück | einsatzleiter | fait, relu, rendu | 2 |
| po_funktion | Funktion ändern | Ändere die Funktion von Bruno Probst-Probe am 28.12.2026 auf Helfer | einsatzleiter | fait, relu, rendu | 2 |
| po_frei | Aus dem Plan nehmen | Nimm Alba Testmann und Bruno Probst-Probe am 30.12.2026 aus dem Plan | einsatzleiter | fait, relu, rendu | 2 |
| po_ein | Im Plan einplanen | Plane Ida Fantasius am 29.12.2026 in Musterstadt Gbf ein | einsatzleiter | fait, relu, rendu | 2 |
| po_versatz | Uhrzeit der Schicht ändern | Mach die Schicht in Musterstadt Gbf am 28.12.2026 eine Stunde später | einsatzleiter | fait, relu, rendu | 2 |
| po_tag | Schicht auf einen anderen Tag legen | Verleg die Schicht in Modellingen Hbf vom 28.12.2026 auf den 31.12.2026 / 1. Auf Donnerstag kopieren | einsatzleiter | fait, relu | 2 |
| po_zusage | Zusage eintragen | Trag ein, dass Joris Fernbach für den 30.12.2026 zugesagt hat | einsatzleiter | fait, relu, rendu | 2 |
| po_storno | Schicht absagen | Sag die Schicht in Musterstadt am 31.12.2026 ab: Sperrung fällt aus | einsatzleiter | fait, relu, rendu | 2 |
| po_zeit | Uhrzeit der Schicht ändern | Stell die Schicht in Musterstadt Gbf am 28.12.2026 auf 6 bis 14 Uhr | einsatzleiter | fait, relu, rendu | 2 |
| po_posten | Posten im Plan anlegen | Leg in Musterstadt am 29.12.2026 einen Posten SI dazu | einsatzleiter | fait, relu, rendu | 2 |
| po_laufzeit | Baustelle verlängern | Verlängere die Baustelle Testdorf bis 31.01.2027 | projektmanager | fait, relu, rendu | 3 |
| regler_frage | Einstellung zeigen | Was passiert, wenn ich die Frist für Tankbelege auf 24 Stunden stelle? | chefin, einsatzleiter, kraftstoff, lohn, teamleiter | question répondue | 14 |
| regler_setzen | Einstellung ändern | Stell die Frist für Leistungsnachweise auf 2 Tage | chefin, master | fait, relu, rendu | 14 |
| regler_stufe | Einstellung zeigen | Stell den Zwilling auf Stufe 3 | chefin | question répondue | 14 |
| mt_lieferschein | Lieferschein drucken | Druck einen Lieferschein für Musterstadt | material | fait, relu | 3 |
| fz_bussgeld | Bußgeld eintragen | Trag ein Bußgeld für Kombi 3 ein: 30 Euro am 20.12.2026, zu schnell gefahren / 14:20 | fuhrpark | fait, relu, rendu | 2 |
| ln_frei_weg | Freigabe zurücknehmen | Nimm den Leistungsnachweis Musterstadt Gbf vom 22.12.2026 an / ja / Nimm die Freigabe vom Leistungsnachweis Mu | lnb | fait, relu | 2 |
| baustelle_adresse | Adresse der Baustelle | Die Adresse der Baustelle Musterstadt Gbf ist Bahnhofstraße 1, 12345 Musterstadt | master | fait, relu, rendu | 14 |
| auftrag_projekt | Auftrag einem Projekt zuordnen | Ordne den Auftrag A-1001 dem Projekt P-9001 zu | projektmanager | fait, relu, rendu | 3 |
| fz_notiz | Notiz am Fahrzeug | Trag ein Bußgeld für Kombi 4 ein: 25 Euro am 19.12.2026 / Notiz am Kombi 3: Reifen quietschen | fuhrpark | fait, relu, rendu | 2 |
| fz_doppelt | Doppelte Schadensmeldung löschen | Lösch die doppelte Schadensmeldung am Bus 5 | fuhrpark | fait, relu | 2 |
| fz_tausch_zwei | Fahrzeuge tauschen | Tausche die Fahrzeuge von Ida Fantasius und Enno Sandmark | fuhrpark | fait, relu, rendu | 2 |
| person_pnr | Personalnummer eintragen | Trag bei Alba Testmann die Personalnummer 4711 ein | lohn | fait, relu, rendu | 2 |
| gibt_nicht | So geht es hier | Leg die Rechnung in Lexoffice an |  | carte arrêtée | 14 |
| person_name | Name ändern | Korrigier den Namen von Piet Entwurf auf Peter Entwurf | verwaltung | fait, relu, rendu | 2 |
| datei_stand | Stand eines Dokuments | Setz das Dokument ln_uebung_A_2026-12-21.pdf auf in Bearbeitung | lnb | fait, relu, rendu | 8 |
| datei_neu | Neues Dokument anfordern | Fordere das Dokument Erste Hilfe von Hanno Scheinbar neu an: der Scan ist unscharf | verwaltung | fait, relu, rendu | 8 |
| buero_kondition_weg | Büro-Kondition wegnehmen | Setz die Büro-Kondition von Alba Testmann auf 120 Stunden im Monat / ja / Nimm die Büro-Kondition von Alba Tes | lohn | fait, relu, rendu | 2 |
| erinnerung_absagen | Geplante Erinnerung absagen | Erinner mich morgen um 9 Uhr: Kran anrufen / ja / Sag die geplante Erinnerung ab | chefin | fait, relu, rendu | 14 |
| lnmail_adresse | E-Mail-Adresse des Kunden | Trag beim Projekt Übung Drei die E-Mail kunde@example.com für die Leistungsnachweise ein | chefin | fait, relu | 6 |
| ln_erhalten | Leistungsnachweis per WhatsApp erhalten | Der Leistungsnachweis Musterstadt Gbf kam per WhatsApp | lnb | fait, relu, rendu | 2 |
| dk_fassung | Neue Fassung anlegen | Mach eine neue Fassung vom Leistungsnachweis Musterstadt Gbf: neue Zeiten | lnb, lohn | fait, relu, rendu | 8 |
| dk_archiv | Leistungsnachweis ins Archiv | Leg den Leistungsnachweis Musterstadt Gbf ins Archiv: erledigt | chefin, lnb | fait, relu | 1 |
| dk_korrektur | Korrektur verlangen | Verlang eine Korrektur am Leistungsnachweis Musterstadt Gbf: Stunden falsch | lnb | fait, relu | 8 |
| gr_nachweis | An einen Nachweis erinnern | Erinnere alle, deren SiPo-Schein in den nächsten 365 Tagen abläuft | verwaltung | fait, relu, rendu | 3 |
| gr_fahrer | An alle Fahrer schreiben | Schreib allen Fahrern: Morgen bitte Eis kratzen | fahrgemeinschaft | fait, relu, rendu | 8 |
| gr_massnahme | An Maßnahmen erinnern | Erinnere alle mit überfälligen Maßnahmen | qm | fait, relu, rendu | 14 |
| krank_ende | Wieder gesund | Beende die Krankmeldung von Dario Beispiel, gesund ab 26.12.2026 | verwaltung | fait, relu, rendu | 14 |
| krank_lang | Krankmeldung verlängern | Verlängere die Krankmeldung von Dario Beispiel bis 31.12.2026 | verwaltung | fait, relu, rendu | 14 |
| antrag_nachfragen | Zum Antrag nachfragen | Frag Oda Skizze zum Urlaubsantrag nach: Wer vertritt dich? | verwaltung | fait, relu, rendu | 14 |
| urlaub_aenderung | Urlaubsänderung entscheiden | Genehmige die Änderung am Urlaub von Ida Fantasius | verwaltung | fait, relu | 14 |
| urlaub_verfall | Urlaubsverfall aufheben | Heb den Urlaubsverfall 2026 auf: falsch gebucht | verwaltung | fait, relu, rendu | 14 |
| verwaltung_zurueckholen | Aus dem Papierkorb holen | Lösch den Nachweis BÜP-Schein von Joris Fernbach: falsch / ja / Hol den Nachweis BÜP-Schein von Joris Fernbach | verwaltung | fait, relu, rendu | 14 |
| verwaltung_loeschen | In den Papierkorb legen | Lösch den SiPo-Schein von Linus Tannreich: doppelt eingetragen | verwaltung | fait, relu, rendu | 14 |
| psa_artikel_neu | Artikel anlegen | Leg den Artikel Regenhose neu an | verwaltung | fait, relu | 14 |
| dokumenttyp_neu | Dokumenttyp anlegen | Leg den Dokumenttyp Kranschein an | verwaltung | fait, relu, rendu | 14 |
| kosten_neu | Kosten eintragen | Trag Kosten ein: 26 Euro für Schilder in Musterstadt | chefin | fait, relu, rendu | 14 |
| psa_bestand | Bestand setzen | Setz den Bestand von Regenhose auf 40 | verwaltung | fait, relu, rendu | 14 |
| psa_geliefert | Bestellung geliefert | Trag die Bestellung Warnweste als geliefert ein | verwaltung | fait, relu, rendu | 14 |
| nachweis_pruefen | Nachweis prüfen | Markier den Nachweis BÜP-Schein von Joris Fernbach als unklar: schlecht lesbar | verwaltung | fait, relu, rendu | 14 |
| dokument_pflicht | Dokument zur Pflicht machen | Mach das Dokument Erste Hilfe zur Pflicht | verwaltung | fait, relu, rendu | 14 |
| checkin_korrigieren | Check-in korrigieren | Korrigier den Check-in von Enno Sandmark am 25.12.2026 auf 07:05 Uhr: Handy war aus | einsatzleiter | fait, relu, rendu | 14 |
| nachweis_eintragen | Nachweis eintragen | Trag für Cleo Musterfeld Erste Hilfe ein, gültig bis 15.12.2028 | verwaltung | fait, relu, rendu | 14 |
| psa_ausgabe | Schutzausrüstung ausgeben | Trag die Ausgabe von Schutzausrüstung an Alba Testmann ein: 1 Regenhose | verwaltung | fait, relu, rendu | 14 |
| psa_rueckgabe | Schutzausrüstung zurück | Trag ein, dass Alba Testmann 1 Helm zurückgegeben hat | verwaltung | fait, relu, rendu | 14 |
| psa_bestellen | Schutzausrüstung bestellen | Bestell 5 Warnwesten nach | verwaltung | fait, relu | 2 |
| au_erinnern | An die Krankmeldung erinnern | Erinnere Piet Entwurf an die Krankmeldung vom Arzt | verwaltung | fait, relu, rendu | 14 |
| gruppe_schreiben | Nachricht an eine Gruppe | Schreib allen draußen: Morgen bitte Winterkleidung mitbringen | verwaltung | fait, relu, rendu | 14 |
| resturlaub_excel | Resturlaub als Excel | Gib mir den Resturlaub als Excel | verwaltung | fait, relu | 14 |
| schreiben | Schreiben vorbereiten | Bereite eine Arbeitsbescheinigung für Alba Testmann vor | verwaltung | question répondue | 14 |
| motiv_eintragen | Kurzarbeit oder Schlechtwetter eintragen | Trag Schlechtwetter für Bruno Probst-Probe am 28.12.2026 ein | verwaltung | fait, relu, rendu | 14 |
| urlaub_entscheiden | Antrag entscheiden | Lehn den Urlaub von Oda Skizze ab: zu viele fehlen | chefin | fait, relu, rendu | 14 |
| urlaub_oeffnen | Entscheidung zurücknehmen | Öffne den Urlaub von Nico Versuch wieder: falsches Datum | verwaltung | fait, relu, rendu | 14 |
| urlaub_stornieren | Antrag stornieren | Storniere den Urlaub von Nico Versuch: kommt doch zur Arbeit | verwaltung | fait, relu, rendu | 14 |
| krank_eintragen | Krankmeldung eintragen | Trag eine Krankmeldung für Hanno Scheinbar ein, vom 28.12.2026 bis 30.12.2026 | verwaltung | fait, relu, rendu | 14 |
| krank_gesagt | Krankmeldung eintragen | Enno Sandmark ist heute krank / Ja, eintragen | verwaltung | fait, relu, rendu | 14 |
| urlaub_vorbereiten | Urlaub genehmigen | Bereite die Genehmigung vom Urlaub von Oda Skizze vor | verwaltung | fait, relu, rendu | 14 |
| urlaub_kurz | Urlaub eintragen | Gib Ida Fantasius vom 18.01.2027 bis 20.01.2027 Urlaub | verwaltung | fait, relu, rendu | 14 |
| urlaub_eintragen | Urlaub eintragen | Trag Urlaub für Ida Fantasius ein, vom 11.01.2027 bis 15.01.2027 | verwaltung | fait, relu, rendu | 14 |
| antrag_entscheiden | Antrag entscheiden | Lehn den Tausch von Arvid Brachfeld ab: zu kurzfristig | einsatzleiter | fait, relu, rendu | 14 |
| antrag_wieder_pruefen | Entscheidung zurücknehmen | Nimm die Genehmigung vom Vorschuss von Joris Fernbach zurück | verwaltung | fait, relu, rendu | 14 |
| vertragsart | Vertrag ändern | Setz den Vertrag von Alba Testmann auf Teilzeit 80 Std. | chefin | fait, relu, rendu | 14 |
| wochenstunden | Wochenstunden ändern | Setz die Wochenstunden von Alba Testmann auf 30 | lohn | fait, relu, rendu | 14 |
| urlaubskonto | Urlaubskonto ändern | Setz den Urlaubsanspruch von Alba Testmann auf 28 Tage | verwaltung | fait, relu, rendu | 14 |
| person_entfernen | Person entfernen | Entferne den Mitarbeiter Piet Entwurf: hat gekündigt | verwaltung | fait, relu | 14 |
| person_feld | Angabe ändern | Änder die Telefonnummer von Nico Versuch auf 0151 0000001 | verwaltung | fait, relu, rendu | 14 |
| ist | Ist-Zeiten anfordern | Fordere die Ist-Zeiten der KW 52 an | lohn | fait, relu, rendu | 3 |
| beleg | Tankbelege anfordern | Fordere den Tankbeleg von Sverre Morgental an | kraftstoff | fait, relu, rendu | 3 |
| unterschrift | Unterschrift des Kunden anfordern | Fordere die Unterschrift des Kunden für Musterstadt an | lnb | fait, relu, rendu | 3 |
| ln | Leistungsnachweise anmahnen | Mahne die fehlenden Leistungsnachweise an | lnb | fait, relu, rendu | 3 |
| abteilung-erinnern | Abteilung erinnern | Erinnere die Verwaltung an die offenen Nachweise | chefin | fait, relu, rendu | 14 |
| aufgabe | Aufgabe zuweisen | Weise dem Fuhrpark eine Aufgabe zu: TÜV für Bus 5 klären, bis 29.12.2026 | chefin, einsatzleiter | fait, relu, rendu | 14 |
| frist | Aufgabe verschieben | Verschieb die Aufgabe Nachweise auf den 30.12.2026 | einsatzleiter | fait, relu, rendu | 14 |
| frist-das | Aufgabe verschieben | Verschieb das auf den 30.12.2026 | einsatzleiter | fait, relu, rendu | 14 |
| fahrzeug | Fahrzeug zuweisen | Gib Sverre Morgental ab 28.12.2026 den Kleinwagen 7, weil Ida ihn nicht mehr braucht | fuhrpark | fait, relu, rendu | 2 |
| rueckgabe | Rückgabe anmahnen | Mahne die Rückgabe von Linus Tannreich an | material | fait, relu, rendu | 3 |
| besatzung | Besatzung informieren | Sag der Besatzung in Beispielhausen Bf heute: Treffpunkt ist Tor 3 | einsatzleiter | fait, relu, rendu | 4 |
| team | Team benachrichtigen | Sag allen in Musterstadt Bescheid: Treffpunkt ist Tor 3 | teamleiter | fait, relu, rendu | 14 |
| verlauf-leeren | Verlauf leeren | Leere den Verlauf | chefin | fait, relu | 14 |
| frage-merken | Frage merken | Merk dir die Frage: Wer fehlt heute? | chefin | fait, relu, rendu | 14 |
| dauer-beenden | Dauerauftrag beenden | Schick mir jeden Montag um 7 Uhr den Wochenbericht / ja / Beende den Dauerauftrag | chefin | fait, relu, rendu | 14 |
| ki-schalten | KI schalten | Schalt die KI aus | chefin | fait, relu, rendu | 14 |
| wort-merken | Wort ins Wörterbuch | Merk dir das Wort Musti für Musterstadt Gbf | master | fait, relu | 14 |
| nk-mangel | Abweichung erfassen | Trag einen Mangel ein: Kabel liegt offen in Musterstadt | qm | fait, relu | 14 |
| nk-bewerten | Abweichung bewerten | Bewerte die Abweichung in Probeheim als hoch und wesentlich | qm | fait, relu | 3 |
| nk-sofort | Sofortmaßnahme festhalten | Halte zur Abweichung in Probeheim als Sofortmaßnahme fest: Absperrung ergänzt | qm | fait, relu | 4 |
| nk-ursache | Ursachen festhalten | Halte zur Abweichung in Probeheim die Ursache fest: zu wenig Absperrgitter | qm | fait, relu | 3 |
| nk-ergebnis | Ergebnis der Maßnahme | Lege eine Maßnahme zur Abweichung in Probeheim an: Schild prüfen, Arvid Brachfeld, bis 30.12.2026 / ja / Melde | qm | fait, relu | 4 |
| nk-m-zurueck | Maßnahme zurückziehen | Lege eine Maßnahme zur Abweichung in Probeheim an: Zaun prüfen, Arvid Brachfeld, bis 30.12.2026 / ja / Zieh di | qm | fait, relu | 4 |
| nk-f-zurueck | Frage zurückziehen | Frag Arvid Brachfeld zur Abweichung in Probeheim: Wer hat abgesperrt? / ja / Zieh die Frage an Arvid Brachfeld | qm | fait, relu | 3 |
| nk-frist | Frist der Maßnahme ändern | Lege eine Maßnahme zur Abweichung in Probeheim an: Absperrung ergänzen, Arvid Brachfeld, bis 30.12.2026 / ja / | qm | fait, relu, rendu | 4 |
| nk-fragen | Erklärung anfordern | Fordere zur Abweichung in Probeheim eine Erklärung von Arvid Brachfeld an | qm | fait, relu, rendu | 3 |
| nk-wirksam | Wirksamkeit prüfen | Prüf die Wirksamkeit der Maßnahme in Probeheim: wirksam, Nachweis: Foto | qm | fait, relu | 3 |
| nk-erledigt | Maßnahme erledigt melden | Lege eine Maßnahme zur Abweichung in Probeheim an: Schild prüfen, Arvid Brachfeld, bis 30.12.2026 / ja / Melde | qm | fait, relu | 4 |
| nk-oeffnen | Abweichung wieder öffnen | Öffne die Abweichung in Musterstadt wieder: Schild ist wieder verdreht | teamleiter | fait, relu | 2 |
| sch-hol | Schulung zurückholen | Trag für Falk Demowski die Schulung Ladungssicherung am 11.12.2026 ein / ja / Lösch die Schulung Ladungssicher | verwaltung | fait, relu, rendu | 2 |
| sch-weg | Schulung entfernen | Trag für Falk Demowski die Schulung Brandschutz am 10.12.2026 ein / ja / Lösch die Schulung Brandschutz von Fa | verwaltung | fait, relu, rendu | 2 |
| sch-pflicht | Pflicht einer Schulung | Mach die Schulung Erste Hilfe von Falk Demowski zur Pflicht | verwaltung | fait, relu, rendu | 2 |
| sch-gilt | Schulung gültig bis | Die Schulung Erste Hilfe von Falk Demowski ist gültig bis 14.01.2029 | verwaltung | fait, relu, rendu | 2 |
| sch-bezahlt | Schulung bezahlt | Die Schulung Erste Hilfe von Falk Demowski ist bezahlt | verwaltung | fait, relu, rendu | 2 |
| bw-vorschlag | Vorschlag zur Bewertung entscheiden | Nimm den Notenvorschlag für Bruno Probst-Probe an: kam zu spät | einsatzleiter | fait, relu | 2 |
| bw-schuld | Schuldfrage entscheiden | Erfasse einen Vorfall in Musterstadt Gbf am 22.12.2026: Material vergessen, Alba Testmann / ja / Entscheide di | einsatzleiter | fait, relu, rendu | 2 |
| bw-antwort | Antwort zum Vorfall eintragen | Trag die Antwort von Alba Testmann zum Vorfall ein: Der Zug war ausgefallen | einsatzleiter | fait, relu | 2 |
| bw-erledigt | Vorfall erledigt | Der Vorfall von Alba Testmann ist erledigt | einsatzleiter | fait, relu, rendu | 2 |
| bw-loeschen | Vorfall löschen | Erfasse einen Vorfall in Musterstadt Gbf am 22.12.2026: Material vergessen, Cleo Musterfeld / ja / Lösch den V | einsatzleiter | fait, relu | 2 |
| bw-neu | Vorfall erfassen | Erfasse einen Vorfall in Musterstadt Gbf am 22.12.2026: Material vergessen, Bruno Probst-Probe | einsatzleiter | fait, relu, rendu | 2 |
| bw-punkt-weg | Eintrag der Bewertung zurücknehmen | Trag in die Bewertung von Cleo Musterfeld ein: Tankbeleg fehlt / ja / Nimm den Abzug in der Bewertung von Cleo | einsatzleiter | fait, relu | 2 |
| bw-punkt | Eintrag in die Bewertung | Trag bei Alba Testmann in die Bewertung ein: Tankbeleg fehlt | einsatzleiter | fait, relu, rendu | 2 |
| qa-freigabe | QM-Freigabe erteilen | Erteile die QM-Freigabe für die Vorlage Baustellen-Check | qm | fait, relu, rendu | 3 |
| qa-befund-aufgabe | Aufgabe zum Befund | Leg einen Befund für Testdorf an: Weg nicht gestreut, Einsatzleitung, bis 15.01.2027, Nachweis: Foto / ja / Le | chefin | fait, relu, rendu | 2 |
| qa-befund-zu | Befund abschließen | Leg einen Befund für Probeheim an: Weg nicht markiert, Einsatzleitung, bis 15.01.2027, Nachweis: Foto / ja / S | chefin | fait, relu, rendu | 2 |
| kt-zurueck | Schritt einer Kette zurückziehen | Zieh den letzten Schritt der Kette Probeheim zurück: war zu früh | einsatzleiter | fait, relu, rendu | 14 |
| kt-abbrechen | Kette abbrechen | Brich die Kette Probeheim ab: Auftrag läuft weiter | einsatzleiter | fait, relu | 3 |
| kt-schritt | Nächster Schritt einer Kette | Bereite den Abschluss der Baustelle Probeheim Strecke vor / ja / Mach den nächsten Schritt der Kette Probeheim | einsatzleiter | fait, relu, rendu | 14 |
| kt-start | Kette vorbereiten | Bereite den Abschluss der Baustelle Musterstadt Gbf vor | einsatzleiter | fait, relu, rendu | 14 |
| aufgabe-mir | Aufgabe für dich | Leg mir eine Aufgabe an: Angebot prüfen, bis 30.12.2026 | chefin | fait, relu, rendu | 14 |
| befund-neu | Befund anlegen | Leg einen Befund für Musterstadt an: Lampen fehlen, Material, bis 15.01.2027, Nachweis: Foto | chefin | fait, relu, rendu | 2 |
| regel-standard | Notenregeln auf Standard | Setz bei der Notenregel Tankbeleg fehlt auf -4 Punkte / ja / Setz die Notenregeln auf Standard zurück: neue Ab | einsatzleiter | fait, relu, rendu | 2 |
| regel-note | Notenregel ändern | Setz bei der Notenregel LN verspätet auf -4 Punkte | einsatzleiter | fait, relu, rendu | 2 |
| korb_zeigen | Papierkorb zeigen | Zeig mir den Papierkorb der Unterkunft | unterkunft | question répondue | 10 |
| korb_holen | Aus dem Papierkorb holen | Lösch den Artikel Handlampe: wird nicht mehr gebraucht / ja / Hol den Artikel Handlampe aus dem Papierkorb zur | material | fait, relu, rendu | 7 |
| fz_fahrt | Anderes Fahrzeug für die Fahrt | Gib der Fahrt nach Probeheim ein anderes Fahrzeug | fuhrpark | fait, relu, rendu | 4 |
| fz_repvor | Reparatur vorlegen | Leg die Reparatur von Bus 5 für 800 Euro zur Freigabe vor | fuhrpark | fait, relu | 2 |
| fz_repfrei | Reparatur freigeben | Leg die Reparatur von Bus 5 für 400 Euro zur Freigabe vor: Kupplung / ja / Gib die Reparatur von Bus 5 frei | chefin | fait, relu, rendu | 2 |
| fz_werkstatt | In die Werkstatt geben | Bring den Kombi 4 in die Werkstatt | fuhrpark | fait, relu, rendu | 2 |
| fz_tuev | TÜV eintragen | Der neue TÜV von Kastenwagen 2 gilt bis 18.12.2028 | fuhrpark | fait, relu, rendu | 2 |
| fz_unterschrift | Unterschrift anfordern | Fordere die Unterschrift von Joris Fernbach für die Übernahme an | fuhrpark | fait, relu, rendu | 2 |
| fz_schein | Führerschein anfordern | Fordere den Führerschein von Joris Fernbach an | fuhrpark | fait, relu, rendu | 2 |
| fz_tausch | Fahrzeug tauschen | Tausch Kombi 3 gegen Kastenwagen 1 | fuhrpark | fait, relu, rendu | 2 |
| fz_statt | Fahrzeug tauschen | Gib Joris Fernbach statt dem Kombi 4 den Kleinwagen 8 | fuhrpark | fait, relu, rendu | 2 |
| rr_vorschlag | Vorschlag des Materials | Übernimm den Vorschlag für die Absperrbake / Nachbestellen: Absperrbake (Übung) | material | fait, relu | 3 |
| rr_beleg_weg | Tankbeleg löschen | Verwirf den doppelten Beleg von Elif Übungsberg, es ist derselbe | kraftstoff | fait, relu | 2 |
| rr_archiv | Woche archivieren | Archivier die Woche KW 51 | kraftstoff | fait, relu | 2 |
| ke_export | Tankungen als Datei | Exportiere die Tankungen von Dezember als Datei | kraftstoff | fait, relu | 2 |
| ke_km | Kilometerstand | Der Kombi 3 steht bei 61200 km | kraftstoff | fait, relu | 3 |
| ke_falsch | Tankbeleg | Der Tankbeleg von Alba Testmann ist falsch, es war Kombi 3 statt Kombi 4 | kraftstoff | fait, relu | 2 |
| ke_eigen | Getankt | Enno Sandmark hat heute für 50 Euro getankt | kraftstoff | fait, relu | 2 |
| tankbeleg-setzen | Tankbeleg zuordnen | Buch den Beleg von Sverre Morgental auf Testdorf | kraftstoff | fait, relu, rendu | 2 |
| kb_karte | Tankkarte | Sperr die Tankkarte von Kombi 3: verloren |  | carte arrêtée | 2 |
| kb_papierkorb | Tankbeleg wiederherstellen | Stell den gelöschten Tankbeleg wieder her | kraftstoff | fait, relu, rendu | 2 |
| kb_doppelt | Doppelten Beleg entscheiden | Gib den zweiten Beleg von Elif Übungsberg frei, weil zweimal getankt wurde | kraftstoff | fait, relu, rendu | 2 |
| kb_km | Nach dem Kilometerstand fragen | Frag Bruno Probst-Probe nach dem Kilometerstand | kraftstoff | fait, relu, rendu | 2 |
| kb_verlust | Belegverlust | Der Beleg von Arvid Brachfeld ist verloren, weil er nass geworden ist | kraftstoff | fait, relu, rendu | 2 |
| kb_wieder | Beleg wieder öffnen | Öffne den Beleg von Sverre Morgental wieder: Betrag falsch | kraftstoff | fait, relu, rendu | 2 |
| kb_entscheiden | Tankbeleg entscheiden | Gib den Beleg von Alba Testmann frei | kraftstoff | fait, relu, rendu | 2 |
| kg_fehlgeld | Fehlendes Geld zurücknehmen | Nimm das fehlende Geld bei Falk Demowski zurück: war doch da | kraftstoff | fait, relu | 2 |
| kg_rueck | Rückzahlung erledigen | Dario Beispiel hat das Tankgeld zurückgezahlt | kraftstoff | fait, relu, rendu | 2 |
| kg_aufrechnung | Aufrechnung schalten | Schalt die Aufrechnung für Sverre Morgental ein | kraftstoff | fait, relu, rendu | 2 |
| kg_klasse | Ausgabe einordnen | Ordne die Tankanfrage von Alba Testmann als laut Plan ein | kraftstoff | fait, relu, rendu | 2 |
| kg_woche | Woche begründen | Begründe die Woche KW 51: viele Fahrten | kraftstoff | fait, relu, rendu | 2 |
| mm_miete | Mietmaterial | Verlängere die Miete vom Bauzaun bis 15.01.2027 | material | fait, relu, rendu | 3 |
| mm_neu | Artikel anlegen | Leg den Artikel Kabelbrücke an, Bestand 10 | material | fait, relu, rendu | 3 |
| mm_meldung | Verlustmeldung | Lehn die Verlustmeldung von Linus Tannreich ab: liegt im Lager | material | fait, relu | 3 |
| mm_storno | Verlust stornieren | Storniere den Verlust vom Absperrgitter: wieder da | material | fait, relu | 3 |
| mm_bestand | Bestand ändern | Setz den Bestand von Warnleuchte auf 14 | material | fait, relu, rendu | 3 |
| mm_lieferung | Lieferung buchen | Buch die Lieferung: 12 Absperrbaken | material | fait, relu, rendu | 3 |
| mm_defekt | Repariert oder weggeworfen | Die Handlampe ist repariert: neue Birne | material | fait, relu, rendu | 3 |
| mm_weg | Artikel löschen | Lösch den Artikel Kabeltrommel 50 Meter: doppelt angelegt | material | fait, relu, rendu | 3 |
| mm_transfer | Material umlagern | Lager 2 Absperrgitter von Musterstadt nach Testdorf um an Joris Fernbach: wird dort gebraucht | material | fait, relu, rendu | 3 |
| mm_verbrauch | Verbrauch buchen | Buch 1 Absperrgitter in Musterstadt als verbraucht | material | fait, relu, rendu | 3 |
| mm_art | Verbrauchsmaterial | Mach Absperrbake zum Verbrauchsmaterial | material | fait, relu, rendu | 3 |
| mm_verlust | Verlust buchen | Buch 1 Absperrgitter in Musterstadt als Verlust | material | fait, relu, rendu | 3 |
| mm_korr | Ausgabe korrigieren | Korrigier die Ausgabe an Enno Sandmark: 8 Absperrgitter statt 10: verzählt | material | fait, relu, rendu | 3 |
| fz_neu | Neues Fahrzeug | Leg ein neues Fahrzeug an: Kastenwagen, XX-UE 108 | fuhrpark | fait, relu, rendu | 2 |
| fz_kennzeichen | Kennzeichen ändern | Änder das Kennzeichen von Kleinwagen 8 auf XX-UE 208 | fuhrpark | fait, relu, rendu | 2 |
| fz_tuev_neu | Neuer TÜV | Kombi 3 hat neuen TÜV bis 12.2028 | fuhrpark | fait, relu, rendu | 2 |
| fz_schaden | Schaden eintragen | Trag einen Schaden an Kombi 4 ein: Kratzer an der Tür | fuhrpark | fait, relu, rendu | 2 |
| fz_arbeit | Wartung eintragen | Trag bei Kombi 3 einen Ölwechsel am 22.12.2026 ein | fuhrpark | fait, relu, rendu | 2 |
| fz_termin_weg | Werkstatt-Termin absagen | Sag den Werkstatt-Termin für Bus 5 ab | fuhrpark | fait, relu, rendu | 2 |
| fm_termin | Werkstatt-Termin verschieben | Verschieb den Werkstatt-Termin von Kombi 4 auf den 14.01.2027 | fuhrpark | fait, relu, rendu | 2 |
| fm_anfrage | Fahrzeug-Anfrage | Lehn die Fahrzeug-Anfrage von Piet Entwurf ab: gerade ist keins frei | fuhrpark | fait, relu | 2 |
| fm_neu | Fahrzeug anlegen | Leg ein neues Fahrzeug an: Bus 9, XX-UE 109 | fuhrpark | fait, relu, rendu | 2 |
| fm_tuev | TÜV eintragen | TÜV für Kombi 3 neu, gültig bis 20.12.2028 | fuhrpark | fait, relu, rendu | 2 |
| fm_permis | Führerschein eintragen | Trag den Führerschein von Falk Demowski ein, Nummer B072RRE2I55, Klasse B, gültig bis 01.06.2030 | fuhrpark | fait, relu, rendu | 2 |
| mt_preis | Preis eintragen | Setz den Preis von Warnleuchte auf 9 Euro | material | fait, relu, rendu | 3 |
| fz_versicherung | Versicherung eintragen | Trag die Versicherung für Kombi 3 ein: Musterversicherung, Nummer V-100, bis 31.12.2027 / 840 | fuhrpark | fait, relu, rendu | 2 |
| fz_kosten | Fahrzeugkosten eintragen | Trag für Kombi 3 Kosten von 18 Euro für die Wäsche ein | fuhrpark | fait, relu, rendu | 2 |
| fz_weg | Fahrzeug wegnehmen | Nimm Joris Fernbach das Fahrzeug weg | fuhrpark | fait, relu, rendu | 2 |
| fz_kaputt | Panne eintragen | Trag eine Panne für Kombi 4 ein: springt nicht an | fuhrpark | fait, relu, rendu | 2 |
| fz_sperren | Fahrzeug sperren | Sperr Kleinwagen 8: Bremse defekt | fuhrpark | fait, relu, rendu | 2 |
| fz_ganz | Fahrzeug wieder verfügbar | Bus 5 ist wieder verfügbar | fuhrpark | fait, relu | 2 |
| kf_lex | Belege an Lexoffice | Schick die Belege von Dezember an Lexoffice | kraftstoff | fait, relu | 2 |
| kf_lohn | Abzug vom Lohn | Zieh Bruno Probst-Probe das Tankgeld vom Lohn ab | kraftstoff | fait, relu, rendu | 2 |
| mt_zurueck | Rückgabe buchen | Buch die Rückgabe von Linus Tannreich ein | material | fait, relu, rendu | 3 |
| mt_defekt | Schaden oder Verlust | Trag 1 Rottenwarngerät von Arvid Brachfeld als defekt ein | material | fait, relu, rendu | 3 |
| mt_bestellen | Material nachbestellen | Bestell 10 Absperrbaken nach | material | fait, relu, rendu | 3 |
| tank_entscheiden | Tankanfrage entscheiden | Gib die Tankanfrage von Linus Tannreich frei | kraftstoff | fait, relu, rendu | 2 |
| protokoll | Protokoll anfordern | Fordere das Protokoll von Joris Fernbach an | fuhrpark | fait, relu, rendu | 2 |
| dokument | Dokument anfordern | Fordere von Falk Demowski den SiPo-Schein an | verwaltung | fait, relu, rendu | 2 |
| ablehnen | Aufgabe ablehnen | Was sind meine Aufgaben? / Lehn die Aufgabe Posten für Testdorf ab: nicht mein Bereich | einsatzleiter | fait, relu, rendu | 14 |
| termin | Werkstatt-Termin anlegen | Lege einen Werkstatt-Termin für Kombi 4 am 12.01.2027 an | fuhrpark | fait, relu, rendu | 2 |
| abweichung | Abweichung erfassen | Erfasse eine Abweichung in Musterstadt: Fluchtweg zugestellt | qm | fait, relu | 14 |
| tank | Tankanfrage vorbereiten | Bereite die Entscheidung über eine Tankanfrage vor | kraftstoff | fait, relu | 2 |
| nichterhalten | Meldung zum Material erledigen | Erledige die Meldung: Material nicht erhalten | material | fait, relu, rendu | 3 |
| ziel | Wochenziel setzen | Setz das Wochenziel für den Fuhrpark: alle Schäden gemeldet | chefin | fait, relu, rendu | 2 |
| massnahme | Maßnahme anlegen | Leg zur Abweichung in Probeheim eine Maßnahme an: Absperrung prüfen, Enno Sandmark, bis 30.12.2026 | qm | fait, relu, rendu | 4 |
| schulung | Schulung anlegen | Lege eine Schulung für Cleo Musterfeld an: Erste Hilfe am 14.01.2027 | verwaltung | fait, relu, rendu | 2 |
| ausgabe | Material ausgeben | Bereite die Ausgabe für Musterstadt vor: 3 Warnleuchten für Enno Sandmark | material | fait, relu, rendu | 3 |
| ausgabe_geben | Material ausgeben | Gib Sverre Morgental 2 Warnleuchten für Testdorf aus, weil sie dort fehlen | material | fait, relu, rendu | 3 |
| bedarf | Bedarf anlegen | Lege den Bedarf für Musterstadt an: 10 Warnleuchten, bis 12.01.2027 | einsatzleiter | fait, relu, rendu | 14 |
| bericht | Wochenbericht senden | Schreib den Wochenbericht: Alles lief gut | einsatzleiter | fait, relu, rendu | 14 |
| uk_umzug | Umzug in ein anderes Haus | Zieh Enno Sandmark in die Pension Probe um | unterkunft | fait, relu, rendu | 4 |
| uk_miete_neu | Miete ändern | Die Miete vom Haus Übungsblick ist ab 01.01.2027 900 Euro | unterkunft | fait, relu, rendu | 4 |
| uk_betten | Bettenzahl ändern | Haus Übungsblick hat jetzt 5 Betten | unterkunft | fait, relu, rendu | 4 |
| uk_notiz | Notiz zur Unterkunft | Notier beim Haus Übungsblick: Heizung am 4.1. warten | unterkunft | fait, relu, rendu | 4 |
| pj_soll | Soll-Stunden ändern | Setz bei Projekt Übung Eins die Soll-Stunden für Sicherungsposten auf 2600 | projektmanager | fait, relu, rendu | 3 |
| pj_baustelle | Baustelle zum Projekt | Trag bei Projekt P-9002 die Baustelle Musterstadt Gbf ein | projektmanager | fait, relu, rendu | 3 |
| pj_notiz | Notiz zum Projekt | Notier beim Projekt Übung Eins: Kunde ruft im Januar an | projektmanager | fait, relu, rendu | 3 |
| fg_gefahren | Fahrt als gefahren eintragen | Die Fahrt nach Musterstadt von heute ist gefahren | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_problem_ok | Fahrt-Problem geklärt | Das Problem mit der Fahrt nach Probeheim ist geklärt: anderes Auto | fahrgemeinschaft | fait, relu, rendu | 4 |
| uk_noch_da | Aufenthalt bestätigen | Enno Sandmark ist noch in der Unterkunft | unterkunft | fait, relu, rendu | 4 |
| uk_problem_ok | Problem abhaken | Die Dusche im Haus Übungsblick ist wieder repariert | unterkunft | fait, relu | 4 |
| uk_miete | Miete als bezahlt eintragen | Trag die Miete von Haus Übungsblick für Dezember als bezahlt ein | unterkunft | fait, relu, rendu | 4 |
| uk_problem | Problem in der Unterkunft melden | Melde ein Problem im Haus Übungsblick: Dusche tropft | unterkunft | fait, relu, rendu | 4 |
| uk_bewohner | Bewohnern schreiben | Schreib den Bewohnern vom Haus Übungsblick: Morgen kommt der Handwerker | unterkunft | fait, relu, rendu | 4 |
| uk_einzug | Einzug verschieben | Buche Falk Demowski vom 29.12.2026 bis 02.01.2027 in Haus Übungsblick / ja / Verschieb den Einzug von Falk Dem | unterkunft | fait, relu, rendu | 4 |
| fg_neu | Fahrt anlegen | Leg eine Fahrt nach Testdorf am 29.12.2026 an, Fahrer Sverre Morgental | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_verspaetung | Verspätung melden | Die Fahrt nach Musterstadt verspätet sich heute um 20 Minuten | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_versatz | Abfahrt verschieben | Verschieb die Abfahrt nach Musterstadt am 28.12.2026 um 30 Minuten später | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_treffpunkt_alle | Treffpunkt für alle ändern | Setz den Treffpunkt für alle ab dem 28.12.2026 auf Bahnhof Musterstadt | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_wagen | Auto tauschen | Die Fahrt nach Musterstadt am 28.12.2026 bekommt den Kleinwagen 8 | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_voll | Auto ist voll | Das Auto nach Musterstadt am 28.12.2026 ist voll | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_mitnehmen | Platz im Auto suchen | Such jemanden, der Hanno Scheinbar am 28.12.2026 nach Musterstadt mitnimmt | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_stopp | Zwischenstopp mitteilen | Sag den Mitfahrern nach Musterstadt am 28.12.2026: Zwischenstopp am Lager | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_adresse | Adresse der Baustelle schicken | Schick den Fahrern die Adresse von Musterstadt | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_angaben | Abfahrt oder Treffpunkt ändern | Setz die Abfahrt nach Musterstadt am 28.12.2026 auf 06:15 Uhr | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_aufloesen | Fahrgemeinschaft auflösen | Löse die Fahrgemeinschaft nach Musterstadt am 30.12.2026 auf | fahrgemeinschaft | fait, relu, rendu | 4 |
| uk_vertrag_bis | Mietvertrag verlängern | Verlängere den Mietvertrag von Haus Übungsblick bis 31.12.2027 | unterkunft | fait, relu, rendu | 4 |
| uk_vertrag_ende | Mietvertrag beenden | Beende den Mietvertrag der Pension Probe zum 31.03.2027: Projekt endet | unterkunft | fait, relu, rendu | 4 |
| uk_bett | Bett wechseln | Leg Enno Sandmark in Bett 4 | unterkunft | fait, relu, rendu | 4 |
| uk_storno | Aufenthalt stornieren | Storniere den Aufenthalt von Enno Sandmark: fährt nach Hause | unterkunft | fait, relu, rendu | 4 |
| uk_verlaengern | Aufenthalt verlängern | Buche Hanno Scheinbar vom 28.12.2026 bis 02.01.2027 in die Pension Probe / ja / Verlängere die Unterkunft von  | unterkunft | fait, relu, rendu | 4 |
| uk_neu | Unterkunft anlegen | Leg eine neue Unterkunft an: Ferienhaus Muster, Erfundene Straße 9, Musterstadt, 4 Betten | unterkunft | fait, relu, rendu | 4 |
| uk_adresse | Adresse der Unterkunft schicken | Schick Enno Sandmark die Adresse der Unterkunft | unterkunft | fait, relu, rendu | 4 |
| fg_dazu | Mitfahrer eintragen | Setz Hanno Scheinbar am 28.12.2026 ins Auto von Enno Sandmark | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_weg | Mitfahrer herausnehmen | Nimm Alba Testmann am 28.12.2026 aus der Fahrgemeinschaft | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_abfahrt | Abfahrt mitteilen | Teil den Mitfahrern nach Musterstadt am 28.12.2026 die Abfahrt mit | fahrgemeinschaft | fait, relu, rendu | 4 |
| uk_pruefen | Fehlende Angaben anfordern | Fordere die fehlenden Angaben zur Pension Probe an | unterkunft | fait, relu, rendu | 4 |
| uk_buchen | Unterkunft buchen | Buche eine Unterkunft für Nico Versuch vom 28.12.2026 bis 30.12.2026 | unterkunft | fait, relu, rendu | 4 |
| uk_auszug | Auszug eintragen | Trag den Auszug von Enno Sandmark am 28.12.2026 ein | unterkunft | fait, relu, rendu | 4 |
| fg_woche | Fahrten vorbereiten | Bereite die Fahrten für nächste Woche vor | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_pruefen | Fahrten dem Plan anpassen | Pass die Fahrten dem Plan an | fahrgemeinschaft | fait, relu, rendu | 4 |
| pl_raus_woche | Aus dem Plan nehmen | Nimm Alba Testmann in KW 53 aus dem Plan | einsatzleiter | fait, relu, rendu | 2 |
| pl_versetze | Person im Plan versetzen | Versetze Enno Sandmark am 28.12.2026 nach Modellingen Hbf | einsatzleiter | fait, relu, rendu | 2 |
| pl_raus | Person aus dem Plan nehmen | Nimm Alba Testmann am 29.12.2026 aus dem Plan | einsatzleiter | fait, relu, rendu | 2 |
| pl_schicht | Schicht auf derselben Zeile anlegen | Lege für Musterstadt am 28.12.2026 eine Nachtschicht an mit einem SI von 22 bis 6 Uhr | einsatzleiter | fait, relu, rendu | 2 |
| pl_letztes | Letzten Eintrag im Plan zurücknehmen | Nimm den letzten Eintrag aus dem Plan zurück | einsatzleiter | fait, relu | 2 |
| zp_ziel | Ein Ziel, drei Pläne | Mach mir einen Plan für 3 Leute in Musterstadt Gbf, KW 53, von 8 bis 16 Uhr | einsatzleiter | question répondue | 2 |
| zp_nimm | Plan übernehmen | Setz Falk Demowski am 28.12.2026 in Musterstadt ein als SI / ja / Mach mir einen Plan für 3 Leute in Mustersta | einsatzleiter | fait, relu, rendu | 2 |
| konto_passwort | Neues Passwort | Schick Sverre Morgental ein neues Passwort | master | fait, relu, rendu | 1 |
| kunde_regel | Regel für einen Kunden | Setz den Kunden Spitzke auf monatlich | chefin | fait, relu, rendu | 5 |
| kunde_neu | Kunde anlegen | Leg den Kunden Probe Bau GmbH an | chefin | fait, relu, rendu | 5 |
| re-zeitraum | Leistungszeitraum der Rechnung | Setz den Leistungszeitraum der Rechnung UE-1 auf 01.12.2026 bis 15.12.2026 | chefin | fait, relu, rendu | 2 |
| tb-vorschlag | Vorschlag im Tagesbericht | Schalt den Vorschlag im Tagesbericht aus | einsatzleiter | fait, relu, rendu | 14 |
| ln-erwartung | Leistung bestätigen | Bestätig, dass die Leistung in Testdorf BÜ in KW 51 erbracht wurde, weil der Kunde sie bestätigt hat | lnb | fait, relu, rendu | 8 |
| ln-prio | Priorität setzen | Setz den Leistungsnachweis von Testdorf BÜ vom 23.12.2026 auf niedrig, weil der Kunde Zeit hat | lnb | fait, relu, rendu | 8 |
| qm-nachfassen | Nachfassen | Fass beim Urlaubsantrag von Oda Skizze nach | qm | fait, relu, rendu | 2 |
| ln-zeit | Leistungszeitraum übernehmen | Übernimm den Leistungszeitraum für Beispielhausen Bf in KW 51 | lnb | fait, relu, rendu | 3 |
| ln-los | Leistungsnachweis entkoppeln | Löse den Leistungsnachweis Beispielhausen Bf vom 13.07.2026 vom Projekt: falsch zugeordnet | lnb | fait, relu, rendu | 2 |
| ln-datei | Datei löschen | Lösch die Datei vom Leistungsnachweis Beispielhausen Bf vom 13.07.2026: falscher Scan | lnb | fait, relu, rendu | 3 |
| ln-um | Leistungsnachweis neu zuordnen | Häng den Leistungsnachweis von Beispielhausen Bf vom 16.12.2026 auf Testdorf BÜ um | lnb | fait, relu, rendu | 2 |
| re_bezahlt | Zahlungseingang eintragen | Trag ein: Rechnung UE-1 ist bezahlt | lnb | fait, relu, rendu | 2 |
| ln_woche_zu | Woche der Leistungsnachweise abschließen | Schließ die Woche KW 50 der Leistungsnachweise ab | lnb | fait, relu, rendu | 3 |
| ln_woche_auf | Woche der Leistungsnachweise öffnen | Schließ die Woche KW 49 der Leistungsnachweise ab / ja / Öffne die KW 49 bei den Leistungsnachweisen wieder: N | lnb | fait, relu, rendu | 3 |
| ln_ausnahme | Kein Leistungsnachweis nötig | Für Musterstadt Gbf braucht es am 24.12.2026 keinen Leistungsnachweis: Feiertag | lnb | fait, relu, rendu | 3 |
| ln_nein | Leistungsnachweis zurückgeben | Gib den Leistungsnachweis Beispielhausen vom 17.12.2026 zurück: Unterschrift fehlt | lnb | fait, relu | 2 |
| ln_ja | Leistungsnachweis annehmen | Nimm den Leistungsnachweis Beispielhausen vom 23.12.2026 an | lnb | fait, relu, rendu | 2 |
| aufgabe_weg | Aufgabe löschen | Leg eine Aufgabe für die Verwaltung an: Schlüssel zählen, bis Freitag / ja / Lösch die Aufgabe Schlüssel zähle | chefin | fait, relu | 14 |
| aufgabe_wort | Zur Aufgabe schreiben | Schreib zur Aufgabe Schlüssel nachzählen: Bitte bis Mittag | chefin | fait, relu | 14 |
| aufgabe_termin | Termin zur Aufgabe | Leg eine Aufgabe für mich an: Kran prüfen / ja / Setz für die Aufgabe Kran prüfen einen Termin am 29.12.2026 u | einsatzleiter | fait, relu | 14 |
| aufgabe_stand | Aufgabe weiterführen | Die Aufgabe Schlüssel nachzählen ist in Arbeit | chefin | fait, relu, rendu | 14 |
| ziel_stand | Ziel melden oder beurteilen | Leg ein Ziel an: Alle Schlüssel gezählt bis 24.12.2026 / ja / Das Ziel Alle Schlüssel gezählt ist erreicht | chefin | fait, relu, rendu | 14 |
| nt_bezahlt | Zahlung zum Nachtrag eintragen | Der Nachtrag N-003 ist bezahlt | projektmanager | fait, relu | 2 |
| nt_angabe | Nachtrag ändern | Setz den Nachtrag N-004 auf 700 Euro | chefin | fait, relu, rendu | 2 |
| nt_schritt | Nachtrag weiterführen | Der Nachtrag N-002 ist genehmigt | chefin | fait, relu, rendu | 3 |
| var_annehmen | Variante annehmen | Speicher diese Variante für Projekt Übung Zwei: 2 SI und 1 SA, 7 bis 15 Uhr, weil es günstiger ist / ja / Nimm | chefin, projektmanager | fait, relu, rendu | 1 |
| pj_feld | Projekt ändern | Setz das Ende vom Projekt P-9001 auf 31.03.2027 | projektmanager | fait, relu, rendu | 3 |
| projektab | Projekt abschließen | Schließ das Projekt P-9003 ab | projektmanager | fait, relu, rendu | 3 |
| projektneu | Projekt anlegen | Lege ein Projekt an: Neubau Weiche Neun, Kunde Kunde Eins, Nummer P-9044 | projektmanager | fait, relu, rendu | 3 |
| nachtrag | Nachtrag erfassen | Erfasse einen Nachtrag für Projekt Übung Eins: Nachtstunden, 12 Stunden, 600 Euro, weil der Kunde sie bestellt | projektmanager | fait, relu, rendu | 2 |
| kundentermin | Kundentermin vorbereiten | Bereite den Kundentermin für Projekt Übung Eins am 12.01.2027 um 10 Uhr vor | projektmanager | fait, relu, rendu | 6 |
| lnbereit | Leistungsnachweise vorbereiten | Bereite die Leistungsnachweise der KW 51 für Kunde Eins vor | lnb | fait, relu | 3 |
| nachweispaket | Nachweis-Paket erstellen | Erstell das Nachweis-Paket für Musterstadt Gbf | chefin | fait, relu | 14 |
| dokumonat | Dokumentation erstellen | Erstell die Dokumentation der Einsatzleitung für November | chefin | fait, relu | 14 |
| kontrollbogen | Kontrollbogen vorbereiten | Bereite einen Kontrollbogen für Musterstadt vor | qm | fait, relu | 3 |
| auditprobe | Audit-Probe | Mach eine Audit-Probe für Musterstadt | qm | fait, relu, rendu | 14 |
| meldungag | Meldung an den Auftraggeber | Bereite eine Meldung an den Auftraggeber für Musterstadt Gbf vor: Verzögerung um zwei Stunden | qm | fait, relu, rendu | 6 |
| monatsbericht | Monatsbericht senden | Schreib den Monatsbericht für Dezember: Alles im Soll | statistiker | fait, relu, rendu | 14 |
| variante | Variante speichern | Speicher diese Variante für Projekt Übung Eins: 2 SI und 1 SA, 7 bis 15 Uhr, weil es günstiger ist | projektmanager | fait, relu, rendu | 3 |
| machbar | Machbarkeit prüfen | Prüf die Machbarkeit für Projekt Übung Eins: 2 SI von 7 bis 15 Uhr | projektmanager | question répondue | 6 |
| fahrtunterkunft | Fahrt oder Unterkunft | Vergleich Fahrt und Unterkunft: 3 Leute, 120 km, 5 Tage, 45 Euro je Nacht | einsatzleiter | question répondue | 9 |
| abschlusssim | Abschluss simulieren | Simuliere den Abschluss ohne offene Punkte | lohn | question répondue | 3 |
| bs_monat_auf | Büro-Monat öffnen | Schließ den Büro-Monat November / ja / Öffne den Büro-Monat November wieder: Stunden fehlen | lohn | fait, relu, rendu | 2 |
| bs_monat_zu | Büro-Monat schließen | Trag Büro-Stunden für Alba Testmann am 24.11.2026 ein: 8 bis 16 Uhr / ja / Schließ den Büro-Monat November | lohn | fait, relu, rendu | 2 |
| bs_weg | Büro-Stunden löschen | Lösch die Büro-Stunden von Arvid Brachfeld am 22.12.2026: doppelt | lohn | fait, relu, rendu | 2 |
| bs_anders | Büro-Stunden korrigieren | Trag Büro-Stunden für Arvid Brachfeld am 22.12.2026 ein: 8 bis 16 Uhr / ja / Korrigier die Büro-Stunden von Ar | lohn | fait, relu, rendu | 2 |
| bs_rein | Büro-Stunden eintragen | Trag Büro-Stunden für Alba Testmann am 23.12.2026 ein: 8 bis 16 Uhr | lohn | fait, relu, rendu | 2 |
| zeiten-freigeben | Ist-Zeiten freigeben | Gib die Stunden der KW 52 frei | lohn | fait, relu, rendu | 6 |
| aufnahme | Neue Person aufnehmen | Nimm eine neue Person auf: Tessa Neuling, SiPo ab 04.01.2027 | verwaltung | fait, relu, rendu | 5 |
| azk-regler | AZK-Abbau einstellen | Stell den AZK-Abbau auf Monatsende | lohn | fait, relu, rendu | 2 |
| azk-korrektur | Zeitkonto korrigieren | Korrigier das Zeitkonto von Alba Testmann um plus 3 Stunden: Nachtrag November | lohn | fait, relu, rendu | 2 |
| pfaendung | Pfändung eintragen | Trag eine Pfändung bei Alba Testmann ein: 50 Euro im Monat ab Januar 2027, Gläubiger Amtsgericht Musterstadt | lohn | question répondue | 2 |
| klaerung-fragen | Zur Klärung fragen | Eröffne eine Klärung für Enno Sandmark am 23.12.2026: Stunden unklar / ja / Frag Enno Sandmark zur Klärung: Wa | lohn | fait, relu | 2 |
| klaerung-holen | Klärung zurückholen | Eröffne eine Klärung für Bruno Probst-Probe am 23.12.2026: Stunden unklar / ja / Verwirf die Klärung von Bruno | lohn | fait, relu, rendu | 2 |
| klaerung-verwerfen | Klärung verwerfen | Eröffne eine Klärung für Alba Testmann am 23.12.2026: Stunden unklar / ja / Verwirf die Klärung von Alba Testm | lohn | fait, relu, rendu | 2 |
| klaerung-geklaert | Klärung entscheiden | Die Klärung von Enno Sandmark ist geklärt: Plan gilt | lohn | fait, relu, rendu | 2 |
| sonderfall-weg | Sonderfall aufheben | Trag für Enno Sandmark am 22.12.2026 einen Sonderfall ein: Sturm / ja / Heb den Sonderfall von Enno Sandmark a | lohn | fait, relu, rendu | 2 |
| lohn-regel | Regel im Lohn ändern | Zähl im Lohn alle geplanten Schichten | lohn | fait, relu, rendu | 2 |
| vma-regel | Verpflegung einstellen | Stell die Verpflegung auf 14 Euro | lohn | fait, relu, rendu | 2 |
| stunden-abrechnen | Stunden abrechnen | Rechne für Enno Sandmark am 23.12.2026 6 Stunden ab: früher gegangen | lohn | fait, relu, rendu | 4 |
| abrechnung-weg | Abgerechnete Stunden zurücknehmen | Rechne für Enno Sandmark am 22.12.2026 6 Stunden ab: früher gegangen / ja / Nimm die abgerechneten Stunden von | lohn | fait, relu, rendu | 4 |
| praesenz | Anwesenheit eintragen | Trag die Anwesenheit ein: Linus Tannreich war am 25.12.2026 da | teamleiter | fait, relu, rendu | 5 |
| zeit-notiz | Korrektur zur Arbeitszeit notieren | Notier zur Arbeitszeit von Enno Sandmark am 23.12.2026: 30 Minuten länger | lohn | fait, relu | 5 |
| abrechnung-gesehen | Abgerechnete Stunden als gesehen markieren | Rechne für Enno Sandmark am 23.12.2026 6 Stunden ab: früher gegangen / ja / Markier die abgerechneten Stunden  | chefin | fait, relu | 5 |
| ist-aendern | Arbeitszeit korrigieren | Setz Enno Sandmark am 23.12.2026 von 7 bis 16 Uhr | lohn | fait, relu, rendu | 2 |
| ist-frei | Arbeitszeiten freigeben | Gib die Stunden von Alba Testmann am 23.12.2026 frei | lohn | fait, relu, rendu | 2 |
| vorschuss-neu | Vorschuss eintragen | Trag einen Vorschuss für Alba Testmann ein: 100 Euro | lohn | fait, relu, rendu | 2 |
| vorschuss-weg | Vorschuss löschen | Trag einen Vorschuss für Arvid Brachfeld ein: 50 Euro / ja / Lösch den Vorschuss von Arvid Brachfeld: doppelt | lohn | fait, relu, rendu | 2 |
| stundensatz | Stundensatz eintragen | Trag für Nico Versuch den Stundensatz 15 Euro ab 01.01.2027 ein | lohn | fait, relu, rendu | 2 |
| lohn-freigeben | Lohn freigeben | Setz den Stundensatz von Alba Testmann ab 01.11.2026 auf 20 Euro / ja / Gib den Lohn von Alba Testmann für Nov | lohn | fait, relu, rendu | 2 |
| lohn-freigabe-weg | Freigabe zurücknehmen | Gib den Lohn von Alba Testmann für November frei / ja / Nimm die Lohnfreigabe von Alba Testmann für November z | lohn | fait, relu, rendu | 2 |
| vorschuss-abzug | Vorschuss vom Lohn abziehen | Zieh den Vorschuss von Alba Testmann vom Lohn ab | lohn | fait, relu | 2 |
| abzug-weg | Abzug zurücknehmen | Trag einen Vorschuss für Alba Testmann ein: 100 Euro / ja / Genehmige den Vorschuss von Alba Testmann / ja / Z | lohn | fait, relu | 2 |
| vorschuss-ja | Vorschuss genehmigen | Genehmige den Vorschuss von Joris Fernbach | lohn | fait, relu, rendu | 2 |
| vorschuss-nein | Vorschuss ablehnen | Lehn den Vorschuss von Joris Fernbach ab: schon einer offen | lohn | fait, relu, rendu | 2 |
| lohnabrechnung-da | Lohnabrechnung mitteilen | Sag Sverre Morgental, dass die Lohnabrechnung da ist | lohn | fait, relu, rendu | 2 |
| plan-senden | Plan senden | Schick den Plan für nächste Woche raus | einsatzleiter | fait, relu | 2 |
| tankbeleg-zuordnen | Tankbeleg zuordnen | Ordne den Beleg von Sverre Morgental vom 20.12.2026 seiner Fahrt zu | kraftstoff | fait, relu, rendu | 2 |
| einbehaltung | Einbehaltung vorschlagen | Schlag eine Einbehaltung für Bruno Probst-Probe vor | kraftstoff | fait, relu, rendu | 2 |
| kosten-zuordnen | Kosten zuordnen | Ordne die offenen Kosten zu | chefin | fait, relu, rendu | 2 |
| recht-setzen | Recht einer Rolle ändern | Gib der Rolle Fuhrpark das Schreibrecht für Material | master | fait, relu, rendu | 0 |
| nachweise-monat | Nachweise des Monats | Gib den Lohn von Alba Testmann für November frei / ja / Erstell die Nachweise für November | lohn | fait, relu | 2 |
| buero_kondition | Büro-Kondition eintragen | Setz die Büro-Kondition von Cleo Musterfeld auf 120 Stunden im Monat | lohn | fait, relu, rendu | 2 |
| fm_kontrolle | Führerschein geprüft | Die Führerscheinkontrolle von Enno Sandmark ist heute gemacht | fuhrpark | fait, relu | 2 |
| sonderfall-neu | Sonderfall eintragen | Trag für Arvid Brachfeld am 22.12.2026 einen Sonderfall ein: Sturm | lohn | fait, relu, rendu | 2 |
| klaerung-neu | Klärung eröffnen | Eröffne eine Klärung für Cleo Musterfeld am 23.12.2026: Stunden unklar | lohn | fait, relu, rendu | 2 |
