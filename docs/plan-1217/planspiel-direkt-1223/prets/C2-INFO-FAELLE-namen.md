# Les 217 types de la cloche que le plan ne connaissait pas : nom, maison, geste, délai

Généré depuis `src/modules/signale1216/signalStandard.js` (la source ; ce fichier est une copie pour lire). Tout délai est un « Standard ».

| Code | Nom | Maison | Geste | Frist |
|---|---|---|---|---|
| antrag_neu | Neuer Antrag | Anträge | Antrag öffnen | innerhalb von 1 Arbeitstag |
| antrag_rueckfrage | Rückfrage zu einem Antrag | Anträge | Antrag öffnen | innerhalb von 1 Arbeitstag |
| antrag_entfallen | Antrag entfällt | Anträge | Antrag öffnen | ohne Frist, nur zur Kenntnis |
| antrag_geloescht | Antrag gelöscht | Anträge | Antrag öffnen | ohne Frist, nur zur Kenntnis |
| antrag_wiederhergestellt | Antrag wieder da | Anträge | Antrag öffnen | innerhalb von 1 Arbeitstag |
| stellungnahme_offen | Stellungnahme offen | Anträge | Antrag öffnen | innerhalb von 1 Arbeitstag |
| stellungnahme_beantwortet | Stellungnahme beantwortet | Anträge | Antrag öffnen | innerhalb von 1 Arbeitstag |
| stellungnahme_entschieden | Stellungnahme entschieden | Anträge | Antrag öffnen | ohne Frist, nur zur Kenntnis |
| tausch | Schichttausch angefragt | Anträge | Antrag öffnen | innerhalb von 1 Arbeitstag |
| tausch_anfrage | Schichttausch angefragt | Anträge | Antrag öffnen | innerhalb von 1 Arbeitstag |
| tausch_kollege | Kollege fragt nach einem Tausch | Anträge | Antrag öffnen | innerhalb von 1 Arbeitstag |
| tausch_entscheiden | Schichttausch zu entscheiden | Anträge | Antrag öffnen | innerhalb von 1 Arbeitstag |
| tausch_umsetzen | Schichttausch im Plan eintragen | Anträge | Im Wochenplan öffnen | am Vortag bis 16:00 Uhr |
| tausch_umgesetzt | Schichttausch eingetragen | Anträge | Antrag öffnen | ohne Frist, nur zur Kenntnis |
| tausch_zurueckgezogen | Schichttausch zurückgezogen | Anträge | Antrag öffnen | ohne Frist, nur zur Kenntnis |
| schicht_kritisch | Schicht in Gefahr | Wochenplan | Im Wochenplan öffnen | am Vortag bis 16:00 Uhr |
| schicht_bestaetigung | Antwort zu einer Schicht | Wochenplan | Im Wochenplan öffnen | ohne Frist, nur zur Kenntnis |
| schicht_uhrzeit_geaendert | Uhrzeit einer Schicht geändert | Wochenplan | Im Wochenplan öffnen | ohne Frist, nur zur Kenntnis |
| schicht_nicht_durchgefuehrt | Schicht nicht durchgeführt | Wochenplan | Durchführung öffnen | innerhalb von 1 Arbeitstag |
| bestaetigung_zurueckgenommen | Zusage zurückgenommen | Wochenplan | Offene Bestätigungen öffnen | innerhalb von 2 Stunden |
| checkin_korrigiert | Check-in korrigiert | Wochenplan | Durchführung öffnen | ohne Frist, nur zur Kenntnis |
| ersatz_information | Ersatz eingeplant | Wochenplan | Im Wochenplan öffnen | ohne Frist, nur zur Kenntnis |
| baustelle_geloescht | Baustelle gelöscht | Wochenplan | Im Wochenplan öffnen | ohne Frist, nur zur Kenntnis |
| baustellen_hinweis | Baustellen-Hinweis | Wochenplan | Im Wochenplan öffnen | innerhalb von 7 Tagen |
| plan_import | Wochenplan eingelesen | Wochenplan | Im Wochenplan öffnen | ohne Frist, nur zur Kenntnis |
| umbenennen_plan_offen | Neuer Name fehlt noch im Wochenplan | Wochenplan | Im Wochenplan öffnen | innerhalb von 7 Tagen |
| verfuegbarkeit_anfrage | Frage: Hast du Zeit? | Wochenplan | Im Wochenplan öffnen | innerhalb von 1 Arbeitstag |
| verfuegbarkeit_beantwortet | Antwort: Zeit für eine Schicht | Wochenplan | Im Wochenplan öffnen | innerhalb von 1 Arbeitstag |
| anschlag | Aushang zur Baustelle | Wochenplan | Im Wochenplan öffnen | ohne Frist, nur zur Kenntnis |
| dokument_angefordert | Dokument angefordert | Verwaltung | Dokumente öffnen | innerhalb von 1 Arbeitstag |
| unterlage_angefordert | Unterlage angefordert | Verwaltung | Dokumente öffnen | innerhalb von 1 Arbeitstag |
| dokument_unterschrieben | Dokument unterschrieben | Verwaltung | Dokumente öffnen | ohne Frist, nur zur Kenntnis |
| dokument_unterschrieben_zurueck | Unterschrift zurückgenommen | Verwaltung | Dokumente öffnen | innerhalb von 1 Arbeitstag |
| dokument_freigegeben | Dokument freigegeben | Verwaltung | Dokumente öffnen | ohne Frist, nur zur Kenntnis |
| dokument_gesendet | Dokument gesendet | Verwaltung | Dokumente öffnen | ohne Frist, nur zur Kenntnis |
| dokument_geloescht | Dokument gelöscht | Verwaltung | Dokumente öffnen | ohne Frist, nur zur Kenntnis |
| dokument_wiederhergestellt | Dokument wieder da | Verwaltung | Dokumente öffnen | ohne Frist, nur zur Kenntnis |
| dokument_unklar | Dokument ist unklar, neues schicken | Verwaltung | Dokumente öffnen | innerhalb von 1 Arbeitstag |
| dokument_ungueltig | Dokument ist ungültig, neues schicken | Verwaltung | Dokumente öffnen | innerhalb von 1 Arbeitstag |
| dokumenttyp_wiederhergestellt | Art von Dokument wieder da | Verwaltung | Dokumente öffnen | ohne Frist, nur zur Kenntnis |
| dokumentation | Neue Dokumentation | Verwaltung | Dokumentation öffnen | ohne Frist, nur zur Kenntnis |
| postfach_eingang | Neue Post im Baustellen-Postfach | Verwaltung | Baustellen-Postfach öffnen | innerhalb von 1 Arbeitstag |
| funktionen_bestaetigt | Funktionen einer Person bestätigt | Verwaltung | Stammdaten öffnen | ohne Frist, nur zur Kenntnis |
| einsatz_freigabe_angefordert | Freigabe für einen Einsatz gefragt | Verwaltung | Abwesenheit öffnen | innerhalb von 1 Arbeitstag |
| einsatz_freigabe_neu_offen | Freigabe für einen Einsatz wieder offen | Verwaltung | Abwesenheit öffnen | innerhalb von 1 Arbeitstag |
| einsatz_freigabe_freigegeben | Freigabe für einen Einsatz erteilt | Verwaltung | Abwesenheit öffnen | ohne Frist, nur zur Kenntnis |
| einsatz_freigabe_abgelehnt | Freigabe für einen Einsatz abgelehnt | Verwaltung | Abwesenheit öffnen | ohne Frist, nur zur Kenntnis |
| urlaub_freigabe | Urlaub: Freigabe gefragt | Verwaltung | Urlaub öffnen | innerhalb von 1 Arbeitstag |
| urlaub_kuerzung | Urlaub gekürzt | Verwaltung | Urlaub öffnen | ohne Frist, nur zur Kenntnis |
| urlaub_uebertrag_verfall_aufgehoben | Alter Urlaub bleibt erhalten | Verwaltung | Urlaub öffnen | ohne Frist, nur zur Kenntnis |
| krank_im_urlaub | Krank im Urlaub | Verwaltung | Abwesenheit öffnen | innerhalb von 1 Arbeitstag |
| antrag_krank | Krankmeldung | Verwaltung | Abwesenheit öffnen | innerhalb von 2 Stunden |
| krank_aus_durchfuehrung | Krank von der Baustelle gemeldet | Verwaltung | Abwesenheit öffnen | innerhalb von 2 Stunden |
| krank_aus_durchfuehrung_zurueck | Krankmeldung zurückgenommen | Verwaltung | Abwesenheit öffnen | ohne Frist, nur zur Kenntnis |
| au_eingegangen | AU-Bescheinigung eingegangen | Verwaltung | Abwesenheit öffnen | innerhalb von 1 Arbeitstag |
| buero_pruefung | Bürostunden: bitte ansehen | Verwaltung | Aufgabe öffnen | innerhalb von 1 Arbeitstag |
| buero_geprueft | Bürostunden geprüft | Verwaltung | Aufgabe öffnen | ohne Frist, nur zur Kenntnis |
| ist_nach_abrechnung | Zeit nach der Abrechnung geändert | Verwaltung | Durchführung öffnen | innerhalb von 5 Arbeitstagen |
| zeit_meldung_folge | Folge einer Zeitmeldung | Verwaltung | Durchführung öffnen | ohne Frist, nur zur Kenntnis |
| zeitbefund_gemeldet | Auffälligkeit bei einer Zeit | Verwaltung | Durchführung öffnen | innerhalb von 7 Tagen |
| zeitbefund_abgerechnet | Zeit mit Auffälligkeit abgerechnet | Verwaltung | Durchführung öffnen | innerhalb von 5 Arbeitstagen |
| azk_einstellung | Arbeitszeitkonto: Einstellung geändert | Verwaltung | Durchführung öffnen | ohne Frist, nur zur Kenntnis |
| azk_korrektur | Arbeitszeitkonto: Stunden korrigiert | Verwaltung | Durchführung öffnen | ohne Frist, nur zur Kenntnis |
| ln_angefordert | Leistungsnachweis angefordert | LN-Management | Leistungsnachweise öffnen | 3 Arbeitstage nach dem Einsatz |
| ln_akzeptanz_zurueck | Annahme des Leistungsnachweises zurückgenommen | LN-Management | Leistungsnachweise öffnen | 3 Arbeitstage nach dem Einsatz |
| ln_aktualisieren | Leistungsnachweis aktualisieren | LN-Management | Leistungsnachweise öffnen | 3 Arbeitstage nach dem Einsatz |
| ln_entkoppelt | Leistungsnachweis ohne Woche | LN-Management | Leistungsnachweise öffnen | 3 Arbeitstage nach dem Einsatz |
| ln_erwartung_bestaetigt | Erwarteter Leistungsnachweis bestätigt | LN-Management | Leistungsnachweise öffnen | ohne Frist, nur zur Kenntnis |
| ln_erwartung_zurueckgenommen | Leistungsnachweis wird nicht mehr erwartet | LN-Management | Leistungsnachweise öffnen | ohne Frist, nur zur Kenntnis |
| ln_eskalation | Leistungsnachweis dringend | LN-Management | Leistungsnachweise öffnen | innerhalb von 1 Arbeitstag |
| ln_in_korrektur | Leistungsnachweis in Korrektur | LN-Management | Leistungsnachweise öffnen | 3 Arbeitstage nach dem Einsatz |
| ln_korrigiert | Leistungsnachweis korrigiert | LN-Management | Leistungsnachweise öffnen | 3 Arbeitstage nach dem Einsatz |
| ln_kw_geoeffnet | Woche wieder offen | LN-Management | Leistungsnachweise öffnen | 3 Arbeitstage nach dem Einsatz |
| ln_kw_geschlossen | Woche abgeschlossen | LN-Management | Leistungsnachweise öffnen | ohne Frist, nur zur Kenntnis |
| ln_phase | Leistungsnachweis: neuer Stand | LN-Management | Leistungsnachweise öffnen | ohne Frist, nur zur Kenntnis |
| ln_sakra_geaendert | Verantwortliche Person vor Ort geändert | LN-Management | Leistungsnachweise öffnen | ohne Frist, nur zur Kenntnis |
| ln_unterwegs_reexamen | Nachweis aus der E-Mail neu prüfen | LN-Management | Leistungsnachweise öffnen | 3 Arbeitstage nach dem Einsatz |
| bericht | Neuer Bericht | LN-Management | Bericht öffnen | ohne Frist, nur zur Kenntnis |
| bericht_gelesen | Bericht gelesen | LN-Management | Bericht öffnen | ohne Frist, nur zur Kenntnis |
| bericht_anlage_nachgereicht | Anlage zum Bericht nachgereicht | LN-Management | Bericht öffnen | ohne Frist, nur zur Kenntnis |
| beleg_fehlt | Tankbeleg fehlt | Kraftstoff | Kraftstoff öffnen | innerhalb von 1 Arbeitstag |
| kraftstoff_anfrage_revision | Tankanfrage geändert | Kraftstoff | Kraftstoff öffnen | innerhalb von 1 Arbeitstag |
| kraftstoff_belegverlust | Tankbeleg verloren | Kraftstoff | Kraftstoff öffnen | innerhalb von 5 Arbeitstagen |
| kraftstoff_bewegung_storno | Buchung zum Kraftstoff zurückgenommen | Kraftstoff | Kraftstoff öffnen | ohne Frist, nur zur Kenntnis |
| kraftstoff_fehlendes_geld | Tankgeld fehlt | Kraftstoff | Kraftstoff öffnen | innerhalb von 1 Arbeitstag |
| kraftstoff_aufrechnung | Tankgeld verrechnet | Kraftstoff | Kraftstoff öffnen | ohne Frist, nur zur Kenntnis |
| kraftstoff_rueckzahlung | Tankgeld kommt zurück | Kraftstoff | Kraftstoff öffnen | innerhalb von 5 Arbeitstagen |
| kraftstoff_rueckzahlung_ausnahme | Ausnahme bei der Rückzahlung | Kraftstoff | Kraftstoff öffnen | innerhalb von 5 Arbeitstagen |
| kraftstoff_ueber_schaetzung | Mehr Kraftstoff als geschätzt | Kraftstoff | Kraftstoff öffnen | innerhalb von 5 Arbeitstagen |
| tankbeleg_verloren_gemeldet | Tankbeleg als verloren gemeldet | Kraftstoff | Kraftstoff öffnen | innerhalb von 5 Arbeitstagen |
| tankbeleg_wiederhergestellt | Tankbeleg wieder da | Kraftstoff | Kraftstoff öffnen | ohne Frist, nur zur Kenntnis |
| tankbeleg_zuordnung_freigegeben | Tankbeleg richtig zugeordnet | Kraftstoff | Kraftstoff öffnen | ohne Frist, nur zur Kenntnis |
| adresse_pruefen | Adresse prüfen | Fahrgemeinschaft | Fahrt öffnen | innerhalb von 7 Tagen |
| fahrgemeinschaft_adresse_pruefen | Adresse für die Fahrt prüfen | Fahrgemeinschaft | Fahrt öffnen | am Vortag bis 16:00 Uhr |
| fahrgemeinschaft_vorschlag | Neuer Vorschlag für eine Fahrt | Fahrgemeinschaft | Fahrt öffnen | am Vortag bis 16:00 Uhr |
| fahrgemeinschaft_abgelehnt | Fahrt abgelehnt | Fahrgemeinschaft | Fahrt öffnen | am Vortag bis 16:00 Uhr |
| fahrgemeinschaft_empfang | Fahrt gesehen | Fahrgemeinschaft | Fahrt öffnen | ohne Frist, nur zur Kenntnis |
| fahrgemeinschaft_fahrer_ausgefallen | Fahrer ausgefallen | Fahrgemeinschaft | Fahrt öffnen | am Vortag bis 16:00 Uhr |
| fahrgemeinschaft_fahrer_fehlt | Fahrer fehlt | Fahrgemeinschaft | Fahrt öffnen | am Vortag bis 16:00 Uhr |
| fahrgemeinschaft_fahrzeug_problem | Problem mit dem Fahrzeug der Fahrt | Fahrgemeinschaft | Fahrt öffnen | am Vortag bis 16:00 Uhr |
| fahrgemeinschaft_passagier_offen | Person noch ohne Fahrt | Fahrgemeinschaft | Fahrt öffnen | am Vortag bis 16:00 Uhr |
| fahrgemeinschaft_bestaetigung_aufgehoben | Zusage zur Fahrt aufgehoben | Fahrgemeinschaft | Fahrt öffnen | am Vortag bis 16:00 Uhr |
| fahrgemeinschaft_geaendert | Fahrt geändert | Fahrgemeinschaft | Fahrt öffnen | ohne Frist, nur zur Kenntnis |
| fahrgemeinschaft_storno | Fahrt storniert | Fahrgemeinschaft | Fahrt öffnen | ohne Frist, nur zur Kenntnis |
| fahrgemeinschaft_sonstiges | Problem mit einer Fahrt | Fahrgemeinschaft | Fahrt öffnen | am Vortag bis 16:00 Uhr |
| fahrgemeinschaft_kraftstoff_konflikt | Fahrt und Tankgeld passen nicht zusammen | Fahrgemeinschaft | Fahrt öffnen | innerhalb von 5 Arbeitstagen |
| fz_ohne_uebergabe | Fahrzeug ohne Übergabe | Fuhrpark | Übergabe-Protokoll öffnen | innerhalb von 1 Arbeitstag |
| fz_versicherung | Kfz-Versicherung läuft ab | Fuhrpark | Kfz-Versicherung öffnen | 60, 30, 14 und 7 Tage vor dem Ablauf |
| unterkunft_zugewiesen | Unterkunft zugewiesen | Unterkunft | Unterkunft öffnen | ohne Frist, nur zur Kenntnis |
| unterkunft_bedarf_offen | Bett fehlt noch | Unterkunft | Unterkunft öffnen | am Vortag bis 16:00 Uhr |
| unterkunft_suche_offen | Unterkunft wird gesucht | Unterkunft | Unterkunft öffnen | am Vortag bis 16:00 Uhr |
| unterkunft_kapazitaet_unzureichend | Zu wenig Betten | Unterkunft | Unterkunft öffnen | am Vortag bis 16:00 Uhr |
| unterkunft_bett_doppelt | Bett doppelt belegt | Unterkunft | Unterkunft öffnen | am Vortag bis 16:00 Uhr |
| unterkunft_haus_doppelt | Haus steht doppelt in der Liste | Unterkunft | Unterkunft öffnen | innerhalb von 7 Tagen |
| unterkunft_nachfass | Nachfragen beim Vermieter | Unterkunft | Unterkunft öffnen | innerhalb von 1 Arbeitstag |
| unterkunft_belegung_ohne_konto | Bewohner hat kein Konto in der App | Unterkunft | Unterkunft öffnen | innerhalb von 7 Tagen |
| unterkunft_belegung_beendet | Auszug eingetragen | Unterkunft | Unterkunft öffnen | ohne Frist, nur zur Kenntnis |
| unterkunft_beendet | Unterkunft beendet | Unterkunft | Unterkunft öffnen | ohne Frist, nur zur Kenntnis |
| unterkunft_zuordnung_beendet | Zuordnung zur Baustelle beendet | Unterkunft | Unterkunft öffnen | ohne Frist, nur zur Kenntnis |
| unterkunft_zuordnung_geaendert | Zuordnung zur Baustelle geändert | Unterkunft | Unterkunft öffnen | ohne Frist, nur zur Kenntnis |
| unterkunft_zuordnung_wieder_geoeffnet | Zuordnung zur Baustelle wieder offen | Unterkunft | Unterkunft öffnen | ohne Frist, nur zur Kenntnis |
| unterkunft_problem_erledigt | Problem in der Unterkunft gelöst | Unterkunft | Unterkunft öffnen | ohne Frist, nur zur Kenntnis |
| unterkunft_problem_status | Problem in der Unterkunft: neuer Stand | Unterkunft | Unterkunft öffnen | ohne Frist, nur zur Kenntnis |
| unterkunft_kaution | Kaution der Unterkunft | Unterkunft | Unterkunft öffnen | innerhalb von 5 Arbeitstagen |
| unterkunft_leerstand_warnung | Leeres Bett wird bezahlt | Unterkunft | Unterkunft öffnen | innerhalb von 5 Arbeitstagen |
| unterkunft_zahlung_klaerung | Zahlung der Unterkunft klären | Unterkunft | Unterkunft öffnen | innerhalb von 5 Arbeitstagen |
| unterkunft_austritt_monat_zu | Auszug: Der Monat ist schon abgerechnet | Unterkunft | Unterkunft öffnen | innerhalb von 5 Arbeitstagen |
| unterkunft_vertrag_beendet | Mietvertrag beendet | Unterkunft | Unterkunft öffnen | ohne Frist, nur zur Kenntnis |
| unterkunft_vertrag_storniert | Mietvertrag storniert | Unterkunft | Unterkunft öffnen | ohne Frist, nur zur Kenntnis |
| unterkunft_vertrag_wieder_geoeffnet | Mietvertrag wieder offen | Unterkunft | Unterkunft öffnen | ohne Frist, nur zur Kenntnis |
| material_mitgenommen | Material mitgenommen | Materialwirtschaft | Material öffnen | ohne Frist, nur zur Kenntnis |
| material_baustelle_entfallen | Baustelle fällt weg: Was wird aus dem Material? | Materialwirtschaft | Material öffnen | innerhalb von 1 Arbeitstag |
| material_nicht_erhalten | Material nicht angekommen | Materialwirtschaft | Material öffnen | am Vortag bis 16:00 Uhr |
| material_nicht_erhalten_zurueckgezogen | Material ist doch angekommen | Materialwirtschaft | Material öffnen | ohne Frist, nur zur Kenntnis |
| material_offen_nach_austritt | Material fehlt nach dem Austritt | Materialwirtschaft | Material öffnen | innerhalb von 5 Arbeitstagen |
| material_rueckgabe_pruefung | Rückgabe prüfen | Materialwirtschaft | Material öffnen | innerhalb von 1 Arbeitstag |
| material_rueckgabe_abgelehnt | Rückgabe nicht angenommen | Materialwirtschaft | Material öffnen | innerhalb von 1 Arbeitstag |
| material_storno | Ausgabe von Material storniert | Materialwirtschaft | Material öffnen | ohne Frist, nur zur Kenntnis |
| material_uebergabe_abgelehnt | Übergabe abgelehnt | Materialwirtschaft | Material öffnen | am Vortag bis 16:00 Uhr |
| material_uebergabe_fehlgeschlagen | Übergabe hat nicht geklappt | Materialwirtschaft | Material öffnen | am Vortag bis 16:00 Uhr |
| material_uebergabe_teilweise | Nur ein Teil übergeben | Materialwirtschaft | Material öffnen | am Vortag bis 16:00 Uhr |
| material_verbrauch_abweichend | Verbrauch weicht ab | Materialwirtschaft | Material öffnen | innerhalb von 7 Tagen |
| material_verbrauch_zurueckgenommen | Verbrauch zurückgenommen | Materialwirtschaft | Material öffnen | ohne Frist, nur zur Kenntnis |
| material_verlust_ma | Material verloren | Materialwirtschaft | Material öffnen | innerhalb von 5 Arbeitstagen |
| material_verlust_ma_uebernommen | Verlust angenommen | Materialwirtschaft | Material öffnen | ohne Frist, nur zur Kenntnis |
| material_verlust_ma_abgelehnt | Verlust nicht angenommen | Materialwirtschaft | Material öffnen | ohne Frist, nur zur Kenntnis |
| material_verlust_verschuldet | Verlust: Wer hat die Schuld? | Materialwirtschaft | Material öffnen | innerhalb von 5 Arbeitstagen |
| verlust_nachtraeglich | Verlust später gemeldet | Materialwirtschaft | Material öffnen | innerhalb von 5 Arbeitstagen |
| psa_artikel_wiederhergestellt | Schutzkleidung: Artikel wieder da | Materialwirtschaft | Schutzkleidung öffnen | ohne Frist, nur zur Kenntnis |
| psa_bestellung_wiederhergestellt | Schutzkleidung: Bestellung wieder da | Materialwirtschaft | Schutzkleidung öffnen | ohne Frist, nur zur Kenntnis |
| psa_lieferung_storniert | Schutzkleidung: Lieferung storniert | Materialwirtschaft | Schutzkleidung öffnen | innerhalb von 1 Arbeitstag |
| arbeitsunfall | Meldung zur Sicherheit | QM | Lage öffnen | sofort |
| sicherheitsrisiko | Gefahr für die Sicherheit | QM | Lage öffnen | sofort |
| bautagebuch_behinderung | Behinderung auf der Baustelle | QM | Projekt öffnen | innerhalb von 1 Arbeitstag |
| nichtkonformitaet | Nichtkonformität: neuer Stand | QM | Abweichung öffnen | ohne Frist, nur zur Kenntnis |
| nichtkonformitaet_qm_neu | Neue Nichtkonformität | QM | Abweichung öffnen | innerhalb von 1 Arbeitstag |
| qm_freigabe | Freigabe durch das QM | QM | Abweichung öffnen | ohne Frist, nur zur Kenntnis |
| qm_nachfass | QM fragt nach | QM | Abweichung öffnen | innerhalb von 1 Arbeitstag |
| schulung_angekuendigt | Schulung angekündigt | QM | Schulungen öffnen | ohne Frist, nur zur Kenntnis |
| schulung_zugewiesen | Schulung zugewiesen | QM | Schulungen öffnen | innerhalb von 1 Arbeitstag |
| schulung_abgesagt | Schulung abgesagt | QM | Schulungen öffnen | ohne Frist, nur zur Kenntnis |
| schulung_wiederhergestellt | Schulung wieder da | QM | Schulungen öffnen | ohne Frist, nur zur Kenntnis |
| lehre_geschlossen | Lehre abgeschlossen | QM | Abweichung öffnen | ohne Frist, nur zur Kenntnis |
| lehre_wiedergeoeffnet | Lehre wieder offen | QM | Abweichung öffnen | innerhalb von 1 Arbeitstag |
| machbarkeit_angenommen | Machbarkeit angenommen | Projektmanager | Projekt öffnen | ohne Frist, nur zur Kenntnis |
| projektierung_erinnerung | Projektierung fertig machen | Projektmanager | Projektierung öffnen | innerhalb von 1 Arbeitstag |
| mehrleistung_gemeldet | Mehr Arbeit als im Vertrag gemeldet | Projektmanager | Projekt öffnen | innerhalb von 5 Arbeitstagen |
| mehrleistung_bestaetigt | Mehr Arbeit bestätigt | Projektmanager | Projekt öffnen | innerhalb von 5 Arbeitstagen |
| nachtrag_abrechenbar | Nachtrag kann in die Rechnung | Projektmanager | Projekt öffnen | innerhalb von 5 Arbeitstagen |
| rechnung_bezahlt | Rechnung bezahlt | Finanzen | Finanzen öffnen | ohne Frist, nur zur Kenntnis |
| rechnung_zugeordnet | Rechnung zugeordnet | Finanzen | Finanzen öffnen | ohne Frist, nur zur Kenntnis |
| rechnung_zuordnung_vorschlag | Rechnung zuordnen | Finanzen | Finanzen öffnen | innerhalb von 5 Arbeitstagen |
| kosten_wiederhergestellt | Kosten wieder da | Finanzen | Kosten öffnen | ohne Frist, nur zur Kenntnis |
| statistik_stunden_ohne_ln | Stunden ohne Leistungsnachweis | Statistiker | Wirtschaftlichkeit öffnen | 3 Arbeitstage nach dem Einsatz |
| statistik_erloes_offen | Umsatz fehlt noch | Statistiker | Wirtschaftlichkeit öffnen | innerhalb von 5 Arbeitstagen |
| statistik_nicht_zugeordnet | Kosten ohne Baustelle | Statistiker | Kosten zuordnen | innerhalb von 7 Tagen |
| statistik_prognose_rot | Baustelle macht wohl Verlust | Statistiker | Wirtschaftlichkeit öffnen | innerhalb von 5 Arbeitstagen |
| statistik_rot_ohne_entscheidung | Baustelle im Minus, noch keine Entscheidung | Statistiker | Wirtschaftlichkeit öffnen | innerhalb von 5 Arbeitstagen |
| statistik_befund | Auffälligkeit in den Zahlen | Statistiker | Wirtschaftlichkeit öffnen | innerhalb von 7 Tagen |
| statistik_entscheidung | Entscheidung zu einer Baustelle nötig | Statistiker | Wirtschaftlichkeit öffnen | innerhalb von 5 Arbeitstagen |
| statistik_regeln | Regeln der Statistik geändert | Statistiker | Wirtschaftlichkeit öffnen | ohne Frist, nur zur Kenntnis |
| statistik_kosten_zurueck | Kosten zurückgenommen | Statistiker | Wirtschaftlichkeit öffnen | ohne Frist, nur zur Kenntnis |
| statistik_zeitraum_geaendert | Zeitraum der Statistik geändert | Statistiker | Wirtschaftlichkeit öffnen | ohne Frist, nur zur Kenntnis |
| statistik_zeitraum_zurueck | Zeitraum der Statistik zurückgesetzt | Statistiker | Wirtschaftlichkeit öffnen | ohne Frist, nur zur Kenntnis |
| statistik_zuordnungen_entschieden | Kosten zugeordnet | Statistiker | Kosten zuordnen | ohne Frist, nur zur Kenntnis |
| statistik_zuordnungen_zurueck | Zuordnung der Kosten zurückgenommen | Statistiker | Kosten zuordnen | innerhalb von 7 Tagen |
| aufgabe_unzureichend | Aufgabe noch nicht gut genug erledigt | Teamleiter | Aufgabe öffnen | innerhalb von 1 Arbeitstag |
| aufgabe_wiedergeoeffnet | Aufgabe wieder offen | Teamleiter | Aufgabe öffnen | innerhalb von 1 Arbeitstag |
| aufgabe_geprueft | Aufgabe geprüft | Teamleiter | Aufgabe öffnen | ohne Frist, nur zur Kenntnis |
| aufgabe_pruefung_aufgehoben | Prüfung der Aufgabe aufgehoben | Teamleiter | Aufgabe öffnen | innerhalb von 1 Arbeitstag |
| aufgabe_organisation | Hilfe bei einer Aufgabe gefragt | Teamleiter | Aufgabe öffnen | innerhalb von 1 Arbeitstag |
| aufgabe_organisation_ok | Hilfe bei einer Aufgabe zugesagt | Teamleiter | Aufgabe öffnen | ohne Frist, nur zur Kenntnis |
| aufgabe_organisation_zurueckgezogen | Frage nach Hilfe zurückgezogen | Teamleiter | Aufgabe öffnen | ohne Frist, nur zur Kenntnis |
| ziel_zugewiesen | Neues Ziel | Teamleiter | Ziele öffnen | ohne Frist, nur zur Kenntnis |
| ziel_bewertet | Ziel bewertet | Teamleiter | Ziele öffnen | ohne Frist, nur zur Kenntnis |
| ziel_unzureichend | Ziel noch nicht erreicht | Teamleiter | Ziele öffnen | innerhalb von 1 Arbeitstag |
| ziel_rueckmeldung | Rückmeldung zu einem Ziel | Teamleiter | Ziele öffnen | innerhalb von 1 Arbeitstag |
| erinnerung | Erinnerung | Teamleiter | Aufgabe öffnen | innerhalb von 1 Arbeitstag |
| anfrage | Anfrage | Teamleiter | Aufgabe öffnen | innerhalb von 1 Arbeitstag |
| entscheidung_geoeffnet | Neue Entscheidung | Geschäftsführung | Lage öffnen | innerhalb von 1 Arbeitstag |
| entscheidung_vertagt | Entscheidung verschoben | Geschäftsführung | Lage öffnen | ohne Frist, nur zur Kenntnis |
| entscheidung_abgelehnt | Entscheidung: abgelehnt | Geschäftsführung | Lage öffnen | ohne Frist, nur zur Kenntnis |
| entscheidung_geschlossen | Entscheidung getroffen | Geschäftsführung | Lage öffnen | ohne Frist, nur zur Kenntnis |
| entscheidung_aufschub_zurueckgenommen | Entscheidung ist wieder fällig | Geschäftsführung | Lage öffnen | innerhalb von 1 Arbeitstag |
| dossier_weitergegeben | Vorgang an dich weitergegeben | Geschäftsführung | Lage öffnen | innerhalb von 1 Arbeitstag |
| dossier_entschieden | Vorgang entschieden | Geschäftsführung | Lage öffnen | ohne Frist, nur zur Kenntnis |
| kette_freigabe_noetig | Freigabe für einen Schritt nötig | Geschäftsführung | Lage öffnen | innerhalb von 1 Arbeitstag |
| whatsapp_rueckmeldung | Antwort per WhatsApp | Kommunikation | Mitteilung öffnen | innerhalb von 1 Arbeitstag |
| signal_sammlung | Sammelmeldung | Kommunikation | Lage öffnen | ohne Frist, nur zur Kenntnis |
| recht_geaendert | Rechte geändert | Administrator | Stammdaten öffnen | ohne Frist, nur zur Kenntnis |
| dashboards_zurueckgesetzt | Startseiten zurückgesetzt | Administrator | Datencenter öffnen | ohne Frist, nur zur Kenntnis |
| backup_erstellt | Sicherung der Daten erstellt | Administrator | Datencenter öffnen | ohne Frist, nur zur Kenntnis |
| werksreset | Daten der App zurückgesetzt | Administrator | Datencenter öffnen | sofort |
| protokolle_geloescht | Alte Protokolle gelöscht | Administrator | Datencenter öffnen | ohne Frist, nur zur Kenntnis |
| verlauf_richtiggestellt | Eintrag im Verlauf berichtigt | Administrator | Verlauf öffnen | ohne Frist, nur zur Kenntnis |
| woerterbuch_entschieden | Wort im Wörterbuch entschieden | Administrator | Datencenter öffnen | ohne Frist, nur zur Kenntnis |
| assistent_wache_eingetreten | Der Assistent hat gemeldet, worauf er wartet | Administrator | Assistent öffnen | innerhalb von 1 Arbeitstag |
