// 27.11 · les phrases à juger. La Schicht de référence de T1 est celle de M04, B01, 26.11 06:00-12:00.
export default ({ G, P }) => {
  const T = "2026-11-27";
  const id = (s, t = T) => `${t}|${s}#v3`;
  const REF = "2026-11-26";

  G("master/0", { fam: "assistent-zahlen", obj: "10-fragen", uhr: "07:20", lesen: [["master", "assistent", "assistent.kennzahl"], ["master", "assistent", "assistent.antwort"]],
    eingabe: { fragen: ["Lohn de B03", "qui peut travailler demain", "Tankbelege de plus de trois jours", "LN ouverts", "lits libres", "Schichten unbestätigt", "Material bei Mitarbeitern", "Fahrzeuge zugeordnet", "Kosten B04", "Krankmeldungen offen"] },
    text: "Dix questions dont la réponse est un nombre ; chaque nombre égale celui de l'écran et de l'oracle" });
  G("master/1", { fam: "assistent-vorlesen", obj: "antwort", uhr: "07:40", lesen: [["master", "assistent", "assistent.vorlesen"], ["master", "assistent", "assistent.antwort"]], banc: "la voix (lecture et dictée) est un service du navigateur ; le banc lit la réponse écrite seulement" });

  G("gf/3", { fam: "aushang-veroeffentlichen", obj: "brett", uhr: "08:00", tor: "anschlaegeRepository.erstellen", aufruf: "src/modules/anschlaege/components/SchwarzesBrett.jsx:122",
    eingabe: { titel: "VT2609 · Sicherheitshinweis Dezember", ziel: "alle Mitarbeiter", anhang: "VT2609-Aushang.pdf", gelesenVerstanden: true },
    lesen: [["mitarbeiter", "chat", "mitarbeiter-schwarzes-brett", "ungelesen"], ["teamleiter", "msgs", "teamleiter-schwarzes-brett"]], text: "Le Schwarzes Brett publie un Aushang (cible, pièce jointe), gelesen & verstanden demandé" });
  G("gf/4", { fam: "aushang-lesungen-lesen", obj: "brett", uhr: "17:00", lesen: [["gf", "msgs", "pm-aushang-veroeffentlichen"], ["mitarbeiter", "chat", "mitarbeiter-schwarzes-brett"]], nach: [id("gf|aushang-veroeffentlichen|brett")], text: "« gelesen & verstanden » se compte" });
  G("gf/5", { fam: "vorschuss-motiv-lesen", obj: "M04", uhr: "09:35", lesen: [["gf", "antr", "chefin-vorschuss", "genehmigt"], ["mitarbeiter", "antr", "mitarbeiter-vorschuss", "genehmigt"]], nach: [id("gf|vorschuss-entscheiden|M04")],
    notiz: "La décision elle-même est le geste 2026-11-27|gf|vorschuss-entscheiden|M04#v3 ; ici son motif relu chez la GF et chez M04." });

  G("einsatzleiter/18", { fam: "nachweis-panel-lesen", obj: "M04", uhr: "07:00", lesen: [["einsatzleiter", "nachweis-panel", "nw-r1"], ["einsatzleiter", "zeiterfassung", "U-ZE-01"]], nach: [id("einsatzleiter|durchfuehrung-feststellen|M04-B01-0600", REF)],
    werte: [["Ist M04 26.11", "06:00-12:00"]], text: "Le Nachweis-Panel de la Schicht de référence rend les mêmes heures que la Zeiterfassung" });
  G("einsatzleiter/19", { fam: "tag-duplizieren", obj: "B03", uhr: "07:15", tor: "planungRepository.writeWeekZusammengefuehrt", aufruf: "src/legacy/App.jsx:8319",
    eingabe: { baustelle: "VT2609-B03 Karlsruhe", von: "2026-11-27", nach: "2026-11-28", kopiert: ["Mitarbeiter", "Ansprechpartner", "Name", "A-Nummer", "Material"], nichtKopiert: ["Ist", "Durchführung", "Bestätigung"] },
    werte: [["Heures du jour copié", "vides"]], lesen: [["einsatzleiter", "plan", "wochenplan.zeile"], ["mitarbeiter", "plan", "mitarbeiter-schicht-bestaetigen"]],
    notiz: "La copie ne porte que ce que le plan du monde porte déjà le 28.11 sur B03 ; le vécu n'est pas copié." });
  G("einsatzleiter/20", { fam: "kasten-material-aendern", obj: "B03-atws", uhr: "07:25", tor: "planungRepository.writeWeekZusammengefuehrt", aufruf: "src/legacy/App.jsx:9532",
    eingabe: { baustelle: "VT2609-B03 Karlsruhe", artikel: "VT2609 ATWS-Set", menge: 1, box: "Box 2", status: ["Aufbau", "Vorhaltung"] },
    lesen: [["einsatzleiter", "plan", "einsatzleiter-plan-material-auto"], ["lnb", "lnw-vorbereitung", "lnw-vorbereitung-r1"]] });
  G("einsatzleiter/21", { fam: "schicht-zusatz", obj: "B01-M04", uhr: "07:35", tor: "planungRepository.writeWeekZusammengefuehrt", aufruf: "src/modules/einsatzsteuerung/components/SchichtDetail.jsx:462",
    eingabe: { schicht: "B01 27.11", artDerArbeit: "Gleisbau", betra: "BETRA-VT2609-01", sipla: "SiPla-01", interneNr: "VT2609-INT-01" }, lesen: [["einsatzleiter", "schicht-detail", "sd-r2"], ["lnb", "lnw-vorbereitung", "lnw-vorbereitung-r1"]] });
  G("einsatzleiter/22", { fam: "checkliste-neu-rechnen", obj: "B03", uhr: "07:45", lesen: [["einsatzleiter", "baustellen-checkliste", "baustellen-checkliste-r1"], ["einsatzleiter", "akte", "akte-r5"]],
    nach: [id("einsatzleiter|kasten-material-aendern|B03-atws")], eingabe: { anr: "la A-Nummer de B03" }, text: "La Checkliste est recalculée depuis le plan modifié, une par A-Nummer" });

  G("lohn/11", { fam: "oktober-gesperrt", obj: "buero", uhr: "08:00", tor: "bueroRepository.eintragen", aufruf: "src/modules/lohn/components/BueroTab.jsx:370",
    eingabe: { mitarbeiter: "M01", datum: "2026-10-30", von: "08:00", bis: "12:00" }, refus: "le mois d'octobre est clos : la saisie est refusée et le motif nommé", kontrollen: ["CLOSED MONTH"],
    lesen: [["lohn", "lohnauto", "lohn-abschluss-oeffnen"]], text: "Octobre est déjà clos : une saisie d'octobre est refusée avec son motif" });
  G("lohn/12", { fam: "buero-kalender-lesen", obj: "november", uhr: "08:15", lesen: [["lohn", "buero-kalender", "U-BK-02"], ["lohn", "buero-kalender", "U-BK-03"]], eingabe: { monat: "2026-11" },
    text: "Le Büro-Kalender est prérempli par la règle du contrat ; on ne coche que les exceptions" });

  G("verwaltung/0", { fam: "radar-lesen", obj: "M12-M06", uhr: "07:30", lesen: [["verwaltung", "dokumente", "verwaltung-radare-dokumente"]], werte: [["M12", "J-7 le 29.11."], ["M06", "expire le 02.12."]] });
  G("verwaltung/1", { fam: "pruefungsschein-lesen", obj: "funktionen", uhr: "07:40", lesen: [["verwaltung", "pflichten-deckung", "pfl-r1"], ["verwaltung", "dokumente", "verwaltung-radare-dokumente"]] });
  G("verwaltung/2", { fam: "pflichten-deckung-lesen", obj: "luecke", uhr: "07:50", lesen: [["verwaltung", "pflichten-deckung", "pfl-r2"], ["verwaltung", "pflichten-deckung", "pfl-r3"]] });

  G("kraftstoff/4", { profil: "mitarbeiter", M: "M14", fam: "anfrage-entwurf", obj: "nr32", uhr: "06:50", lesen: [["mitarbeiter", "antr", "mitarbeiter-kraftstoff-anfrage"]], eingabe: { nr: 32, entwurf: true, schliessen: "l'app fermée puis rouverte" },
    werte: [["brouillon nr 32", "toujours là, jamais envoyé"]], banc: "fermer et rouvrir l'app est un geste du navigateur (stockage local)", text: "Le brouillon de l'Anfrage nr 32 de M14 survit à la fermeture de l'app et n'est jamais envoyé" });
  G("kraftstoff/4", { profil: "mitarbeiter", M: "M14", fam: "anfrage-wiederholt", obj: "nr20", uhr: "06:55", tor: "kraftstoffRepository.einreichen", aufruf: "src/modules/kraftstoff/components/KraftstoffAnfrage.jsx:377",
    eingabe: { wiederholung: "même clientRequestId que l'Anfrage nr 20 du 26.11" }, werte: [["Anfragen nr 20", "1"]], kontrollen: ["IDEMPOTENCE", "DOUBLE CLICK"], lesen: [["kraftstoff", "fuel", "kraftstoff-annehmen"]],
    nach: [id("mitarbeiter|kraftstoff-anfrage|nr20", REF)], text: "L'Anfrage rejouée avec le même clientRequestId ne crée rien de plus" });
  G("kraftstoff/4", { fam: "beleg-mehrere-dateien", obj: "nr20", uhr: "19:50", lesen: [["kraftstoff", "fuel", "kraftstoff-tankbeleg-pruefen"]], nach: [id("mitarbeiter|tankbeleg-einreichen|nr20")], text: "Le Tankbeleg nr 20 arrive avec plusieurs fichiers, tous lisibles au Leitstand" });
  G("kraftstoff/4", { fam: "anfrage-adresse-ungueltig", obj: "nr28", uhr: "08:00", lesen: [["kraftstoff", "fuel", "kraftstoff-ablehnen"]], banc: "le monde date l'Anfrage nr 28 du 02.12 : son refus « adresse invalide » est joué ce jour-là (2026-12-02|kraftstoff|anfrage-ablehnen|nr28#v3)", ecran: "même motif qu'au banc", text: "Le refus « adresse invalide » (nr 28)" });

  G("unterkunft/0", { fam: "uebersicht-lesen", obj: "4-haeuser", uhr: "08:00", lesen: [["unterkunft", "unterkunft-uebersicht", "uu-r1"], ["unterkunft", "unterkunft-haeuser", "uh-r1"]], werte: [["Logements", "4"], ["Lits occupés au J0", "10"]] });
  G("unterkunft/1", { fam: "entfernung-berechnen", obj: "U01-B02", uhr: "08:15", tor: "distanzRepository.setzen", eingabe: { von: "VT2609-U01 Mannheim", nach: "VT2609-B02 Mannheim" },
    lesen: [["unterkunft", "unterkunft-haeuser", "uh-r1"], ["fahrgemeinschaft", "fahrgemeinschaft", "fg-analyse"]], text: "« Entfernung berechnen » enregistre le relevé de distance" });
  G("fahrgemeinschaft/0", { fam: "startpunkt-lesen", obj: "erste-fahrten", uhr: "05:20", lesen: [["fahrgemeinschaft", "fahrgemeinschaft", "fg.vorschlag"], ["mitarbeiter", "heute", "mitarbeiter-fahrgemeinschaft"]], text: "Premières Fahrten : Startpunkt = Unterkunft quand un lit est actif, seul le Treffpunkt reste après confirmation" });
  G("fahrgemeinschaft/4", { profil: "mitarbeiter", M: "M15", fam: "fg-problem-melden", obj: "B06", uhr: "12:40", tor: "App.setMsgs", torOrt: "src/legacy/App.jsx:1928", eingabe: { fahrgemeinschaft: "B06 13:00, Fahrer M14", text: "VT2609 · Problem" },
    lesen: [["fahrgemeinschaft", "fahrgemeinschaft", "fg.reiter-probleme"]], nach: [id("fahrgemeinschaft|fg-bestaetigen|B06-M14")], text: "M15 signale un problème sur sa Fahrgemeinschaft" });
  G("fahrgemeinschaft/5", { fam: "startpunkt-unterkunft-lesen", obj: "adressen", uhr: "05:25", lesen: [["fahrgemeinschaft", "fahrgemeinschaft", "fg.vorschlag"], ["fahrgemeinschaft", "fahrgemeinschaft", "fg-analyse"]] });

  G("lnb/0", { fam: "lnw-vorbereitung-lesen", obj: "B01-M04", uhr: "08:00", lesen: [["lnb", "lnw-vorbereitung", "lnw-vorbereitung-r1"], ["lnb", "lnw-vorbereitung", "lnw-vorbereitung-r4"]], nach: [id("einsatzleiter|durchfuehrung-feststellen|M04-B01-0600", REF)], werte: [["heures", "06:00-12:00"]] });
  G("lnb/1", { fam: "lnw-bearbeiten", obj: "B01-M04", uhr: "08:20", tor: "dokumentAblage.korrigieren", aufruf: "src/modules/phasec/PhaseCSchirme.jsx:626",
    eingabe: { lnw: "B01 26.11", feld: "Bemerkung", wert: "VT2609 · Korrektur vor Versand" }, lesen: [["lnb", "lnw-bearbeiten", "lnwb-r1"]], nach: [id("lnb|lnw-vorbereitung-lesen|B01-M04")] });
  G("lnb/2", { fam: "bemerkung-lesen", obj: "B03", uhr: "08:30", lesen: [["lnb", "lnw-vorbereitung", "lnw-vorbereitung-r2"]], nach: [id("einsatzleiter|kasten-material-aendern|B03-atws")] });
  G("lnb/3", { fam: "baustelle-waehlen", obj: "B01", uhr: "07:55", lesen: [["lnb", "lnw-vorbereitung", "lnw-vorbereitung-r3"]], eingabe: { baustelle: "VT2609-B01 Frankfurt" } });

  G("projektmanager/0", { fam: "soll-lesen", obj: "7-projekte", uhr: "08:00", lesen: [["projektmanager", "projekte", "pm-projekt-bearbeiten"], ["statistiker", "projekte", "statistiker-projekte-lecture"]], werte: [["Projekte", "7"]] });
  G("projektmanager/0", { fam: "leistungszeitraum-setzen", obj: "B01", uhr: "08:20", tor: "projekteRepository.aendern", aufruf: "src/modules/projekte/components/ProjekteBereich.jsx:280",
    eingabe: { projekt: "VT2609-B01 Frankfurt", leistungszeitraum: "2026-11-26 bis 2026-12-09" }, lesen: [["statistiker", "rentab", "statistiker-rentab-analysieren"], ["projektmanager", "rentab", "pm-rentabilitaet"]] });
  G("projektmanager/0", { fam: "katalog-preis", obj: "B01", uhr: "08:30", tor: "projekteRepository.katalogSetzen", aufruf: "src/modules/projekte/components/ProjekteBereich.jsx:629",
    eingabe: { projekt: "VT2609-B01 Frankfurt", erloes: 34400 }, werte: [["Erlös B01", "34.400,00 €"]], lesen: [["projektmanager", "projekte", "pm-projekt-bearbeiten"], ["statistiker", "rentab", "statistiker-rentab-analysieren"]] });
  G("projektmanager/0", { fam: "abweichungen-lesen", obj: "7-projekte", uhr: "08:40", lesen: [["projektmanager", "rentab", "pm-rentabilitaet"]] });

  G("mitarbeiter/24", { M: "M06", fam: "krank-ohne-au", obj: "M06", uhr: "05:50", tor: "abwesenheitTor.erfassen", aufruf: "src/legacy/App.jsx:19223", eingabe: { typ: "krank", ohneAu: true },
    lesen: [["einsatzleiter", "antr", "einsatzleiter-antr-au-fehlt"]], banc: "le monde VT2609 ne porte aucune absence de M06 le 27.11 (sa Krankmeldung est celle du 30.11, avec AU) : la jouer écrirait une absence que l'oracle ignore. Le cas « sans AU » est joué par M10 aujourd'hui (T5 ①)", ecran: "même motif qu'au banc", text: "Deuxième Krankmeldung sans AU (M06)" });
  G("mitarbeiter/24", { M: "M04", fam: "vorschuss-lesen", obj: "M04-M07", uhr: "06:50", lesen: [["mitarbeiter", "antr", "mitarbeiter-vorschuss", "beantragt"]], nach: [id("mitarbeiter|vorschuss-antrag|M04"), id("mitarbeiter|vorschuss-antrag|M07")], text: "Les Vorschüsse de M04 et M07 sont demandés (gestes de la famille Vorschuss)" });
  G("mitarbeiter/24", { M: "M07", fam: "antrag-sonstiges", obj: "M07", uhr: "06:55", tor: "abwesenheitTor.erfassen", aufruf: "src/legacy/App.jsx:19223", eingabe: { typ: "sonstiges", titel: "Arbeitsbescheinigung" }, lesen: [["mitarbeiter", "antr", "mitarbeiter-sonstige"], ["teamleiter", "antr", "teamleiter-antrag-urlaub"]] });
  G("mitarbeiter/24", { M: "M07", fam: "tausch-beantragen", obj: "M07-M14", uhr: "07:00", tor: "sonstigeAntraegeRepository.antragStellen", aufruf: "src/modules/antraege/components/MaSonstigeAntraege.jsx:176",
    eingabe: { typ: "tausch", kollege: "M14", schicht: "2026-12-03 B06 13:00-19:00 (175 SA W)", gegen: "2026-12-03 B06 22:00-06:00 (275 MO LF)" }, lesen: [["mitarbeiter", "antr", "mitarbeiter-tausch-antwort"], ["einsatzleiter", "antr", "einsatzleiter-antr-urlaub-voir"]], text: "M07 demande un Tausch avec M14 (premier anneau ouvert)" });
  G("mitarbeiter/26", { M: "M04", fam: "ln-lesen-unterschreiben", obj: "B01-M04", uhr: "18:30", tor: "dokumentAblage.unterschreiben", aufruf: "src/components/MaDokument.jsx:380",
    eingabe: { dokument: "LN B01 26.11 (Schicht de référence)", zone: "SAKRA", zoom: "largeur de la feuille" }, lesen: [["mitarbeiter", "sakra-mappe", "sm-r3"], ["lnb", "ln-postfach", "lnp-r8"], ["einsatzleiter", "dokument-ansicht", "dokument-ansicht-r19"]],
    nach: [id("lnb|lnw-bearbeiten|B01-M04")], text: "La Sakra (M04) lit le LN en pleine taille depuis sa Mappe, puis le signe" });
  G("mitarbeiter/27", { M: "M03", fam: "tankbeleg-lesen", obj: "nr1", uhr: "19:40", lesen: [["mitarbeiter", "antr", "mitarbeiter-kraftstoff-beleg"], ["kraftstoff", "fuel", "kraftstoff-tankbeleg-pruefen", "250"]], nach: [id("mitarbeiter|tankbeleg-einreichen|nr1")] });
  G("mitarbeiter/28", { M: "M10", fam: "au-fehlt-lesen", obj: "M10", uhr: "08:40", lesen: [["einsatzleiter", "antr", "einsatzleiter-antr-au-fehlt", "AU fehlt"], ["mitarbeiter", "antr", "mitarbeiter-krank"]], nach: [id("gf|abwesenheit-entscheiden|krank-M10")] });
  P(id("mitarbeiter|abwesenheit-krank|M10"), { eingabe: { typ: "krank", von: "2026-11-27", bis: "2026-11-27", grund: "Krankmeldung, AU folgt", ohneAu: true }, text: "M10 envoie sa Krankmeldung SANS AU (27.11.)" });
  G("mitarbeiter/29", { M: "M04", fam: "vorschuss-antrag-lesen", obj: "M04", uhr: "06:45", lesen: [["mitarbeiter", "antr", "mitarbeiter-vorschuss", "200"], ["gf", "antr", "chefin-vorschuss", "beantragt"]], nach: [id("mitarbeiter|vorschuss-antrag|M04")] });
  G("mitarbeiter/30", { M: "M04", fam: "telefon-scroll", obj: "M04", uhr: "20:00", lesen: [["mitarbeiter", "heute", "ma-tabbar"], ["mitarbeiter", "sakra-mappe", "sm-r1"]], banc: "le défilement du doigt et l'overscroll sont des gestes du navigateur sur téléphone", text: "Téléphone : le doigt défile partout, aucun corps ne retient le doigt (défauts du 507)" });
  G("mitarbeiter/31", { M: "M04", profil: "mitarbeiter", fam: "ln-bauueberwacher-unterschrift", obj: "B01-M04", uhr: "18:35", tor: "dokumentAblage.unterschreiben", aufruf: "src/components/MaDokument.jsx:380",
    eingabe: { dokument: "LN B01 26.11 (Schicht de référence)", zone: "Bauüberwacher", geraet: "le téléphone de M04" }, lesen: [["mitarbeiter", "ma-dokument", "mad-r1"], ["lnb", "ln-postfach", "lnp-r8"]], nach: [id("mitarbeiter|ln-lesen-unterschreiben|B01-M04")], text: "Sur le LN de la Schicht de référence, le Bauüberwacher signe à son tour sur l'appareil" });
  G("mitarbeiter/39", { M: "M06", fam: "ma-tab-lesen", obj: "zeit", uhr: "20:20", lesen: [["mitarbeiter", "zeit", "ma-tabbar"]], deckt: ["ma-tab:zeit"] });
};
