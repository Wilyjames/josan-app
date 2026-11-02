// 28.11 · les phrases à juger.
export default ({ G, hat }) => {
  const T = "2026-11-28";
  const id = (s, t = T) => `${t}|${s}#v3`;
  const RUECK = "le monde VT2609 ne rend aucun Material avant le 07.12 (a19 à a24, rendus du 07.12 au 09.12) : une Rückgabe le 28.11 changerait ce qui est consommé, donc le coût de 5 950 € de l'oracle. Elle est jouée aux dates du monde (lot K6)";

  G("master/0", { fam: "verbunden-dossier", obj: "fakten", uhr: "08:00", lesen: [["master", "assistent", "assistent.antwort"], ["master", "lage", "dossier.tor"]], text: "« Verbunden » : l'Assistant lie deux faits de modules différents et ouvre le dossier de décision" });
  const ANS = { datencenter: "dcd-r1", ueberwachung: "chefin-ueberwachung", monat: "chefin-monat-schliessen", finanzen: "statistiker-finanzen-rechnung", rentab: "chefin-rentab-defizit", defizit: "chefin-rentab-defizit", plan: "wochenplan.zeile", quartal: "josan-band" };
  let m = 0;
  for (const [v, a] of Object.entries(ANS)) {
    G("master/4", { fam: "ansicht-oeffnen", obj: v, uhr: `13:${String(30 + m++).padStart(2, "0")}`, lesen: [["master", v, hat(a) ? a : "josan-band"]], deckt: [`ansicht:${v}`],
      werte: [[`vue ${v}`, "rendue, jamais « Wird geladen » ni vide"]], text: `La vue ${v} du menu du Master s'ouvre et rend son écran` });
  }

  G("einsatzleiter/17", { fam: "assistent-delegation", obj: "woche", uhr: "09:00", tor: "planungRepository.writeWeekZusammengefuehrt", aufruf: "src/modules/assistent/components/AssistentFrage.jsx:438",
    eingabe: { befehl: "schlage die Woche vor", zustimmung: "ja", angenommen: "les seuls Kästen que le plan du monde porte déjà" }, lesen: [["einsatzleiter", "assistent-befehl", "befehl-r1"], ["einsatzleiter", "plan", "wochenplan.zeile"]],
    notiz: "Une proposition hors du monde écrirait une Schicht que l'oracle ignore : seules celles qui égalent le plan du monde reçoivent le oui.", text: "Une délégation à l'Assistant : il exécute après un oui, le Kasten existe ensuite" });
  G("einsatzleiter/18", { fam: "adresse-im-pfad", obj: "kasten", uhr: "09:10", lesen: [["einsatzleiter", "navigation", "nav-r1"], ["einsatzleiter", "navigation", "faden-r1"]], banc: "le rechargement de la page et l'adresse sont des gestes du navigateur" });
  G("einsatzleiter/19", { fam: "link-kopieren", obj: "kasten", uhr: "09:15", lesen: [["einsatzleiter", "navigation", "nav.link-kopieren"]], banc: "le presse-papiers est un geste du navigateur" });
  G("einsatzleiter/19", { profil: "mitarbeiter", M: "M01", fam: "link-fremd-oeffnen", obj: "kasten", uhr: "09:20", lesen: [["mitarbeiter", "navigation", "nav-r2"]], refus: "le profil Mitarbeiter n'a pas le droit du Wochenplan : le lien profond est refusé proprement et nomme son motif",
    nach: [id("einsatzleiter|link-kopieren|kasten")], banc: "l'ouverture d'un lien dans un autre profil est un geste du navigateur ; le banc juge le droit seulement", text: "Le lien ouvert sous un profil sans droit est refusé avec son motif" });
  G("einsatzleiter/20", { fam: "import-vorschau", obj: "regeln-463-466", uhr: "09:30", lesen: [["einsatzleiter", "import-vorschau", "iv-r1"], ["einsatzleiter", "import-vorschau", "iv-r2"], ["einsatzleiter", "import-vorschau", "iv-r3"]],
    eingabe: { datei: "DISPO-LAUF3-REGELN-463-466.xlsx", schreiben: false }, text: "Import-Vorschau du classeur des règles 463 à 466, en lecture seule" });
  G("einsatzleiter/21", { fam: "import-kw49", obj: "73-zeilen", uhr: "09:45", tor: "planungRepository.writeIndex", aufruf: "src/legacy/App.jsx:2883",
    eingabe: { datei: "DISPO-LAUF3-KW49.xlsx", woche: "30.11. bis 06.12.2026", zeilen: 73, quelle: "tiré du monde par scripts/dispo/lauf3-woche-klasseur.mjs" }, werte: [["lignes de plan", "73"]],
    lesen: [["einsatzleiter", "plan", "wochenplan.zeile"], ["lohn", "lohnauto", "lm-volet-zeit"], ["lnb", "lnw-vorbereitung", "lnw-vorbereitung-r1"]],
    notiz: "dispoSchreiben (App.jsx:2816) pose d'abord une sauvegarde par sSet sans porte, puis persistAll : writeIndex, puis writeWeek semaine par semaine.", nach: [id("einsatzleiter|import-vorschau|regeln-463-466")] });

  G("material/5", { profil: "mitarbeiter", M: "M05", fam: "rueckgabe-voll", obj: "a03", uhr: "18:30", tor: "materialRepository.rueckgabeEinreichen", aufruf: "src/modules/material/components/MaterialMaBereich.jsx:524",
    eingabe: { artikel: "VT2609 Warnmittel", menge: 1, foto: "VT2609-Rueckgabe.jpg" }, lesen: [["material", "matverfolgung", "material-rueckgabe-freigeben"]], banc: RUECK, ecran: RUECK, text: "Rückgabe complète" });
  G("material/5", { profil: "mitarbeiter", M: "M01", fam: "rueckgabe-teil", obj: "a13", uhr: "18:35", tor: "materialRepository.rueckgabeEinreichen", aufruf: "src/modules/material/components/MaterialMaBereich.jsx:524",
    eingabe: { artikel: "VT2609 Signalmittel", menge: 1, von: 2, foto: "VT2609-Rueckgabe.jpg" }, lesen: [["material", "matverfolgung", "material-rueckgabe-freigeben"]], banc: RUECK, ecran: RUECK, text: "Teilrückgabe" });
  G("material/5", { fam: "rueckgabe-ablehnen", obj: "ohne-foto", uhr: "18:40", tor: "materialRepository.rueckgabeEntscheiden", aufruf: "src/modules/material/components/MaterialVerfolgung.jsx:589",
    eingabe: { status: "abgelehnt", grund: "Foto fehlt" }, lesen: [["material", "matverfolgung", "material-rueckgabe-ablehnen"]], banc: RUECK, ecran: RUECK, text: "Refus d'une Rückgabe sans photo" });
  G("material/5", { fam: "vorschlag-rueckgabe-faellig", obj: "radar", uhr: "08:00", lesen: [["material", "material", "material-rueckgabe-radar"]], text: "Le Vorschlag rueckgabe_faellig se lit au Rückgabe-Radar" });

  G("kraftstoff/10", { fam: "konto-schuld-lesen", obj: "nr1", uhr: "09:20", lesen: [["kraftstoff", "fuel", "kraftstoff-tankbeleg-pruefen", "50"], ["lohn", "lohnauto", "lohn-abzuege-kraftstoff-storno"]], nach: [id("kraftstoff|beleg-pruefen|nr1")],
    werte: [["Kraftstoff-Konto M03 (nr 1)", "Schuld 50,00 €"]], notiz: "La dette de nr 6 naît le 29.11, jour du contrôle de son Beleg dans le monde ; la retenue se propose le lendemain du contrôle (kalender.js).", text: "Beleg inférieur : la dette va au Kraftstoff-Konto, jamais une Rückzahlung (décision n°7)" });
  G("kraftstoff/11", { fam: "pruefung-differenz-lesen", obj: "nr1", uhr: "09:15", lesen: [["kraftstoff", "fuel", "kraftstoff-tankbeleg-pruefen", "50"]], nach: [id("kraftstoff|beleg-pruefen|nr1")] });
  G("kraftstoff/12", { fam: "lohnabzug-bereit-lesen", obj: "M03", uhr: "09:30", lesen: [["kraftstoff", "fuel", "kraftstoff-lohnabzug-vorschlagen"], ["lohn", "lohnauto", "lohn-abzuege-kraftstoff-storno"]], nach: [id("kraftstoff|konto-schuld-lesen|nr1")],
    notiz: "La proposition elle-même est jouée le 29.11 (2026-11-29|kraftstoff|lohnabzug-vorschlagen|M03#v3), au jour où le banc la joue (kalender.js : le lendemain du contrôle)." });

  G("fahrgemeinschaft/5", { profil: "mitarbeiter", M: "M15", fam: "fg-problem-melden", obj: "B06", uhr: "05:20", tor: "App.setMsgs", torOrt: "src/legacy/App.jsx:1928", eingabe: { fahrgemeinschaft: "B06 06:00, Fahrer M14", text: "VT2609 · Problem" },
    lesen: [["fahrgemeinschaft", "fahrgemeinschaft", "fg.reiter-probleme"]], nach: [id("fahrgemeinschaft|fg-bestaetigen|B06-M14")], text: "M15 signale un problème sur sa Fahrgemeinschaft" });

  G("lnb/0", { fam: "ln-zuordnen", obj: "B01-M04", uhr: "08:30", tor: "dokumentAblage.zuordnen", aufruf: "src/modules/ln/components/LnPostfach.jsx:355",
    eingabe: { dokument: "LN B01 26.11 signé", baustelle: "VT2609-B01 Frankfurt", tri: ["Tag", "Woche", "Monat", "Jahr"] }, lesen: [["lnb", "ln-postfach", "lnp-r1"], ["lnb", "postfach", "bau-postfach-ln"]],
    nach: [id("mitarbeiter|ln-bauueberwacher-unterschrift|B01-M04", "2026-11-27")] });
  G("lnb/1", { fam: "ln-geplant-senden", obj: "B05", uhr: "08:45", tor: "dokumentAblage.versenden", aufruf: "src/modules/phasec/PhaseCSchirme.jsx:614",
    eingabe: { dokument: "LN B05 Abschnitt 1", zeilenGeplant: true, empfaenger: "DB InfraGO" }, werte: [["Envoi", "averti, pas refusé ; le message dit quoi faire"]], lesen: [["lnb", "lnw-bearbeiten", "lnwb-r1"]], text: "Un LN dont des lignes portent « geplant » s'envoie avec un avertissement qui dit quoi faire" });
  G("projektmanager/0", { fam: "machbarkeit-pruefen", obj: "auftrag", uhr: "09:00", lesen: [["projektmanager", "machbarkeit", "mb-r1"], ["projektmanager", "machbarkeit", "mb-r2"]], eingabe: { auftrag: "un Auftrag d'un des sept Kunden, avant l'acte 2" } });

  G("mitarbeiter/18", { M: "M11", fam: "krank-ohne-au", obj: "M11", uhr: "05:50", tor: "abwesenheitTor.erfassen", aufruf: "src/legacy/App.jsx:19223", eingabe: { typ: "krank", ohneAu: true }, lesen: [["einsatzleiter", "antr", "einsatzleiter-antr-au-fehlt"]],
    banc: "le monde VT2609 ne porte aucune absence de M11 le 28.11 (sa Krankmeldung est celle du 01.12, avec AU) : la jouer écrirait une absence que l'oracle ignore. Le cas « sans AU » est joué par M10 le 27.11", ecran: "même motif qu'au banc", text: "Troisième Krankmeldung sans AU (M11)" });
  G("mitarbeiter/18", { M: "M03", fam: "chat-lesen", obj: "M03", uhr: "07:20", lesen: [["mitarbeiter", "chat", "mitarbeiter-chat-schicht"]], nach: [id("mitarbeiter|chat-gruppe|M03-B01")], text: "Chat de groupe et privé, pièce jointe, édition et suppression sous 30 min (gestes de la famille chat du jour)" });
  G("mitarbeiter/20", { M: "M05", fam: "rueckgabe-kette", obj: "a03", uhr: "18:45", tor: "materialRepository.rueckgabeEinreichen", aufruf: "src/modules/material/components/MaterialMaBereich.jsx:524",
    eingabe: { artikel: "VT2609 Warnmittel", menge: 1 }, lesen: [["mitarbeiter", "material", "material-ma-rueckgabe-einreichen"]], banc: RUECK, ecran: RUECK });
};
