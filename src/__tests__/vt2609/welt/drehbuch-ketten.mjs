// ============================================================
//  VT2609 · LES QUATORZE CHAÎNES TRANSVERSALES DU LAUF 3 (08.10.2026)
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md §6.
//
//  UNE CHAÎNE EST UNE SUITE DE GESTES SOUS PLUSIEURS PROFILS OÙ UN MÊME FAIT
//  TRAVERSE LES MODULES, et où chaque maillon se relit chez le suivant. Ce
//  fichier ne calcule rien et n'invente aucun fait : il RANGE les maillons du
//  §6 du concept, maillon par maillon, chacun sous son profil et au jour où
//  son objet existe (concept §5, colonne « premier jour possible »).
//
//  POURQUOI UN FICHIER À PART. drehbuch.mjs range le MOUVEMENT du sol et la
//  couche vivante du cahier ; les chaînes sont une troisième lecture, celle de
//  la transversalité, et elles doivent se relire d'un bloc pour qu'un maillon
//  manquant se voie. Les mêler aux autres les aurait rendues illisibles.
//
//  CHAQUE MAILLON PORTE :
//    kette    T1 à T14, le nom de la chaîne ;
//    maillon  son rang dans la chaîne, à partir de 1 ;
//    tag      le jour où son objet existe ;
//    profil   le profil qui pousse la porte ;
//    anker    l'ancre attendue à l'écran, quand la fonction en a une ;
//    deckt    les identifiants d'éléments de l'app que ce maillon joue
//             (docs/AUTOPILOT/VT2609/APP-STRUKTUR-LAUF-3.json, forme art:id) ;
//    glocke   le profil chez qui la cloche de ce maillon doit arriver, quand
//             le maillon en sonne une (clause 477, APP-STRUKTUR §4 point 5).
//
//  LES JOURS SONT CEUX DE LA FENÊTRE DU 26.11 AU 09.12.2026 et se lisent dans
//  le sol (periode, phasen) : rien n'est écrit en dur qu'une fenêtre neuve ne
//  pourrait pas déplacer, sauf la PLACE RELATIVE d'un maillon dans son acte,
//  qui est le propos même de la chaîne.
// ============================================================

/**
 * Rend les quatorze chaînes sur la fenêtre du sol.
 * @param {object} periode  DATENSATZ.periode
 * @param {Array}  phasen   DATENSATZ.phasen
 * @param {Array}  zusatz   des maillons écrits ailleurs (les ajouts du §4 qui
 *   appartiennent à une chaîne, comme l'import Excel dans T2) : ils entrent
 *   dans la NUMÉROTATION de leur chaîne, sinon deux écrivains donneraient deux
 *   rangs au même fait.
 */
export function kettenBauen(periode, phasen, zusatz = []) {
  const A1 = phasen.find((p) => p.id === "A1");
  const A2 = phasen.find((p) => p.id === "A2");
  const A3 = phasen.find((p) => p.id === "A3");
  const j = (iso, n) => { const d = new Date(`${iso}T00:00:00`); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  // Les repères de la fenêtre, tous dérivés du sol.
  const J1 = A1.von;              // 26.11 — le premier jour
  const J2 = j(A1.von, 1);        // 27.11
  const J3 = j(A1.von, 2);        // 28.11
  const J4 = j(A1.von, 3);        // 29.11 — le dimanche de l'acte 1 (SZ 50 %)
  const J5 = A1.bis;              // 30.11 — fin de l'acte 1
  const J6 = A2.von;              // 01.12 — premier jour de l'acte 2
  const J7 = j(A2.von, 1);        // 02.12
  const J8 = j(A2.von, 2);        // 03.12 — le Monatsabschluss November
  const J9 = j(A2.von, 3);        // 04.12
  const J10 = A2.bis;             // 05.12 — fin de l'acte 2
  const J11 = A3.von;             // 06.12 — premier jour de l'acte 3
  const J12 = j(A3.von, 1);       // 07.12
  const J13 = j(A3.von, 2);       // 08.12
  const J14 = periode.bis;        // 09.12 — le dernier jour

  // ============================================================
  //  08.10.2026 (jour 1 et soir) — DIX-SEPT MAILLONS QUITTENT LE 26.11, ET
  //  CHACUN DIT POURQUOI.
  //
  //  CE QUI A ÉTÉ MESURÉ. Le 26.11 portait 161 gestes contre 85 au dimanche
  //  29.11 : 75 de mouvement du sol et de couche vivante (qui appartiennent au
  //  jour et ne se déplacent pas), 50 de couverture (déjà équilibrés par
  //  drehbuch-abdeckung.mjs) et 36 maillons de chaîne. Le reliquat est donc là,
  //  et c'est ici qu'il se range.
  //
  //  LA RÈGLE DU DÉPLACEMENT, EN DEUX LOIS QU'AUCUN MOTIF NE PASSE OUTRE :
  //   ① l'ORDRE DU TEMPS d'une chaîne tient (le rang d'un maillon suit le
  //      temps, voir `rangeNachZeit` ; un maillon ne passe jamais après son
  //      successeur) ;
  //   ② AUCUN objet ne se joue avant le jour où il existe (concept §5).
  //
  //  QUATRE DES DIX-SEPT NE SONT PAS UN ALLÈGEMENT MAIS UNE CORRECTION, et
  //  c'est écrit maillon par maillon, là où le maillon vit : les Kfz-Kosten de
  //  T10 ② et ③ se jouaient un jour où le sol n'en pose aucun (loi ②) ; la
  //  Kontrolle de T7 ⑥ se préparait « la veille » d'un Einsatzzeitraum dont la
  //  veille est le J0, hors de la fenêtre jouée ; et le Startpunkt de T9 ⑦
  //  contredisait la prose du cahier, qui datait le même fait du 27.11.
  //
  //  CE QUI NE BOUGE PAS, ET POURQUOI. T1 ① à ⑤ (la Schicht de référence du
  //  lauf : posée, confirmée, pointée, constatée, relue à la Zeiterfassung le
  //  jour même), T2 ① et ② (le plan de la semaine se pose le premier jour),
  //  T3 ① à ③ (la demande de carburant part d'une Schicht confirmée DU JOUR, et
  //  son Beleg tombe le 27), T4 ① et ② (le sol pose sept Ausgaben de matériel
  //  le 26.11), T10 ① (la Zuordnung du véhicule doit tenir avant la première
  //  Fahrgemeinschaft du 26.11, que le sol pose), T11 ① à ③ (le premier Digest,
  //  les vingt Ziele et le premier Bericht), T12 ① à ③ (le briefing de
  //  l'Assistant est le premier écran du premier jour).
  // ============================================================
  const K = [];
  /** Ajoute un maillon. Le rang N'EST PAS celui de l'écriture : il se calcule
   *  à la fin, dans l'ordre du TEMPS (voir `rangeNachZeit` plus bas). */
  const m = (kette, tag, profil, text, o = {}) => {
    K.push({ kette, tag, profil, text,
      ...(o.anker ? { anker: o.anker } : {}),
      ...(o.deckt ? { deckt: o.deckt } : {}),
      ...(o.glocke ? { glocke: o.glocke } : {}) });
  };

  // ----------------------------------------------------------
  //  T1 · UNE SCHICHT, UN CHIFFRE, HUIT ÉCRANS
  //  Ce qu'on mesure au bout : les heures et le nom « abgerechnet als »
  //  identiques sur chaque écran ; le paquet « vollständig » seulement sans
  //  lacune (concept §6 et §7, première ligne du tableau des lecteurs).
  // ----------------------------------------------------------
  m("T1", J1, "einsatzleiter", "T1 ① La Schicht de référence du lauf est posée dans le Wochenplan en lignes (B01, la ligne de la Baustelle, Früh et Tag sur la même ligne) ; son « abgerechnet als » est laissé VIDE, donc il vaut « wie gemeldet »", { anker: "wochenplan.zeile", deckt: ["schirm-p5:schicht-detail", "klausel:374", "klausel:375", "klausel:242", "klausel:406", "klausel:411", "klausel:422", "klausel:424", "klausel:469", "klausel:348", "klausel:404", "klausel:400", "klausel:401", "klausel:402"], glocke: "mitarbeiter" });
  m("T1", J1, "mitarbeiter", "T1 ② Le Mitarbeiter de la Schicht de référence la CONFIRME depuis son onglet Plan ; la cloche lui est bien arrivée (et non au gemeldet, clause 241 ①)", { anker: "mitarbeiter-schicht-bestaetigen", deckt: ["ma-tab:plan", "klausel:241", "klausel:376", "klausel:436"] });
  m("T1", J1, "mitarbeiter", "T1 ③ Check-in unterwegs, Check-in vor Ort, puis Feierabend sur la même Schicht ; l'heure réelle se lit à la minute", { anker: "mitarbeiter-ist-zeit", deckt: ["ma-tab:heute"] });
  m("T1", J1, "einsatzleiter", "T1 ④ L'Einsatzleitung CONSTATE la Durchführung de la Schicht de référence à l'heure de fin", { anker: ["df-volet", "df-volet-board"], deckt: ["ansicht:durchfuehrung"] });
  m("T1", J1, "einsatzleiter", "T1 ⑤ La Zeiterfassung rend le Soll, l'Ist et leur écart pour la même Schicht ; une Klärung s'ouvre sur l'écart et se nomme", { anker: ["ze-schirm", "ze-gitter", "ze-klaerung"], deckt: ["schirm-p5:zeiterfassung", "klausel:226"] });
  m("T1", J2, "einsatzleiter", "T1 ⑥ Le Nachweis-Panel de la Schicht rend les mêmes heures que la Zeiterfassung, au centime et à la minute", { anker: ["nw-kasten", "nw-team-tbl"], deckt: ["schirm-p5:nachweis-panel"] });
  m("T1", J2, "lnb", "T1 ⑦ La LNW-Vorbereitung prend le DERNIER état modifié, dit sa source et sa date, et rend les mêmes heures", { anker: "lnw-vorbereitung", deckt: ["schirm-p5:lnw-vorbereitung", "klausel:410", "klausel:452", "klausel:263", "klausel:237", "klausel:230", "klausel:229", "klausel:313", "klausel:314", "klausel:257", "klausel:233", "klausel:238", "klausel:239", "klausel:467"] });
  m("T1", J2, "lnb", "T1 ⑧ Le LNW se corrige à la main avant l'envoi (LNW bearbeiten), et la correction se date", { anker: "lnw-bearbeiten", deckt: ["schirm-p5:lnw-bearbeiten"] });
  m("T1", J2, "mitarbeiter", "T1 ⑨ La Sakra de la Schicht lit le Leistungsnachweis en PLEINE TAILLE (zoom à la largeur de la feuille, rotation proposée) depuis sa Mappe, PUIS le signe dans l'app ; la zone à signer se montre sur la feuille originale de Wilfrid", { anker: "sakra-mappe", deckt: ["schirm-p5:sakra-mappe", "klausel:475", "klausel:448", "klausel:449", "klausel:450", "klausel:451", "klausel:260", "klausel:337", "klausel:393"], glocke: "lnb" });
  m("T1", J3, "lnb", "T1 ⑩ Le LN signé arrive au Leistungsnachweis-Postfach, s'y trie (jour, semaine, mois, année) et reçoit sa Zuordnung à sa Baustelle", { anker: "ln-postfach", deckt: ["schirm-p5:ln-postfach", "klausel:266"] });
  m("T1", J5, "master", "T1 ⑪ Le Nachweis-Paket du Kasten se monte au Datencenter après ses signatures ; il n'est « vollständig » que sans lacune, et la lacune se NOMME", { anker: ["datencenter.nachweis-paket", "datencenter.nachweis-paket.stand", "datencenter.nachweis-paket.offen"], deckt: ["schirm-p5:datencenter-nachweis-paket", "klausel:267"] });
  m("T1", J8, "lohn", "T1 ⑫ Le Lohn-Monat November rend les mêmes heures pour la même Schicht (détail `tr.lm-det`), et le nom qu'il paie est l'« abgerechnet als »", { anker: ["lm-volet-zeit"], deckt: ["ansicht:lohnmonat", "klausel:222"] });
  m("T1", J8, "statistiker", "T1 ⑬ La Statistik rend les mêmes heures et le même coût de main d'œuvre pour la même Baustelle", { anker: "statistik.kosten", deckt: ["ansicht:statkosten"] });
  m("T1", J13, "lnb", "T1 ⑭ La Rechnung de la Baustelle de référence porte le Leistungszeitraum qui contient la Schicht, et son montant se retrouve au DATEV", { anker: "lnb-rechnung", deckt: ["ansicht:ln"] });

  // ----------------------------------------------------------
  //  T2 · LE PLAN QUI SE CORRIGE
  //  Au bout : rien ne se ressaisit — LNW, Checkliste et Kontrolle suivent le
  //  plan ; la cascade dit ce qu'elle efface (clause 435).
  // ----------------------------------------------------------
  m("T2", J1, "einsatzleiter", "T2 ① « Woche vorschlagen » au Planungsassistent : il rend un PLAN (et non une liste) dans son panneau unique à trois onglets, chaque proposition avec sa raison en phrase de métier ; le panneau garde une hauteur normale et défile à l'intérieur ; il s'ouvre REPLIÉ, tous les jours fermés", { anker: ["planung.panel", "planung.woche-vorschlagen", "planung.reiter"], deckt: ["klausel:306", "klausel:332", "klausel:437", "klausel:459", "klausel:490"] });
  m("T2", J1, "einsatzleiter", "T2 ② Le brouillon de semaine est ACCEPTÉ : les Kästen naissent du brouillon, aucun n'écrit sans un oui", { anker: ["planung.vorschlag-umfang", "planung.alle-uebernehmen"], deckt: ["klausel:333", "klausel:384"] });
  m("T2", J2, "einsatzleiter", "T2 ③ « Tag duplizieren » sur un Baustellenkasten : à 100 % (Mitarbeiter, Ansprechpartner, nom, A-Nummer, matériel), le vécu NON copié, les heures restant vides", { anker: "kasten.tag-duplizieren", deckt: ["klausel:424", "klausel:378"] });
  m("T2", J2, "einsatzleiter", "T2 ④ Un Material du Kasten est MODIFIÉ (quantité, Box d'un ATWS) et reçoit plusieurs statuts le même jour (Aufbau et Vorhaltung)", { anker: "wochenplan.material", deckt: ["schirm-p5:wochenplan-material", "klausel:220", "klausel:262", "klausel:413"] });
  m("T2", J2, "einsatzleiter", "T2 ⑤ Le Zusatz de la cellule (Art der Arbeit, Betra, SiPla, interne Nr.) est saisi dans le Schicht-Detail", { anker: ["wochenplan.zelle.zusatz", "wochenplan.zelle.zusatz.detail"], deckt: ["schirm-p5:wochenplan-zelle-zusatz", "klausel:231", "klausel:234", "klausel:247", "klausel:250"] });
  m("T2", J2, "lnb", "T2 ⑥ La Bemerkung du Leistungsnachweis SUIT la modification de matériel, sans une seule ressaisie", { anker: ["nw-vorschau-bemerkung"], deckt: ["klausel:239"] });
  m("T2", J2, "einsatzleiter", "T2 ⑦ La Baustellen-Checkliste est RECALCULÉE depuis le plan modifié — une seule par A-Nummer, sur tous ses jours, l'annexe Personal dans l'ordre du temps", { anker: "baustellen-checkliste", deckt: ["schirm-p5:baustellen-checkliste", "klausel:235", "klausel:246", "klausel:254", "klausel:256", "klausel:244", "klausel:245", "klausel:293", "klausel:336"] });
  m("T2", J7, "einsatzleiter", "T2 ⑧ Une LIGNE de personne est effacée dans le Kasten, puis une BAUSTELLE entière est effacée partout (cascade par liste) : la confirmation NOMME ce qui part, le Verlauf le garde, et un retour reste possible", { anker: ["kasten.zeile-loeschen", "kasten.baustelle-loeschen"], deckt: ["klausel:435"] });
  m("T2", J3, "projektmanager", "T2 ⑨ « Machbarkeit prüfen » sur un Auftrag à planifier avant l'acte 2 : l'écran dit ce qui manque, jamais un verdict sans motif", { anker: ["machbarkeit.tor", "machbarkeit.panel", "machbarkeit.pruefen"], deckt: ["schirm-p5:machbarkeit"] });

  // ----------------------------------------------------------
  //  T3 · LE CARBURANT, DU PLAN À LA PAIE
  //  Au bout : Σ Belege en Statistik (8 400 €), Σ libéré au Leitstand (chiffre
  //  DISTINCT, lu aussi), six Lohnabzüge à 290 €, les seuils 150 € / 2 jours et
  //  400 € / 5 jours.
  // ----------------------------------------------------------
  m("T3", J1, "mitarbeiter", "T3 ① La Kraftstoff-Anfrage part DEPUIS la Schicht confirmée du jour ; l'écran propose la Schicht du plan et le Mitarbeiter confirme, ou choisit un motif hors planning dans la liste fermée (Materialabholung, Werkstatt, Fahrzeugtausch…)", { anker: ["kraftstoff.schicht-heute", "kraftstoff.motiv-schicht"], deckt: ["schirm-p5:kraftstoff-anfrage-motiv", "klausel:419"], glocke: "kraftstoff" });
  m("T3", J1, "mitarbeiter", "T3 ② « Meine Woche » rend au Mitarbeiter l'estimation de sa consommation de la semaine et de chaque jour, tirée du Wochenplan", { anker: ["kraftstoff.meine-woche"], deckt: ["schirm-p5:kraftstoff-meine-woche", "klausel:416"] });
  m("T3", J1, "kraftstoff", "T3 ③ Le Leitstand libère la demande ; l'estimation de la semaine se DÉFALQUE du décaissement en temps réel, et un motif hors planning compte à part", { anker: ["kraftstoff.verbrauch", "kraftstoff.verbrauch-woche-wahl"], deckt: ["schirm-p5:kraftstoff-verbrauch-woche"] });
  m("T3", J2, "mitarbeiter", "T3 ④ Le Tankbeleg de la même demande est déposé, photo comprise", { anker: "mitarbeiter-tankbeleg", deckt: ["ma-tab:material"] });
  m("T3", J3, "kraftstoff", "T3 ⑤ La Prüfung du Beleg nomme l'écart (jamais une Rückzahlung pour un écart de Beleg, décision n°7)", { anker: "kf-pruef", deckt: ["ansicht:fuel"] });
  m("T3", J3, "kraftstoff", "T3 ⑥ Le Lohnabzug est PROPOSÉ au Lohn, avec son montant et sa raison", { anker: ["kraftstoff.salden", "kraftstoff.saldo"], glocke: "lohn" });
  m("T3", J8, "lohn", "T3 ⑦ Le Lohn CONFIRME la retenue ; elle entre au Lohn-Monat du mois où le Kraftstoff l'a proposée, pas d'un autre", { anker: ["kraftstoff-summe-abgezogen"], deckt: ["klausel:223"] });
  m("T3", J8, "statistiker", "T3 ⑧ La Statistik rend Σ Belege à 8 400 € par la source kraftstoff ; le Leitstand rend Σ LIBÉRÉ, un autre chiffre, et les deux se lisent", { anker: "statistik.quellen" });
  m("T3", J6, "mitarbeiter", "T3 ⑨ Une demande de Tankgeld sur PLUSIEURS jours est posée : l'app le signale d'elle-même avec le montant de la semaine", { anker: ["kraftstoff.anfrage.unterkunft-pruefung"], deckt: ["klausel:269"], glocke: "unterkunft" });
  m("T3", J6, "unterkunft", "T3 ⑩ L'Unterkunft-Entscheidung compare la route tous les jours à un lit sur place : formule, source, économie, urgence ; les seuils 150 € / 2 jours et 400 € / 5 jours se lisent en clair, et le temps de volant n'est PAS compté comme un coût", { anker: "unterkunft-entscheidung", deckt: ["schirm-p5:unterkunft-entscheidung", "klausel:273", "klausel:272", "klausel:271"] });
  m("T3", J6, "lohn", "T3 ⑪ Le Prüfassistent du Lohn signale la même alerte de son côté, avec le responsable et le geste", { anker: ["lohn-pruef-ursachen", "lohn-pruef-ursache"], deckt: ["klausel:382"] });

  // ----------------------------------------------------------
  //  T4 · LE MATÉRIEL NE MENT PAS
  //  Au bout : 5 950 € de coût physiquement engendré ; stock et mouvement
  //  d'une seule source (F1).
  // ----------------------------------------------------------
  m("T4", J1, "material", "T4 ① Ausgabe par QR (caméra factice) : la permission de l'appareil est demandée AU MOMENT où elle sert, elle dit à quoi elle sert, et un refus se distingue d'un « pas encore demandé »", { anker: "material-qr", deckt: ["ansicht:matverfolgung", "klausel:460"] });
  m("T4", J1, "einsatzleiter", "T4 ② La Baustellen-Checkliste porte une LIGNE PAR ARTICLE planifié, avec son Eigentum (Josan ou Fremdfirma, posé une fois au Baustellenkasten) ; toutes les vues du matériel (Material, Material-QR, la Material-Lage et le Verbrauch) sont dans le menu de l'Einsatzleitung, et ses notifications de matériel s'ouvrent chez elle", { anker: ["checkliste.schirm", "checkliste.teil-a"], deckt: ["klausel:264"] });
  m("T4", J3, "mitarbeiter", "T4 ③ Rückgabe complète, puis Teilrückgabe d'un autre article : le reste demeure « noch bei mir »", { anker: "mitarbeiter-rueckgabe", deckt: ["ma-tab:material"] });
  m("T4", J7, "mitarbeiter", "T4 ④ Un Schaden est rendu (DEFEKT, photo) : ce n'est PAS un Verlust, et la valeur détruite se lit comme un Schaden", { anker: "material-schaden" });
  m("T4", J7, "material", "T4 ⑤ Un Verlust est consigné avec son motif et son porteur ; le coût tombe sur la Baustelle de l'article", { anker: "material-verlust" });
  m("T4", J8, "statistiker", "T4 ⑥ La Statistik rend 5 950 € par la source material, et la Kostenzuordnung dit par quelle Baustelle", { anker: "statistik.material" });
  m("T4", J7, "material", "T4 ⑦ Une DOUBLE Ausgabe (deux scans du même code sous dix secondes) est stornée : un seul mouvement reste, le stock n'a pas bougé deux fois", { anker: ["mlv-storno-vorschau"] });

  // ----------------------------------------------------------
  //  T5 · L'ABSENCE QUI COGNE PARTOUT
  //  Au bout : 45 absences du cahier ; chaque euro d'absence payée au centime ;
  //  la retenue de Vorschuss au bon mois.
  // ----------------------------------------------------------
  m("T5", J2, "mitarbeiter", "T5 ① M10 envoie sa Krankmeldung SANS AU (27.11.) ; le dossier reste ouvert et l'AU manquante se voit", { anker: ["antrag-krank"], deckt: ["ma-tab:antr"], glocke: "verwaltung" });
  m("T5", J5, "mitarbeiter", "T5 ② Au J+3 (30.11.) M10 TÉLÉVERSE son AU : le palier « ERINNERT · 3 TAGE » s'éteint, et le dossier se ferme", { anker: "mitarbeiter-au-upload", glocke: "verwaltung" });
  m("T5", J6, "einsatzleiter", "T5 ③ L'Einsatzleitung DÉCIDE une Krankmeldung du 01.12. (la seule exception d'Anträge qu'elle tranche)", { anker: "einsatzleiter-antrag-krank", deckt: ["ansicht:antr"] });
  m("T5", J6, "einsatzleiter", "T5 ④ Le Planungsassistent propose un REMPLAÇANT pour la Schicht libérée ; le remplaçant s'écrit en « abgerechnet als », « gemeldet als » garde le nom annoncé", { anker: ["planung.ersatz", "planung.ersetzen"], deckt: ["klausel:378", "klausel:242"] });
  m("T5", J8, "lohn", "T5 ⑤ Le Lohn paie ou ne paie pas l'absence SELON LA VERTRAGSART, et la ligne dit laquelle ; les Zuschläge de l'absence payée se comptent à part", { anker: "lohn-absenzen" });
  m("T5", J6, "mitarbeiter", "T5 ⑥ Urlaub, Sicherheitsunterweisung (UP) et Schulung sont demandés et décidés ; l'Urlaubskonto bouge du même nombre de jours", { anker: "mitarbeiter-urlaub", deckt: ["ansicht:urlaubverw", "ansicht:abwesenheiten"] });
  m("T5", J2, "mitarbeiter", "T5 ⑦ Un Vorschuss est DEMANDÉ (M04, 200 €, le 27.11.)", { anker: "mitarbeiter-vorschuss", glocke: "gf" });
  m("T5", J2, "gf", "T5 ⑧ La Geschäftsführung DÉCIDE le Vorschuss (genehmigt), avec son motif", { anker: "gf-vorschuss" });
  m("T5", J14, "lohn", "T5 ⑨ Les cinq Vorschüsse (1 300 €) sont RETENUS sur le Lohn de décembre, au mois que le sol nomme et pas un autre", { anker: ["vorschuss-summe-abgezogen"] });

  // ----------------------------------------------------------
  //  T6 · LE DOCUMENT OBLIGATOIRE
  //  Au bout : le plan refuse et DIT pourquoi ; la Deckung passe de rouge à
  //  vert le jour du renouvellement.
  // ----------------------------------------------------------
  // 08.10.2026 — LES TROIS LECTURES DE LA VERWALTUNG PASSENT DU 26.11 AU 27.11.
  // MOTIF : elles ne lisent QUE des dossiers déjà au staging (les quinze
  // dossiers, la matrice des fonctions, les obligations) et n'attendent aucun
  // objet que le 26.11 ferait naître — leur « premier jour possible » du
  // concept §5 est le 26 parce que rien ne les en empêche, non parce qu'un
  // fait du 26 les appelle. Les deux échéances qu'elles annoncent sont encore
  // à venir le 27 (le document de M12 franchit le J-7 le 29.11, celui de M06
  // expire le 02.12), et leur successeur T6 ④ n'est que le 02.12 : l'ordre du
  // temps de la chaîne tient. Le 26.11 est le jour de la pose du plan.
  m("T6", J2, "verwaltung", "T6 ① Le radar des documents rend ses trois paliers J-60, J-30 et J-7 ; le document de M12 franchit le J-7 le 29.11. et celui de M06 expire le 02.12.", { anker: ["verwaltung.uebersicht", "verwaltung.dokument", "verwaltung.dokument.status"], deckt: ["ansicht:dokumente"] });
  m("T6", J2, "verwaltung", "T6 ② Le Prüfungsschein se lit PAR FONCTION : la matrice dit quelle fonction chaque homme peut tenir, et laquelle il ne peut plus. La liste de TOUS les Mitarbeiter classés par fonction est tenue aux Stammdaten, proposée par le système et confirmée par l'Einsatzleitung ; un homme sans fonction confirmée se montre « nicht eingeordnet » et jamais classé au hasard", { anker: ["funktionsliste.liste", "funktionsliste.nicht-eingeordnet", "stammdaten.kombinationen"], deckt: ["klausel:259", "schirm-p5:stammdaten-kombinationen"] });
  m("T6", J2, "verwaltung", "T6 ③ « Pflichten und Deckung » rend la couverture des obligations, et une lacune se NOMME au lieu de se taire", { anker: "pflichten-deckung", deckt: ["schirm-p5:pflichten-deckung", "ansicht:psakleidung", "ansicht:medizinisch"] });
  m("T6", J7, "verwaltung", "T6 ④ Le document de M06 EXPIRE pendant le lauf (02.12.) : la dokumentRegel le rend non planifiable, et la Lohnfreigabe se bloque", { anker: ["verwaltung.uebersicht.gesperrt"], glocke: "einsatzleiter" });
  m("T6", J7, "einsatzleiter", "T6 ⑤ Le plan REFUSE une cellule pour M06 et DIT pourquoi, en nommant le document et sa date", { anker: ["k2-gemeldet-refus"], deckt: ["klausel:249"] });
  m("T6", J9, "verwaltung", "T6 ⑥ Le document de M06 est RENOUVELÉ : l'alerte de l'ancien se tait, la Deckung passe au vert le jour même, et M06 redevient planifiable", { anker: ["verwaltung.dokument-neu", "verwaltung.dokument-form", "verwaltung.dokument-speichern"] });
  m("T6", J9, "verwaltung", "T6 ⑦ L'Akte de M06 porte la pièce neuve ; « Personalakte trennen » sépare le médical du reste (DSGVO)", { anker: ["akte.schirm", "akte.dokumente"], deckt: ["schirm-p5:akte", "klausel:243", "klausel:408"] });
  m("T6", J9, "mitarbeiter", "T6 ⑧ Le Mitarbeiter LIT son Unterweisung depuis son Ma-Dokument, et l'Einführung Mitarbeiter se joue dans sa langue", { anker: "ma-dokument", deckt: ["schirm-p5:ma-dokument", "ansicht:schulungen"] });

  // ----------------------------------------------------------
  //  T7 · LA QUALITÉ, DE L'ÉCART À L'EFFICACITÉ (le seizième profil)
  //  Au bout : celui qui signale ne voit que le sien ; la clôture se refuse
  //  sans les six étapes ; un registre non lu n'est pas vide.
  // ----------------------------------------------------------
  m("T7", J6, "mitarbeiter", "T7 ① Un Mitarbeiter SIGNALE un écart (Abweichung melden) depuis son profil ; il ne voit QUE le sien, jamais celui d'un autre", { anker: ["ma.abweichung", "ma.abweichung.meine", "ma.abweichung.senden"], deckt: ["schirm-p5:ma-abweichung"], glocke: "qm" });
  m("T7", J6, "qm", "T7 ② Le Qualitätsmanager reçoit l'écart au registre des Abweichungen et Maßnahmen (R13) et ouvre son dossier ; son écran d'atterrissage est le Baustellen-Postfach", { anker: ["nk.schirm", "nk.liste", "nk.dossier"], deckt: ["schirm-p5:nk-register", "ansicht:abweichungen", "klausel:286", "klausel:287"] });
  m("T7", J7, "qm", "T7 ③ Le registre passe ses SIX étapes dans l'ordre ; une clôture tentée avant la sixième est REFUSÉE avec son motif", { anker: ["nk.status", "nk.geste.schliessen", "nk.refus"] });
  m("T7", J7, "qm", "T7 ④ Une Maßnahme est posée, avec son responsable et sa Frist ; le QM PROPOSE, il n'ordonne pas", { anker: ["nk.massnahme", "nk.panel.verantwortlich", "nk.panel.frist"], glocke: "teamleiter" });
  m("T7", J11, "qm", "T7 ⑤ La WIRKSAMKEIT de la Maßnahme se vérifie À PART de sa réalisation : une mesure faite n'est pas une mesure efficace", { anker: ["nk.wirksamkeit", "nk.geste.wirksamkeit"] });
  // 08.10.2026 — CORRECTION : « LA VEILLE » DU 26.11 EST LE J0, HORS DE LA
  // FENÊTRE JOUÉE. Le concept §5 dit « la Kontrolle se prépare la veille de son
  // Einsatzzeitraum » ; au 26.11 la veille de l'Einsatzzeitraum en cours est le
  // mercredi 25.11, qui est le J0 et ne joue rien. Le maillon passe au 30.11,
  // veille du premier jour de l'acte 2 : il prépare la Kontrolle de l'acte qui
  // s'ouvre, et sa propre chaîne ne reprend que le 01.12.
  m("T7", J5, "mitarbeiter", "T7 ⑥ La Baustellenkontrolle se PRÉPARE la veille de son Einsatzzeitraum, sur bouton, une par chantier, datée de sa période", { anker: "kontrolle-vorbereiten", deckt: ["schirm-p5:kontrolle-vorbereiten", "klausel:236"] });
  m("T7", J11, "qm", "T7 ⑦ La Kontrolle jouée reçoit la QM-FREIGABE ; sans elle, rien ne se clôt", { anker: "qm-freigabe" });
  m("T7", J11, "qm", "T7 ⑧ La QM-Übersicht rend l'état des écarts, des mesures et des contrôles ; un registre qu'on n'a pas lu n'est PAS un registre vide, et l'écran le dit", { anker: ["qm.schirm", "qm.raeume"], deckt: ["schirm-p5:qm-uebersicht", "ansicht:qmcockpit", "klausel:334"] });
  m("T7", J12, "qm", "T7 ⑨ Le Qualitätsmanager LIT le Lohn (loehne, lohnauto) en lecture seule pour signaler ce qui manque, et n'écrit rien, ne valide rien, ne clôt rien", { anker: ["menue-eintrag-loehne", "menue-eintrag-lohnauto"], deckt: ["klausel:309"] });
  m("T7", J14, "qm", "T7 ⑩ L'Audit-Mappe rend la dette NOMMÉE (ce qui est prouvé, ce qui ne l'est pas, et par quoi)", { anker: ["auditmappe.schirm", "auditmappe.luecken", "auditmappe.luecke"], deckt: ["schirm-p5:audit-mappe", "ansicht:auditmappe", "klausel:396"] });

  // ----------------------------------------------------------
  //  T8 · LE MOIS QUI SE FERME
  //  Au bout : le Lohn-Monat November ne porte QUE le lauf ; le taux daté
  //  coupe au bon jour ; chaque porte « mois clos » refuse avec son motif.
  // ----------------------------------------------------------
  // 08.10.2026 — LA RELECTURE DE LA CLÔTURE D'OCTOBRE PASSE AU 27.11. MOTIF :
  // c'est une RELECTURE d'un geste du J0, elle n'attend rien du 26.11, et elle
  // se joue dans la même session du Lohn que le Büro-Kalender du maillon
  // suivant (même jour, l'ordre d'écriture tranche et garde ① avant ②). Le
  // premier jour du Lohn est pris par les Bürotage que le sol pose.
  m("T8", J2, "lohn", "T8 ① Octobre est DÉJÀ clos : le geste de préparation du J0 (25.11.) est relu, et le mois d'octobre refuse toute saisie en nommant son motif", { anker: "monatsabschluss.oktober" });
  m("T8", J2, "lohn", "T8 ② Le Büro-Kalender saisit les heures de bureau PAR EXCEPTION : le mois est prérempli par la règle du contrat, on ne coche que les jours d'absence", { anker: ["buero-erfassung-kalender", "bk-gitter", "bk-hinweis-abwesenheit"], deckt: ["schirm-p5:buero-kalender", "klausel:227"] });
  m("T8", J8, "lohn", "T8 ③ Le Lohn-Monat NOVEMBER est posé, puis VERROUILLÉ ; il ne porte que le LAUF 3, et la somme des deux mois vaut le Lohn total du lauf", { anker: "monatsabschluss.lohn" });
  m("T8", J8, "lohn", "T8 ④ Le Büro-Monat de novembre est verrouillé avec lui", { anker: "monatsabschluss.buero" });
  m("T8", J8, "statistiker", "T8 ⑤ La Statistik et les Rechnungen de novembre se verrouillent ; une Kostenzuordnung de novembre refuse avec son motif", { anker: "monatsabschluss.statistik" });
  m("T8", J8, "unterkunft", "T8 ⑥ La Monatssperre de l'Unterkunft est posée ; une Zahlung de novembre refuse avec son motif", { anker: ["unterkunft.haeuser.karte.zahlung", "unterkunft.haeuser.zahlung.speichern"] });
  m("T8", J8, "lohn", "T8 ⑦ Un Lohnsatz à DATE D'EFFET au 01.12. (M03 de 45,60 à 48,00 €, M08 de 45,60 à 44,40 €) coupe au bon jour : novembre garde l'ancien taux, décembre prend le neuf", { anker: ["kondition.schirm", "kondition.gueltig-ab", "kondition.serie"] });
  m("T8", J11, "lohn", "T8 ⑧ Une correction APRÈS COUP : la Freigabe se retire AVEC SON MOTIF, la donnée se corrige dans son module source, la Freigabe se redonne", { anker: "lohn-freigabe-zurueck" });
  m("T8", J11, "master", "T8 ⑨ Le Master ROUVRE le mois de novembre avec son motif, puis le referme — le seul chemin qui rouvre un mois clos", { anker: "master-monat-oeffnen" });
  m("T8", J11, "lohn", "T8 ⑩ Le DATEV de novembre sort après la refermeture, et porte les mêmes montants que le Lohn-Monat", { anker: "lohn-datev" });
  m("T8", J14, "lohn", "T8 ⑪ Décembre reprend le VORMONAT AZK de novembre (Aufbau, Abbau, NEU) ; le Lohn-Monat Dezember est partiel et le dit", { anker: "lohn-azk" });

  // ----------------------------------------------------------
  //  T9 · LE LIT, LE CONTRAT ET LE TRAJET
  //  Au bout : 6 500 € ; l'économie estimée jamais « −0 » ; le temps de trajet
  //  non payé (clause 272).
  // ----------------------------------------------------------
  // 08.10.2026 — LES DEUX LECTURES DE L'UNTERKUNFT PASSENT DU 26.11 AU 27.11.
  // MOTIF : les quatre logements et leurs dix lits sont occupés DEPUIS LE J0
  // (concept §5, « dix lits occupés au J0 ») et le relèvement de distance ne
  // dépend d'aucun fait du 26.11 ; leur successeur T9 ③ est le 01.12, donc
  // l'ordre du temps de la chaîne tient.
  m("T9", J2, "unterkunft", "T9 ① L'Unterkunft-Übersicht rend les quatre logements et leurs dix lits occupés au J0, avec leurs cartes", { anker: ["unterkunft.seg-uebersicht", "unterkunft.uebersicht.kennzahlen", "unterkunft.haeuser.karte"], deckt: ["schirm-p5:unterkunft-uebersicht", "schirm-p5:unterkunft-haeuser", "ansicht:unterkunft"] });
  m("T9", J2, "unterkunft", "T9 ② « Entfernung berechnen » fait le relevé de distance, et le relevé S'ENREGISTRE (il ne vit plus dans l'état du composant)", { anker: ["unterkunft-entscheidung.fall.messen", "unterkunft-entscheidung.fall.entfernung"], deckt: ["klausel:341"] });
  m("T9", J6, "unterkunft", "T9 ③ La décision prise, un VERTRAG est posé pour le reste du mois ; une Unterkunft déjà utilisée près du chantier est proposée en premier avec son prix connu et sa source", { anker: ["unterkunft.seg-vertraege", "unterkunft-entscheidung.fall.bekannt", "unterkunft-entscheidung.fall.bekannt.uebernehmen"] });
  m("T9", J6, "unterkunft", "T9 ④ Une Belegung en double sur le même lit AVERTIT, et ne s'écrit pas en silence", { anker: ["unterkunft.haeuser.karte.einquartieren", "unterkunft.haeuser.belegen.speichern"], glocke: "einsatzleiter" });
  m("T9", J13, "unterkunft", "T9 ⑤ La Zahlung du reste du mois est saisie : Teilzahlung, Restbetrag, correction et suppression ; le Leerstand se lit à part", { anker: ["unterkunft.haeuser.karte.zahlung", "unterkunft.haeuser.zahlung.speichern", "unterkunft.uebersicht.verluste"] });
  m("T9", J8, "statistiker", "T9 ⑥ La Statistik rend 6 500 € par la source unterkunft, par chantier", { anker: "statistik.unterkunft" });
  // 08.10.2026 — LE STARTPUNKT PASSE AU 27.11, ET CE N'EST PAS UN ALLÈGEMENT :
  // LA PROSE DU CAHIER LE DATAIT DÉJÀ DE CE JOUR-LÀ. La couche vivante porte au
  // 27.11, sous le même profil, « Premières Fahrten : Startpunkt = Unterkunft
  // quand un lit est actif ; après confirmation, les adresses privées
  // disparaissent, seul le Treffpunkt reste » — c'est le MÊME fait que ce
  // maillon. Deux écrivains donnaient deux jours à un seul acte ; le maillon
  // rejoint le jour que le cahier nomme.
  m("T9", J2, "fahrgemeinschaft", "T9 ⑦ Le Startpunkt d'une Fahrgemeinschaft est l'UNTERKUNFT active quand un lit l'est ; après confirmation les adresses privées disparaissent et seul le Treffpunkt reste", { anker: ["fg.vorschlag", "fg.bestaetigen", "fg.treffpunkt-aendern"], deckt: ["ansicht:fahrgemeinschaft"] });
  // LA CLOCHE D'UN WÄCHTER NE SORT PAS DU PROFIL, et ne compte donc pas parmi
  // les cloches de la clause 477 : celles-là se jugent sur leur ROUTE (elles
  // doivent arriver chez un AUTRE profil, celui qui doit agir — c'est le défaut
  // exact que la clause 241 ① a corrigé). Ce que ce maillon prouve est autre
  // chose, et c'est écrit dans son texte : l'alerte paraît sans que personne
  // ouvre l'écran (le déclencheur manquant, [[declencheur-manquant]]).
  m("T9", J6, "unterkunft", "T9 ⑧ La Prüfung de l'Unterkunft-Entscheidung tourne TOUTE SEULE en arrière-plan (Wächter) : l'alerte est là sans que personne ait ouvert l'écran, et c'est le Wächter qui l'a posée, pas le rendu", { anker: ["unterkunft-entscheidung.pruefung-lauf", "unterkunft-entscheidung.pruefung-lauf.uebergangen"], deckt: ["klausel:322"] });
  m("T9", J12, "unterkunft", "T9 ⑨ L'Auszug est posé, puis repris (Auszug zurücknehmen) ; l'économie RÉELLE se compare à l'économie prévue, et jamais « −0 »", { anker: "unterkunft-auszug" });

  // ----------------------------------------------------------
  //  T10 · LE VÉHICULE QUI TRAVERSE TOUT
  //  Au bout : 4 910 € ; chaque Kfz-Kosten affecté à sa Baustelle ; la panne
  //  visible à chaque étape.
  // ----------------------------------------------------------
  m("T10", J1, "fuhrpark", "T10 ① La Zuordnung d'un véhicule à un homme est posée, avec son Übergabe-Protokoll SIGNÉ (kilomètres, tank, état)", { anker: "fuhrpark-zuordnung", deckt: ["ansicht:fzzuord", "ansicht:fzprotokoll", "ansicht:fzliste", "ansicht:fzfuehrerschein"] });
  // 08.10.2026 — CORRECTION, PAS ALLÈGEMENT : LE SOL NE POSE AUCUN KFZ-KOSTEN
  // LE 26.11. Mesuré sur datensatz.json : les Kfz-Kosten tombent les 30.11 (8
  // positions), 01.12 (12), 04.12, 07.12 et 08.12 — AUCUNE le 26.11. Ces deux
  // maillons jouaient donc un objet avant le jour où il existe, exactement ce
  // que le concept §5 interdit, et le ③ affectait « le jour même » des
  // positions que personne n'avait posées. Ils passent au 30.11, premier jour
  // où le sol en porte. Le ① (la Zuordnung et son Protokoll) RESTE au 26.11 :
  // la première Fahrgemeinschaft que le sol pose ce jour-là exige un véhicule
  // attribué, et l'ordre du temps tient (① le 26, ② et ③ le 30, ④ le 01.12).
  m("T10", J5, "fuhrpark", "T10 ② Les Kfz-Kosten du jour sont saisis (Leasing, Steuer, Versicherung) avec leur Baustelle", { anker: "fuhrpark-kosten", deckt: ["ansicht:fzkosten", "ansicht:fzversicherung"] });
  m("T10", J5, "statistiker", "T10 ③ Le Statistiker AFFECTE les mêmes Kfz-Kosten le jour même, dans une VAGUE SÉPARÉE (ils doivent exister avant d'être affectés, leçon §7.18 du LAUF 2)", { anker: "statistik-zuordnung", deckt: ["ansicht:statzuord"] });
  m("T10", J6, "fuhrpark", "T10 ④ Une PANNE parcourt ses quatre états : gemeldet, geschätzt, an Leitung, erledigt ; chaque état se voit", { anker: "fuhrpark-ereignis", deckt: ["ansicht:fzereignis", "ansicht:fzwartung"], glocke: "gf" });
  m("T10", J8, "fuhrpark", "T10 ⑤ Le TÜV du Kombi SB-VT 2604 expire le 03.12. : le radar l'annonce, le Wächter le voit sans qu'on ouvre l'écran, et le Kraftstoff REFUSE la demande nr 29 en nommant le TÜV", { anker: ["fp.tuev-faellig"] });
  m("T10", J12, "fuhrpark", "T10 ⑥ La TÜV-Nachuntersuchung du KL-VT 2607 (TÜV au 07.12.) est posée, et le véhicule redevient utilisable le jour même", { anker: "fuhrpark-nachuntersuchung" });
  m("T10", J12, "fuhrpark", "T10 ⑦ Le Fahrzeugpostfach reçoit la pièce ADAC ; les Fahrten par véhicule se lisent par jour, semaine, mois et tout", { anker: "fuhrpark-postfach", deckt: ["ansicht:fzpostfach", "ansicht:fzadac", "ansicht:fzfahrten"] });
  m("T10", J8, "statistiker", "T10 ⑧ La Statistik rend 4 910 € par la source fuhrpark, chaque position sur SA Baustelle", { anker: "statistik.fuhrpark" });

  // ----------------------------------------------------------
  //  T11 · DIRIGER ET DOCUMENTER
  //  Au bout : le Teamleiter reçoit la fassung SANS MONTANTS, numérotée ; le
  //  Bautagebuch porte sept chantiers.
  // ----------------------------------------------------------
  m("T11", J1, "gf", "T11 ① Le Digest du matin et les vingt Ziele sont posés au Zahlen-Cockpit de la Geschäftsführung", { anker: ["chefin-digest", "chefin-kacheln"], deckt: ["ansicht:gfcockpit", "ansicht:ziele", "ansicht:cockpit"] });
  m("T11", J1, "teamleiter", "T11 ② Les Ziele deviennent des Aufgaben pour les seize comptes (assignée, System, Selbst) ; l'Organisation est proposée puis acceptée", { anker: ["teamleiter-koord-cockpit"], deckt: ["ansicht:todos", "ansicht:todosall", "ansicht:koord"] });
  m("T11", J1, "teamleiter", "T11 ③ Le premier Bericht arrive, et le BERICHT-LESER l'ouvre avec le bouton de fichier de la maison", { anker: "bericht-leser", deckt: ["schirm-p5:bericht-leser", "ansicht:berichte", "klausel:270"] });
  m("T11", J2, "gf", "T11 ④ Le Schwarzes Brett publie un Aushang (cible, pièce jointe) ; « gelesen & verstanden » est demandé et se compte", { anker: "schwarzes-brett", deckt: ["ansicht:msgs"], glocke: "mitarbeiter" });
  m("T11", J11, "gf", "T11 ⑤ La Notation et la Schuldfrage sont posées sur un fait du lauf, avec la Stellungnahme de l'intéressé", { anker: "notation", deckt: ["ansicht:notation"] });
  m("T11", J14, "lohn", "T11 ⑥ La Dokumentation du mois sort en CHRONIQUE par Abteilung : le Lohnbuch part au Teamleiter SANS MONTANTS et numéroté, les montants vont à la Geschäftsführung et à l'Administrator", { anker: ["dokumentation.wahl", "dokumentation.schritte", "dokumentation.blatt"], deckt: ["ansicht:dokumentation", "klausel:195", "klausel:197", "klausel:200", "klausel:201", "klausel:199"] });
  m("T11", J14, "einsatzleiter", "T11 ⑦ Le Bautagebuch de l'Einsatzleitung porte les SEPT chantiers, la variante « für den Auftraggeber » sans données internes comprise", { anker: ["dokumentation.wahl", "dokumentation.blatt"] });
  m("T11", J14, "einsatzleiter", "T11 ⑧ La Dokument-Ansicht montre le PDF avant de partir, avec ses QUATRE sorties (télécharger, imprimer, WhatsApp, envoyer dans l'app) ; l'envoi est ouvert à tous, et c'est celui qui a signé ou reçu qui le rend au manager", { anker: "dokument-ansicht", deckt: ["schirm-p5:dokument-ansicht", "klausel:248", "klausel:251", "klausel:252", "klausel:255", "klausel:258", "klausel:312", "klausel:218", "klausel:339"] });

  // ----------------------------------------------------------
  //  T12 · JOSAN COMPREND ET AGIT
  //  Au bout : chaque nombre de l'Assistant égal au nombre de l'écran et à
  //  l'oracle — l'Assistant est un second lecteur gratuit.
  // ----------------------------------------------------------
  m("T12", J1, "master", "T12 ① La LAGE est l'écran d'arrivée : l'Assistant PARLE LE PREMIER, son briefing est là avant la première question", { anker: ["lage.schirm", "lage.kopf"], deckt: ["schirm-p5:lage", "ansicht:lage", "klausel:384", "klausel:381"] });
  m("T12", J1, "master", "T12 ② La bande « Josan denkt mit » est présente sur tous les écrans, avec ses trois sources, « Warum? », « Erledigen » et « Später »", { anker: "josan-band", deckt: ["klausel:420", "klausel:423"] });
  m("T12", J1, "master", "T12 ③ Le tiroir Josan s'ouvre depuis n'importe quel écran et garde l'historique des questions", { anker: "josan-tiroir", deckt: ["schirm-p5:josan-tiroir", "ansicht:assistent", "klausel:319"] });
  m("T12", J2, "master", "T12 ④ DIX questions dont la réponse est un NOMBRE : Lohn de B03, qui peut travailler demain, Tankbelege de plus de trois jours, LN ouverts, lits libres… ; chaque nombre égale celui de l'écran et celui de l'oracle", { anker: ["assistent.heute", "assistent.ergebnis"], deckt: ["schirm-p5:assistent-heute", "klausel:320", "klausel:327"] });
  m("T12", J2, "master", "T12 ⑤ La réponse se LIT bien (synthèse en tête, faits aérés, source et limite en petit) et s'ENTEND : le bouton de lecture à voix haute et la dictée ; si la voix manque, la réponse ÉCRITE reste et le dit", { anker: ["assistent.vorlesen", "assistent.zustimmung"], deckt: ["klausel:324", "klausel:458"] });
  m("T12", J3, "einsatzleiter", "T12 ⑥ Une DÉLÉGATION est confiée à l'Assistant (« schlage die Woche vor ») : il exécute, le Kasten existe après, et rien n'a été écrit sans un oui", { anker: ["assistent.befehl", "assistent.befehl.vorschau", "assistent.befehl.ja"], deckt: ["schirm-p5:assistent-befehl", "klausel:385"] });
  m("T12", J3, "master", "T12 ⑦ « Verbunden » : l'Assistant montre le lien entre deux faits de modules différents, et le dossier de décision s'ouvre depuis là", { anker: "dossier.tor", deckt: ["ansicht:entscheidungen", "klausel:427", "klausel:454"] });
  m("T12", J5, "gf", "T12 ⑧ La BILANZ et ses listes rendent les sept dimensions du SMART ; le Kompass n'est visible que de la Geschäftsführung", { anker: ["bilanz.wochen", "bilanz-liste"], deckt: ["schirm-p5:bilanz", "schirm-p5:bilanz-listen", "ansicht:bilanz", "klausel:268"] });
  m("T12", J14, "master", "T12 ⑨ L'Assistant est interrogé sous CHAQUE profil, et la même valeur rend le même nombre sous les seize postes", { anker: ["assistent.feld", "assistent.ergebnis"], deckt: ["klausel:383"] });

  // ----------------------------------------------------------
  //  T13 · APPRENDRE, NAVIGUER, SURVIVRE
  //  Au bout : rien de « gespeichert » hors ligne ; la saisie survit à la mise
  //  à jour ; le lien profond respecte les droits.
  // ----------------------------------------------------------
  // 08.10.2026 — TROIS MAILLONS DE T13 PASSENT AU DIMANCHE 29.11.
  // MOTIF : le Tutorial se joue SUR LA DÉMONSTRATION, « zéro écriture serveur »,
  // et la loupe, les favoris, les raccourcis, le menu en tiroir et la barre
  // mobile sont des lectures de la COQUE : aucun des trois n'attend un objet
  // que le monde fabrique, ils sont donc les seuls de tout l'acte 1 qu'aucun
  // jour ne retient. Le dimanche 29.11 est le jour le plus creux de l'acte, et
  // leur successeur T13 ⑥ est le 04.12.
  m("T13", J4, "master", "T13 ① Le Tutorial de chaque profil se joue SUR LA DÉMONSTRATION, halos comptés, ZÉRO écriture serveur ; ses données de démo expliquent chaque écran", { anker: ["tutorial.start", "tutorial.halo"], deckt: ["klausel:346", "klausel:347", "klausel:345", "klausel:350", "klausel:351", "klausel:357", "klausel:360", "klausel:361", "klausel:373", "klausel:484", "klausel:199", "ansicht:showroom"] });
  // 08.10.2026 — L'ADRESSE ET LE LIEN PROFOND PASSENT AU 28.11. MOTIF : le lien
  // se juge d'autant mieux que PLUSIEURS Kästen existent (le refus propre sous
  // un autre profil n'a de sens qu'avec de quoi se tromper de chantier), et le
  // 26.11 est le jour où l'Einsatzleitung porte le plus de gestes de tout le
  // lauf. Le successeur T13 ⑥ est le 04.12.
  m("T13", J3, "einsatzleiter", "T13 ② L'ADRESSE est dans le chemin : un Kasten rouvert au rechargement de la page retrouve le même Kasten, et le fil d'Ariane dit où l'on est", { anker: ["nav.faden"], deckt: ["schirm-p5:navigation", "klausel:407", "klausel:417"] });
  m("T13", J3, "einsatzleiter", "T13 ③ « Link kopieren » donne un lien profond ; ouvert sous un AUTRE profil qui n'a pas le droit, il est refusé PROPREMENT et nomme son motif", { anker: ["nav.link-kopieren"] });
  m("T13", J4, "einsatzleiter", "T13 ④ La loupe étendue, les favoris (groupe « Favoriten » en tête du menu) et le jeu court de raccourcis", { anker: ["schale-suche-oeffnen", "schale-suche", "menue-favoriten", "nav.tasten"], deckt: ["schirm-p5:nav-lupe", "schirm-p5:nav-favoriten", "schirm-p5:nav-tasten"] });
  m("T13", J4, "mitarbeiter", "T13 ⑤ Le menu en tiroir et la barre mobile du Mitarbeiter se lisent sous 430 px : pastilles CHIFFRÉES (jamais un tiret), barre du bas qui respire, étiquettes lisibles", { anker: ["menue-oeffnen", "schale-mobbar", "schale-mobbar-mehr"], deckt: ["schirm-p5:menue", "schirm-p5:mobbar", "klausel:294", "klausel:305", "klausel:363", "klausel:364", "klausel:476", "klausel:447", "klausel:494"] });
  m("T13", J9, "mitarbeiter", "T13 ⑥ La MISE À JOUR de l'app arrive PENDANT une saisie : elle se fait seule, sans que personne l'accepte, et la saisie survit", { anker: "neue-version", deckt: ["klausel:371"] });
  m("T13", J10, "mitarbeiter", "T13 ⑦ La Mappe HORS LIGNE (Unterwegs) : le réseau coupé, un LN se signe, et RIEN ne dit « gespeichert » ; le réseau revient, la file part, un conflit se NOMME", { anker: "ln-unterwegs", deckt: ["schirm-p5:ln-unterwegs", "ma-tab:blick"] });
  m("T13", J10, "mitarbeiter", "T13 ⑧ Le Mitarbeiter ÉCRIT à un service et reçoit la réponse ; les onglets WhatsApp et Bestätigungen ne se répètent plus et le message est complet", { anker: ["sakra-mappe-chat-oeffnen"], deckt: ["ma-tab:chat", "ansicht:wa", "klausel:203", "klausel:389"] });
  m("T13", J14, "mitarbeiter", "T13 ⑨ Le PUSH vers l'appareil se mesure AU TEMPS RÉEL, hors de l'horloge de test (le serveur y reste)", { anker: "push" });

  // ----------------------------------------------------------
  //  T14 · SEIZE PAIRES D'YEUX
  //  Au bout : zéro rouge au banc ; le refus à l'écran dit son motif
  //  ([[refus-motif-obligatoire]]).
  // ----------------------------------------------------------
  // 08.10.2026 — LES DEUX PREMIERS MAILLONS DE T14 PASSENT AU DIMANCHE 29.11.
  // MOTIF : le ① se joue AU BANC, pas à l'écran, et aucun objet du monde ne le
  // retient à un jour ; le ② pousse une porte sous le mauvais acteur, et le
  // plan du 26 au 28 lui donne au 29 plus de portes à éprouver qu'au premier
  // jour. Leur successeur T14 ③ est le 01.12.
  m("T14", J4, "master", "T14 ① Les onze contrôles du Gate Sweep sont joués AU BANC sur les 633 portes (mauvais acteur, droit en clair, mois clos, motif, version, double clic, idempotence, trace, cloche, chemin de retour) : c'est le banc qui les prouve, jamais l'écran porte par porte", { anker: "gate-sweep", deckt: ["klausel:232"] });
  m("T14", J4, "master", "T14 ② Une porte nouvelle est poussée sous le MAUVAIS ACTEUR, une fois par famille nouvelle, et le refus NOMME son motif à l'écran", { anker: "master-gate-sweep" });
  m("T14", J6, "gf", "T14 ③ Un droit est RETIRÉ en session vivante : l'action refuse SANS rechargement ; le droit rendu, la même action passe", { anker: "rechte-live" });
  m("T14", J7, "master", "T14 ④ Deux navigateurs, session A écrit, session B périmée : aucun écrasement silencieux (Plan, Material, Fuel, Kosten, Unterkunft)", { anker: ["plan-konflikte-tuer", "plan-konflikte"] });
  m("T14", J8, "lohn", "T14 ⑤ La paie lit les sigles PAR CODE et non par leur nom : BAE (250) et ATWS BED (400) ont changé de nom le 07.10, et le montant n'a pas bougé d'un centime", { anker: "lohn-sigles" });
  // Le Verlauf se LIT ici ; il ne se remet pas à zéro (clause 196, exclue :
  // effacer les protocoles détruirait le journal qui est la preuve du lauf).
  m("T14", J14, "master", "T14 ⑥ Le Gate Sweep et le registre de couverture se LISENT À L'ÉCRAN sous le Master, une seule fois, sur le paquet servi ; le Verlauf et le Speicher se lisent aussi, et aucun protocole n'est effacé", { anker: ["dg.pruefungen", "dg.system-health"], deckt: ["ansicht:diagnose", "ansicht:verlauf", "ansicht:speicher"] });

  return rangeNachZeit([...K, ...zusatz.map((z) => ({ kette: z.kette, tag: z.tag, profil: z.profil, text: z.text, ...(z.anker ? { anker: z.anker } : {}), ...(z.deckt ? { deckt: z.deckt } : {}), ...(z.glocke ? { glocke: z.glocke } : {}) }))]);
}

// ------------------------------------------------------------
//  LE RANG D'UN MAILLON SUIT LE TEMPS, PAS L'ORDRE D'ÉCRITURE (08.10.2026).
//
//  POURQUOI. Le rang d'un maillon sert à une seule chose : dire « la chaîne
//  s'est rompue au maillon ⑤ » dans la ligne de bilan de la chaîne
//  (concept §6, dernière phrase). Une chaîne dont le ⑥ se joue AVANT le ⑤
//  rend cette phrase fausse : on ne sait plus si ⑤ a échoué ou s'il n'avait
//  pas encore son objet. Mesuré sur la première écriture : sept des quatorze
//  chaînes avaient un maillon antérieur à son prédécesseur — parce que les
//  maillons sont écrits dans l'ordre du RÉCIT (le plus lisible pour l'humain)
//  et que le jour de chacun vient de la table du §5 (« premier jour
//  possible »), qui est l'ordre des FAITS.
//
//  LA PROSE NE PORTE PLUS SON NUMÉRO EN DUR. Un numéro écrit à la main dans le
//  texte aurait dérivé du champ dès le premier déplacement de jour : une
//  valeur, un écrivain. Le marqueur « T3 ⑦ » est donc POSÉ ici, depuis le rang
//  calculé, et un marqueur déjà présent en tête du texte est retiré d'abord.
//
//  À ÉGALITÉ DE JOUR, l'ordre d'écriture tranche : c'est celui du récit, donc
//  celui qui se lit. Et deux générations du Drehbuch rendent le même rang.
// ------------------------------------------------------------
const ZIFFERN = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩", "⑪", "⑫", "⑬", "⑭", "⑮", "⑯", "⑰", "⑱", "⑲", "⑳"];
const marqueWeg = (t) => String(t).replace(/^T\d+\s+[①-⑳]\s*/, "");

function rangeNachZeit(maillons) {
  const parKette = new Map();
  maillons.forEach((x, i) => {
    if (!parKette.has(x.kette)) parKette.set(x.kette, []);
    parKette.get(x.kette).push({ ...x, schreibung: i });
  });
  const out = [];
  for (const liste of parKette.values()) {
    liste.sort((a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : a.schreibung - b.schreibung));
    liste.forEach((x, k) => {
      const maillon = k + 1;
      const marque = ZIFFERN[k] || `(${maillon})`;
      out.push({ ...x, maillon, text: `${x.kette} ${marque} ${marqueWeg(x.text)}`, schreibung: undefined });
    });
  }
  // L'ordre de sortie reste celui de l'écriture : le Drehbuch range les gestes
  // par jour et par profil de toute façon, et garder cet ordre-ci rend le
  // fichier des chaînes lisible de bout en bout.
  return out.sort((a, b) => (a.kette < b.kette ? -1 : a.kette > b.kette ? 1 : a.maillon - b.maillon));
}
