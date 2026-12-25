# TABLE ORDRE × PROFIL × EFFET RELU (S2, bureau)

Faits **350** / 409 ordres · restants **59**.
- **193** dits à Wily dans l'app montée (carte, Ja, effet relu ; 164 rendus ensuite par « Rückgängig »).
- **157** prouvés seulement par nos essais automatiques, avec les vraies portes de l'app : carte, Ja, effet relu. Dans l'app montée la carte s'arrête, le plus souvent parce que le monde inventé n'a pas la chose (aucun Vorfall, aucun Leistungsnachweis préparé). Pas encore vus à l'écran jusqu'au bout.
- 2220 paires ordre × profil autorisées, 440 jouées. La même porte sert à tous les profils : seul le droit change, et le serveur le juge.

Monde inventé, aucun vrai nom. Refaire : `scripts/wily-tafel-1225/` (sammeln.py puis tafel.py).

## Restants

| Ordre | Titre | Ce que l'app a répondu |
|---|---|---|
| po_person_tag | Schicht einer Person verlegen | Wily répond, l'ordre ne part pas : W Wily 08:55 Am Samstag, 02.01.2027, steht Musterstadt Gbf nicht im Plan. Fakten Dort läuft es am Donnerstag, 31.12.2026 und Freitag, 01.01.2027. Meinst du einen dieser T |
| po_dazu | Posten im Plan anlegen | Wily répond, l'ordre ne part pas : W Wily 08:55 Da bin ich nicht sicher. Es ist nichts passiert. Fakten Was mit Bruno Probst-Probe passieren soll, habe ich nicht verstanden. Was soll ich tun? Verfeinern Al |
| po_kann_nicht | Ersatz einplanen | Wily répond, l'ordre ne part pas : W Wily 08:55 Bruno Probst-Probe ist am Montag, 28.12.2026, eingeplant: Musterstadt Gbf, 07:00-15:00. Fakten Was soll Wily tun? Verfeinern Ersatz suchen und einplanen Nur  |
| po_reicht | Aus dem Plan nehmen | Wily répond, l'ordre ne part pas : W Wily 09:51 In Musterstadt Gbf sind am Montag, 28.12.2026, 3 Personen eingeplant: Enno Sandmark (150 SA), Alba Testmann (100 SI) und Bruno Probst-Probe (100 SI). Wer sol |
| po_person_zeit | Uhrzeit der Schicht ändern | Wily répond, l'ordre ne part pas : W Wily 09:50 In Musterstadt Gbf gilt am Montag, 28.12.2026, eine Uhrzeit für alle: 07:00-15:00. Dort arbeiten auch Alba Testmann und Bruno Probst-Probe. Fakten Für Enno S |
| po_tag | Schicht auf einen anderen Tag legen | Wily répond, l'ordre ne part pas : W Wily 08:55 Das geht in zwei Schritten: zuerst die Schicht vom Montag, 28.12.2026, auf Samstag, 02.01.2027, kopieren, dann den alten Tag absagen. Fakten Beim Kopieren pr |
| po_zusage | Zusage eintragen | carte arrêtée : ausgeführt. Was geschehen ist: Die Zusage von Dario Beispiel für diese Schicht eintragen nicht durchgeführt Dario Beispiel hat schon geantwortet. |
| po_storno | Schicht absagen | carte arrêtée : Schicht absagen Entwurf — so nicht möglich Baustelle Musterstadt Gbf Do 31.12.2026 07:00-15:00, Enno Sandmark, Alba Testmann und Bruno Probst-Probe Es fehlt der Grund, er |
| po_runde | Alle fragen, die frei sind | carte arrêtée : ausgeführt. Was geschehen ist: Je eine Anfrage an 11 Personen stellen nicht durchgeführt Ohne Konto in der App, nicht erreicht: Ida Fantasius, Jaro Erfunden, Kira Vorlage |
| ln_sammel | Leistungsnachweise in einer Datei | carte arrêtée : ausgeführt. Was geschehen ist: Alle in eine PDF-Datei legen nicht durchgeführt Die Dateien lassen sich gerade nicht lesen. Es wurde nichts erstellt. |
| gibt_nicht | So geht es hier | carte arrêtée : So geht es hier Es fehlt noch etwas Nach Lexoffice schickt Wily nichts, das bleibt in deiner Hand. Er zeigt dir, was dafür noch fehlt. Frag zum Beispiel: Was ist noch nic |
| lnmail_adresse | E-Mail-Adresse des Kunden | carte arrêtée : E-Mail-Adresse des Kunden Entwurf — so nicht möglich Die Adressen der Kunden ändert die Geschäftsführung. Nein |
| lnmail_senden | Leistungsnachweise an den Kunden senden | carte arrêtée : Leistungsnachweise an den Kunden senden Entwurf — so nicht möglich Kein Projekt schickt seine Leistungsnachweise per E-Mail. Nein |
| dk_senden | Leistungsnachweis an die Sakra senden | carte arrêtée : Leistungsnachweis an die Sakra senden Entwurf — so nicht möglich Es ist noch kein Leistungsnachweis vorbereitet. Nein |
| gr_nachweis | An einen Nachweis erinnern | carte arrêtée : An einen Nachweis erinnern Schon erledigt, nichts mehr zu tun Nachweis Erste Hilfe Läuft ab in den nächsten 60 Tagen Bei niemandem läuft der Erste Hilfe in den nächsten 6 |
| gr_massnahme | An Maßnahmen erinnern | pas de réponse :  |
| krank_gesagt | Krankmeldung eintragen | Wily répond, l'ordre ne part pas : W Wily 09:08 Hanno Scheinbar ist heute noch nicht als abwesend eingetragen. Fakten Im Wochenplan steht Hanno Scheinbar heute nicht. Soll ich die Abwesenheit eintragen? Ja |
| person_entfernen | Person entfernen | pas de réponse :  |
| beleg | Tankbelege anfordern | carte arrêtée : Tankbelege anfordern Entwurf — so nicht möglich Personen mit fehlendem Tankbeleg 1 Ohne Konto in der App, bitte selbst ansprechen: Joris Fernbach. Es wird nichts gesendet |
| dauer-beenden | Dauerauftrag beenden | carte arrêtée : Dauerauftrag beenden Entwurf — so nicht möglich Es läuft kein Dauerauftrag. Nein |
| wort-merken | Wort ins Wörterbuch | carte arrêtée : Wort ins Wörterbuch Entwurf — so nicht möglich Wort Kuli Bedeutung Kleinwagen 7 Wily braucht das Wort und was es bedeutet. Zum Beispiel: Merk dir das Wort „Musti“ für die |
| lage-spaeter | Später | carte arrêtée : Später Es fehlt noch etwas Welche Sache soll warten? 1. Einer Person fehlt ein gültiger Nachweis 2. Betroffene Schichten bis zur Erneuerung absichern · Ablauf eines Nachw |
| zwilling-nacht-stoppen | Zwilling heute Nacht stoppen | carte arrêtée : Zwilling heute Nacht stoppen Entwurf — so nicht möglich Heute Nacht macht der Zwilling nichts allein. Es gibt nichts zu stoppen. Nein |
| bw-vorschlag | Vorschlag zur Bewertung entscheiden | carte arrêtée : Vorschlag zur Bewertung entscheiden Entwurf — so nicht möglich Für Bruno Probst-Probe wartet kein Vorschlag. Nein |
| qa-dossier-loesung | Lösung im Dossier bestätigen | carte arrêtée : Lösung im Dossier bestätigen Entwurf — so nicht möglich In keinem offenen Dossier wartet eine Lösung auf die Bestätigung. Nein |
| rr_vorschlag | Vorschlag des Materials | Wily répond, l'ordre ne part pas : W Wily 10:57 Welcher Vorschlag? Fakten 2 kommen in Frage. Verfeinern Nachbestellen: Absperrbake (Übung) Absperrbake (Übung) für „Testdorf BÜ“ ausgeben War das hilfreich?  |
| rr_beleg_weg | Tankbeleg löschen | carte arrêtée : Doppelten Beleg entscheiden Entwurf — so nicht möglich Von Enno Sandmark wartet kein doppelter Beleg. Nein |
| ke_km | Kilometerstand | pas de réponse :  |
| ke_falsch | Tankbeleg | Wily répond, l'ordre ne part pas : W Wily 10:55 Da bin ich nicht sicher. Es ist nichts passiert. Fakten Den Kombi 3 finde ich in „Tankbeleg“ nicht wieder. Was soll ich tun? Verfeinern Als Aufgabe für mich  |
| ke_eigen | Getankt | pas de réponse :  |
| kb_karte | Tankkarte | carte arrêtée : Tankkarte Entwurf — so nicht möglich Tankkarten führt die App nicht. Es wird nichts gesperrt und nichts geändert. Bitte direkt beim Anbieter der Karte melden. Nein |
| kb_papierkorb | Tankbeleg wiederherstellen | carte arrêtée : Tankbeleg wiederherstellen Entwurf — so nicht möglich Im Papierkorb liegt kein Tankbeleg. Nein |
| kb_doppelt | Doppelten Beleg entscheiden | carte arrêtée : Doppelten Beleg entscheiden Entwurf — so nicht möglich Von Sverre Morgental wartet kein doppelter Beleg. Nein |
| kb_km | Nach dem Kilometerstand fragen | carte arrêtée : Nach dem Kilometerstand fragen Entwurf — so nicht möglich Bei Enno Sandmark wartet kein Beleg ohne Kilometerstand. Nein |
| kb_entscheiden | Tankbeleg entscheiden | carte arrêtée : Tankbeleg entscheiden Entwurf — so nicht möglich Von Arvid Brachfeld ist noch kein Beleg da. Er fehlt noch. Nein |
| kg_fehlgeld | Fehlendes Geld zurücknehmen | carte arrêtée : Fehlendes Geld zurücknehmen Entwurf — so nicht möglich Bei Sverre Morgental ist kein fehlendes Geld gebucht. Nein |
| kg_rueck | Rückzahlung erledigen | carte arrêtée : Rückzahlung erledigen Entwurf — so nicht möglich Von Sverre Morgental ist keine Rückzahlung offen. Nein |
| kg_fordern | Rückzahlung anfordern | carte arrêtée : Rückzahlung anfordern Entwurf — so nicht möglich Bei Arvid Brachfeld gibt es nichts zurückzufordern. Zurück muss Geld nur, wenn die Schicht ausgefallen ist. Nein |
| kg_klasse | Ausgabe einordnen | Wily répond, l'ordre ne part pas : W Wily 10:57 Da bin ich nicht sicher. Es ist nichts passiert. Fakten Was mit Sverre Morgental passieren soll, habe ich nicht verstanden. Was soll ich tun? Verfeinern Als  |
| mm_miete | Mietmaterial | Wily répond, l'ordre ne part pas : W Wily 10:57 Verstanden Zeit : Bis 15.01.2027 Das habe ich als Auftrag verstanden. Fakten Es ist noch nichts geändert. Dazu steht in der App: Ein gemietetes Gerät „Bagger |
| mm_meldung | Verlustmeldung | carte arrêtée : Verlustmeldung Entwurf — so nicht möglich Keine Verlustmeldung ist offen. Nein |
| mm_storno | Verlust stornieren | carte arrêtée : Verlust stornieren Entwurf — so nicht möglich Für Absperrgitter (Übung) ist kein nachträglicher Verlust gebucht. Nein |
| mm_defekt | Repariert oder weggeworfen | Wily répond, l'ordre ne part pas : W Wily 10:03 Was wurde repariert? Fakten Artikel: Rottenwarngerät (Übung). Defekt im Lager: 1. Verfeinern Ein Teil getauscht Gereinigt und geprüft War das hilfreich? Ja N |
| mm_weg | Artikel löschen | Wily répond, l'ordre ne part pas : W Wily 10:03 Warum soll der Artikel weg? Fakten Artikel: Kabelbrücke. Bestand: 10. Ausgegeben: 0. Verfeinern Wird nicht mehr gebraucht Doppelt angelegt War das hilfreich? |
| fm_termin | Werkstatt-Termin verschieben | carte arrêtée : Werkstatt-Termin verschieben Entwurf — so nicht möglich Fahrzeug XX-UE 103, Kombi 4 12.01.2027 Werkstatt-Termin An diesem Tag steht kein Termin. Nein |
| fm_anfrage | Fahrzeug-Anfrage | carte arrêtée : Fahrzeug-Anfrage Entwurf — so nicht möglich Von Sverre Morgental ist keine Fahrzeug-Anfrage offen. Nein |
| kf_lex | Belege an Lexoffice | pas de réponse :  |
| kf_lohn | Abzug vom Lohn | carte arrêtée : Abzug vom Lohn Entwurf — so nicht möglich Sverre Morgental hat beim Kraftstoff keinen offenen Betrag. Es gibt nichts einzubehalten. Nein |
| tank | Tankanfrage vorbereiten | pas de réponse :  |
| fg_stopp | Zwischenstopp mitteilen | carte arrêtée : Zwischenstopp mitteilen Entwurf — so nicht möglich Halt Lager Tag 28.12.2026 Am 28.12.2026 steht keine bestätigte Fahrgemeinschaft nach Musterstadt Gbf. Das geht: Stell d |
| fg_abfahrt | Abfahrt mitteilen | Wily répond, l'ordre ne part pas : W Wily 10:02 Verstanden Zeit : 28.12.2026 Baustelle : Musterstadt Das habe ich als Auftrag verstanden. Fakten Es ist noch nichts geändert. Soll ich ihn dir als Aufgabe au |
| konto_passwort | Neues Passwort | carte arrêtée : Neues Passwort Entwurf — so nicht möglich Person Sverre Morgental Sverre Morgental hat noch kein Konto. Sag zum Beispiel: Lade Sverre Morgental zur App ein Nein |
| tb-auftrag | Auftrag übernehmen | carte arrêtée : Auftrag übernehmen Entwurf — so nicht möglich Kein Auftrag wartet darauf, dass du ihn übernimmst. Nein |
| entscheidung_fall | Entscheidung treffen | carte arrêtée : Entscheidung treffen Es fehlt noch etwas Offen Rechnung zur Woche fehlt, Modellingen Hbf · Rechnung zur Woche fehlt, Probeheim Strecke · Rechnung zur Woche fehlt, Beispie |
| machbar | Machbarkeit prüfen | carte arrêtée : Machbarkeit prüfen Es fehlt noch etwas Projekt Projekt Übung Eins, P-9001, A-9001, A-9002, Kunde Eins Gebraucht fehlt Zeitraum 26.10.2026 bis 23.02.2027 Uhrzeit nicht gen |
| fahrtunterkunft | Fahrt oder Unterkunft | carte arrêtée : Fahrt oder Unterkunft Es fehlt noch etwas Leute fehlt Entfernung, einfach fehlt Tage fehlt Preis je Nacht und Person fehlt Wie viele Leute, wie weit, wie lange, und was k |
| uebersetzen | Nachricht übersetzen | carte arrêtée : Nachricht übersetzen Entwurf — so nicht möglich Text Treffpunkt ist Tor 3 Die Übersetzung ist gerade ausgeschaltet. Nein |
| azk-ausgleichen | Minus aus dem Konto ausgleichen | carte arrêtée : Minus aus dem Konto ausgleichen Entwurf — so nicht möglich Monat November 2026 Person Alba Testmann Konto vorher 0 Std. Alba Testmann hat im November 2026 keine Bewegung  |
| lohnabrechnung-da | Lohnabrechnung mitteilen | carte arrêtée : Lohnabrechnung mitteilen Entwurf — so nicht möglich Es ist keine Lohnabrechnung in der App abgelegt. Leg sie zuerst unter „Lohnabrechnungen“ ab. Nein |

## Prouvés par essai, à voir encore dans l'app

| Ordre | Titre | Essai | Ce que l'app montée a répondu |
|---|---|---|---|
| einsatz_freigeben | Für den Urlaub freigeben | Ja puis Rückgängig | carte arrêtée : Für den Urlaub freigeben Entwurf — so nicht möglich Für diese Person wartet keine Freigabe. Nein |
| fz_doppelt | Doppelte Schadensmeldung löschen | Ja | carte arrêtée : Doppelte Schadensmeldung löschen Entwurf — so nicht möglich Fahrzeug XX-UE 104, Bus 5 Meldung 24.12.2026, Panne (Übung): Fahrzeug steht Hier steht nur eine Schadensmeldun |
| bericht_anhang | Anhang entfernen | Ja | pas de réponse :  |
| datei_stand_weg | Bearbeitungsstand entfernen | Ja puis Rückgängig | carte arrêtée : Bearbeitungsstand entfernen Entwurf — so nicht möglich Bei keinem Dokument ist ein Stand eingetragen. Nein |
| datei_stand | Stand eines Dokuments | Ja puis Rückgängig | carte arrêtée : Stand eines Dokuments Schon erledigt, nichts mehr zu tun Dokument ln_uebung_A_2026-11-02.pdf, 03.11.2026 Stand bisher bearbeitet So steht es schon da. |
| datei_neu | Neues Dokument anfordern | Ja | carte arrêtée : Neues Dokument anfordern Entwurf — so nicht möglich Person Linus Tannreich Von dieser Person liegt noch kein Dokument da, das man erneuern könnte. Nein |
| buero_kondition_weg | Büro-Kondition wegnehmen | Ja puis Rückgängig | carte arrêtée : Büro-Kondition wegnehmen Entwurf — so nicht möglich Person Alba Testmann Hier ist keine Büro-Kondition eingetragen. Nein |
| erinnerung_absagen | Geplante Erinnerung absagen | Ja | carte arrêtée : Geplante Erinnerung absagen Entwurf — so nicht möglich Du hast keine geplante Erinnerung mehr. Nein |
| chat_aufgabe | Aufgabe aus den Nachrichten abhaken | Ja | carte arrêtée : Aufgabe aus den Nachrichten abhaken Entwurf — so nicht möglich In deinen Nachrichten ist keine Aufgabe offen. Nein |
| wirkung | Wirkung einer Maßnahme eintragen | Ja | carte arrêtée : Wirkung einer Maßnahme eintragen Entwurf — so nicht möglich Es ist noch keine Maßnahme in Umsetzung. Vorher lässt sich nichts messen. Nein |
| vorschlag_neu | Vorschlag berichtigen | Ja puis Rückgängig | carte arrêtée : Vorschlag berichtigen Entwurf — so nicht möglich Es gibt keinen Vorschlag, der noch offen ist. Geprüfte Vorschläge bleiben, wie sie sind. Nein |
| dk_fassung | Neue Fassung anlegen | Ja puis Rückgängig | carte arrêtée : Neue Fassung anlegen Entwurf — so nicht möglich Es ist noch kein Leistungsnachweis vorbereitet. Nein |
| dk_abgelehnt | Vom Kunden abgelehnt | Ja | carte arrêtée : Vom Kunden abgelehnt Entwurf — so nicht möglich Es ist noch kein Leistungsnachweis vorbereitet. Nein |
| dk_archiv | Leistungsnachweis ins Archiv | Ja | carte arrêtée : Leistungsnachweis ins Archiv Entwurf — so nicht möglich Es ist noch kein Leistungsnachweis vorbereitet. Nein |
| dk_feld | Angabe im Leistungsnachweis ändern | Ja puis Rückgängig | carte arrêtée : Angabe im Leistungsnachweis ändern Entwurf — so nicht möglich Es ist noch kein Leistungsnachweis vorbereitet. Nein |
| dk_korrektur | Korrektur verlangen | Ja | carte arrêtée : Korrektur verlangen Entwurf — so nicht möglich Es ist noch kein Leistungsnachweis vorbereitet. Nein |
| ln_phase | Stand des Leistungsnachweises | Ja puis Rückgängig | carte arrêtée : Angabe im Leistungsnachweis ändern Entwurf — so nicht möglich Es ist noch kein Leistungsnachweis vorbereitet. Nein |
| urlaub_aenderung | Urlaubsänderung entscheiden | Ja | carte arrêtée : Urlaubsänderung entscheiden Entwurf — so nicht möglich Hier wartet keine Änderung an einem Urlaub. Nein |
| urlaub_verfall | Urlaubsverfall aufheben | Ja puis Rückgängig | Wily répond, l'ordre ne part pas : W Wily 09:52 Da bin ich nicht sicher. Es ist nichts passiert. Fakten Was mit Alba Testmann passieren soll, habe ich nicht verstanden. Was soll ich tun? Verfeinern Urlaub  |
| verwaltung_zurueckholen | Aus dem Papierkorb holen | Ja puis Rückgängig | carte arrêtée : Aus dem Papierkorb holen Entwurf — so nicht möglich Den Nachweis findet Wily nicht. Hier ist nichts eingetragen. Nein |
| nachweis_pruefen | Nachweis prüfen | Ja puis Rückgängig | carte arrêtée : Nachweis prüfen Entwurf — so nicht möglich Nachweis SiPo-Schein (Übung) von Enno Sandmark, gültig bis 21.10.2027 Bisher geprüft Neu geprüft Das steht schon so da. Nein |
| urlaub_oeffnen | Entscheidung zurücknehmen | Ja | carte arrêtée : Entscheidung zurücknehmen Entwurf — so nicht möglich Antrag Nico Versuch, 23.12.2026 bis 29.12.2026 Zum Öffnen fehlt der Grund. Zum Beispiel: Öffne den Urlaub von Nico Ve |
| urlaub_stornieren | Antrag stornieren | Ja puis Rückgängig | Wily répond, l'ordre ne part pas : W Wily 09:08 Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? Wer arbeitet heute? |
| antrag_entscheiden | Antrag entscheiden | Ja puis Rückgängig | carte arrêtée : Antrag entscheiden Entwurf — so nicht möglich Antrag Schichttausch von Arvid Brachfeld, vom 24.12.2026 Mit Joris Fernbach Der Kollege hat noch nicht zugestimmt — ohne sei |
| vertragsart | Vertrag ändern | Ja puis Rückgängig | carte arrêtée : Vertrag ändern Entwurf — so nicht möglich Mehrere Vertragsarten passen: Teilzeit 80 Std. · Teilzeit 100 Std. Nenn bitte die Stunden. Nein |
| ist | Ist-Zeiten anfordern | Ja puis Rückgängig | carte arrêtée : Ist-Zeiten anfordern Entwurf — so nicht möglich Woche KW 52 Beendete Schichten ohne Ist-Zeiten 0 Zu jeder beendeten Schicht sind die Ist-Zeiten da. Nein |
| fragen | Andere Abteilung fragen | Ja puis Rückgängig | Wily répond, l'ordre ne part pas : W Wily 09:52 Verstanden Zeit : 26.12.2026 „Freie Fahrzeuge“ gehört nicht zu deinem Bereich. Sehen können es: Fuhrpark oder Einsatzleitung. Das darf ich für dich nicht. So |
| besatzung | Besatzung informieren | Ja | Wily répond, l'ordre ne part pas : W Wily 09:50 Da bin ich nicht sicher. Es ist nichts passiert. Fakten Musterstadt Gbf finde ich in „Besatzung informieren“ nicht wieder. Was soll ich tun? Verfeinern Als A |
| nk-mangel | Abweichung erfassen | Ja | pas de réponse :  |
| nk-ergebnis | Ergebnis der Maßnahme | Ja | pas de réponse :  |
| nk-m-zurueck | Maßnahme zurückziehen | Ja | pas de réponse :  |
| nk-f-zurueck | Frage zurückziehen | Ja | pas de réponse :  |
| nk-frist | Frist der Maßnahme ändern | Ja puis Rückgängig | pas de réponse :  |
| nk-wirksam | Wirksamkeit prüfen | Ja | pas de réponse :  |
| nk-erledigt | Maßnahme erledigt melden | Ja | pas de réponse :  |
| nk-oeffnen | Abweichung wieder öffnen | Ja | carte arrêtée : Abweichung wieder öffnen Entwurf — so nicht möglich Es gibt keine geschlossene Abweichung. Nein |
| nk-schliessen | Abweichung schließen | Ja puis Rückgängig | carte arrêtée : Abweichung schließen Entwurf — so nicht möglich Abweichung Probeheim Strecke: Absperrung unvollständig (Übung) Maßnahmen keine Das fehlt noch: Bewertung fehlt, Sofortmaßn |
| sch-hol | Schulung zurückholen | Ja | carte arrêtée : Schulung zurückholen Entwurf — so nicht möglich Im Papierkorb liegt keine Schulung. Nein |
| sch-weg | Schulung entfernen | Ja puis Rückgängig | carte arrêtée : Schulung entfernen Es fehlt noch etwas Schulung Erste Hilfe, Falk Demowski, 14.01.2027 Grund fehlt Warum soll sie weg? Zum Beispiel: Lösch die Schulung Erste Hilfe von Ma |
| bw-schuld | Schuldfrage entscheiden | Ja puis Rückgängig | carte arrêtée : Schuldfrage entscheiden Entwurf — so nicht möglich Bruno Probst-Probe ist in keinem Vorfall genannt. Nein |
| bw-antwort | Antwort zum Vorfall eintragen | Ja | carte arrêtée : Antwort zum Vorfall eintragen Entwurf — so nicht möglich Bruno Probst-Probe ist in keinem Vorfall genannt. Nein |
| bw-erledigt | Vorfall erledigt | Ja puis Rückgängig | carte arrêtée : Vorfall erledigt Entwurf — so nicht möglich Es gibt keinen offenen Vorfall. Nein |
| bw-loeschen | Vorfall löschen | Ja | carte arrêtée : Vorfall löschen Entwurf — so nicht möglich Es ist kein Vorfall erfasst. Nein |
| bw-neu | Vorfall erfassen | Ja puis Rückgängig | Wily répond, l'ordre ne part pas : W Wily 09:51 Da bin ich nicht sicher. Es ist nichts passiert. Fakten Den 23.12. finde ich in „Vorfall erfassen“ nicht wieder. Was soll ich tun? Verfeinern Als Aufgabe für |
| bw-punkt-weg | Eintrag der Bewertung zurücknehmen | Ja | carte arrêtée : Eintrag der Bewertung zurücknehmen Entwurf — so nicht möglich In der Bewertung von Alba Testmann steht kein solcher Eintrag. Nein |
| qa-freigabe-weg | QM-Freigabe zurückziehen | Ja puis Rückgängig | pas de réponse :  |
| qa-freigabe | QM-Freigabe erteilen | Ja puis Rückgängig | pas de réponse :  |
| qa-befund-aufgabe | Aufgabe zum Befund | Ja puis Rückgängig | carte arrêtée : Aufgabe zum Befund Entwurf — so nicht möglich Jeder offene Befund hat schon eine Aufgabe. Nein |
| qa-befund-zu | Befund abschließen | Ja puis Rückgängig | carte arrêtée : Befund abschließen Entwurf — so nicht möglich Es gibt keinen offenen Befund. Nein |
| qa-dossier-weiter | Dossier weitergeben | Ja | carte arrêtée : Dossier weitergeben Entwurf — so nicht möglich Du hast kein offenes Dossier. Nein |
| qa-dossier-spaeter | Dossier verschieben | Ja puis Rückgängig | carte arrêtée : Dossier verschieben Entwurf — so nicht möglich Du hast kein offenes Dossier. Nein |
| befund-neu | Befund anlegen | Ja puis Rückgängig | Wily répond, l'ordre ne part pas : W Wily 09:48 Das mache ich nicht: Rechnungen und Mahnungen schreibt ihr in Lexoffice, dorthin schicke ich nichts. Soll ich es dem LN-Management als Aufgabe geben? Ja, als |
| lehre-auf | Lektion wieder öffnen | Ja puis Rückgängig | carte arrêtée : Lektion wieder öffnen Entwurf — so nicht möglich Es gibt keine geschlossene Lektion. Nein |
| lehre-zu | Lektion schließen | Ja puis Rückgängig | carte arrêtée : Lektion schließen Entwurf — so nicht möglich Es gibt keine offene Lektion. Nein |
| regel-standard | Notenregeln auf Standard | Ja puis Rückgängig | carte arrêtée : Notenregeln auf Standard Entwurf — so nicht möglich Die Notenregeln stehen schon auf dem Standard. Nein |
| regel-note | Notenregel ändern | Ja | Wily répond, l'ordre ne part pas : W Wily 10:45 Da bin ich nicht sicher. Es ist nichts passiert. Fakten Die 4 finde ich in „Leistungsnachweise vorbereiten“ nicht wieder. Was soll ich tun? Verfeinern Als Au |
| korb_holen | Aus dem Papierkorb holen | Ja puis Rückgängig | carte arrêtée : Aus dem Papierkorb holen Entwurf — so nicht möglich „Kabelbrücke“ liegt nicht im Papierkorb. Nein |
| fz_fahrt | Anderes Fahrzeug für die Fahrt | Ja puis Rückgängig | carte arrêtée : Anderes Fahrzeug für die Fahrt Entwurf — so nicht möglich Bei keiner Fahrgemeinschaft ist gerade ein Fahrzeug-Problem offen. Nein |
| fz_frei | Freies Fahrzeug zuteilen | Ja puis Rückgängig | carte arrêtée : Freies Fahrzeug zuteilen Entwurf — so nicht möglich Person Falk Demowski Fahrzeug XX-UE 107, Kleinwagen 8 Zeitraum ab 28.12.2026, bis auf Weiteres Falk Demowski · Kein Fü |
| fz_repfrei | Reparatur freigeben | Ja puis Rückgängig | carte arrêtée : Reparatur freigeben Entwurf — so nicht möglich Fahrzeug XX-UE 104, Bus 5 Hier wartet keine Reparatur auf eine Freigabe. Nein |
| fz_statt | Fahrzeug tauschen | Ja puis Rückgängig | Wily répond, l'ordre ne part pas : W Wily 10:48 Da bin ich nicht sicher. Es ist nichts passiert. Fakten Den 04.01. finde ich in „Fahrzeug tauschen“ nicht wieder. Was soll ich tun? Verfeinern Als Aufgabe fü |
| fz_ganz | Fahrzeug wieder verfügbar | Ja puis Rückgängig | pas de réponse :  |
| nichterhalten | Meldung zum Material erledigen | Ja puis Rückgängig | carte arrêtée : Meldung zum Material erledigen Entwurf — so nicht möglich Keine Meldung über nicht erhaltenes Material ist offen. Nein |
| fahrt | Fahrt bestätigen | Ja puis Rückgängig | Wily répond, l'ordre ne part pas : W Wily 09:01 Da bin ich nicht sicher. Es ist nichts passiert. Fakten Musterstadt Gbf finde ich in „Fahrt bestätigen (vorbereitet)“ nicht wieder. Was soll ich tun? Verfein |
| unterweisung | Unterweisung zuweisen | Ja puis Rückgängig | carte arrêtée : Unterweisung zuweisen Entwurf — so nicht möglich Du verwaltest keine Unterweisung. Zuweisen kann, wer die Gruppe verwaltet. Nein |
| einladung | Zur App einladen | Ja | carte arrêtée : Zur App einladen Entwurf — so nicht möglich Person Ida Fantasius E-Mail fehlt Bei dieser Person steht keine E-Mail. Bitte zuerst in den Stammdaten eintragen. Nein |
| pj_soll | Soll-Stunden ändern | Ja puis Rückgängig | Wily répond, l'ordre ne part pas : W Wily 10:01 Für welche Funktion? Fakten Projekt: Projekt Übung Eins. Nummer: P-9001, A-9001, A-9002. Bisher: Sicherungsposten: 2520 Std. · Sicherungsaufsicht: 1080 Std.  |
| pj_baustelle | Baustelle zum Projekt | Ja puis Rückgängig | Wily répond, l'ordre ne part pas : W Wily 10:01 Das habe ich als Auftrag verstanden. Fakten Es ist noch nichts geändert. Soll ich ihn dir als Aufgabe aufschreiben? Verfeinern Ja, als Aufgabe aufschreiben W |
| fg_gefahren | Fahrt als gefahren eintragen | Ja puis Rückgängig | carte arrêtée : Fahrt als gefahren eintragen Entwurf — so nicht möglich Tag 24.12.2026 Fahrt 24.12.2026, Musterstadt Gbf, Fahrer Enno Sandmark Das ist schon als gefahren eingetragen. Nei |
| fg_problem_ok | Fahrt-Problem geklärt | Ja puis Rückgängig | carte arrêtée : Fahrt-Problem geklärt Entwurf — so nicht möglich Offen Bus 5 steht (Übung) Dazu ist kein Problem offen. Nein |
| uk_klaerung | Mietzahlung klären | Ja puis Rückgängig | carte arrêtée : Mietzahlung klären Entwurf — so nicht möglich Unterkunft Haus Übungsblick Monat 12/2026 Für diesen Monat ist keine Fälligkeit eingetragen. Nein |
| uk_schluessel | Schlüssel eintragen | Ja puis Rückgängig | carte arrêtée : Schlüssel eintragen Entwurf — so nicht möglich Unterkunft Haus Übungsblick Der Schlüssel steht beim Vertrag, und Haus Übungsblick hat keinen laufenden Vertrag. Leg zuerst |
| uk_einzug | Einzug verschieben | Ja puis Rückgängig | carte arrêtée : Einzug verschieben Entwurf — so nicht möglich Person Enno Sandmark Neuer Einzug 29.12.2026 Enno Sandmark hat keinen Einzug, der noch kommt. Ein Bett buchst du so: Buche E |
| fg_versatz | Abfahrt verschieben | Ja puis Rückgängig | carte arrêtée : Abfahrt verschieben Entwurf — so nicht möglich Tag 28.12.2026 Am 28.12.2026 steht keine bestätigte Fahrgemeinschaft nach Musterstadt Gbf. Das geht: Stell die Autos für di |
| fg_treffpunkt_alle | Treffpunkt für alle ändern | Ja puis Rückgängig | carte arrêtée : Treffpunkt für alle ändern Entwurf — so nicht möglich Ab 28.12.2026 Treffpunkt neu Lager Musterstadt Am 28.12.2026 steht keine bestätigte Fahrgemeinschaft nach Musterstad |
| fg_wagen | Auto tauschen | Ja puis Rückgängig | carte arrêtée : Auto tauschen Entwurf — so nicht möglich Auto neu XX-UE 105, Bus 6 (Übung) Es ist keine bestätigte Fahrt eingetragen, die noch kommt. Nein |
| fg_voll | Auto ist voll | Ja puis Rückgängig | carte arrêtée : Auto ist voll Entwurf — so nicht möglich Tag 28.12.2026 Am 28.12.2026 steht keine bestätigte Fahrgemeinschaft nach Musterstadt Gbf. Das geht: Stell die Autos für diesen T |
| fg_mitnehmen | Platz im Auto suchen | Ja | carte arrêtée : Platz im Auto suchen Entwurf — so nicht möglich Person Hanno Scheinbar Tag 28.12.2026 Nach Musterstadt Gbf Am 28.12.2026 steht keine bestätigte Fahrgemeinschaft nach Must |
| fg_angaben | Abfahrt oder Treffpunkt ändern | Ja puis Rückgängig | carte arrêtée : Abfahrt oder Treffpunkt ändern Entwurf — so nicht möglich Tag 28.12.2026 Baustelle Musterstadt Gbf Am 28.12.2026 steht keine bestätigte Fahrgemeinschaft nach Musterstadt  |
| fg_aufloesen | Fahrgemeinschaft auflösen | Ja puis Rückgängig | carte arrêtée : Fahrgemeinschaft auflösen Entwurf — so nicht möglich Tag 28.12.2026 Baustelle Musterstadt Gbf Am 28.12.2026 steht keine bestätigte Fahrgemeinschaft nach Musterstadt Gbf.  |
| uk_vertrag_ende | Mietvertrag beenden | Ja puis Rückgängig | carte arrêtée : Mietvertrag beenden Entwurf — so nicht möglich Unterkunft Pension Probe Ende bisher 31.12.2026 (Karte der Unterkunft) Ende neu 31.03.2027 Es fehlt der Grund. Schreib ihn  |
| uk_verlaengern | Aufenthalt verlängern | Ja puis Rückgängig | carte arrêtée : Aufenthalt verlängern Entwurf — so nicht möglich Person Enno Sandmark Unterkunft Pension Probe Bisher 25.12.2026 bis offen Dieser Aufenthalt hat kein Ende eingetragen. Er |
| fg_dazu | Mitfahrer eintragen | Ja puis Rückgängig | carte arrêtée : Mitfahrer eintragen Entwurf — so nicht möglich Tag 28.12.2026 Am 28.12.2026 fährt weder Hanno Scheinbar noch Enno Sandmark ein Auto. An diesem Tag steht keine bestätigte  |
| fg_weg | Mitfahrer herausnehmen | Ja puis Rückgängig | carte arrêtée : Mitfahrer herausnehmen Entwurf — so nicht möglich Tag 28.12.2026 Alba Testmann: am 28.12.2026 in keiner bestätigten Fahrgemeinschaft. Nein |
| fg_fahrer | Fahrer wechseln | Ja puis Rückgängig | carte arrêtée : Fahrer wechseln Entwurf — so nicht möglich Tag 28.12.2026 Alba Testmann sitzt am 28.12.2026 in keiner bestätigten Fahrgemeinschaft nach Musterstadt Gbf. Das geht: zuerst  |
| uk_pruefen | Fehlende Angaben anfordern | Ja puis Rückgängig | carte arrêtée : Fehlende Angaben anfordern Entwurf — so nicht möglich Wily findet „Probe“ weder bei den Personen noch auf den Baustellen. Schreib den Namen bitte so wie in der App. Nein |
| fg_autos | Autos zusammenstellen | Ja puis Rückgängig | carte arrêtée : Autos zusammenstellen Entwurf — so nicht möglich Tag 30.12.2026 Auto 1, Probeheim Strecke Fahrer Arvid Brachfeld, XX-UE 102, mit Elif Übungsberg, Abfahrt offen Ohne Auto  |
| fg_pruefen | Fahrten dem Plan anpassen | Ja puis Rückgängig | carte arrêtée : Fahrten dem Plan anpassen Entwurf — so nicht möglich Geprüft 4 Fahrten 25.12.2026, Beispielhausen Bf, Linus Tannreich Bleibt offen: TÜV abgelaufen — Fahrzeug darf nicht g |
| pl_schicht | Schicht auf derselben Zeile anlegen | Ja puis Rückgängig | Wily répond, l'ordre ne part pas : W Wily 09:51 Welche Funktion brauchst du in Musterstadt Gbf am 28.12.2026 für die Nachtschicht? Fakten Dann legt Wily die offenen Posten an. Verfeinern 1 × Sicherungspost |
| vs_meldung | Meldung an die Versicherung vorbereiten | Ja puis Rückgängig | carte arrêtée : Meldung an die Versicherung vorbereiten Es fehlt noch etwas Eingetragen XX-UE 104, Panne am 24.12.2026 Für welches Fahrzeug? Zum Beispiel: Bereite die Meldung an die Vers |
| konto_loeschen | Konto löschen | Ja | carte arrêtée : Konto löschen Entwurf — so nicht möglich Person Piet Entwurf Piet Entwurf hat noch kein Konto. Sag zum Beispiel: Lade Piet Entwurf zur App ein Nein |
| konto_sperren | Zugang sperren oder öffnen | Ja puis Rückgängig | carte arrêtée : Zugang sperren oder öffnen Entwurf — so nicht möglich Person Sverre Morgental Sverre Morgental hat noch kein Konto. Sag zum Beispiel: Lade Sverre Morgental zur App ein Ne |
| konto_rolle | Rolle ändern | Ja puis Rückgängig | carte arrêtée : Rolle ändern Entwurf — so nicht möglich Person Sverre Morgental Sverre Morgental hat noch kein Konto. Sag zum Beispiel: Lade Sverre Morgental zur App ein Nein |
| kunde_regel | Regel für einen Kunden | Ja puis Rückgängig | carte arrêtée : Regel für einen Kunden Entwurf — so nicht möglich Diese Regel setzt die Geschäftsführung oder die Teamleitung. Nein |
| verlauf-richtig | Verlauf richtigstellen | Ja | carte arrêtée : Verlauf richtigstellen Entwurf — so nicht möglich Wily braucht den Tag des Eintrags. Zum Beispiel: Stell im Verlauf den Eintrag zu Hanau vom 15.12. richtig: Falsche Uhrze |
| ablehnung-grund | Grund der Ablehnung ändern | Ja puis Rückgängig | carte arrêtée : Grund der Ablehnung ändern Entwurf — so nicht möglich Du hast keine Mitteilung abgelehnt. Nein |
| vorschlag-aufgabe | Vorschlag als Aufgabe übernehmen | Ja | carte arrêtée : Vorschlag als Aufgabe übernehmen Es fehlt noch etwas Nummer 1 Rechnung fehlt: Musterstadt Gbf, bis 21.12.2026 Nummer 2 Rechnung fehlt: Beispielhausen Bf, bis 28.09.2026 N |
| tb-hinweis | Datenschutzhinweis bestätigen | Ja | carte arrêtée : Datenschutzhinweis bestätigen Entwurf — so nicht möglich Datenschutz-Funktionen sind ausgeschaltet Nein |
| tb-schwarz | Tagesbericht schwärzen | Ja | carte arrêtée : Tagesbericht schwärzen Entwurf — so nicht möglich Wily braucht einen Tag. Zum Beispiel: Schwärze den Verlauf in meinem Tagesbericht vom 15.12. Nein |
| ln-erwartung | Leistung bestätigen | Ja puis Rückgängig | carte arrêtée : Leistung bestätigen Entwurf — so nicht möglich Noch zu bestätigen Testdorf BÜ · Musterstadt Gbf · Beispielhausen Bf · Übungstal Tunnel · Probeheim Strecke · und 1 weitere |
| ln-prio | Priorität setzen | Ja puis Rückgängig | carte arrêtée : Priorität setzen Entwurf — so nicht möglich Offen Beispielhausen Bf · Probeheim Strecke · Testdorf BÜ · Modellingen Hbf · Übungstal Tunnel · und 1 weitere Wily braucht de |
| qm-nachfassen | Nachfassen | Ja puis Rückgängig | pas de réponse :  |
| ln-zeit-um | Leistungszeitraum umhängen | Ja puis Rückgängig | carte arrêtée : Leistungszeitraum umhängen Entwurf — so nicht möglich Dafür ist noch kein Leistungszeitraum bestätigt. Zum Beispiel: Häng den Leistungszeitraum von Hanau in KW 51 auf Kas |
| ln-zeit | Leistungszeitraum übernehmen | Ja puis Rückgängig | carte arrêtée : Leistungszeitraum übernehmen Entwurf — so nicht möglich Baustellen Beispielhausen Bf · Modellingen Hbf · Musterstadt Gbf · Probeheim Strecke · Testdorf BÜ · und 1 weitere |
| ln-um | Leistungsnachweis neu zuordnen | Ja puis Rückgängig | carte arrêtée : Leistungsnachweis neu zuordnen Entwurf — so nicht möglich Wily braucht die neue Baustelle. Zum Beispiel: Häng den Leistungsnachweis von Hanau vom 15.12. auf Kassel um Nei |
| aufgabe_weg | Aufgabe löschen | Ja | carte arrêtée : Aufgabe löschen Es fehlt noch etwas Aufgabe Angebot erstellen und Auftrag bestätigen Bei projektmanager Bis 23.12.2026 Stand erledigt Warum soll sie weg? Zum Beispiel: Lö |
| aufgabe_termin | Termin zur Aufgabe | Ja | carte arrêtée : Termin zur Aufgabe Es fehlt noch etwas Aufgaben Fahrzeugausfall in der Einsatzplanung berücksichtigen · Betroffene Schichten bis zur Erneuerung absichern · Posten für Tes |
| ziel_stand | Ziel melden oder beurteilen | Ja puis Rückgängig | carte arrêtée : Ziel melden oder beurteilen Es fehlt noch etwas Ziele Alle Schichten bis Mittwoch bestätigt Welches Ziel meinst du? Alle Schichten bis Mittwoch bestätigt Nein |
| bericht_stand | Bericht bearbeiten | Ja puis Rückgängig | carte arrêtée : Bericht bearbeiten Entwurf — so nicht möglich Berichte bearbeitet dein Profil nicht. Nein |
| nt_bezahlt | Zahlung zum Nachtrag eintragen | Ja | carte arrêtée : Zahlung zum Nachtrag eintragen Entwurf — so nicht möglich Nachträge 0,00 €, entwurf Kein Nachtrag steht gerade an der Stelle, an der das geht. Nein |
| nt_angabe | Nachtrag ändern | Ja puis Rückgängig | carte arrêtée : Nachtrag ändern Entwurf — so nicht möglich Nachträge 0,00 €, entwurf Kein Nachtrag steht gerade an der Stelle, an der das geht. Nein |
| nt_schritt | Nachtrag weiterführen | Ja puis Rückgängig | carte arrêtée : Nachtrag weiterführen Entwurf — so nicht möglich Nachträge 0,00 €, entwurf Kein Nachtrag steht gerade an der Stelle, an der das geht. Nein |
| var_annehmen | Variante annehmen | Ja puis Rückgängig | carte arrêtée : Variante annehmen Entwurf — so nicht möglich Projekt Projekt Übung Eins Nummer P-9001, A-9001, A-9002 In diesem Projekt liegt keine offene Variante. Nein |
| projektneu | Projekt anlegen | Ja puis Rückgängig | carte arrêtée : Projekt anlegen Entwurf — so nicht möglich Projekt Projekt Übung Zwei Nummer P-9002, A-9003, A-9004 Kunde Kunde Zwei Dieses Projekt gibt es schon. Nein |
| nachtrag | Nachtrag erfassen | Ja puis Rückgängig | carte arrêtée : Nachtrag erfassen Entwurf — so nicht möglich Projekte Projekt Übung Eins · Projekt Übung Zwei · Projekt Übung Drei Wily braucht das Projekt, so geschrieben wie in der App |
| kundentermin | Kundentermin vorbereiten | Ja puis Rückgängig | carte arrêtée : Kundentermin vorbereiten Entwurf — so nicht möglich Projekte Projekt Übung Eins · Projekt Übung Zwei · Projekt Übung Drei Wily braucht das Projekt, so geschrieben wie in  |
| lnbereit | Leistungsnachweise vorbereiten | Ja puis Rückgängig | carte arrêtée : Leistungsnachweise vorbereiten Entwurf — so nicht möglich Kunde alle an dieser Baustelle Woche fehlt Wily braucht den Kunden und die Woche. Zum Beispiel: Bereite die Leis |
| nachweispaket | Nachweis-Paket erstellen | Ja | carte arrêtée : Nachweis-Paket erstellen Entwurf — so nicht möglich Baustellen im Plan Modellingen Hbf · Musterstadt Gbf · Probeheim Strecke Wily braucht die Baustelle, so geschrieben wi |
| scanzu | Scan zuordnen | Ja | carte arrêtée : Scan zuordnen Entwurf — so nicht möglich Es liegt kein Scan ohne Baustelle da. Neue Scans lädst du bei den Leistungsnachweisen hoch. Nein |
| dokumonat | Dokumentation erstellen | Ja puis Rückgängig | carte arrêtée : Dokumentation erstellen Entwurf — so nicht möglich Abteilung fehlt Monat Dezember 2026 Du kannst wählen Einsatzleitung · Bestätigungen · Durchführung · Kraftstoff · Mater |
| auditprobe | Audit-Probe | Ja puis Rückgängig | pas de réponse :  |
| lektion | Lektion festhalten | Ja puis Rückgängig | carte arrêtée : Lektion festhalten Entwurf — so nicht möglich Baustellen im Plan Modellingen Hbf · Beispielhausen Bf · Probeheim Strecke Wily braucht die Baustelle, so geschrieben wie im |
| meldungag | Meldung an den Auftraggeber | Ja | pas de réponse :  |
| variante | Variante speichern | Ja puis Rückgängig | carte arrêtée : Variante speichern Entwurf — so nicht möglich Projekt Projekt Übung Eins, P-9001, A-9001, A-9002, Kunde Eins Gebraucht fehlt Zeitraum 26.10.2026 bis 23.02.2027 Uhrzeit ni |
| bs_monat_auf | Büro-Monat öffnen | Ja puis Rückgängig | carte arrêtée : Büro-Monat öffnen Entwurf — so nicht möglich Büro-Monat November 2026 Dieser Büro-Monat ist nicht geschlossen. Nein |
| bs_monat_zu | Büro-Monat schließen | Ja | carte arrêtée : Büro-Monat schließen Entwurf — so nicht möglich Büro-Monat November 2026 Im November 2026 gibt es keine Büro-Stunden. Es gibt nichts zu schließen. Nein |
| bs_weg | Büro-Stunden löschen | Ja puis Rückgängig | carte arrêtée : Büro-Stunden löschen Entwurf — so nicht möglich Am 22.12.2026 stehen für Arvid Brachfeld keine Büro-Stunden. Nein |
| bs_anders | Büro-Stunden korrigieren | Ja puis Rückgängig | carte arrêtée : Arbeitszeit korrigieren Es fehlt noch etwas Person Arvid Brachfeld Tag 22.12.2026 Welche Zeit? Zum Beispiel: Korrigiere die Arbeitszeit von Arvid Brachfeld gestern: 10 St |
| zeiten-freigeben | Ist-Zeiten freigeben | Ja puis Rückgängig | carte arrêtée : Ist-Zeiten freigeben Schon erledigt, nichts mehr zu tun Zeit 14.12.2026 bis 20.12.2026 Person alle Diese Ist-Zeiten sind schon alle freigegeben. |
| pfaendung | Pfändung eintragen | Ja puis Rückgängig | carte arrêtée : Pfändung eintragen Entwurf — so nicht möglich Pfändungen sind noch nicht eingeschaltet. Nein |
| klaerung-fragen | Zur Klärung fragen | Ja | carte arrêtée : Zur Klärung fragen Schon erledigt, nichts mehr zu tun Zu Enno Sandmark gibt es keine offene Klärung. |
| klaerung-holen | Klärung zurückholen | Ja puis Rückgängig | carte arrêtée : Klärung zurückholen Entwurf — so nicht möglich Dazu gibt es keinen verworfenen Fall. Nein |
| klaerung-verwerfen | Klärung verwerfen | Ja puis Rückgängig | carte arrêtée : Klärung verwerfen Schon erledigt, nichts mehr zu tun Zu Enno Sandmark gibt es keine offene Klärung. |
| klaerung-geklaert | Klärung entscheiden | Ja puis Rückgängig | carte arrêtée : Klärung entscheiden Schon erledigt, nichts mehr zu tun Zu Enno Sandmark gibt es keine offene Klärung. |
| sonderfall-weg | Sonderfall aufheben | Ja puis Rückgängig | carte arrêtée : Sonderfall aufheben Schon erledigt, nichts mehr zu tun Person Enno Sandmark Tag 22.12.2026 An diesem Tag ist kein Sonderfall eingetragen. |
| lohn-regel | Regel im Lohn ändern | Ja puis Rückgängig | carte arrêtée : Regel im Lohn ändern Schon erledigt, nichts mehr zu tun Regel Welche Stunden zählen Bisher nur bestätigte Neu nur bestätigte Das ist schon so eingestellt. |
| ist-nach-plan | Planzeit als Ist-Zeit übernehmen | Ja puis Rückgängig | carte arrêtée : Planzeit als Ist-Zeit übernehmen Entwurf — so nicht möglich Person Bruno Probst-Probe Tag 24.12.2026 Hier ist schon eine Ist-Zeit eingetragen, oder die Planzeit fehlt. Ne |
| stunden-abrechnen | Stunden abrechnen | Ja puis Rückgängig | carte arrêtée : ausgeführt. Was geschehen ist: Für Enno Sandmark am 23.12.2026 6 Stunden abrechnen nicht durchgeführt Unter dem 8-h-Minimum — Grund angeben |
| abrechnung-weg | Abgerechnete Stunden zurücknehmen | Ja puis Rückgängig | carte arrêtée : Abgerechnete Stunden zurücknehmen Schon erledigt, nichts mehr zu tun Person Enno Sandmark Tag 22.12.2026 An diesem Tag sind keine Stunden abgerechnet. |
| praesenz | Anwesenheit eintragen | Ja puis Rückgängig | carte arrêtée : ausgeführt. Was geschehen ist: Enno Sandmark am 25.12.2026 als anwesend eintragen nicht durchgeführt Die Präsenz wurde inzwischen von jemand anderem gesetzt — nichts wurd |
| durchfuehrung | Durchführung eintragen | Ja puis Rückgängig | carte arrêtée : Durchführung eintragen Es fehlt noch etwas Von wem? Zum Beispiel: Die Schicht von Max Muster am 08.12. wurde nicht durchgeführt: krank gemeldet Nein |
| abrechnung-gesehen | Abgerechnete Stunden als gesehen markieren | Ja | carte arrêtée : Abgerechnete Stunden als gesehen markieren Entwurf — so nicht möglich Person Enno Sandmark Tag 22.12.2026 Das bestätigen Geschäftsführung, Teamleitung und Administrator.  |
| planungsfall | Planungsfall abschließen | Ja | carte arrêtée : Planungsfall abschließen Schon erledigt, nichts mehr zu tun Es ist kein Planungsfall offen. |
| ist-frei | Arbeitszeiten freigeben | Ja puis Rückgängig | carte arrêtée : Arbeitszeiten freigeben Entwurf — so nicht möglich Zeitraum 23.12.2026 Person Enno Sandmark Alle 1 eingetragenen Ist-Zeiten sind schon freigegeben. Nein |
| azk-auszahlen | Überstunden auszahlen | Ja puis Rückgängig | carte arrêtée : Überstunden auszahlen Entwurf — so nicht möglich Monat November 2026 Person Alba Testmann Konto vorher 0 Std. Alba Testmann hat im November 2026 keine Bewegung auf dem Ar |
| azk-vortragen | Überstunden vortragen | Ja | carte arrêtée : Überstunden vortragen Entwurf — so nicht möglich Monat Dezember 2026 Person Alba Testmann Konto vorher 0 Std. Alba Testmann hat im Dezember 2026 keine Bewegung auf dem Ar |
| lohn-freigeben | Lohn freigeben | Ja puis Rückgängig | carte arrêtée : Lohn freigeben Entwurf — wird geprüft Wily führt das erst nach deinem Ja aus. Wily liest nach … Nein |
| lohn-freigabe-weg | Freigabe zurücknehmen | Ja puis Rückgängig | carte arrêtée : Freigabe zurücknehmen Entwurf — so nicht möglich Der Lohn von Bruno Probst-Probe ist nicht freigegeben. Nein |
| lohn-monat-auf | Monat wieder öffnen | Ja | carte arrêtée : Monat wieder öffnen Entwurf — so nicht möglich Monat Oktober 2026 Oktober 2026 ist nicht abgeschlossen. Es gibt nichts zu öffnen. Nein |
| abzug-weg | Abzug zurücknehmen | Ja | carte arrêtée : Abzug zurücknehmen Entwurf — so nicht möglich Person Alba Testmann Bei Alba Testmann ist kein Vorschuss vom Lohn abgezogen. Abzüge für Kraftstoff und Schäden nimmt die Lo |
| datev-datei | DATEV-Datei erstellen | Ja | carte arrêtée : DATEV-Datei erstellen Entwurf — so nicht möglich Monat November 2026 Für November 2026 ist noch kein Lohn freigegeben. Erst danach gibt es eine Datei. Sag zum Beispiel: G |
| einbehaltung | Einbehaltung vorschlagen | Ja puis Rückgängig | carte arrêtée : Einbehaltung vorschlagen Entwurf — so nicht möglich Joris Fernbach hat beim Kraftstoff keinen offenen Betrag. Es gibt nichts einzubehalten. Nein |
| monat-abschluss | Monat abschließen | Ja puis Rückgängig | carte arrêtée : Monat abschließen Entwurf — so nicht möglich Monat November 2026 Fehlt noch Lohn ohne schwere Auffälligkeit: 165 offen Der Monat ist noch nicht fertig. Wily kann das anfo |
| recht-setzen | Recht einer Rolle ändern | Ja puis Rückgängig | carte arrêtée : Recht einer Rolle ändern Entwurf — so nicht möglich Rolle Verwaltung Schreibrecht fehlt Wily braucht die Rolle und den Bereich. Zum Beispiel: Gib der Rolle Fuhrpark das S |
| import-namen | Unbekannte Namen zuordnen | Ja puis Rückgängig | carte arrêtée : Unbekannte Namen zuordnen Entwurf — so nicht möglich Ab heute steht kein unbekannter Name im Plan. Nein |
| sicherung | Sicherung einspielen | Ja | Wily répond, l'ordre ne part pas : W Wily 09:48 Das gehört nicht zu deinem Bereich. Fakten Das macht der Administrator. Soll ich es weitergeben? Verfeinern An den Administrator War das hilfreich? Ja Nein N |
| nachweise-monat | Nachweise des Monats | Ja | carte arrêtée : Nachweise des Monats Entwurf — so nicht möglich Monat November 2026 Nachweise keine Für November 2026 ist noch kein Lohn freigegeben. Erst danach gibt es Nachweise. Nein |

## Faits dans l'app montée

| Ordre | Titre | Phrase jouée | Profil | Effet | Profils qui ont le droit |
|---|---|---|---|---|---|
| funktion_aendern | Funktion ändern | Gib Alba Testmann zusätzlich die Funktion SA | verwaltung | fait, relu, rendu | 14 |
| po_wer_frei | Wer ist frei? | Wer ist am 28.12.2026 frei? | einsatzleiter | question répondue | 2 |
| po_ersatz | Ersatz einplanen | Ersetze Bruno Probst-Probe am 29.12.2026 durch Ida Fantasius | einsatzleiter | fait, relu, rendu | 2 |
| po_zurueck | Entfernte Schicht zurückholen | Hol die Schicht von Alba Testmann am 30.12.2026 wieder zurück | einsatzleiter | fait, relu, rendu | 2 |
| po_funktion | Funktion ändern | Ändere die Funktion von Bruno Probst-Probe am 28.12.2026 auf Helfer | einsatzleiter | fait, relu, rendu | 2 |
| po_frei | Aus dem Plan nehmen | Nimm Alba Testmann und Bruno Probst-Probe am 30.12.2026 aus dem Plan | einsatzleiter | fait, relu, rendu | 2 |
| po_ein | Im Plan einplanen | Plane Ida Fantasius am 29.12.2026 in Musterstadt Gbf ein | einsatzleiter | fait, relu, rendu | 2 |
| po_versatz | Uhrzeit der Schicht ändern | Mach die Schicht in Musterstadt Gbf am 28.12.2026 eine Stunde später | einsatzleiter | fait, relu, rendu | 2 |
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
| fz_tausch_zwei | Fahrzeuge tauschen | Tausche die Fahrzeuge von Ida Fantasius und Enno Sandmark | fuhrpark | fait, relu, rendu | 2 |
| person_pnr | Personalnummer eintragen | Trag bei Alba Testmann die Personalnummer 4711 ein | lohn | fait, relu, rendu | 2 |
| person_name | Name ändern | Korrigier den Namen von Piet Entwurf auf Peter Entwurf | verwaltung | fait, relu, rendu | 2 |
| ln_erhalten | Leistungsnachweis per WhatsApp erhalten | Der Leistungsnachweis Musterstadt Gbf kam per WhatsApp | lnb | fait, relu, rendu | 2 |
| gr_fahrer | An alle Fahrer schreiben | Schreib allen Fahrern: Morgen bitte Eis kratzen | fahrgemeinschaft | fait, relu, rendu | 8 |
| krank_ende | Wieder gesund | Beende die Krankmeldung von Dario Beispiel, gesund ab 26.12.2026 | verwaltung | fait, relu, rendu | 14 |
| krank_lang | Krankmeldung verlängern | Verlängere die Krankmeldung von Dario Beispiel bis 31.12.2026 | verwaltung | fait, relu, rendu | 14 |
| antrag_nachfragen | Zum Antrag nachfragen | Frag Oda Skizze zum Urlaubsantrag nach: Wer vertritt dich? | verwaltung | fait, relu, rendu | 14 |
| verwaltung_loeschen | In den Papierkorb legen | Lösch den SiPo-Schein von Linus Tannreich: doppelt eingetragen | verwaltung | fait, relu, rendu | 14 |
| psa_artikel_neu | Artikel anlegen | Leg den Artikel Regenhose neu an | verwaltung | fait, relu | 14 |
| dokumenttyp_neu | Dokumenttyp anlegen | Leg den Dokumenttyp Kranschein an | verwaltung | fait, relu, rendu | 14 |
| kosten_neu | Kosten eintragen | Trag Kosten ein: 26 Euro für Schilder in Musterstadt | chefin | fait, relu, rendu | 14 |
| psa_bestand | Bestand setzen | Setz den Bestand von Regenhose auf 40 | verwaltung | fait, relu, rendu | 14 |
| psa_geliefert | Bestellung geliefert | Trag die Bestellung Warnweste als geliefert ein | verwaltung | fait, relu, rendu | 14 |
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
| krank_eintragen | Krankmeldung eintragen | Trag eine Krankmeldung für Hanno Scheinbar ein, vom 28.12.2026 bis 30.12.2026 | verwaltung | fait, relu, rendu | 14 |
| urlaub_vorbereiten | Urlaub genehmigen | Bereite die Genehmigung vom Urlaub von Oda Skizze vor | verwaltung | fait, relu, rendu | 14 |
| urlaub_kurz | Urlaub eintragen | Gib Ida Fantasius vom 18.01.2027 bis 20.01.2027 Urlaub | verwaltung | fait, relu, rendu | 14 |
| urlaub_eintragen | Urlaub eintragen | Trag Urlaub für Ida Fantasius ein, vom 11.01.2027 bis 15.01.2027 | verwaltung | fait, relu, rendu | 14 |
| antrag_wieder_pruefen | Entscheidung zurücknehmen | Nimm die Genehmigung vom Vorschuss von Joris Fernbach zurück | verwaltung | fait, relu, rendu | 14 |
| wochenstunden | Wochenstunden ändern | Setz die Wochenstunden von Alba Testmann auf 30 | lohn | fait, relu, rendu | 14 |
| urlaubskonto | Urlaubskonto ändern | Setz den Urlaubsanspruch von Alba Testmann auf 28 Tage | verwaltung | fait, relu, rendu | 14 |
| person_feld | Angabe ändern | Änder die Telefonnummer von Nico Versuch auf 0151 0000001 | verwaltung | fait, relu, rendu | 14 |
| unterschrift | Unterschrift des Kunden anfordern | Fordere die Unterschrift des Kunden für Musterstadt an | lnb | fait, relu, rendu | 3 |
| ln | Leistungsnachweise anmahnen | Mahne die fehlenden Leistungsnachweise an | lnb | fait, relu, rendu | 3 |
| abteilung-erinnern | Abteilung erinnern | Erinnere die Verwaltung an die offenen Nachweise | chefin | fait, relu, rendu | 14 |
| aufgabe | Aufgabe zuweisen | Weise dem Fuhrpark eine Aufgabe zu: TÜV für Bus 5 klären, bis 29.12.2026 | chefin, einsatzleiter | fait, relu, rendu | 14 |
| frist | Aufgabe verschieben | Verschieb die Aufgabe Nachweise auf den 30.12.2026 | einsatzleiter | fait, relu, rendu | 14 |
| frist-das | Aufgabe verschieben | Verschieb das auf den 30.12.2026 | einsatzleiter | fait, relu, rendu | 14 |
| fahrzeug | Fahrzeug zuweisen | Gib Sverre Morgental ab 28.12.2026 den Kleinwagen 7, weil Ida ihn nicht mehr braucht | fuhrpark | fait, relu, rendu | 2 |
| rueckgabe | Rückgabe anmahnen | Mahne die Rückgabe von Linus Tannreich an | material | fait, relu, rendu | 3 |
| team | Team benachrichtigen | Sag allen in Musterstadt Bescheid: Treffpunkt ist Tor 3 | teamleiter | fait, relu, rendu | 14 |
| verlauf-leeren | Verlauf leeren | Leere den Verlauf | chefin | fait, relu | 14 |
| frage-merken | Frage merken | Merk dir die Frage: Wer fehlt heute? | chefin | fait, relu, rendu | 14 |
| ki-schalten | KI schalten | Schalt die KI aus | chefin | fait, relu, rendu | 14 |
| nk-bewerten | Abweichung bewerten | Bewerte die Abweichung in Probeheim als hoch und wesentlich | qm | fait, relu | 3 |
| nk-sofort | Sofortmaßnahme festhalten | Halte zur Abweichung in Probeheim als Sofortmaßnahme fest: Absperrung ergänzt | qm | fait, relu | 4 |
| nk-ursache | Ursachen festhalten | Halte zur Abweichung in Probeheim die Ursache fest: zu wenig Absperrgitter | qm | fait, relu | 3 |
| nk-fragen | Erklärung anfordern | Fordere zur Abweichung in Probeheim eine Erklärung von Arvid Brachfeld an | qm | fait, relu, rendu | 3 |
| sch-pflicht | Pflicht einer Schulung | Mach die Schulung Erste Hilfe von Falk Demowski zur Pflicht | verwaltung | fait, relu, rendu | 2 |
| sch-gilt | Schulung gültig bis | Die Schulung Erste Hilfe von Falk Demowski ist gültig bis 14.01.2029 | verwaltung | fait, relu, rendu | 2 |
| sch-bezahlt | Schulung bezahlt | Die Schulung Erste Hilfe von Falk Demowski ist bezahlt | verwaltung | fait, relu, rendu | 2 |
| bw-punkt | Eintrag in die Bewertung | Trag bei Alba Testmann in die Bewertung ein: Tankbeleg fehlt | einsatzleiter | fait, relu, rendu | 2 |
| kt-zurueck | Schritt einer Kette zurückziehen | Zieh den letzten Schritt der Kette Probeheim zurück: war zu früh | einsatzleiter | fait, relu, rendu | 14 |
| kt-abbrechen | Kette abbrechen | Brich die Kette Probeheim ab: Auftrag läuft weiter | einsatzleiter | fait, relu | 3 |
| kt-schritt | Nächster Schritt einer Kette | Bereite den Abschluss der Baustelle Probeheim Strecke vor / ja / Mach den nächsten Schritt der Kette Probeheim | einsatzleiter | fait, relu, rendu | 14 |
| kt-start | Kette vorbereiten | Bereite den Abschluss der Baustelle Musterstadt Gbf vor | einsatzleiter | fait, relu, rendu | 14 |
| aufgabe-mir | Aufgabe für dich | Leg mir eine Aufgabe an: Angebot prüfen, bis 30.12.2026 | chefin | fait, relu, rendu | 14 |
| korb_zeigen | Papierkorb zeigen | Zeig mir den Papierkorb der Unterkunft | unterkunft | question répondue | 10 |
| fz_repvor | Reparatur vorlegen | Leg die Reparatur von Bus 5 für 800 Euro zur Freigabe vor | fuhrpark | fait, relu | 2 |
| fz_werkstatt | In die Werkstatt geben | Bring den Kombi 4 in die Werkstatt | fuhrpark | fait, relu, rendu | 2 |
| fz_tuev | TÜV eintragen | Der neue TÜV von Kastenwagen 2 gilt bis 18.12.2028 | fuhrpark | fait, relu, rendu | 2 |
| fz_unterschrift | Unterschrift anfordern | Fordere die Unterschrift von Joris Fernbach für die Übernahme an | fuhrpark | fait, relu, rendu | 2 |
| fz_schein | Führerschein anfordern | Fordere den Führerschein von Joris Fernbach an | fuhrpark | fait, relu, rendu | 2 |
| fz_tausch | Fahrzeug tauschen | Tausch Kombi 4 gegen Kleinwagen 8 | fuhrpark | fait, relu, rendu | 2 |
| rr_archiv | Woche archivieren | Archivier die Woche KW 51 | kraftstoff | fait, relu | 2 |
| ke_export | Tankungen als Datei | Exportiere die Tankungen von Dezember als Datei | kraftstoff | fait, relu | 2 |
| tankbeleg-setzen | Tankbeleg zuordnen | Buch den Beleg von Sverre Morgental auf Testdorf | kraftstoff | fait, relu, rendu | 2 |
| kb_verlust | Belegverlust | Der Beleg von Arvid Brachfeld ist verloren, weil er nass geworden ist | kraftstoff | fait, relu, rendu | 2 |
| kb_wieder | Beleg wieder öffnen | Öffne den Beleg von Sverre Morgental wieder: Betrag falsch | kraftstoff | fait, relu, rendu | 2 |
| kg_aufrechnung | Aufrechnung schalten | Schalt die Aufrechnung für Sverre Morgental ein | kraftstoff | fait, relu, rendu | 2 |
| kg_woche | Woche begründen | Begründe die Woche KW 51: viele Fahrten | kraftstoff | fait, relu, rendu | 2 |
| mm_neu | Artikel anlegen | Leg den Artikel Kabelbrücke an, Bestand 10 | material | fait, relu, rendu | 3 |
| mm_bestand | Bestand ändern | Setz den Bestand von Warnleuchte auf 14 | material | fait, relu, rendu | 3 |
| mm_lieferung | Lieferung buchen | Buch die Lieferung: 12 Absperrbaken | material | fait, relu, rendu | 3 |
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
| fm_neu | Fahrzeug anlegen | Leg ein neues Fahrzeug an: Bus 9, XX-UE 109 | fuhrpark | fait, relu, rendu | 2 |
| fm_tuev | TÜV eintragen | TÜV für Kombi 3 neu, gültig bis 20.12.2028 | fuhrpark | fait, relu, rendu | 2 |
| fm_permis | Führerschein eintragen | Trag den Führerschein von Falk Demowski ein, Nummer B072RRE2I55, Klasse B, gültig bis 01.06.2030 | fuhrpark | fait, relu, rendu | 2 |
| mt_preis | Preis eintragen | Setz den Preis von Warnleuchte auf 9 Euro | material | fait, relu, rendu | 3 |
| fz_versicherung | Versicherung eintragen | Trag die Versicherung für Kombi 3 ein: Musterversicherung, Nummer V-100, bis 31.12.2027 / 840 | fuhrpark | fait, relu, rendu | 2 |
| fz_kosten | Fahrzeugkosten eintragen | Trag für Kombi 3 Kosten von 18 Euro für die Wäsche ein | fuhrpark | fait, relu, rendu | 2 |
| fz_weg | Fahrzeug wegnehmen | Nimm Joris Fernbach das Fahrzeug weg | fuhrpark | fait, relu, rendu | 2 |
| fz_kaputt | Panne eintragen | Trag eine Panne für Kombi 4 ein: springt nicht an | fuhrpark | fait, relu, rendu | 2 |
| fz_sperren | Fahrzeug sperren | Sperr Kleinwagen 8: Bremse defekt | fuhrpark | fait, relu, rendu | 2 |
| mt_zurueck | Rückgabe buchen | Buch die Rückgabe von Linus Tannreich ein | material | fait, relu, rendu | 3 |
| mt_defekt | Schaden oder Verlust | Trag 1 Rottenwarngerät von Arvid Brachfeld als defekt ein | material | fait, relu, rendu | 3 |
| mt_bestellen | Material nachbestellen | Bestell 10 Absperrbaken nach | material | fait, relu, rendu | 3 |
| tank_entscheiden | Tankanfrage entscheiden | Gib die Tankanfrage von Linus Tannreich frei | kraftstoff | fait, relu, rendu | 2 |
| protokoll | Protokoll anfordern | Fordere das Protokoll von Joris Fernbach an | fuhrpark | fait, relu, rendu | 2 |
| dokument | Dokument anfordern | Fordere von Falk Demowski den SiPo-Schein an | verwaltung | fait, relu, rendu | 2 |
| ablehnen | Aufgabe ablehnen | Was sind meine Aufgaben? / Lehn die Aufgabe Posten für Testdorf ab: nicht mein Bereich | einsatzleiter | fait, relu, rendu | 14 |
| termin | Werkstatt-Termin anlegen | Lege einen Werkstatt-Termin für Kombi 4 am 12.01.2027 an | fuhrpark | fait, relu, rendu | 2 |
| abweichung | Abweichung erfassen | Erfasse eine Abweichung in Musterstadt: Fluchtweg zugestellt | qm | fait, relu | 14 |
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
| pj_notiz | Notiz zum Projekt | Notier beim Projekt Übung Eins: Kunde ruft im Januar an | projektmanager | fait, relu, rendu | 3 |
| uk_noch_da | Aufenthalt bestätigen | Enno Sandmark ist noch in der Unterkunft | unterkunft | fait, relu, rendu | 4 |
| uk_problem_ok | Problem abhaken | Die Dusche im Haus Übungsblick ist wieder repariert | unterkunft | fait, relu | 4 |
| uk_miete | Miete als bezahlt eintragen | Trag die Miete von Haus Übungsblick für Dezember als bezahlt ein | unterkunft | fait, relu, rendu | 4 |
| uk_problem | Problem in der Unterkunft melden | Melde ein Problem im Haus Übungsblick: Dusche tropft | unterkunft | fait, relu, rendu | 4 |
| uk_bewohner | Bewohnern schreiben | Schreib den Bewohnern vom Haus Übungsblick: Morgen kommt der Handwerker | unterkunft | fait, relu, rendu | 4 |
| fg_neu | Fahrt anlegen | Leg eine Fahrt nach Testdorf am 29.12.2026 an, Fahrer Sverre Morgental | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_verspaetung | Verspätung melden | Die Fahrt nach Musterstadt verspätet sich heute um 20 Minuten | fahrgemeinschaft | fait, relu, rendu | 4 |
| fg_adresse | Adresse der Baustelle schicken | Schick den Fahrern die Adresse von Musterstadt | fahrgemeinschaft | fait, relu, rendu | 4 |
| uk_vertrag_bis | Mietvertrag verlängern | Verlängere den Mietvertrag von Haus Übungsblick bis 31.12.2027 | unterkunft | fait, relu, rendu | 4 |
| uk_bett | Bett wechseln | Leg Enno Sandmark in Bett 4 | unterkunft | fait, relu, rendu | 4 |
| uk_storno | Aufenthalt stornieren | Storniere den Aufenthalt von Enno Sandmark: fährt nach Hause | unterkunft | fait, relu, rendu | 4 |
| uk_neu | Unterkunft anlegen | Leg eine neue Unterkunft an: Ferienhaus Muster, Erfundene Straße 9, Musterstadt, 4 Betten | unterkunft | fait, relu, rendu | 4 |
| uk_adresse | Adresse der Unterkunft schicken | Schick Enno Sandmark die Adresse der Unterkunft | unterkunft | fait, relu, rendu | 4 |
| uk_buchen | Unterkunft buchen | Buche eine Unterkunft für Nico Versuch vom 28.12.2026 bis 30.12.2026 | unterkunft | fait, relu, rendu | 4 |
| uk_auszug | Auszug eintragen | Trag den Auszug von Enno Sandmark am 28.12.2026 ein | unterkunft | fait, relu, rendu | 4 |
| fg_woche | Fahrten vorbereiten | Bereite die Fahrten für nächste Woche vor | fahrgemeinschaft | fait, relu, rendu | 4 |
| pl_raus_woche | Aus dem Plan nehmen | Nimm Alba Testmann in KW 53 aus dem Plan | einsatzleiter | fait, relu, rendu | 2 |
| pl_versetze | Person im Plan versetzen | Versetze Enno Sandmark am 28.12.2026 nach Modellingen Hbf | einsatzleiter | fait, relu, rendu | 2 |
| pl_raus | Person aus dem Plan nehmen | Nimm Alba Testmann am 29.12.2026 aus dem Plan | einsatzleiter | fait, relu, rendu | 2 |
| pl_letztes | Letzten Eintrag im Plan zurücknehmen | Nimm den letzten Eintrag aus dem Plan zurück | einsatzleiter | fait, relu | 2 |
| zp_ziel | Ein Ziel, drei Pläne | Mach mir einen Plan für 3 Leute in Musterstadt Gbf, KW 53, von 8 bis 16 Uhr | einsatzleiter | question répondue | 2 |
| zp_nimm | Plan übernehmen | Mach mir einen Plan für 3 Leute in Musterstadt Gbf, KW 1, von 8 bis 16 Uhr / Nimm Plan A | einsatzleiter | fait, relu, rendu | 2 |
| kunde_neu | Kunde anlegen | Leg den Kunden Probe Bau GmbH an | chefin | fait, relu, rendu | 5 |
| re-zeitraum | Leistungszeitraum der Rechnung | Setz den Leistungszeitraum der Rechnung UE-1 auf 01.12.2026 bis 15.12.2026 | chefin | fait, relu, rendu | 2 |
| tb-vorschlag | Vorschlag im Tagesbericht | Schalt den Vorschlag im Tagesbericht aus | einsatzleiter | fait, relu, rendu | 14 |
| ln-los | Leistungsnachweis entkoppeln | Löse den Leistungsnachweis Beispielhausen Bf vom 13.07.2026 vom Projekt: falsch zugeordnet | lnb | fait, relu, rendu | 2 |
| ln-datei | Datei löschen | Lösch die Datei vom Leistungsnachweis Beispielhausen Bf vom 13.07.2026: falscher Scan | lnb | fait, relu, rendu | 3 |
| re_bezahlt | Zahlungseingang eintragen | Trag ein: Rechnung UE-1 ist bezahlt | lnb | fait, relu, rendu | 2 |
| ln_woche_zu | Woche der Leistungsnachweise abschließen | Schließ die Woche KW 50 der Leistungsnachweise ab | lnb | fait, relu, rendu | 3 |
| ln_woche_auf | Woche der Leistungsnachweise öffnen | Schließ die Woche KW 49 der Leistungsnachweise ab / ja / Öffne die KW 49 bei den Leistungsnachweisen wieder: N | lnb | fait, relu, rendu | 3 |
| ln_ausnahme | Kein Leistungsnachweis nötig | Für Musterstadt Gbf braucht es am 24.12.2026 keinen Leistungsnachweis: Feiertag | lnb | fait, relu, rendu | 3 |
| ln_nein | Leistungsnachweis zurückgeben | Gib den Leistungsnachweis Beispielhausen vom 17.12.2026 zurück: Unterschrift fehlt | lnb | fait, relu | 2 |
| ln_ja | Leistungsnachweis annehmen | Nimm den Leistungsnachweis Beispielhausen vom 23.12.2026 an | lnb | fait, relu, rendu | 2 |
| aufgabe_wort | Zur Aufgabe schreiben | Schreib zur Aufgabe Schlüssel nachzählen: Bitte bis Mittag | chefin | fait, relu | 14 |
| aufgabe_stand | Aufgabe weiterführen | Die Aufgabe Schlüssel nachzählen ist in Arbeit | chefin | fait, relu, rendu | 14 |
| pj_feld | Projekt ändern | Setz das Ende vom Projekt P-9001 auf 31.03.2027 | projektmanager | fait, relu, rendu | 3 |
| projektab | Projekt abschließen | Schließ das Projekt P-9003 ab | projektmanager | fait, relu, rendu | 3 |
| kontrollbogen | Kontrollbogen vorbereiten | Bereite einen Kontrollbogen für Musterstadt vor | qm | fait, relu | 3 |
| monatsbericht | Monatsbericht senden | Schreib den Monatsbericht für Dezember: Alles im Soll | statistiker | fait, relu, rendu | 14 |
| abschlusssim | Abschluss simulieren | Simuliere den Abschluss ohne offene Punkte | lohn | question répondue | 3 |
| bs_rein | Büro-Stunden eintragen | Trag Büro-Stunden für Alba Testmann am 23.12.2026 ein: 8 bis 16 Uhr | lohn | fait, relu, rendu | 2 |
| aufnahme | Neue Person aufnehmen | Nimm eine neue Person auf: Tessa Neuling, SiPo ab 04.01.2027 | verwaltung | fait, relu, rendu | 5 |
| azk-regler | AZK-Abbau einstellen | Stell den AZK-Abbau auf Monatsende | lohn | fait, relu, rendu | 2 |
| azk-korrektur | Zeitkonto korrigieren | Korrigier das Zeitkonto von Alba Testmann um plus 3 Stunden: Nachtrag November | lohn | fait, relu, rendu | 2 |
| vma-regel | Verpflegung einstellen | Stell die Verpflegung auf 14 Euro | lohn | fait, relu, rendu | 2 |
| zeit-notiz | Korrektur zur Arbeitszeit notieren | Notier zur Arbeitszeit von Enno Sandmark am 23.12.2026: 30 Minuten länger | lohn | fait, relu | 5 |
| ist-aendern | Arbeitszeit korrigieren | Setz Enno Sandmark am 23.12.2026 von 7 bis 16 Uhr | lohn | fait, relu, rendu | 2 |
| vorschuss-neu | Vorschuss eintragen | Trag einen Vorschuss für Alba Testmann ein: 100 Euro | lohn | fait, relu, rendu | 2 |
| vorschuss-weg | Vorschuss löschen | Trag einen Vorschuss für Arvid Brachfeld ein: 50 Euro / ja / Lösch den Vorschuss von Arvid Brachfeld: doppelt | lohn | fait, relu, rendu | 2 |
| stundensatz | Stundensatz eintragen | Trag für Nico Versuch den Stundensatz 15 Euro ab 01.01.2027 ein | lohn | fait, relu, rendu | 2 |
| vorschuss-abzug | Vorschuss vom Lohn abziehen | Zieh den Vorschuss von Alba Testmann vom Lohn ab | lohn | fait, relu | 2 |
| vorschuss-ja | Vorschuss genehmigen | Genehmige den Vorschuss von Joris Fernbach | lohn | fait, relu, rendu | 2 |
| vorschuss-nein | Vorschuss ablehnen | Lehn den Vorschuss von Joris Fernbach ab: schon einer offen | lohn | fait, relu, rendu | 2 |
| plan-senden | Plan senden | Schick den Plan für nächste Woche raus | einsatzleiter | fait, relu | 2 |
| tankbeleg-zuordnen | Tankbeleg zuordnen | Ordne den Beleg von Sverre Morgental vom 20.12.2026 seiner Fahrt zu | kraftstoff | fait, relu, rendu | 2 |
| kosten-zuordnen | Kosten zuordnen | Ordne die offenen Kosten zu | chefin | fait, relu, rendu | 2 |
