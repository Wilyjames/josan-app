// ============================================================
//  WILY · DER TRAINIERTE LESER : JE AUFTRAG EIN SAUBERER SATZ (MA-1, 25.12.2026). Das Modell nennt nur die Klasse ; hier steht der Satz, den Wily schon lesen kann.
//  {p} Person, {q} zweite Person, {r} wer herausgeht, {e} wer hineinkommt, {o} Baustelle, {k} Kunde, {h} Haus, {f} Fahrzeug, {z} Zeit, {n} Zahl mit Einheit, {c} Funktion, {i} eine nackte Zahl, {t} der Rest nach dem Doppelpunkt : alles nur aus dem gesagten Satz.
//  [ … ] fällt weg, wenn eine Marke darin fehlt. Fehlt eine Marke außerhalb der Klammern, gibt es keinen Satz (dann zählt die nächste Lesart). « titel | satz ».
// ============================================================
export const AUFTRAG_SATZ = `
g:aufgabe: Aufgabe geben | Weise [{p} ]eine Aufgabe zu[: {t}]
dossier-anlegen: Dossier öffnen | Leg ein Dossier an[ zu {o}]
dauerauftrag-anlegen: Regelmäßig melden | Sag mir jeden Tag[: {t}]
erinnern: Erinnern | Erinnere {p} an die Bestätigung[ {z}] || Erinnere alle, die noch nicht bestätigt haben
g:fahrzeug: Fahrzeug zuweisen | Gib {p} [{z} ]den {f} || Gib {p} [{z} ]ein Fahrzeug
g:ablehnen: Aufgabe ablehnen | Lehn die Aufgabe ab
g:abschlusssim: Abschluss durchspielen | Simuliere den Abschluss ohne offene Punkte
g:abweichung: Abweichung erfassen | Erfasse eine Abweichung[ in {o}][: {t}]
g:abzug-weg: Abzug zurücknehmen | Storniere den Abzug von {p}
g:antrag_entscheiden: Antrag entscheiden | Entscheide den Antrag von {p}
g:antrag_nachfragen: Zum Antrag nachfragen | Frag {p} zum Antrag[: {t}]
g:au_erinnern: An den Krankenschein erinnern | Erinnere {p} an die Krankmeldung vom Arzt
g:auditprobe: Audit-Probe | Starte die Audit-Probe[ für {o}]
josan-wache: Dich erinnern | Erinnere mich[ {z}] daran[: {t}]
g:aufgabe_stand: Aufgabe weiterführen | Markier die Aufgabe als erledigt
g:aufgabe_weg: Aufgabe löschen | Lösch die Aufgabe
g:aufnahme: Neue Person aufnehmen | Bereite die Aufnahme einer neuen Person vor
g:ausgabe_geben: Material ausgeben | Gib {p} Material aus[: {t}] || Bereite die Ausgabe vor
g:azk-ausgleichen: Minus ausgleichen | Gleiche das Minus von {p}[ {z}] aus dem Konto aus
g:azk-auszahlen: Überstunden auszahlen | Zahl {p} [{n} ]Überstunden[ {z}] aus
g:azk-korrektur: Zeitkonto korrigieren | Korrigiere das Zeitkonto von {p}[ um {n}]
g:azk-regler: AZK-Abbau einstellen | Stell den AZK-Abbau für {p} ein
g:azk-vortragen: Überstunden vortragen | Trag die Überstunden von {p}[ {z}] vor
g:bedarf: Bedarf anlegen | Lege den Bedarf[ für {o}] an[: {t}]
g:befund-neu: Befund anlegen | Leg einen Befund[ für {o}] an[: {t}]
g:beleg: Tankbelege anfordern | Fordere die fehlenden Tankbelege an
g:bericht: Wochenbericht senden | Schreib den Wochenbericht[: {t}]
g:besatzung: Besatzung informieren | Informiere die Besatzung[ von {p}][ nach {o}][ {z}]
g:bs_anders: Büro-Stunden korrigieren | Korrigier die Bürostunden von {p}[ {z}]
g:bs_monat_zu: Büro-Monat schließen | Schließ den Büro-Monat[ {z}] ab
g:bs_rein: Büro-Stunden eintragen | {p} war {z} {u} bis {v} im Büro
g:bs_weg: Büro-Stunden löschen | Lösch die Bürostunden von {p}[ {z}]
g:bw-antwort: Antwort zum Vorfall eintragen | Trag die Antwort von {p} zum Vorfall[ in {o}] ein[: {t}]
g:bw-erledigt: Vorfall erledigt | Die Stellungnahme[ zu {o}] ist erledigt
g:bw-loeschen: Vorfall löschen | Lösche den Vorfall[ in {o}]
g:bw-neu: Vorfall erfassen | Erfasse einen Vorfall[ in {o}][: {t}]
g:bw-punkt: Eintrag in die Bewertung | Trag in die Bewertung von {p} ein[: {t}]
g:dokument: Dokument anfordern | Fordere von {p} ein fehlendes Dokument an
g:dauer-beenden: Dauerauftrag beenden | Stopp den Dauerauftrag
g:dokument_pflicht: Dokument zur Pflicht machen | Mach den Nachweis zur Pflicht
g:dokumonat: Dokumentation erstellen | Erstell die Dokumentation einer Abteilung[ {z}]
g:einbehaltung: Einbehaltung vorschlagen | Schlag eine Einbehaltung für {p} vor || Schlag eine Einbehaltung vor
g:einladung: Zur App einladen | Lade {p} zur App ein
g:fahrt: Fahrt bestätigen | Bestätige die Fahrt[ von {p}][ nach {o}][ {z}]
g:fahrtunterkunft: Fahrt oder Unterkunft | Vergleich Fahrt gegen Unterkunft[ für {o}]
g:fg_adresse: Adresse der Baustelle schicken | Schicke dem Fahrer von {f} die Adresse[ von {o}]
g:fg_angaben: Abfahrt oder Treffpunkt ändern | Verschiebe die Abfahrt[ von {p}][ {z}][ auf {u}]
g:fg_aufloesen: Fahrgemeinschaft auflösen | Lös die Fahrt[ nach {o}][ {z}] auf
g:fg_autos: Autos zusammenstellen | Stell die Fahrgemeinschaft[ für {z}] zusammen
g:fg_dazu: Mitfahrer eintragen | {p} fährt [{z} ]bei {q} mit
g:fg_fahrer: Fahrer wechseln | Mach {p} [{z} ]zum Fahrer
g:fg_pruefen: Fahrten dem Plan anpassen | Prüfe die Fahrten nach einem Ersatz
g:fg_versatz: Abfahrt verschieben | Verschiebe die Abfahrt[ nach {o}][ {z}][ um {n}]
g:fg_weg: Mitfahrer herausnehmen | Nimm {p} [{z} ]aus der Fahrgemeinschaft
g:fg_woche: Fahrten vorbereiten | Bereite die Fahrten für die Woche vor
g:fm_anfrage: Fahrzeug-Anfrage entscheiden | Genehmige die Fahrzeuganfrage von {p}
g:fragen: Andere Abteilung fragen | Frag die Verwaltung: {t}
g:frist: Aufgabe verschieben | Verschieb die Aufgabe[ auf {z}]
g:funktion_aendern: Funktion ändern | Trag bei {p} die Funktion ein
g:fz_frei: Freies Fahrzeug zuteilen | Gib {p} ein freies Auto || Teile allen ohne Auto ein freies Fahrzeug zu
g:fz_ganz: Fahrzeug wieder verfügbar | {f} ist wieder da, freigeben
g:fz_kosten: Fahrzeugkosten eintragen | Trag für {f} [{n} ]Kosten ein
g:fz_neu: Neues Fahrzeug | Lege ein neues Fahrzeug an
g:fz_notiz: Notiz am Fahrzeug | Schreib bei {f} die Notiz: {t}
g:fz_repfrei: Reparatur freigeben | Gib die Reparatur von {f} frei
g:fz_repvor: Reparatur vorlegen | Leg die Reparatur von {f} zur Freigabe vor
g:fz_schaden: Schaden eintragen | Panne am {f}: {t}
g:fz_sperren: Fahrzeug sperren | Sperr den {f}
g:fz_tausch: Fahrzeug tauschen | Gib {p} ein anderes Fahrzeug
g:fz_tausch_zwei: Fahrzeuge tauschen | Tausch die Fahrzeuge von {p} und {q}
g:fz_termin_weg: Werkstatt-Termin absagen | Sag den Werkstatt-Termin von {f} ab
g:fz_tuev: TÜV eintragen | Der neue TÜV von {f} gilt bis {z}
g:fz_unterschrift: Unterschrift anfordern | Fordere die Unterschrift für die Übernahme von {f} an
g:fz_versicherung: Versicherung eintragen | Trag für {f} die Versicherung ein
g:fz_weg: Fahrzeug wegnehmen | Nimm {p} den {f} weg
g:gr_fahrer: An alle Fahrer schreiben | Schreib allen Fahrern: {t}
g:gr_nachweis: An ablaufende Nachweise erinnern | Erinnere alle, deren Nachweis bald abläuft
g:gruppe_schreiben: Nachricht an eine Gruppe | Schick an alle draußen: {t}
g:import-namen: Unbekannte Namen zuordnen | Bereinige die unbekannten Namen eines Imports
g:ist: Ist-Zeiten anfordern | Fordere die fehlenden Ist-Zeiten an
g:ist-aendern: Arbeitszeit korrigieren | Setz {p} {z} von {u} bis {v} || Korrigier die Arbeitszeit von {p}[ {z}]
g:kb_doppelt: Doppelten Beleg entscheiden | Lehne den doppelten Tankbeleg von {p} ab
g:kb_entscheiden: Tankbeleg entscheiden | Gib den Tankbeleg von {p} frei
g:kb_km: Nach dem Kilometerstand fragen | Frag {p} nach dem Kilometerstand
g:kb_verlust: Belegverlust | Trag einen Belegverlust für {p} ein
g:kb_wieder: Beleg wieder öffnen | Öffne den Beleg von {p} wieder
g:korb_holen: Aus dem Papierkorb holen | Stell den gelöschten Eintrag wieder her
g:korb_zeigen: Papierkorb zeigen | Zeig den Papierkorb
g:ke_export: Tankungen als Datei | Mach mir eine Excel-Liste mit allen Tankungen[ {z}]
g:kf_lohn: Tankgeld vom Lohn abziehen | Zieh {p} das Tankgeld vom Lohn ab
g:kg_fordern: Rückzahlung anfordern | Fordere das Tankgeld von {p} zurück
g:kg_rueck: Rückzahlung erledigt | {p} hat das Tankgeld zurückgezahlt
g:klaerung-fragen: Zur Klärung fragen | Frag zur Klärung von {p}[: {t}]
g:konto_loeschen: Konto löschen | Lösch das Konto von {p}
g:konto_rolle: Rolle ändern | Ändere die Rolle von {p}
g:konto_sperren: Zugang sperren | Sperr den Zugang von {p}
g:kontrollbogen: Kontrollbogen vorbereiten | Bereite den Kontrollbogen[ für {o}][ {z}] vor
g:kosten-zuordnen: Kosten zuordnen | Ordne alle offenen Kosten zu
g:kosten_neu: Kosten eintragen | Trag [{n} ]Kosten[ für {f}] ein
g:krank_eintragen: Krankmeldung eintragen | Melde {p} {z} krank || Melde {p} krank
g:krank_ende: Wieder gesund | Beende die Krankmeldung von {p}
g:krank_lang: Krankmeldung verlängern | Verlänger die Krankmeldung von {p}[ {z}]
g:kt-start: Abschluss einer Baustelle vorbereiten | Bereite den Abschluss der Baustelle[ {o}] vor
g:kunde_neu: Kunde anlegen | Leg einen neuen Kunden an
g:kundentermin: Kundentermin vorbereiten | Bereite den Kundentermin[ für {o}] vor || Bereite den Kundentermin für {k} vor
g:lektion: Lektion festhalten | Schreib eine Lektion für eine Baustelle
g:ln: Leistungsnachweise anmahnen | Mahne die fehlenden Leistungsnachweise[ von {o}] an
g:ln_ja: Leistungsnachweis annehmen | Akzeptier den Leistungsnachweis von {o}[ {z}] || Gib den Leistungsnachweis von {p} frei
g:ln_nein: Leistungsnachweis zurückgeben | Lehn den Leistungsnachweis von {o}[ {z}] ab || Lehn den Leistungsnachweis von {p} ab
g:ln_frei_weg: Freigabe zurücknehmen | Nimm die Freigabe des letzten Leistungsnachweises zurück
g:ln-prio: Priorität setzen | Setze die Priorität für den Leistungsnachweis {o} auf hoch
g:ln-zeit: Leistungszeitraum übernehmen | Übernimm den Leistungszeitraum für {o}[ {z}]
g:ln_ausnahme: Kein Leistungsnachweis nötig | Für {o}[ {z}] kommt kein Leistungsnachweis
g:ln_woche_zu: Woche der Leistungsnachweise abschließen | Schließ die {w} bei den Leistungsnachweisen ab
g:ln_woche_auf: Woche der Leistungsnachweise öffnen | Öffne die {w} bei den Leistungsnachweisen wieder
g:lnbereit: Leistungsnachweise vorbereiten | Bereite die Leistungsnachweise der Woche vor
g:lohn-freigabe-weg: Lohnfreigabe zurücknehmen | Nimm die Freigabe von {p} zurück
g:lohn-freigeben: Lohn freigeben | Gib den Lohn von {p}[ {z}] frei || Gib alle Löhne[ {z}] frei
g:lohn-monat-auf: Monat wieder öffnen | Öffne den {m} wieder
g:lohnabrechnung-da: Lohnabrechnung mitteilen | Schick {p} seine Lohnabrechnung
g:machbar: Machbarkeit prüfen | Prüfe die Machbarkeit eines Auftrags
g:massnahme: Maßnahme anlegen | Lege eine Maßnahme[ zu {o}] an[: {t}]
g:meldungag: Meldung an den Auftraggeber | Bereite eine Meldung an den Auftraggeber vor
g:mm_verlust: Verlust buchen | {t}, trag den Verlust ein
g:mm_lieferung: Lieferung buchen | Die Lieferung ist da[: {t}]
g:monat-abschluss: Monat abschließen | Bereite den Abschluss des Monats[ {m}] vor
g:monatsbericht: Monatsbericht senden | Bereite den Monatsbericht[ {z}] vor
g:mt_bestellen: Material nachbestellen | Bestell {t} nach
g:mt_zurueck: Rückgabe buchen | Hol das Material von {p} zurück
g:nachtrag: Nachtrag erfassen | Erstell einen Nachtrag[ für {o}][: {t}]
g:nachweis_eintragen: Nachweis eintragen | Trag für {p} einen Nachweis ein[: {t}]
g:nachweise-monat: Nachweise des Monats | Bereite die Nachweise für den Monat vor
g:nachweispaket: Nachweis-Paket erstellen | Erstell das Nachweis-Paket[ für {o}]
g:nichterhalten: Meldung zum Material erledigen | Bearbeite eine Meldung über nicht erhaltenes Material
g:nk-bewerten: Abweichung bewerten | Bewerte die Abweichung in {o}
g:nk-erledigt: Maßnahme erledigt melden | Melde die Maßnahme[ in {o}] erledigt
g:nk-frist: Frist der Maßnahme ändern | Verlängere die Frist der Maßnahme[ in {o}]
g:nk-oeffnen: Abweichung wieder öffnen | Öffne die Abweichung[ in {o}] wieder
g:nk-schliessen: Abweichung schließen | Schließ die Abweichung[ in {o}] ab
g:nk-sofort: Sofortmaßnahme festhalten | Halte die Sofortmaßnahme zu {o} fest[: {t}]
g:nk-wirksam: Wirksamkeit prüfen | Prüfe die Wirksamkeit in {o}
g:person_entfernen: Person entfernen | Entferne den Mitarbeiter {p}
g:person_pnr: Personalnummer eintragen | Gib {p} die nächste freie Personalnummer
g:pl_letztes: Letzten Eintrag im Plan zurücknehmen | Nimm den letzten Eintrag aus dem Plan zurück
g:po_frei: Aus dem Plan nehmen | Nimm {p} [{z} ]aus dem Plan
g:pl_raus_woche: Aus dem Plan nehmen | Nimm {p} die ganze Woche raus
g:pl_schicht: Nachtschicht anlegen | Lege für {o} in {w} eine Nachtschicht an || Lege für {o} [{z} ]eine Nachtschicht an
g:plan-senden: Plan senden | Bereite eine Nachricht mit dem Plan vor
g:po_dazu: Posten im Plan anlegen | Leg {z} in {o} eine neue Schicht an || {p} braucht {z} noch einen Helfer
g:po_ein: Einplanen | Plane {p} [{z} ]in {o} ein || Plane {p} [{z} ]ein
g:po_funktion: Funktion in der Schicht ändern | Ändere die Funktion von {p}[ {z}] auf {c}
g:po_kann_nicht: Ersatz einplanen | Ersetze {r} {z} durch {e} || Ersetze {r} durch {e} || Such einen Ersatz für {p}[ {z}]
g:po_ersatz: Ersatz suchen | Ersetze {r} {z} durch {e} || Ersetze {r} durch {e} || Such einen Ersatz für {p}[ {z}]
g:po_laufzeit: Baustelle verlängern | Verlängere die Baustelle {o} bis {x}
g:po_person_tag: Schicht einer Person verlegen | Verschieb {p} von {y} auf {x}
g:po_zeit: Uhrzeit der Schicht ändern | {p} arbeitet {z} nur bis {v} || Setz {p} [{z} ]auf {u} bis {v}|| {p} fängt {z} erst um {u} an
g:po_runde: Alle fragen, die frei sind | Frag alle, wer [{z} ]arbeiten kann
g:po_storno: Schicht absagen | Lass {o} {z} ausfallen || Sag die Schicht in {o} ab
g:po_tag: Schicht auf einen anderen Tag legen | {o} {x} statt {y}
g:po_tausch: Schichten tauschen | Tausche {p} und {q}[ {z}]
g:po_wer_frei: Wer ist frei? | Wer ist [{z} ]frei?
g:po_zurueck: Entfernte Schicht zurückholen | Hol die Schicht von {p}[ {z}] wieder zurück
g:projektab: Projekt abschließen | Schließ die Baustelle {o} ab
g:projektneu: Projekt anlegen | Lege die Baustelle[ {o}] aus dem Auftrag an
g:protokoll: Protokoll anfordern | Fordere das Protokoll von {p} an
g:psa_ausgabe: Schutzausrüstung ausgeben | {p} hat {t} bekommen, trag das ein
g:psa_bestellen: Schutzausrüstung bestellen | Bestell für {p} Schutzausrüstung[: {t}]
g:qm-nachfassen: Nachfassen | Fass beim Urlaubsantrag von {p} nach
g:recht-setzen: Recht einer Rolle ändern | Setze ein Recht für eine Rolle
g:resturlaub_excel: Resturlaub als Excel | Erstell eine Excel-Liste mit dem Resturlaub aller Mitarbeiter
g:rueckgabe: Rückgabe anmahnen | Mahne die Rückgabe von {p} an || Mahne eine überfällige Rückgabe an
g:scanzu: Scan zuordnen | Ordne den Scan[ der Baustelle {o}] zu
g:schulung: Schulung anlegen | Melde {p} zur Schulung[ {z}] an
g:sicherung: Sicherung einspielen | Spiel eine Sicherung ein
g:stundensatz: Stundensatz eintragen | Setz den Stundensatz von {p}[ auf {n}] || Trag die fehlenden Stundensätze ein
g:tank: Tankanfrage vorbereiten | Bereite die Entscheidung über eine Tankanfrage vor
g:tank_entscheiden: Tankanfrage entscheiden | Genehmige die Tankanfrage von {p}
g:tankbeleg-zuordnen: Tankbeleg zuordnen | Buch den Beleg von {p} auf {o} || Ordne einen Beleg seiner Fahrt zu
g:team: Team benachrichtigen | Gib dem Team in {o}[ {z}] Bescheid: {t}
g:termin: Werkstatt-Termin anlegen | Bring den {f} [{z} ]in die Werkstatt || Lege einen Werkstatt-Termin an
g:uebersetzen: Nachricht übersetzen | Übersetze für {p}: {t}
g:uk_adresse: Adresse der Unterkunft schicken | Schick {p} die Adresse seiner Unterkunft
g:uk_auszug: Auszug eintragen | Beende die Unterkunft von {p}[ {z}]
g:uk_bett: Bett wechseln | Zieh {p} in ein anderes Zimmer um
g:uk_umzug: In eine andere Unterkunft umziehen | Zieh {p} [{z} ]in {h} um
g:uk_betten: Bettenzahl ändern | Ändere die Bettenzahl von {h}[ auf {n}]
g:uk_bewohner: Bewohnern schreiben | Schreib allen in {h}: {t}
g:uk_buchen: Unterkunft buchen | Buche {p} [{z} ]in {h} || Buche eine Unterkunft[ in {o}] für {p}
g:uk_miete_neu: Miete ändern | Ändere die Miete von {h} auf {n}
g:uk_neu: Unterkunft anlegen | Leg eine neue Unterkunft an
g:uk_problem: Problem in der Unterkunft melden | Melde ein Problem in {h}: {t}
g:uk_pruefen: Fehlende Angaben anfordern | Prüf die Fälle, die nicht beurteilbar sind
g:uk_schluessel: Schlüssel eintragen | {p} hat den Schlüssel[ von {h}] bekommen
g:uk_storno: Aufenthalt stornieren | Storniere die Unterkunft von {p}
g:uk_verlaengern: Aufenthalt verlängern | Verlängere die Unterkunft von {p}[ {z}]
g:uk_vertrag_bis: Mietvertrag verlängern | Verlängere den Vertrag von {h}[ {z}]
g:uk_vertrag_ende: Mietvertrag beenden | Kündige den Vertrag von {h}[ {z}]
g:unterschrift: Unterschrift des Kunden anfordern | Fordere die Unterschrift des Kunden an
g:unterweisung: Unterweisung zuweisen | Weise {p} die Pflichtunterweisungen zu
g:urlaub_eintragen: Urlaub eintragen | Trag {p} Urlaub ein {z}
g:urlaub_entscheiden: Urlaubsantrag entscheiden | Bestätige den Urlaub von {p}[ {z}]
g:urlaub_stornieren: Urlaub stornieren | Storniere den Urlaub von {p}
g:urlaubskonto: Urlaubskonto ändern | Setz den Urlaubsanspruch von {p} auf {n}
g:vertragsart: Vertrag ändern | Ändere den Vertrag von {p} auf Teilzeit {i} || Ändere den Vertrag von {p} auf Vollzeit
g:vorschuss-abzug: Vorschuss vom Lohn abziehen | Zieh den Vorschuss von {p} vom Lohn ab
g:vorschuss-ja: Vorschuss eintragen | Zahl {p} einen Vorschuss von {n}
g:vorschuss-nein: Vorschuss ablehnen | Lehne den Vorschuss von {p} ab
g:vorschuss-weg: Vorschuss löschen | Lösch den Vorschuss von {p}
g:vs_meldung: Meldung an die Versicherung vorbereiten | Bereite die Meldung an die Versicherung vor
g:wochenstunden: Wochenstunden ändern | Setz die Wochenstunden von {p} auf {i}
g:zeiten-freigeben: Ist-Zeiten freigeben | Gib die Stunden von {p} frei || Gib die Ist-Zeiten[ {z}] frei
g:ist-frei: Ist-Zeiten freigeben | Gib die Stunden von {p} frei || Gib die Ist-Zeiten[ {z}] frei
g:ziel: Wochenziel setzen | Setz das Wochenziel[: {t}]
g:po_zusage: Zusage eintragen | {p} hat für {x} zugesagt
plan-a4: Offene Posten füllen | Fülle die offenen Posten der {w} || Fülle die offenen Posten
g:uk_miete: Miete als bezahlt eintragen | Die Miete vom {h} ist bezahlt
g:ist-nach-plan: Ist-Zeiten wie im Plan | Trag die Stunden von {p} am {x} wie im Plan ein
nachricht-senden: Nachricht senden | Schreib {p}: {t}
ohne:Ersatz suchen: Ersatz suchen | Ersetze {r} {z} durch {e} || Ersetze {r} durch {e} || Such einen Ersatz für {p}[ {z}]
ohne:Nach der Verfügbarkeit fragen: Nach der Verfügbarkeit fragen | Frag {p}, ob er {z} arbeiten kann
leute-anfragen: Mehr Leute anfragen | Uns fehlen Leute[ {z}]
team-melden: Team melden | Das Team ist vollzählig
material-anfragen: Material anfragen | Uns fehlt Material: {t}
feierabend: Feierabend melden | Das Team macht Feierabend
plan-a2: Einen Tag kopieren | Dupliziere {y} auf {x}
plan-a10: Woche kopieren | Kopiere die Woche auf die folgende
ma_ja: Schicht bestätigen | Bestätige meine Schicht[ {z}]
ma_absage: Schicht absagen | Ich lehne die Schicht[ {z}] ab
ma_doch: Ich komme doch | Ich komme [{z} ]doch
ma_unsicher: Weiß noch nicht | Ich weiß noch nicht, ob ich {z} kann
ma_spaeter: Ich komme später | Ich komme heute[ {n}] später
ma_krank: Krank melden | Ich bin [{z} ]krank
ma_gesund: Wieder gesund | Ich bin wieder gesund
ma_schein: Krankenschein schicken | Ich möchte meinen Krankenschein schicken
ma_schein_da: Krankenschein angekommen? | Ist mein Krankenschein angekommen?
ma_unfall: Unfall melden | Es gab einen Unfall
ma_problem: Problem auf der Baustelle | Problem auf der Baustelle: {t}
ma_abweichung: Abweichung melden | Melde eine Abweichung
ma_ist: Arbeitszeit melden | Ich habe [{z} ]von {u} bis {v} gearbeitet || Ich möchte meine Stunden[ {z}] eintragen
ma_zeit_falsch: Stunden stimmen nicht | Meine Stunden[ {z}] sind falsch
ma_tag_fehlt: Ein Tag fehlt in den Stunden | In meinen Stunden fehlt der {x}
ma_vorort: Ich bin da | Ich bin vor Ort
ma_feierabend: Feierabend melden | Feierabend melden
ma_team: Alle sind da | Alle sind da
ma_kollege_fehlt: Ein Kollege fehlt | Ein Kollege fehlt
ma_leute: Wir brauchen mehr Leute | Wir brauchen noch einen Mann
ma_buch: Ins Bautagebuch schreiben | Schreib ins Bautagebuch: {t}
ma_urlaub: Urlaub beantragen | Ich möchte Urlaub {z} || Ich möchte Urlaub beantragen
ma_antrag_weg: Antrag zurückziehen | Storniere meinen Urlaub
ma_tausch: Schicht tauschen | Ich möchte die Schicht[ {z}] mit {p} tauschen || Ich möchte meine Schicht[ {z}] tauschen
ma_tausch_ja: Tausch annehmen | Ich nehme den Tausch an
ma_tausch_nein: Tausch ablehnen | Ich lehne den Tausch ab
ma_fahrt_ja: Ich fahre mit | Ich fahre mit
ma_fahrt_nein: Ich fahre nicht mit | Ich fahre nicht mit
ma_fahrt_problem: Der Fahrer kommt nicht | Der Fahrer ist nicht gekommen
ma_abfahrt: Wann fahren wir los? | Wann fahren wir los?
ma_tankgeld: Tankgeld anfragen | Ich brauche Tankgeld[ für {z}]
ma_tank_zurueck: Tankanfrage zurückziehen | Zieh meine Tankanfrage zurück
ma_tank_notfall: Ohne Anfrage getankt | Ich habe ohne Anfrage getankt
ma_beleg: Tankbeleg schicken | Lade meinen Tankbeleg hoch[: {n}]
ma_beleg_verloren: Tankbeleg verloren | Ich habe den Tankbeleg verloren
ma_vorschuss: Vorschuss beantragen | Ich brauche einen Vorschuss[ von {n}]
ma_material: Material fehlt | Melde Material als nicht erhalten[: {t}]
ma_material_zurueck: Material zurückgeben | Ich gebe das Material zurück
ma_material_verlust: Material verloren | Ich habe das Material verloren
ma_uebergabe_ja: Übergabe annehmen | Ich nehme das Material an
ma_uebergabe_nein: Übergabe ablehnen | Ich lehne die Übergabe ab
ma_uebergabe_teil: Nur ein Teil bekommen | Ich habe nur einen Teil bekommen
ma_anliegen: Das Büro bitten | Mein Anliegen: {t}
ma_frage: Das Büro fragen | Frag das Büro: {t}
ma_nachricht: Der Disposition schreiben | Schreib der Disposition: {t}
ma_kollege: Einem Kollegen schreiben | Schreib {p}: {t}
ma_team_schreiben: Dem Team schreiben | Schreib meinem Team: {t}
ma_panne: Schaden am Auto | Am Auto ist ein Schaden: {t}
ma_auto: Auto anfragen | Ich brauche [{z} ]ein Auto
ma_unterkunft: Problem in der Unterkunft | In der Unterkunft gibt es ein Problem: {t}
ma_daten: Meine Daten ändern | Ich habe eine neue Telefonnummer
ma_verf_ja: Ich kann arbeiten | Ich kann {z} arbeiten
ma_verf_nein: Ich kann nicht arbeiten | Ich bin {z} nicht verfügbar
ma_psa: PSA bekommen | Ich habe meine PSA bekommen
ma_psa_neu: Neue Schutzausrüstung | Mein Anliegen: {t}
ma_aushang: Aushang gelesen | Ich habe den Aushang gelesen
ma_aufgabe: Aufgabe erledigt | Meine Aufgabe ist erledigt
ma_abend: Jeden Abend sagen, wo ich arbeite | Sag mir jeden Abend, wo ich morgen arbeite
ma_abend_aus: Tägliche Nachricht beenden | Beende die tägliche Nachricht
ma_ruhe: Nicht stören | Nicht stören bis morgen
ma_ruhe_aus: Meldungen wieder an | Schalte die Benachrichtigungen ein
ma_gelesen: Alles gelesen | Alle Meldungen gelesen
wetter: Wetter | Wie wird das Wetter[ {z}]?
`;
