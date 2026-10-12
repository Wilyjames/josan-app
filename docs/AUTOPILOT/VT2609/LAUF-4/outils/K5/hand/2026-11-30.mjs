// 30.11 · les phrases à juger.
export default ({ G, hat }) => {
  const T = "2026-11-30";
  const id = (s, t = T) => `${t}|${s}#v3`;
  const TAUSCH = "le plan du monde (datensatz.json) ne porte pas ce Tausch : l'appliquer changerait deux Schichten du 03.12 (M07 et M14, B06) que l'oracle chiffre. À jouer quand le générateur du monde (lot K3) le portera";

  G("master/0", { fam: "diagnose-akt1", obj: "integritaet", uhr: "17:00", lesen: [["master", "diagnose", "master-auto-pruefungen"]], text: "Diagnose de fin de l'acte 1 (intégrité)" });
  G("master/1", { fam: "nachweis-paket", obj: "B01", uhr: "17:10", lesen: [["master", "datencenter-nachweis-paket", hat("datencenter.nachweis-paket") ? "datencenter.nachweis-paket" : "dcd-r1"]],
    eingabe: { kasten: "VT2609-B01 Frankfurt", von: "2026-11-26", bis: "2026-11-30" }, nach: [id("lnb|ln-zuordnen|B01-M04", "2026-11-28")], werte: [["Nachweis-Paket B01", "vollständig seulement sans lacune ; la lacune nommée"]] });
  G("master/4", { fam: "ansicht-oeffnen", obj: "kosten", uhr: "13:40", lesen: [["master", "kosten", hat("verwaltung-kosten-erfassen") ? "verwaltung-kosten-erfassen" : "josan-band"]], deckt: ["ansicht:kosten"], text: "La vue kosten du menu du Master s'ouvre et rend son écran" });
  G("gf/3", { fam: "bilanz-lesen", obj: "smart", uhr: "16:00", lesen: [["gf", "bilanz", "bilanz-listen-r1"], ["gf", "lage", "lage-r1"]], werte: [["dimensions SMART", "7"]] });
  G("gf/3", { profil: "statistiker", fam: "bilanz-ohne-kompass", obj: "smart", uhr: "16:05", lesen: [["statistiker", "bilanz", "statistiker-bilanz", "sans Kompass"]], text: "Le Kompass n'est visible que de la GF : le Statistiker lit la Bilanz sans lui" });

  G("material/3", { fam: "nachbestell-radar", obj: "bestand", uhr: "08:00", lesen: [["material", "material", "material-nachbestell-radar"]], text: "Nachbestellung : le radar dit quoi recommander" });
  G("material/3", { fam: "vorschlag-nachbestellen-lesen", obj: "bestand", uhr: "08:05", lesen: [["material", "matverfolgung", hat("material-vorschlaege-radar") ? "material-vorschlaege-radar" : "material-nachbestell-radar"]], text: "Le Vorschlag nachbestellen se lit" });
  G("material/3", { fam: "aushang", obj: "rueckgabe", uhr: "08:15", tor: "anschlaegeRepository.erstellen", aufruf: "src/modules/anschlaege/components/SchwarzesBrett.jsx:122",
    eingabe: { titel: "VT2609 · Material-Rückgabe und Nachbestellung", ziel: "alle Mitarbeiter" }, lesen: [["mitarbeiter", "chat", "mitarbeiter-schwarzes-brett"], ["teamleiter", "msgs", "teamleiter-schwarzes-brett"]] });
  G("fuhrpark/8", { fam: "kfz-kosten-lesen", obj: "tag", uhr: "08:10", lesen: [["fuhrpark", "fzkosten", "fuhrpark-kfzkosten-erfassen"]], nach: [id("fuhrpark|kfz-kosten|MA-VT2602-kfz_steuer")], werte: [["Kfz-Steuer du jour", "8 positions, chacune avec sa Baustelle"]] });
  G("kraftstoff/9", { fam: "belege-erinnern", obj: "3-tage", uhr: "09:30", tor: "kraftstoffRepository.erinnern", aufruf: "src/modules/kraftstoff/components/LeitstandBelege.jsx:225",
    eingabe: { wer: "les Mitarbeiter dont un Tankbeleg manque depuis plus de trois jours" }, lesen: [["mitarbeiter", "antr", "mitarbeiter-kraftstoff-beleg"], ["kraftstoff", "fuel", "kraftstoff-erinnern"]] });
  G("fahrgemeinschaft/2", { profil: "mitarbeiter", M: "M12", fam: "fg-problem-melden", obj: "B04", uhr: "05:20", tor: "App.setMsgs", torOrt: "src/legacy/App.jsx:1928", eingabe: { fahrgemeinschaft: "B04 06:00, Fahrer M13", text: "VT2609 · Problem" },
    lesen: [["fahrgemeinschaft", "fahrgemeinschaft", "fg.reiter-probleme"]], nach: [id("fahrgemeinschaft|fg-bestaetigen|B04-M13")], text: "M12 signale un problème sur sa Fahrgemeinschaft" });
  G("statistiker/8", { fam: "kfz-zuordnung-lesen", obj: "vague", uhr: "11:30", lesen: [["statistiker", "statzuord", "statistiker-vorschlag-entscheiden"], ["gf", "finanzen", "chefin-kosten-zuordnung"]],
    nach: [id("fuhrpark|kfz-kosten|MA-VT2602-kfz_steuer"), id("statistiker|kosten-zuordnen|B03-1")], text: "Le Statistiker affecte les Kfz-Kosten le jour même, dans une vague séparée, après qu'ils existent" });
  G("lnb/0", { fam: "abschnitt1-stand", obj: "7-ln", uhr: "16:00", lesen: [["lnb", "ln-postfach", "lnp-r2"], ["lnb", "ln-postfach", "lnp-r7"]], werte: [["LN de l'Abschnitt 1", "7 : korrekt, digital, fehlt, falsch zugeordnet"]] });
  G("lnb/0", { fam: "klaerung-fragen", obj: "abschnitt1", uhr: "16:15", tor: "klaerungRepository.fragen", aufruf: "src/modules/ln/components/LnManagementView.jsx:740",
    eingabe: { an: "einsatzleiter", frage: "LN fehlt pour un Kasten de l'Abschnitt 1" }, lesen: [["einsatzleiter", "durchfuehrung", "einsatzleiter-durch-klaerung-ln"]], nach: [id("lnb|abschnitt1-stand|7-ln")] });
  G("mitarbeiter/16", { M: "M14", fam: "tausch-antworten", obj: "M07-M14", uhr: "07:00", tor: "sonstigeAntraegeRepository.tauschKollegeAntwort", aufruf: "src/modules/antraege/components/MaSonstigeAntraege.jsx:311",
    eingabe: { antrag: "Tausch M07 contre M14, 03.12", antwort: "angenommen" }, lesen: [["mitarbeiter", "antr", "mitarbeiter-tausch"], ["einsatzleiter", "antr", "einsatzleiter-antr-urlaub-voir"]], nach: [id("mitarbeiter|tausch-beantragen|M07-M14", "2026-11-27")], text: "M14 accepte le Tausch demandé par M07" });
  G("mitarbeiter/16", { profil: "teamleiter", fam: "tausch-genehmigen", obj: "M07-M14", uhr: "09:00", tor: "sonstigeAntraegeRepository.antragBearbeiten", aufruf: "src/modules/antraege/components/SonstigeAntraegeBereich.jsx:80",
    eingabe: { antrag: "Tausch M07 contre M14, 03.12", status: "genehmigt" }, lesen: [["mitarbeiter", "antr", "mitarbeiter-tausch"]], nach: [id("mitarbeiter|tausch-antworten|M07-M14")], banc: TAUSCH, ecran: TAUSCH, text: "Le Tausch est accepté" });
  G("mitarbeiter/16", { profil: "teamleiter", fam: "tausch-umsetzen", obj: "M07-M14", uhr: "09:05", tor: "sonstigeAntraegeRepository.tauschUmsetzen",
    eingabe: { antrag: "Tausch M07 contre M14, 03.12" }, lesen: [["einsatzleiter", "plan", "wochenplan.zeile"], ["fahrgemeinschaft", "fahrgemeinschaft", "fg.vorschlag"], ["lohn", "lohnauto", "lohn-monat-ouvrir"]], nach: [id("teamleiter|tausch-genehmigen|M07-M14")], banc: TAUSCH, ecran: TAUSCH,
    text: "Le premier anneau de Tausch bouge Plan, Bestätigung, FG, Fuel, Durchführung, LN et Lohn" });
  G("mitarbeiter/18", { M: "M10", fam: "au-nachreichen", obj: "M10", uhr: "08:00", tor: "AbwesenheitenView.setAntraege", torOrt: "src/modules/abwesenheit/components/AbwesenheitenView.jsx:335",
    eingabe: { antrag: "Krankmeldung M10 du 27.11", datei: "VT2609-AU-M10.pdf" }, lesen: [["einsatzleiter", "antr", "einsatzleiter-antr-au-fehlt", "geschlossen"], ["verwaltung", "antr", "verwaltung-abwesenheit-telefonisch"]],
    nach: [id("mitarbeiter|abwesenheit-krank|M10", "2026-11-27")], notiz: "AU nachreichen écrit la pièce (saveFile) puis la liste des absences par setAntraege, sans porte du Gate Sweep. Le chemin relevé est celui de l'écran Abwesenheiten.",
    text: "Au J+3, M10 téléverse son AU : le palier « ERINNERT · 3 TAGE » s'éteint et le dossier se ferme" });
  G("mitarbeiter/19", { profil: "einsatzleiter", fam: "kontrolle-vorbereiten", obj: "B01", uhr: "15:00", tor: "dokumentAblage.nachfuehren", aufruf: "src/modules/phasec/PhaseCSchirme.jsx:489",
    eingabe: { baustelle: "VT2609-B01 Frankfurt", einsatzzeitraum: "ab 2026-12-01" }, lesen: [["mitarbeiter", "kontrolle-vorbereiten", "kontrolle-vorbereiten-r1"], ["mitarbeiter", "kontrolle-vorbereiten", "kontrolle-vorbereiten-r2"]],
    notiz: "Le relevé (G1) donne le droit dateien à l'Einsatzleitung et non au Mitarbeiter pour ce bouton.", text: "La Baustellenkontrolle se prépare la veille de son Einsatzzeitraum, une par chantier" });
};
