// ============================================================
//  SIGNAL-STANDARD (C2-STUFE4, 23.12.2026, ordre COORD2 ; ordre 91 du Chef : « tout réglé au standard »).
//  Des DONNÉES et des lectures pures : aucun import d'écran, aucun réseau, aucune écriture.
//   · WEITERE  : les types que la cloche peut écrire et que signalPlan.js ne connaît pas → nom, maison, geste, délai ;
//   · KLASSEN  : LE seul endroit où vivent les délais standard (un Soll : l'Administrator les change, voir SIGNAL_FRISTEN) ;
//   · PLAN_KLASSE : les 66 signaux du plan sans délai, et les deux que la règle change (Absage, Notfall).
//  signalPlan.js n'est PAS touché : ses `frist` règlent les relances et l'escalade du serveur ; un délai ajouté là-bas ferait partir des
//  rappels à de vraies personnes. Ici, un délai ne sert qu'à MONTRER ce qui est dû. Un type de paie n'a pas de ligne ici.
//  Une Auskunft n'est pas une Störung : une Störung = quelqu'un doit faire quelque chose.
// ============================================================

/** Les délais standard. `mass` : { std } heures, { wt } jours ouvrés, { tage } jours, { vortag, uhr } la veille, { ablauf } les paliers. */
export const KLASSEN = Object.freeze(Object.fromEntries(Object.entries({
  sofort: { name: "Sicherheit und Notfall", mass: { std: 0 }, wort: "sofort", grund: "Es geht um die Sicherheit von Menschen oder um einen Ausfall der App." },
  absage: { name: "Absage", mass: { std: 2 }, wort: "innerhalb von 2 Stunden", grund: "Je früher wir es wissen, desto eher finden wir Ersatz.", regel: { einheit: "stunden", hier: 2 } },
  vortag: { name: "Hindert eine Schicht", mass: { vortag: 1, uhr: 16 }, wort: "am Vortag bis 16:00 Uhr", grund: "Danach kann niemand die Schicht von morgen noch retten.", regel: { einheit: "tage", hier: 1 } },
  person: { name: "Eine Person wartet", mass: { wt: 1 }, wort: "innerhalb von 1 Arbeitstag", grund: "Jemand hat gefragt und wartet auf eine Antwort.", regel: { einheit: "werktage", hier: 1 } },
  bericht: { name: "Tagesbericht", mass: { tage: 1, uhr: 10 }, wort: "am nächsten Tag bis 10:00 Uhr", grund: "Der Bericht von gestern steuert die Arbeit von heute.", regel: { einheit: "tage", hier: 1 } },
  ln: { name: "Leistungsnachweis", mass: { wt: 3, abEnde: true }, wort: "3 Arbeitstage nach dem Einsatz", grund: "Ohne Nachweis gibt es keine Rechnung.", regel: { einheit: "werktage", hier: 3 } },
  ablauf: { name: "Papier läuft ab", mass: { ablauf: [60, 30, 14, 7] }, wort: "60, 30, 14 und 7 Tage vor dem Ablauf", grund: "Ein neues Papier braucht Zeit." },
  daten: { name: "Angabe fehlt", mass: { tage: 7 }, wort: "innerhalb von 7 Tagen", grund: "Es hält heute niemanden auf, aber die Zahlen bleiben unvollständig.", regel: { einheit: "tage", hier: 7 } },
  geld: { name: "Geld", mass: { wt: 5 }, wort: "innerhalb von 5 Arbeitstagen", grund: "Es geht um eine Zahlung oder eine Rechnung.", regel: { einheit: "werktage", hier: 5 } },
  auskunft: { name: "Auskunft", mass: null, wort: "ohne Frist, nur zur Kenntnis", grund: "Es ist schon geschehen. Niemand muss etwas tun." },
}).map(([id, k]) => [id, Object.freeze({ id, ...k })])));

// ---- Les 66 signaux du plan sans délai (+ Absage et Notfall, que la règle fixe) --------------------------------------------------
const PLAN = {
  sofort: "ma_notfall checkin_erinnerung kv_spiegel_fehler",
  absage: "ma_absage",
  vortag: "bestaetigung_erinnerung schicht_zuweisung planungsfall_offen material_geplant v2_freigabe_neu_pruefen",
  person: "kraftstoff_nachricht tankbeleg_rueckmeldung stellungnahme_frist aufgabe_blockiert anforderung_erinnerung psa_ausgabe kette_schritt_wartet netz_motor assistent_relais dauerauftrag nachricht",
  bericht: "tagesbericht_braucht_gf tagesbericht_erinnerung",
  ln: "ln_unterschrift_fehlt ln_freigabe_ohne_empfaenger",
  ablauf: "fz_tuev fuehrerschein_laeuft_ab adac_laeuft_ab unterkunft_vertrag_frist dokument_ablauf unterweisung_faellig miete_ende",
  daten: "unterkunft_pruefung notenvorschlag_offen plan_lv stunden_ohne_lv statistik_daten_unvollstaendig kette_woche_offen traeger_ohne_recht dokument_auffaelligkeit au_fehlt kontrolle_offen bestand_niedrig quelle_veraltet push_fehlt",
  geld: "tankbeleg_doppelt lexoffice_freigabe ln_abrechenbar rechnung_ueberfaellig lv_alarm kaution_offen",
  auskunft: "kraftstoff_freigabe tankbeleg_ergaenzt kraftstoff_entschieden tankbeleg_geprueft startpunkt_geaendert fahrzeug_zuordnung unterkunft_abgewaehlt unterkunft_freigegeben zuweisung_status schicht_aenderung schicht_erfasst fahrgemeinschaft_info aufgabe_info nachtrag_entschieden antrag_entschieden material_info material_vorschlag_entschieden vertretung_meldet",
};
export const PLAN_KLASSE = Object.freeze(Object.fromEntries(Object.entries(PLAN).flatMap(([k, l]) => l.split(" ").map((t) => [t, k]))));

// ---- Les types que le plan ne connaît pas : maison · vue → « typ | nom | délai (| vue) » -------------------------------------------
const HAUS = {
  "antraege antr": `
    antrag_neu | Neuer Antrag | person
    antrag_rueckfrage | Rückfrage zu einem Antrag | person
    antrag_entfallen | Antrag entfällt | auskunft
    antrag_geloescht | Antrag gelöscht | auskunft
    antrag_wiederhergestellt | Antrag wieder da | person
    stellungnahme_offen | Stellungnahme offen | person
    stellungnahme_beantwortet | Stellungnahme beantwortet | person
    stellungnahme_entschieden | Stellungnahme entschieden | auskunft
    tausch | Schichttausch angefragt | person
    tausch_anfrage | Schichttausch angefragt | person
    tausch_kollege | Kollege fragt nach einem Tausch | person
    tausch_entscheiden | Schichttausch zu entscheiden | person
    tausch_umsetzen | Schichttausch im Plan eintragen | vortag | plan
    tausch_umgesetzt | Schichttausch eingetragen | auskunft
    tausch_zurueckgezogen | Schichttausch zurückgezogen | auskunft`,
  "wochenplan plan": `
    schicht_kritisch | Schicht in Gefahr | vortag
    austritt_schichten_offen | Schichten einer ausgeschiedenen Person neu besetzen | vortag | plan
    schicht_bestaetigung | Antwort zu einer Schicht | auskunft
    schicht_uhrzeit_geaendert | Uhrzeit einer Schicht geändert | auskunft
    schicht_nicht_durchgefuehrt | Schicht nicht durchgeführt | person | durchfuehrung
    bestaetigung_zurueckgenommen | Zusage zurückgenommen | absage | unbest
    checkin_korrigiert | Check-in korrigiert | auskunft | durchfuehrung
    ersatz_information | Ersatz eingeplant | auskunft
    ersatz_eilt | Ersatz jetzt entscheiden | sofort | lage
    baustelle_geloescht | Baustelle gelöscht | auskunft
    baustellen_hinweis | Baustellen-Hinweis | daten
    plan_import | Wochenplan eingelesen | auskunft
    umbenennen_plan_offen | Neuer Name fehlt noch im Wochenplan | daten
    verfuegbarkeit_anfrage | Frage: Hast du Zeit? | person
    verfuegbarkeit_beantwortet | Antwort: Zeit für eine Schicht | person
    anschlag | Aushang zur Baustelle | auskunft`,
  "verwaltung dokumente": `
    dokument_ablauf_liste | Nachweise laufen ab | person
    eskalation_dokument_ablauf_liste | Nachweise nicht erneuert | person
    dokument_angefordert | Dokument angefordert | person
    unterlage_angefordert | Unterlage angefordert | person
    dokument_unterschrieben | Dokument unterschrieben | auskunft
    dokument_unterschrieben_zurueck | Unterschriebenes Dokument ist zurück | auskunft
    dokument_freigegeben | Dokument freigegeben | auskunft
    dokument_gesendet | Dokument gesendet | auskunft
    dokument_geloescht | Dokument gelöscht | auskunft
    dokument_wiederhergestellt | Dokument wieder da | auskunft
    dokument_unklar | Dokument ist unklar, neues schicken | person
    dokument_ungueltig | Dokument ist ungültig, neues schicken | person
    dokumenttyp_wiederhergestellt | Art von Dokument wieder da | auskunft
    dokumentation | Neue Dokumentation | auskunft | dokumentation
    postfach_eingang | Neue Post im Baustellen-Postfach | person | postfach
    funktionen_bestaetigt | Funktionen einer Person bestätigt | auskunft | stamm
    einsatz_freigabe_angefordert | Freigabe für einen Einsatz gefragt | person | abwesenheiten
    einsatz_freigabe_neu_offen | Freigabe für einen Einsatz wieder offen | person | abwesenheiten
    einsatz_freigabe_freigegeben | Freigabe für einen Einsatz erteilt | auskunft | abwesenheiten
    einsatz_freigabe_abgelehnt | Freigabe für einen Einsatz abgelehnt | auskunft | abwesenheiten
    urlaub_freigabe | Urlaub: Freigabe gefragt | person | urlaubverw
    urlaub_kuerzung | Urlaub gekürzt | auskunft | urlaubverw
    urlaub_uebertrag_verfall_aufgehoben | Alter Urlaub bleibt erhalten | auskunft | urlaubverw
    krank_im_urlaub | Krank im Urlaub | person | abwesenheiten
    antrag_krank | Krankmeldung | absage | abwesenheiten
    krank_aus_durchfuehrung | Krank von der Baustelle gemeldet | absage | abwesenheiten
    krank_aus_durchfuehrung_zurueck | Krankmeldung zurückgenommen | auskunft | abwesenheiten
    krank_tag_gearbeitet | Trotz Krankmeldung gearbeitet | person | antr
    au_eingegangen | AU-Bescheinigung eingegangen | person | abwesenheiten
    buero_pruefung | Bürostunden: bitte ansehen | person | todos
    buero_geprueft | Bürostunden geprüft | auskunft | todos
    ist_nach_abrechnung | Zeit nach der Abrechnung geändert | geld | durchfuehrung
    zeit_meldung_folge | Folge einer Zeitmeldung | auskunft | durchfuehrung
    zeitbefund_gemeldet | Auffälligkeit bei einer Zeit | daten | durchfuehrung
    zeitbefund_abgerechnet | Zeit mit Auffälligkeit abgerechnet | geld | durchfuehrung
    azk_einstellung | Arbeitszeitkonto: Einstellung geändert | auskunft | durchfuehrung
    azk_korrektur | Arbeitszeitkonto: Stunden korrigiert | auskunft | durchfuehrung`,
  "berichte ln": `
    ln_angefordert | Leistungsnachweis angefordert | ln
    ln_akzeptanz_zurueck | Annahme des Leistungsnachweises zurückgenommen | ln
    ln_aktualisieren | Leistungsnachweis aktualisieren | ln
    ln_entkoppelt | Leistungsnachweis ohne Woche | ln
    ln_erwartung_bestaetigt | Erwarteter Leistungsnachweis bestätigt | auskunft
    ln_erwartung_zurueckgenommen | Leistungsnachweis wird nicht mehr erwartet | auskunft
    ln_eskalation | Leistungsnachweis dringend | person
    ln_in_korrektur | Leistungsnachweis in Korrektur | ln
    ln_korrigiert | Leistungsnachweis korrigiert | ln
    ln_kw_geoeffnet | Woche wieder offen | ln
    ln_kw_geschlossen | Woche abgeschlossen | auskunft
    ln_phase | Leistungsnachweis: neuer Stand | auskunft
    ln_sakra_geaendert | Verantwortliche Person vor Ort geändert | auskunft
    ln_unterwegs_reexamen | Nachweis aus der E-Mail neu prüfen | ln
    bericht | Neuer Bericht | auskunft | berichte
    bericht_gelesen | Bericht gelesen | auskunft | berichte
    bericht_anlage_nachgereicht | Anlage zum Bericht nachgereicht | auskunft | berichte`,
  "kraftstoff fuel": `
    beleg_fehlt | Tankbeleg fehlt | person
    kraftstoff_anfrage_revision | Tankanfrage geändert | person
    kraftstoff_belegverlust | Tankbeleg verloren | geld
    kraftstoff_bewegung_storno | Buchung zum Kraftstoff zurückgenommen | auskunft
    kraftstoff_fehlendes_geld | Tankgeld fehlt | person
    kraftstoff_aufrechnung | Tankgeld verrechnet | auskunft
    kraftstoff_rueckzahlung | Tankgeld kommt zurück | geld
    kraftstoff_rueckzahlung_ausnahme | Ausnahme bei der Rückzahlung | geld
    kraftstoff_ueber_schaetzung | Mehr Kraftstoff als geschätzt | geld
    tankbeleg_verloren_gemeldet | Tankbeleg als verloren gemeldet | geld
    tankbeleg_wiederhergestellt | Tankbeleg wieder da | auskunft
    tankbeleg_zuordnung_freigegeben | Tankbeleg richtig zugeordnet | auskunft`,
  "fahrgemeinschaft fahrgemeinschaft": `
    adresse_pruefen | Adresse prüfen | daten
    fahrgemeinschaft_adresse_pruefen | Adresse für die Fahrt prüfen | vortag
    fahrgemeinschaft_vorschlag | Neuer Vorschlag für eine Fahrt | vortag
    fahrgemeinschaft_abgelehnt | Fahrt abgelehnt | vortag
    fahrgemeinschaft_empfang | Fahrt gesehen | auskunft
    fahrgemeinschaft_fahrer_ausgefallen | Fahrer ausgefallen | vortag
    fahrgemeinschaft_fahrer_fehlt | Fahrer fehlt | vortag
    fahrgemeinschaft_fahrzeug_problem | Problem mit dem Fahrzeug der Fahrt | vortag
    fahrgemeinschaft_passagier_offen | Person noch ohne Fahrt | vortag
    fahrgemeinschaft_bestaetigung_aufgehoben | Zusage zur Fahrt aufgehoben | vortag
    fahrgemeinschaft_geaendert | Fahrt geändert | auskunft
    fahrgemeinschaft_storno | Fahrt storniert | auskunft
    fahrgemeinschaft_sonstiges | Problem mit einer Fahrt | vortag
    fahrgemeinschaft_kraftstoff_konflikt | Fahrt und Tankgeld passen nicht zusammen | geld`,
  "fuhrpark fzliste": `
    fz_ohne_uebergabe | Fahrzeug ohne Übergabe | person | fzprotokoll
    fz_versicherung | Kfz-Versicherung läuft ab | ablauf | fzversicherung`,
  "unterkunft unterkunft": `
    unterkunft_zugewiesen | Unterkunft zugewiesen | auskunft
    unterkunft_bedarf_offen | Bett fehlt noch | vortag
    unterkunft_suche_offen | Unterkunft wird gesucht | vortag
    unterkunft_kapazitaet_unzureichend | Zu wenig Betten | vortag
    unterkunft_bett_doppelt | Bett doppelt belegt | vortag
    unterkunft_haus_doppelt | Haus steht doppelt in der Liste | daten
    unterkunft_nachfass | Nachfragen beim Vermieter | person
    unterkunft_belegung_ohne_konto | Bewohner hat kein Konto in der App | daten
    unterkunft_belegung_beendet | Auszug eingetragen | auskunft
    unterkunft_beendet | Unterkunft beendet | auskunft
    unterkunft_zuordnung_beendet | Zuordnung zur Baustelle beendet | auskunft
    unterkunft_zuordnung_geaendert | Zuordnung zur Baustelle geändert | auskunft
    unterkunft_zuordnung_wieder_geoeffnet | Zuordnung zur Baustelle wieder offen | auskunft
    unterkunft_problem_erledigt | Problem in der Unterkunft gelöst | auskunft
    unterkunft_problem_status | Problem in der Unterkunft: neuer Stand | auskunft
    unterkunft_kaution | Kaution der Unterkunft | geld
    unterkunft_leerstand_warnung | Leeres Bett wird bezahlt | geld
    unterkunft_zahlung_klaerung | Zahlung der Unterkunft klären | geld
    unterkunft_austritt_monat_zu | Auszug: Der Monat ist schon abgerechnet | geld
    unterkunft_vertrag_beendet | Mietvertrag beendet | auskunft
    unterkunft_vertrag_storniert | Mietvertrag storniert | auskunft
    unterkunft_vertrag_wieder_geoeffnet | Mietvertrag wieder offen | auskunft`,
  "material material": `
    material_mitgenommen | Material mitgenommen | auskunft
    material_baustelle_entfallen | Baustelle fällt weg: Was wird aus dem Material? | person
    material_nicht_erhalten | Material nicht angekommen | vortag
    material_nicht_erhalten_zurueckgezogen | Material ist doch angekommen | auskunft
    material_offen_nach_austritt | Material fehlt nach dem Austritt | geld
    material_rueckgabe_pruefung | Rückgabe prüfen | person
    material_rueckgabe_abgelehnt | Rückgabe nicht angenommen | person
    material_rueckgabe_wieder_offen | Rückgabe wird noch einmal geprüft | auskunft
    material_storno | Ausgabe von Material storniert | auskunft
    material_uebergabe_abgelehnt | Übergabe abgelehnt | vortag
    material_uebergabe_fehlgeschlagen | Übergabe hat nicht geklappt | vortag
    material_uebergabe_teilweise | Nur ein Teil übergeben | vortag
    material_verbrauch_abweichend | Verbrauch weicht ab | daten
    material_verbrauch_zurueckgenommen | Verbrauch zurückgenommen | auskunft
    material_verlust_ma | Material verloren | geld
    material_verlust_ma_uebernommen | Verlust angenommen | auskunft
    material_verlust_ma_abgelehnt | Verlust nicht angenommen | auskunft
    material_verlust_verschuldet | Verlust: Wer hat die Schuld? | geld
    verlust_nachtraeglich | Verlust später gemeldet | geld
    psa_artikel_wiederhergestellt | Schutzkleidung: Artikel wieder da | auskunft | psakleidung
    psa_bestellung_wiederhergestellt | Schutzkleidung: Bestellung wieder da | auskunft | psakleidung
    psa_lieferung_storniert | Schutzkleidung: Lieferung storniert | person | psakleidung`,
  "qm abweichungen": `
    arbeitsunfall | Meldung zur Sicherheit | sofort | lage
    sicherheitsrisiko | Gefahr für die Sicherheit | sofort | lage
    bautagebuch_behinderung | Behinderung auf der Baustelle | person | projekte
    nichtkonformitaet | Nichtkonformität: neuer Stand | auskunft
    nichtkonformitaet_qm_neu | Neue Nichtkonformität | person
    qm_freigabe | Freigabe durch das QM | auskunft
    qm_nachfass | QM fragt nach | person
    schulung_angekuendigt | Schulung angekündigt | auskunft | schulungen
    schulung_zugewiesen | Schulung zugewiesen | person | schulungen
    schulung_abgesagt | Schulung abgesagt | auskunft | schulungen
    schulung_wiederhergestellt | Schulung wieder da | auskunft | schulungen
    lehre_geschlossen | Lehre abgeschlossen | auskunft
    lehre_wiedergeoeffnet | Lehre wieder offen | person`,
  "projektmanager projekte": `
    machbarkeit_angenommen | Machbarkeit angenommen | auskunft
    projektierung_erinnerung | Projektierung fertig machen | person | projektierung
    mehrleistung_gemeldet | Mehr Arbeit als im Vertrag gemeldet | geld
    mehrleistung_bestaetigt | Mehr Arbeit bestätigt | geld
    auftrag_geaendert | Auftrag geändert | person
    kontrolle | Bitte um einen Kontrollbogen | person
    nachtrag_abrechenbar | Nachtrag kann in die Rechnung | geld`,
  "finanzen finanzen": `
    rechnung_bezahlt | Rechnung bezahlt | auskunft
    rechnung_zugeordnet | Rechnung zugeordnet | auskunft
    rechnung_zuordnung_vorschlag | Rechnung zuordnen | geld
    kosten_wiederhergestellt | Kosten wieder da | auskunft | kosten`,
  "statistiker rentab": `
    statistik_stunden_ohne_ln | Stunden ohne Leistungsnachweis | ln
    statistik_erloes_offen | Umsatz fehlt noch | geld
    statistik_nicht_zugeordnet | Kosten ohne Baustelle | daten | statzuord
    statistik_prognose_rot | Baustelle macht wohl Verlust | geld
    statistik_rot_ohne_entscheidung | Baustelle im Minus, noch keine Entscheidung | geld
    statistik_befund | Auffälligkeit in den Zahlen | daten
    statistik_entscheidung | Entscheidung zu einer Baustelle nötig | geld
    statistik_regeln | Regeln der Statistik geändert | auskunft
    statistik_kosten_zurueck | Kosten zurückgenommen | auskunft
    statistik_zeitraum_geaendert | Zeitraum der Statistik geändert | auskunft
    statistik_zeitraum_zurueck | Zeitraum der Statistik zurückgesetzt | auskunft
    statistik_zuordnungen_entschieden | Kosten zugeordnet | auskunft | statzuord
    statistik_zuordnungen_zurueck | Zuordnung der Kosten zurückgenommen | daten | statzuord`,
  "teamleiter todos": `
    aufgabe_unzureichend | Aufgabe noch nicht gut genug erledigt | person
    aufgabe_wiedergeoeffnet | Aufgabe wieder offen | person
    aufgabe_geprueft | Aufgabe geprüft | auskunft
    aufgabe_pruefung_aufgehoben | Prüfung der Aufgabe aufgehoben | person
    aufgabe_organisation | Hilfe bei einer Aufgabe gefragt | person
    aufgabe_organisation_ok | Hilfe bei einer Aufgabe zugesagt | auskunft
    aufgabe_organisation_zurueckgezogen | Frage nach Hilfe zurückgezogen | auskunft
    ziel_zugewiesen | Neues Ziel | auskunft | ziele
    ziel_bewertet | Ziel bewertet | auskunft | ziele
    ziel_unzureichend | Ziel noch nicht erreicht | person | ziele
    ziel_rueckmeldung | Rückmeldung zu einem Ziel | person | ziele
    erinnerung | Erinnerung | person
    anfrage | Anfrage | person`,
  "chefin lage": `
    entscheidung_geoeffnet | Neue Entscheidung | person
    entscheidung_vertagt | Entscheidung verschoben | auskunft
    entscheidung_abgelehnt | Entscheidung: abgelehnt | auskunft
    entscheidung_geschlossen | Entscheidung getroffen | auskunft
    entscheidung_aufschub_zurueckgenommen | Entscheidung ist wieder fällig | person
    dossier_weitergegeben | Vorgang an dich weitergegeben | person
    dossier_entschieden | Vorgang entschieden | auskunft
    kette_freigabe_noetig | Freigabe für einen Schritt nötig | person`,
  "kommunikation msgs": `
    info | Hinweis einer Abteilung | person
    whatsapp_rueckmeldung | Antwort per WhatsApp | person
    signal_sammlung | Sammelmeldung | auskunft | lage`,
  "administrator datencenter": `
    recht_geaendert | Rechte geändert | auskunft | stamm
    dashboards_zurueckgesetzt | Startseiten zurückgesetzt | auskunft
    backup_erstellt | Sicherung der Daten erstellt | auskunft
    werksreset | Daten der App zurückgesetzt | sofort
    protokolle_geloescht | Alte Protokolle gelöscht | auskunft
    verlauf_richtiggestellt | Eintrag im Verlauf berichtigt | auskunft | verlauf
    woerterbuch_entschieden | Wort im Wörterbuch entschieden | auskunft
    assistent_wache_eingetreten | Der Assistent hat gemeldet, worauf er wartet | person | assistent`,
};
const zerlegt = Object.entries(HAUS).flatMap(([kopf, text]) => { const [haus, vue] = kopf.split(" ");
  return text.trim().split("\n").map((z) => { const [typ, name, klasse, view = vue] = z.split("|").map((x) => x.trim()); return [typ, Object.freeze({ typ, name, haus, view, klasse })]; }); });
/** typ → { typ, name, haus, view, klasse }. */
export const WEITERE = Object.freeze(Object.fromEntries(zerlegt));

/** Le geste d'une vue : ce que la personne fait en ouvrant l'écran. */
export const VIEW_GESTE = Object.freeze({ plan: "Im Wochenplan öffnen", antr: "Antrag öffnen", abwesenheiten: "Abwesenheit öffnen", urlaubverw: "Urlaub öffnen", fuel: "Kraftstoff öffnen", material: "Material öffnen", psakleidung: "Schutzkleidung öffnen", unterkunft: "Unterkunft öffnen",
  fahrgemeinschaft: "Fahrt öffnen", ln: "Leistungsnachweise öffnen", berichte: "Bericht öffnen", tagesbericht: "Tagesbericht öffnen", abweichungen: "Abweichung öffnen", dokumente: "Dokumente öffnen", dokumentation: "Dokumentation öffnen", postfach: "Baustellen-Postfach öffnen",
  projekte: "Projekt öffnen", projektierung: "Projektierung öffnen", unbest: "Offene Bestätigungen öffnen", durchfuehrung: "Durchführung öffnen", msgs: "Mitteilung öffnen", finanzen: "Finanzen öffnen", kosten: "Kosten öffnen", rentab: "Wirtschaftlichkeit öffnen", statzuord: "Kosten zuordnen",
  lage: "Lage öffnen", todos: "Aufgabe öffnen", ziele: "Ziele öffnen", schulungen: "Schulungen öffnen", stamm: "Stammdaten öffnen", datencenter: "Datencenter öffnen", verlauf: "Verlauf öffnen", assistent: "Assistent öffnen", fzliste: "Fahrzeuge öffnen", fzprotokoll: "Übergabe-Protokoll öffnen", fzversicherung: "Kfz-Versicherung öffnen" });

/** Un type que personne n'a nommé : jamais son code. Un résultat (« … entschieden », « … storniert ») est une Auskunft, le reste attend quelqu'un. */
const ERGEBNIS = /(entschieden|genehmigt|freigegeben|geprueft|korrigiert|zurueckgenommen|zurueckgezogen|zurueckgesetzt|wiederhergestellt|erledigt|angenommen|akzeptiert|storniert|beendet|bezahlt|geloescht|geaendert|erstellt)$/;
const FAMILIE = [[/^(fz_|fahrzeug)/, "Meldung zu einem Fahrzeug"], [/^fahrgemeinschaft/, "Meldung zu einer Fahrt"], [/^(kraftstoff|tank)/, "Meldung zum Kraftstoff"], [/^unterkunft/, "Meldung zu einer Unterkunft"], [/^(material|psa)/, "Meldung zum Material"], [/^ln_/, "Meldung zu einem Leistungsnachweis"],
  [/^(antrag|tausch|stellungnahme)/, "Meldung zu einem Antrag"], [/^(schicht|plan|bestaetigung|checkin)/, "Meldung zum Wochenplan"], [/^(dokument|nachweis)/, "Meldung zu einem Dokument"], [/^(aufgabe|ziel)_/, "Meldung zu einer Aufgabe"], [/^(statistik|kosten)/, "Meldung zu den Zahlen"], [/^(rechnung|nachtrag)/, "Meldung zu einer Rechnung"], [/^(nk_|nicht|qm|schulung)/, "Meldung vom QM"]];
export const familienName = (typ) => (FAMILIE.find(([re]) => re.test(String(typ || ""))) || [null, "Meldung"])[1];

// ---- Le Soll de l'Administrator ----------------------------------------------------------------------------------------------------
/** Clé : les délais standard paraissent dans le Regler (onglet « Fristen ») et ceux que l'Administrator y pose valent. AUS : le standard d'ici. */
export const SIGNAL_FRISTEN_SCHALTER = "zwilling:signal_fristen_1223";
/** Dans zwilling_frist (la porte des Fristen, zwilling_frist_setzen) : une classe « signal:<classe> », ou un seul signal « signal:<classe>:<typ> ». */
export const FRIST_ART = "relance";
export const fristElement = (klasse, typ = null) => `signal:${klasse}${typ ? `:${typ}` : ""}`;
/** Les lignes du Regler : ce qui se règle avec UN nombre. « sofort » n'en a pas ; les paliers d'un papier ont déjà leurs lignes (TÜV, Führerschein, Nachweis). */
export const SIGNAL_FRISTEN = Object.freeze(Object.values(KLASSEN).filter((k) => k.regel).map((k) => Object.freeze({ art: FRIST_ART, element: fristElement(k.id), einheit: k.regel.einheit, hier: k.regel.hier, wo: `Störungen: ${k.name}` })));
/** clé, un, plusieurs (« innerhalb von … »), plusieurs (« … nach dem Einsatz »). */
const EINHEIT = { stunden: ["std", "1 Stunde", "Stunden", "Stunden"], werktage: ["wt", "1 Arbeitstag", "Arbeitstagen", "Arbeitstage"], tage: ["tage", "1 Tag", "Tagen", "Tage"] };
const viele = (w) => String(w).replace(".", ",");
function gesetzt(K, typ, liste) {
  const l = (Array.isArray(liste) ? liste : []).filter((f) => f && f.art === FRIST_ART && f.aktiv !== false && (f.portee || "firma") === "firma");
  const f = K.regel && [fristElement(K.id, typ), fristElement(K.id)].map((e) => l.find((x) => x.element === e)).find(Boolean), e = f && EINHEIT[f.einheit], w = f ? Number(f.wert) : NaN;
  if (!e || !(w > 0)) return null;
  if (K.mass.uhr) {   // un jour et une heure : seul le nombre de jours entiers se règle
    if (f.einheit !== "tage" || !Number.isInteger(w)) return null;
    return K.mass.vortag ? { mass: { vortag: w, uhr: K.mass.uhr }, wort: w === 1 ? K.wort : `${w} Tage vorher bis ${K.mass.uhr}:00 Uhr` } : { mass: { tage: w, uhr: K.mass.uhr }, wort: w === 1 ? K.wort : `nach ${w} Tagen bis ${K.mass.uhr}:00 Uhr` };
  }
  return K.mass.abEnde ? { mass: { [e[0]]: w, abEnde: true }, wort: `${w === 1 ? e[1] : `${viele(w)} ${e[3]}`} nach dem Einsatz` } : { mass: { [e[0]]: w }, wort: `innerhalb von ${w === 1 ? e[1] : `${viele(w)} ${e[2]}`}` };
}

/**
 * Ce qu'il faut savoir d'un type de la cloche. `plan` = sa ligne dans signalPlan.js (ou null) ; `liste` = les Fristen réglées (zwilling_fristen_wirksam), ou null.
 * → { klasse, auskunft, mass, wort, standard, grund } ; `klasse` null : le délai du plan vaut (`mass` = plan.frist, `wort` null).
 */
export function einordnung(typ, plan = null, liste = null) {
  const klasse = plan ? PLAN_KLASSE[plan.typ] || (plan.frist ? null : "person") : (Object.prototype.hasOwnProperty.call(WEITERE, typ) ? WEITERE[typ] : { klasse: ERGEBNIS.test(String(typ || "")) ? "auskunft" : "person" }).klasse;
  if (!klasse) return { klasse: null, auskunft: false, mass: plan.frist, wort: null, standard: false, grund: null };
  const K = KLASSEN[klasse], g = gesetzt(K, plan ? plan.typ : typ, liste);
  return { klasse, auskunft: klasse === "auskunft", mass: g ? g.mass : K.mass, wort: g ? g.wort : K.wort, standard: !g, grund: K.grund };
}
