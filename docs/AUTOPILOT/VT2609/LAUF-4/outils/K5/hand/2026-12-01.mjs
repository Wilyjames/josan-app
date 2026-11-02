// 01.12 · les phrases à juger. Le mois change : décembre commence.
export default ({ G, P }) => {
  const T = "2026-12-01";
  const id = (s, t = T) => `${t}|${s}#v3`;

  // T14 ③ : le droit kraftstoff retiré en session vivante, puis rendu
  G("gf/5", { fam: "recht-entziehen", obj: "kraftstoff", uhr: "07:10", tor: "App.setStammdaten", torOrt: "src/legacy/App.jsx:17971", eingabe: { profil: "kraftstoff", bereich: "fuel", schreiben: false }, lesen: [["gf", "stamm", "chefin-schreibrechte"]], text: "La GF retire le droit d'écriture kraftstoff pendant que le Leitstand est ouvert" });
  G("gf/5", { profil: "kraftstoff", fam: "annehmen-ohne-recht", obj: "nr26", uhr: "07:15", tor: "kraftstoffRepository.annehmen", aufruf: "src/modules/kraftstoff/hooks.js:195", eingabe: { anfrage: "nr 26", betragFreigegeben: 300 },
    refus: "le droit kraftstoff est retiré : l'Annehmen est refusé sans rechargement, avec son motif", kontrollen: ["LIVE RIGHT REMOVED"], lesen: [["kraftstoff", "fuel", "kraftstoff-annehmen", "offen"]], nach: [id("gf|recht-entziehen|kraftstoff")] });
  G("gf/5", { fam: "recht-zurueckgeben", obj: "kraftstoff", uhr: "07:20", tor: "App.setStammdaten", torOrt: "src/legacy/App.jsx:17971", eingabe: { profil: "kraftstoff", bereich: "fuel", schreiben: true }, lesen: [["gf", "stamm", "chefin-schreibrechte"]], nach: [id("kraftstoff|annehmen-ohne-recht|nr26")], text: "Le droit est rendu" });
  G("gf/6", { profil: "kraftstoff", fam: "annehmen-wieder-erlaubt", obj: "nr26", uhr: "07:40", lesen: [["kraftstoff", "fuel", "kraftstoff-annehmen", "freigegeben"]], nach: [id("gf|recht-zurueckgeben|kraftstoff"), id("kraftstoff|anfrage-annehmen|nr26")],
    notiz: "La même action, rejouée après le droit rendu, est le geste 2026-12-01|kraftstoff|anfrage-annehmen|nr26#v3 ; elle passe.", text: "Le droit rendu, la même action passe" });

  G("teamleiter/0", { fam: "aufgabe-blockiert", obj: "material-rueckgaben", uhr: "08:00", tor: "koordinationRepository.todoStatus", aufruf: "src/modules/koordination/components/TeamleiterBereich.jsx:667", eingabe: { aufgabe: "Material-Rückgaben klären", status: "blockiert" }, lesen: [["teamleiter", "ueberwachung", "teamleiter-ueberwachung-zugewiesen", "blockiert"], ["gf", "ueberwachung", "chefin-ueberwachung"]] });
  G("teamleiter/0", { fam: "organisation-zuruecknehmen", obj: "einsatzleiter", uhr: "08:10", tor: "koordinationRepository.todoOrganisationZurueckziehen", aufruf: "src/modules/koordination/components/TeamleiterBereich.jsx:1452", eingabe: { aufgabe: "keine kritische Schicht unbestätigt" }, lesen: [["einsatzleiter", "todos", "einsatzleiter-todos-meine-aufgaben"]], nach: [id("teamleiter|organisation-akzeptieren|einsatzleiter", "2026-11-26")] });
  G("teamleiter/0", { fam: "pruefung-aufheben", obj: "einsatzleiter", uhr: "08:20", tor: "koordinationRepository.todoPruefungAufheben", aufruf: "src/modules/koordination/components/TeamleiterBereich.jsx:645", eingabe: { aufgabe: "keine kritische Schicht unbestätigt" }, lesen: [["teamleiter", "todosall", "teamleiter-aufgabe-pruefung-aufheben"]], nach: [id("teamleiter|organisation-zuruecknehmen|einsatzleiter")] });

  G("einsatzleiter/11", { fam: "krank-entscheiden", obj: "M14", uhr: "08:20", tor: "abwesenheitTor.entscheiden", aufruf: "src/legacy/App.jsx:12914", eingabe: { antrag: "Krankmeldung M14 01.12", status: "genehmigt" },
    lesen: [["einsatzleiter", "antr", "einsatzleiter-antr-krank-decider", "genehmigt"], ["mitarbeiter", "antr", "mitarbeiter-krank"]], nach: [id("mitarbeiter|abwesenheit-krank|M14")] });
  P(id("gf|abwesenheit-entscheiden|krank-M14"), { tor: null, torOrt: null, aufruf: null, kontrollen: [], deckt: ["ansicht:abwesenheiten"], nach: [id("einsatzleiter|krank-entscheiden|M14")],
    lesen: [{ profil: "gf", schirm: "antr", anker: "einsatzleiter-antr-krank-decider", zustand: "genehmigt" }],
    notiz: "Le 01.12, c'est l'Einsatzleitung qui tranche la Krankmeldung de M14 (T5 ⑤) ; la GF relit la décision.", text: "La GF relit la décision de l'Einsatzleitung sur la Krankmeldung de M14" });
  G("einsatzleiter/12", { fam: "ersatz-vorschlagen", obj: "krank", uhr: "08:30", lesen: [["einsatzleiter", "plan", "planung.vorschlag"]],
    banc: "aucune Schicht n'est libérée le 01.12 : le monde ne place pas de Schicht sur M05, M07, M11, M14 ni M15 ce jour-là ; le remplaçant n'a rien à remplacer", ecran: "même motif qu'au banc" });

  G("lohn/0", { fam: "pruefassistent-lesen", obj: "tankgeld", uhr: "10:00", lesen: [["lohn", "lohnauto", "lohn-pruefassistent"]], nach: [id("mitarbeiter|tankgeld-mehrtaegig|M04")] });
  G("verwaltung/3", { fam: "dokument-anfordern", obj: "M06", uhr: "08:00", tor: "verwaltungRepository.dokumentAblaufMelden", eingabe: { mitarbeiter: "M06", dokument: "le document qui expire le 02.12" },
    lesen: [["verwaltung", "dokumente", "verwaltung-radare-dokumente", "nicht planbar"], ["einsatzleiter", "plan", "einsatzleiter-plan-equipe-affecter"]], text: "Document de M06 : nicht planbar, Dokument anfordern" });
  G("verwaltung/3", { fam: "au-m10-lesen", obj: "M10", uhr: "08:10", lesen: [["verwaltung", "antr", "verwaltung-abwesenheit-telefonisch", "geschlossen"]], nach: [id("mitarbeiter|au-nachreichen|M10", "2026-11-30")] });

  G("fuhrpark/13", { fam: "panne-schaetzen", obj: "N-VT2606", uhr: "08:30", tor: "fuhrparkRepository.panneStatusSetzen", aufruf: "src/modules/fuhrpark/components/FuhrparkBereich.jsx:1614", eingabe: { fahrzeug: "N-VT 2606", status: "geschätzt", kosten: 2200, werkstatt: "Werkstatt Nürnberg" },
    werte: [["Panne N-VT 2606", "geschätzt 2.200,00 €"]], lesen: [["fuhrpark", "fzereignis", "fuhrpark-panne-schaetzen"]], nach: [id("fuhrpark|ereignis|N-VT2606-panne")] });
  G("fuhrpark/13", { fam: "panne-an-leitung", obj: "N-VT2606", uhr: "09:00", tor: "fuhrparkRepository.panneStatusSetzen", aufruf: "src/modules/fuhrpark/components/FuhrparkBereich.jsx:1614", eingabe: { fahrzeug: "N-VT 2606", status: "an_leitung" },
    lesen: [["gf", "fzereignis", "fuhrpark-panne-leitung"]], nach: [id("fuhrpark|panne-schaetzen|N-VT2606")], text: "La Rechnung de la panne part à la Leitung" });
  G("fuhrpark/14", { fam: "panne-stufen-lesen", obj: "N-VT2606", uhr: "09:10", lesen: [["fuhrpark", "fzereignis", "fuhrpark-panne-schaetzen"], ["gf", "fzereignis", "fuhrpark-panne-leitung"]], nach: [id("fuhrpark|panne-an-leitung|N-VT2606")],
    notiz: "Le quatrième état (erledigt) suit la réparation, que le monde date du 04.12 (Kfz-Kosten 2 200 €)." });

  G("unterkunft/0", { fam: "entscheidung-lesen", obj: "B02", uhr: "09:00", lesen: [["unterkunft", "unterkunft-entscheidung", "ue-r1"]], werte: [["seuils", "150 € et 2 jours, 400 € et 5 jours"], ["temps de volant", "pas compté comme un coût"]] });
  G("unterkunft/0", { fam: "entscheidung-festhalten", obj: "B02", uhr: "09:10", tor: "unterkunftEntscheidungRepository.entscheidungFesthalten", aufruf: "src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:358", eingabe: { baustelle: "VT2609-B02 Mannheim", unterkunft: "VT2609-U01 Mannheim" },
    lesen: [["unterkunft", "unterkunft-entscheidung", "ue-r2"], ["kraftstoff", "fuel", "kraftstoff-annehmen"]], nach: [id("unterkunft|entscheidung-lesen|B02")] });
  G("unterkunft/1", { fam: "vertrag-lesen", obj: "U01-dezember", uhr: "09:20", lesen: [["unterkunft", "unterkunft-uebersicht", "uu-r1"]], nach: [id("unterkunft|entscheidung-festhalten|B02")],
    notiz: "Le contrat de décembre est déjà au monde (§2 bis) : en poser un second doublerait le coût de 6 500 € de l'oracle. On relit le contrat du monde, proposé en premier avec son prix et sa source." });
  G("unterkunft/2", { profil: "einsatzleiter", fam: "bett-doppelt", obj: "U01", uhr: "09:30", tor: "unterkunftRepository.belegen", aufruf: "src/modules/unterkunft/components/UnterkunftHaeuser.jsx:238", eingabe: { unterkunft: "VT2609-U01 Mannheim", bett: "un lit déjà occupé au J0", mitarbeiter: "M10" },
    refus: "le lit est déjà occupé : l'app avertit et n'écrit rien en silence", lesen: [["unterkunft", "unterkunft", "unterkunft-einquartieren"]] });
  G("unterkunft/3", { fam: "waechter-lesen", obj: "entscheidung", uhr: "06:00", lesen: [["unterkunft", "unterkunft-entscheidung", "ue-r1"]], banc: "le Wächter tourne en arrière-plan du navigateur ; le banc appelle sa règle, pas sa minuterie" });

  G("qm/0", { fam: "abweichung-empfangen", obj: "M08", uhr: "19:30", lesen: [["qm", "qm-uebersicht", "qm-ue-r6"], ["qm", "nk-register", "nk-r1"], ["qm", "postfach", "teamleiter-postfach"]], nach: [id("mitarbeiter|abweichung-melden|M08")] });

  G("mitarbeiter/19", { M: "M05", fam: "krank-und-checkin", obj: "M05", uhr: "07:00", tor: "sonstigeAntraegeRepository.checkinBuchen", aufruf: "src/modules/antraege/components/MaSonstigeAntraege.jsx:45", eingabe: { tag: T, notiz: "pointe alors qu'il est krank" },
    werte: [["Klärung", "AH ouverte"]], lesen: [["einsatzleiter", "durchfuehrung", "einsatzleiter-durch-klaerung-lohn"]], nach: [id("mitarbeiter|abwesenheit-krank|M05")], text: "Krank et pointage : M05 pointe malgré sa Krankmeldung, une Klärung AH s'ouvre" });
  G("mitarbeiter/19", { profil: "einsatzleiter", fam: "schicht-bei-up", obj: "M03", uhr: "07:50", tor: "planungRepository.writeWeekZusammengefuehrt", aufruf: "src/legacy/App.jsx:9532", eingabe: { mitarbeiter: "M03", datum: T, baustelle: "VT2609-B01 Frankfurt", von: "06:00", bis: "12:00" },
    refus: "M03 est en Sicherheitsunterweisung ce jour : le plan refuse et nomme le motif", lesen: [["einsatzleiter", "plan", "einsatzleiter-plan-equipe-affecter"]], nach: [id("verwaltung|schulung-speichern|M03")] });
  G("mitarbeiter/19", { M: "M09", fam: "tausch-beantragen", obj: "M09", uhr: "07:40", tor: "sonstigeAntraegeRepository.antragStellen", aufruf: "src/modules/antraege/components/MaSonstigeAntraege.jsx:176", eingabe: { typ: "tausch", schicht: "2026-12-04 B02 13:00-19:00 (175 SA W)", kollege: "offen" },
    lesen: [["mitarbeiter", "antr", "mitarbeiter-tausch"], ["einsatzleiter", "antr", "einsatzleiter-antr-urlaub-voir"]] });
  G("mitarbeiter/19", { M: "M09", fam: "unterkunft-problem", obj: "M09", uhr: "20:00", tor: "unterkunft/repository.unterkunftProblemMelden", torOrt: "src/legacy/App.jsx:19606", eingabe: { text: "VT2609 · Heizung im Zimmer" }, lesen: [["unterkunft", "msgs", "unterkunft-msgs"]] });
  G("mitarbeiter/19", { M: "M10", fam: "baustellen-problem", obj: "M10", uhr: "14:00", tor: "App.setMsgs", torOrt: "src/legacy/App.jsx:1928", eingabe: { baustelle: "VT2609-B03 Karlsruhe", text: "VT2609 · Zufahrt gesperrt" }, lesen: [["einsatzleiter", "msgs", "einsatzleiter-msgs-envoyer"]] });
  G("mitarbeiter/19", { M: "M10", fam: "notfall-112", obj: "M10", uhr: "14:10", tor: "App.setMsgs", torOrt: "src/legacy/App.jsx:20571", eingabe: { notfall: "112 (test, l'appel n'est pas composé)" }, lesen: [["einsatzleiter", "cockpit", "einsatzleiter-cockpit-accueil"]], banc: "l'appel 112 est un lien téléphonique du navigateur" });
  G("mitarbeiter/19", { M: "M10", fam: "standort-senden", obj: "M10", uhr: "14:15", tor: "App.setMsgs", torOrt: "src/legacy/App.jsx:1928", eingabe: { standort: "position GPS" }, lesen: [["einsatzleiter", "msgs", "einsatzleiter-msgs-envoyer"]], banc: "la position est un service du navigateur" });
  G("mitarbeiter/19", { M: "M10", fam: "gps-fehlt", obj: "M10", uhr: "14:20", lesen: [["mitarbeiter", "heute", "mitarbeiter-notfall"]], refus: "GPS indisponible : l'app le dit au lieu d'envoyer une position vide", banc: "la géolocalisation est un service du navigateur" });

  G("mitarbeiter/20", { M: "M04", fam: "tankgeld-mehrtaegig", obj: "M04", uhr: "06:20", lesen: [["mitarbeiter", "kraftstoff-anfrage-motiv", "kfa-r2"], ["unterkunft", "unterkunft-entscheidung", "ue-r1"]],
    eingabe: { tage: "plusieurs jours de la semaine", montant: "le montant de la semaine, tiré du Wochenplan" }, notiz: "La demande n'est pas envoyée : le monde ne porte aucune Anfrage sur plusieurs jours le 01.12 (nr 7, 11, 26 sont d'un jour) ; l'alerte se lit avant l'envoi.",
    text: "Une demande de Tankgeld sur plusieurs jours : l'app le signale d'elle-même avec le montant de la semaine" });
  G("mitarbeiter/21", { M: "M15", fam: "urlaubskonto-lesen", obj: "M15", uhr: "18:00", lesen: [["mitarbeiter", "stunden", "mitarbeiter-stunden"], ["verwaltung", "urlaubverw", "verwaltung-urlaubskonto-bearbeiten"]], nach: [id("gf|abwesenheit-entscheiden|urlaub-M15", "2026-11-30")], text: "Urlaub, UP et Schulung demandés et décidés ; l'Urlaubskonto de M15 bouge du même nombre de jours" });
  G("mitarbeiter/22", { M: "M08", fam: "abweichung-melden", obj: "M08", uhr: "19:00", tor: "nichtkonformitaetenRepository.erfassen", eingabe: { titel: "VT2609 · Absperrung unvollständig", ort: "VT2609-B03 Karlsruhe", wann: T },
    lesen: [["mitarbeiter", "ma-abweichung", "ma-abw-r4"], ["qm", "qm-uebersicht", "qm-ue-r6"]] });
  G("mitarbeiter/22", { M: "M09", fam: "abweichung-fremd-lesen", obj: "M09", uhr: "19:10", lesen: [["mitarbeiter", "ma-abweichung", "ma-abw-r1", "nur eigene"]], nach: [id("mitarbeiter|abweichung-melden|M08")], text: "Un autre Mitarbeiter ne voit que ses propres signalements, jamais celui de M08" });
};
