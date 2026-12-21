// ============================================================
//  QM1 · LE QUINZIÈME PROFIL — CE QU'IL A, CE QU'IL N'A PAS, ET CE QUE
//  PERSONNE D'AUTRE N'A PERDU.
//  (Wortlaut 286 et 287 ; concept docs/KONZEPT-QUALITAETSMANAGER-2026-09-30.md)
//
//  CE QUE CE BANC MESURE, ET POURQUOI CHAQUE POINT.
//
//   ① LE PROFIL EXISTE, de bout en bout : son nom, son pictogramme unique, sa
//      fiche qui COMMENCE par son écran d'accueil (n°156), sa place dans
//      l'ordre d'affichage.
//
//   ② SA LISTE DE VUES EST EXACTEMENT CELLE-LÀ, nommée vue par vue. Un
//      `toHaveLength` l'aurait laissée dériver ; un ensemble nommé fait voir
//      l'ajout comme le retrait. C'est la leçon de la matinée, répétée trois
//      fois dans cette maison le même jour.
//
//   ③ LES QUATRE VUES RETIRÉES RESTENT DEHORS, chacune avec sa raison. Une
//      proposition n'étend pas un cloisonnement décidé, et si quelqu'un les
//      rouvre un jour, ce sera par une parole de Proprietaire et non par mégarde.
//
//   ④ IL LIT LA PAIE ET IL NE L'ÉCRIT PAS. C'est l'ordre du 01.10 (« nn il
//      doit lire ca..pour pouvoir signaler quand linfo est manquante ») et
//      c'est aussi sa limite : aucun domaine d'écriture de la paie ne le
//      nomme. Le banc mesure les deux moitiés, parce qu'une seule des deux
//      serait un demi-droit invérifiable.
//
//   ⑤ IL PROPOSE, IL N'ORDONNE PAS. Trois écritures et pas une de plus, et
//      aucune qui décide à la place d'une Abteilung : ni salaire, ni tarif, ni
//      affectation, ni les droits eux-mêmes, ni la sortie d'usine.
//
//   ⑥ PERSONNE D'AUTRE N'A RIEN PERDU. Les quatorze autres gardent le même
//      nombre de vues et le même écran d'accueil. C'est la garde que la mission
//      réclame explicitement, et c'est celle qui coûterait le plus cher si elle
//      manquait : un profil qui perd une vue ne s'en aperçoit qu'au moment où
//      quelqu'un en a besoin.
//
//   ⑦ LES DEUX TABLES QUI DIVERGEAIENT sont rattrapées, et leurs bancs
//      d'origine l'avaient réclamé avant moi : les rôles de la coordination et
//      le catalogue des Abteilungen à documenter.
//
//   ⑧ LA BASE LE CONNAÎT. Sans rôle serveur, le profil aurait vécu dans les
//      menus et n'aurait rien lu. Les trois migrations sont écrites, et ce banc
//      lit leur texte : la valeur d'enum, la correspondance, les deux
//      permissions de lecture de la paie.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const { readFileSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import {
  DISPO_ALLOW, DROLE_LABEL, DROLE_IC, DROLE_DESC, DROLE_ORDER, DROLE_START,
  ROLE_TOPICS, SCHREIB_BEREICHE, ALLE_PROFILE, startAnsicht, metierAnsicht, LAGE_ANSICHT, darfSchreiben,
  bilanzAbschnitte, schreibRollen, istProfil,
} from "../roles.js";
import { KOORD_ROLLEN } from "../../modules/koordination/logic.js";
import { ABTEILUNGEN } from "../../modules/dokumentation/logic.js";
import { QM_FREIGABE_MELDEN_AN } from "../../modules/projekte/qmFreigabe.js";

const QM = "qm";
const sql = (f) => readFileSync(new URL("../../../supabase/migrations/" + f, import.meta.url), "utf8");

/** Les vues du Qualitätsmanagement, nommées une par une, dans leur ordre. */
const VUES = [
  // 01.10.2026 · QM3 — SON UBERSICHT EN TETE : c est l ecran que Proprietaire a
  // demande, « un module qui guide le Qualitatsmanager a avoir un Ubersicht
  // general de tt ce qu il a a faire », et c est desormais son atterrissage.
  "qmcockpit",
  "postfach",                                              // son plan de travail (Wortlaut 287)
  // 07.10.2026 · SMART v2 (clause 384, réponse 1) : la Lage, l'écran d'arrivée
  // de CHAQUE profil, au socle commun ; le Postfach reste son écran de métier.
  "lage",
  "plan", "quartal", "bilanz", "monat", "datencenter", "dokumentation", // le socle
  // QM2 (01.10) : le registre des écarts, « Abweichungen und Maßnahmen » du
  // §8 du concept. Il entre par le socle commun, parce que signaler est
  // ouvert aux quinze ; mais c'est ICI qu'il compte vraiment, puisque le
  // Qualitätsmanagement est le seul profil dont ce registre est la matière.
  "abweichungen",
  // Wortlaut 325 (01.10) : le Josan-Assistent, au socle commun lui aussi.
  "assistent",
  "projekte",                                              // le cadre commandé, en lecture
  // La file, ouverte par la clause 287 : « Sa file s ouvre par defaut sur
  // Meine ». Elle reste UNE file, celle de tout le monde.
  "entscheidungen",
  "ln", "bestaetigungen",                                  // la couverture et le confirmé
  // 07.10.2026 · lot Q1, ORDRE DE PROPRIETAIRE : « il doit avoir l acces
  // egalement a document & scheine ». La mesure a montre que le manque etait
  // plus large que la demande, et d ou il venait : le §12 du concept du 30.09
  // range ces vues aux rangs 3, 5, 6, 8 et 9, et la liste cablee par QM1
  // s etait arretee avant. TOUTES EN LECTURE : ouvrir une vue n ouvre aucun
  // droit d ecriture, et le banc q1-q4 le mesure domaine par domaine.
  "durchfuehrung",                                         // le CONSTATE (§9 : prevu, constate, confirme)
  "dokumente", "schulungen", "psakleidung",                // les Scheine, les Unterweisungen, l EH&S
  // R33 · 27.10.2026 (décision b de la coordination) : les neuf vues du Fuhrpark, en LECTURE
  // (fzpostfach reste dehors : une boîte de travail, pas une vue).
  "material", "fzliste", "fzzuord", "fzprotokoll", "fzfuehrerschein", "fzadac", "fzwartung", "fzereignis",
  "fzfahrten", "fzversicherung", "fzkosten", "unterkunft", "fahrgemeinschaft", "fuel", // les faits traversés
  "lohnauto", "loehne",                                    // la paie, EN LECTURE
  "berichte", "verlauf",                                   // son Qualitatsbericht (Aufgabe 8), l analyse de cause (Aufgabe 7)
  "msgs", "todos", "konto", "showroom",                    // le socle commun
  // 08.10.2026 · clause 396 (lot Q6) : l Audit-Mappe, l outil que Proprietaire lui
  // donne pour « preparer un audit de la DB ». En fin de liste.
  "auditmappe", "antr", "abwesenheiten",  // 22.10.2026 · CONSIGNES-SIM5.md §0 bis l.280 (Proprietaire, 23 h 20) : « le profil QM doit avoir acces au anfrage de tank et aux urlaub » — « fuel » y etait deja ; les deux files Urlaub entrent EN FIN DE LISTE (n°156 : allow[0] ne bouge pas). LECTURE seule.
  // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300 : les 24 vues de la matrice,
  // dans son ordre — montants par personne et santé MASQUÉS, aucun droit d'écriture de plus.
  "cockpit", "gfcockpit", "koord", "todosall", "ziele", "ueberwachung", "finanzen", "rentab", "statzuord",
  "statkosten", "defizit", "fzpostfach", "matverfolgung", "wa", "unbest", "lohn", "lohnmonat", "speicher",
  "diagnose", "stamm", "urlaubverw", "kosten", "medizinisch", "notation",
];

/** Ce que les quatorze autres avaient AVANT, relevé sur la tête du 01.10 et
 *  figé ici : le nombre de leurs vues et leur écran d'accueil. */
const AUTRES = {
  master: [63, "datencenter"], chefin: [62, "gfcockpit"], teamleiter: [33, "koord"],
  einsatzleiter: [33, "cockpit"], unterkunft: [14, "unterkunft"],  // 33 et non 32 depuis le §0 bis l.278 (23 h 25) : « le einsatzleiter doit pouvoir voir les stammdaten » — un GAIN, pas une perte.
  fahrgemeinschaft: [16, "fahrgemeinschaft"], statistiker: [17, "rentab"],
  kraftstoff: [23, "fuel"], fuhrpark: [23, "fzliste"], verwaltung: [24, "dokumente"],
  lohn: [20, "lohnauto"], material: [13, "material"], lnb: [14, "ln"],   // lnb 13 → 14 : + projekte (04.12.2026, PROPRIÉTAIRE « oui c est neccessaire », DECISIONS-PROPRIETAIRE.md ; VOIR seulement, migration 20261204400000) ; son accueil de métier reste « ln »
  projektmanager: [13, "projekte"],
};

describe("QM1 ① le profil existe de bout en bout", () => {
  it("il est le quinzième, nommé, et c'est un vrai profil", () => {
    expect(ALLE_PROFILE).toHaveLength(15);
    expect(ALLE_PROFILE).toContain(QM);
    expect(istProfil(QM)).toBe(true);
    expect(DROLE_LABEL[QM]).toBe("Qualitätsmanagement");
    expect(DROLE_ORDER).toContain(QM);
  });

  it("son pictogramme est le sien, et aucun autre ne le porte", () => {
    expect(DROLE_IC[QM]).toBe("🔍");
    const vus = Object.entries(DROLE_IC).filter(([d, i]) => d !== QM && i === DROLE_IC[QM]);
    expect(vus, "une icône par profil, jamais deux fois la même").toEqual([]);
  });

  it("sa fiche COMMENCE par son écran d'accueil (n°156) et nomme ses Aufgaben", () => {
    expect(DROLE_DESC[QM]).toBeTruthy();
    expect(DROLE_DESC[QM].split("·")[0].trim()).toMatch(/QM-Übersicht/);   // 30.10.2026 · QCM C9 : son écran de métier
    expect(DROLE_DESC[QM], "le Postfach reste nommé").toContain("Baustellen-Postfach");
    for (const mot of ["Audit-Probe", "Baustellenkontrollen", "QM-Freigabe", "Datenqualität"]) {
      expect(DROLE_DESC[QM], mot).toContain(mot);
    }
  });

  // 01.10.2026 · QM3 — L ATTERRISSAGE CHANGE, ET LA PREMISSE AUSSI.
  //
  //  Ce point tenait « postfach », tranche par le §18 du concept CONTRE la
  //  proposition du §12 : « son poste de travail reel est le
  //  Baustellen-Postfach, d ou partent ses trois ecrans ».
  //
  //  01.10.2026 · QM3 — J AI FAIT ENTRER ICI « qmcockpit », ET JE L AI REMIS
  //  OU IL ETAIT. Mon raisonnement : l Ubersicht demandee le meme jour par
  //  Proprietaire faisait tomber la premisse du §18. Mais la clause 287 ne raisonne
  //  pas, elle TRANCHE : « PREMIERE DECISION, L ECRAN D ATTERRISSAGE : c est
  //  `postfach`, le Baustellen-Postfach », et la clause 286 donne au concept
  //  force de loi. Proprietaire a demande un module qui le guide, il n a pas demande
  //  a changer la porte par laquelle il entre.
  //  CE POINT TIENT DONC LES DEUX : l atterrissage est celui de la clause, et
  //  l Ubersicht existe, en TETE de sa liste de vues, a un clic de son menu.
  it("son écran de métier est la QM-Übersicht (QCM C9), et jamais le module des Projekte", () => {
    // 30.10.2026 · QCM C9 (Inhaber-Entscheid) : « écran QM comme écran métier » — la décision que
    // roles.js (DROLE_START.qm) attendait. Avant : le Postfach (clause 287).
    expect(DROLE_START[QM]).toBe("qmcockpit");
    // 07.10.2026 · clause 384 (réponse 1) : il ARRIVE sur sa Lage ; son écran de
    // MÉTIER se lit par metierAnsicht.
    expect(startAnsicht(QM)).toBe(LAGE_ANSICHT);
    expect(metierAnsicht(QM)).toBe("qmcockpit");
    expect(DROLE_START[QM], "projekte signerait ses gestes « Projektmanager »").not.toBe("projekte");
    expect(DISPO_ALLOW[QM], "le Postfach est son plan de travail").toContain("postfach");
    expect(DISPO_ALLOW[QM][0], "et son Ubersicht ouvre sa liste").toBe("qmcockpit");
  });
});

describe("QM1 ② sa liste de vues est exactement celle-là", () => {
  it("vue par vue, dans son ordre, sans une de plus ni une de moins", () => {
    expect(DISPO_ALLOW[QM]).toEqual(VUES);
  });

  it("aucune vue n'y figure deux fois", () => {
    expect([...new Set(DISPO_ALLOW[QM])]).toHaveLength(DISPO_ALLOW[QM].length);
  });
});

describe("QM1 ③ les vues retirées restent dehors, chacune pour sa raison", () => {
  const FERMEES = {
    // 07.10.2026 — CINQ DE CES VUES SONT OUVERTES PAR LE LOT Q1, et il faut
    // dire POURQUOI plutot que de les effacer en silence. Proprietaire, le 07.10 :
    // « il doit avoir l acces egalement a document & scheine ».
    //
    // Le motif ecrit ici le 01.10 — « un ecran d ecriture de la Verwaltung, et
    // il n y ecrit pas » — confondait VOIR et ECRIRE. La matrice tient les
    // deux questions separees : une vue se demande a DISPO_ALLOW, un acte a
    // darfSchreiben, et le banc q1-q4 mesure qu aucune de ces vues n a ouvert
    // un droit d ecriture au passage. « berichte » entre avec son droit de
    // lecture nomme, berichte_lesen, sans quoi l ecran se serait ouvert vide.
    // « durchfuehrung » ferme le trio que le §9 du concept interdit de
    // confondre : le prevu, le constate, le confirme.
    //
    // CE QUI RESTAIT FERME (medizinisch, « le masque du medical s applique a
    // lui, clause 286 ⑨ ») s ouvre EN LECTURE : r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300.
    // Le masque, lui, reste : la vue s ouvre, les données de santé non.
  };

  for (const [vue, raison] of Object.entries(FERMEES)) {
    it(`« ${vue} » lui reste fermée — ${raison}`, () => {
      expect(DISPO_ALLOW[QM]).not.toContain(vue);
    });
  }

  it("les trois écrans que le concept nommait fermés s'ouvrent EN LECTURE, sans un droit d'écriture", () => {
    // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300
    for (const vue of ["medizinisch", "diagnose", "stamm"]) {
      expect(DISPO_ALLOW[QM], vue).toContain(vue);
    }
    for (const b of ["stammdaten", "verwaltung", "dateien"]) expect(darfSchreiben(b, QM), b).toBe(false);
  });

  // 01.10.2026 · QM3 — LA FILE S OUVRE, ET C EST LA CLAUSE 287 QUI L OUVRE.
  //
  //  `entscheidungen` figurait ci-dessus parmi les vues fermees, au motif que
  //  le n°60 reserve les menus a Proprietaire. Le motif etait juste le matin ; la
  //  clause 287 est venue l apres-midi et elle dit le contraire en toutes
  //  lettres : « Les regles neuves portent besitzer: "qm" (…) Sa file s ouvre
  //  par defaut sur "Meine". » Une file qui s ouvre sur un filtre suppose un
  //  ecran pour la montrer.
  //  ET LA MESURE TRANCHAIT DEJA : `entscheidungenFuer("qm", …)` rendait SEIZE
  //  faits le 01.10, et il n avait aucune porte pour en voir un seul.
  it("la file de décision lui est OUVERTE (Wortlaut 287), et elle reste UNE file", () => {
    expect(DISPO_ALLOW[QM]).toContain("entscheidungen");
    // Ni seconde file, ni seconde table : c est la meme que celle des autres.
    expect(DISPO_ALLOW.chefin).toContain("entscheidungen");
    expect(DISPO_ALLOW.master).toContain("entscheidungen");
  });

  it("témoin positif : les vues qu'il DOIT avoir y sont bien", () => {
    for (const vue of ["postfach", "ln", "datencenter", "projekte", "loehne", "qmcockpit"]) {
      expect(DISPO_ALLOW[QM], vue).toContain(vue);
    }
  });
});

describe("QM1 ④ il lit la paie et il ne l'écrit pas", () => {
  it("les deux vues de paie que l'ordre du 01.10 lui donne", () => {
    expect(DISPO_ALLOW[QM]).toContain("lohnauto");
    expect(DISPO_ALLOW[QM]).toContain("loehne");
  });

  it("les deux autres aussi, EN LECTURE : les abrechnungen et le mois clos", () => {
    // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300 — il voit, il n'écrit pas (montants par personne masqués).
    expect(DISPO_ALLOW[QM]).toContain("lohn");
    expect(DISPO_ALLOW[QM]).toContain("lohnmonat");
    expect(darfSchreiben("lohn", QM)).toBe(false);
  });

  it("aucun domaine d'écriture de la paie ne le nomme", () => {
    for (const b of ["lohn", "lohn_abzuege", "lohn_export", "abschluss", "buero"]) {
      expect(darfSchreiben(b, QM, null), b).toBe(false);
    }
  });

  it("le serveur lui donne les deux permissions de LECTURE, et pas une d'écriture", () => {
    const t = sql("20261001120200_qm1_lohn_lesen_qualitaetsmanagement.sql");
    expect(t).toContain("('qualitaetsmanagement', 'lohn.select')");
    expect(t).toContain("('qualitaetsmanagement', 'lohnsatz.select')");
    expect(t, "aucune insertion qui ne soit un select").not.toMatch(/'qualitaetsmanagement',\s*'[a-z_]+\.(insert|update|delete)'/);
  });
});

describe("QM1 ⑤ il propose, il n'ordonne pas", () => {
  it("il libère un modèle, et il rejoint les trois sans les remplacer", () => {
    expect(darfSchreiben("qm_freigabe", QM, null)).toBe(true);
    expect([...schreibRollen("qm_freigabe", null)].sort())
      .toEqual(["chefin", "master", "qm", "teamleiter"]);
  });

  it("il documente sa propre Abteilung, et c'est la qualité, pas la coordination", () => {
    expect(darfSchreiben("dokumentation", QM, null)).toBe(true);
    const sienne = ABTEILUNGEN.filter((a) => (a.profile || []).includes(QM));
    expect(sienne.map((a) => a.id)).toEqual(["qualitaet"]);
    const koord = ABTEILUNGEN.find((a) => a.id === "koordination");
    expect(koord.profile, "la Koordination est celle du Teamleiter").not.toContain(QM);
  });

  it("et il ne décide à la place de personne : ni affectation, ni tarif, ni droits", () => {
    for (const b of ["einsatz_freigabe", "entscheidung", "nachtrag", "nachtrag_entscheiden",
      "kosten", "plan", "verlauf", "verwaltung"]) {
      expect(darfSchreiben(b, QM, null), b).toBe(false);
    }
  });

  it("les sujets de messagerie sont les deux que le concept nomme, et pas le fil de paie", () => {
    expect(ROLE_TOPICS[QM]).toEqual(["allgemein", "problem"]);
    expect(ROLE_TOPICS[QM], "le fil lohn est la paie de chaque salarié").not.toContain("lohn");
  });

  it("ses blocs de Wochenbilanz : le socle, le matériel et ses deux blocs, jamais les euros", () => {
    const b = bilanzAbschnitte(QM);
    expect(b, "un profil non tranché lirait zéro bloc").not.toEqual([]);
    expect(b).toEqual(["01", "02", "03", "05", "06", "07", "08", "09"]);
    expect(b, "le 04 est le seul bloc en euros de cet écran").not.toContain("04");
  });
});

// 01.10.2026 · QM2 — CE POINT TENAIT UN CHIFFRE, IL TIENT MAINTENANT SA RÈGLE.
//
//  Il gelait le NOMBRE de vues de chaque profil, et son titre disait pourquoi :
//  « personne d'autre n'a rien perdu ». Le chiffre n'était qu'un moyen, et il
//  s'est retourné contre son intention au premier écran donné au socle commun :
//  le registre des écarts est entré dans `STATS_BASE`, les quatorze profils ont
//  gagné une vue, et ce point les a tous déclarés en faute pour un gain.
//
//  Il tient donc ce qu'il VOULAIT dire. Les vues nées depuis QM1 sont nommées
//  une par une ci-dessous, avec leur raison ; le compte d'avant doit se
//  retrouver EXACTEMENT quand on les met de côté. Une vue retirée rougit
//  toujours, et une vue ajoutée en silence, sans passer par cette liste,
//  rougit aussi — ce que la version d'avant ne savait pas distinguer.
const SEIT_QM1 = Object.freeze([
  // QM2 (01.10) : l'écran du registre des écarts. Il entre au socle commun
  // parce que SIGNALER est ouvert aux quinze profils, et qu'un droit sans
  // porte n'est pas un droit. Ce que chacun y voit reste borné par
  // `nkSichtbarFuer`, dans le module, et ses gestes par `torWache`.
  "abweichungen",
  // QM3 (01.10) : l Ubersicht du Qualitaetsmanagement. Elle va a lui, a la
  // Geschaeftsfuehrung et a l Administrator — pas au socle commun : c est SON
  // cockpit, et la direction le lit parce que l Aufgabe 8 lui adresse le
  // rapport de qualite.
  "qmcockpit", "fzteam",   // fzteam (12.11.2026, PROPRIÉTAIRE 14:18Z, DECISIONS.md:47) : « Fahrzeuge meines Teams », au Teamleiter SEUL, lecture
  // Wortlaut 325 (01.10) : l'écran du Josan-Assistent, le collègue virtuel de
  // CHAQUE profil. Ce qu'il répond se juge question par question, par le droit
  // du profil (`lib/assistent/faktenraum.js`), jamais par l'entrée du menu.
  "assistent",
  // 07.10.2026 · SMART v2 (clause 384, réponse 1) : la Lage, écran d'arrivée de
  // chaque profil, au socle commun. Ce qu'elle MONTRE se juge fait par fait
  // par la file unique (entscheidungenFuer), jamais par l'entrée du menu.
  "lage",
  // 08.10.2026 · clause 396 (lot Q6) : l'Audit-Mappe, l'outil du
  // Qualitätsmanagement pour préparer un audit de la DB.
  "auditmappe",
]);

// 30.10.2026 · QCM LOS-R1 (Inhaber-Entscheide) : une vue EXISTANTE donnée à un profil de plus,
// nommée ici avec sa décision — C5 b (l'Einsatzleitung attribue des tâches), B7 b (la paie voit les congés).
const GEWAEHRT_QCM = Object.freeze({ einsatzleiter: ["todosall"], lohn: ["urlaubverw"] });
// 09.11.2026 · G40 (Proprietaire) : une vue RETIRÉE sur décision explicite, nommée ici — l Einsatzleitung ne voit en aucun cas les salaires.
const ENTZOGEN_G40 = Object.freeze({ einsatzleiter: ["lohnauto"] });

describe("QM1 ⑥ personne d'autre n'a rien perdu", () => {
  for (const [profil, [vues, start]] of Object.entries(AUTRES)) {
    it(`${profil} garde ses ${vues} vues et son accueil « ${start} »`, () => {
      const avantQM2 = DISPO_ALLOW[profil].filter((v) => !SEIT_QM1.includes(v) && !(GEWAEHRT_QCM[profil] || []).includes(v));
      for (const v of ENTZOGEN_G40[profil] || []) expect(DISPO_ALLOW[profil], `G40 : ${profil} ne voit plus « ${v} »`).not.toContain(v);
      expect(avantQM2, `${profil} a gagné ou perdu une vue hors de SEIT_QM1`)
        .toHaveLength(vues - (ENTZOGEN_G40[profil] || []).length);
      // 07.10.2026 · clause 384 (réponse 1) : l'arrivée est la Lage pour tous ;
      // l'accueil de MÉTIER, lui, n'a pas bougé.
      expect(startAnsicht(profil)).toBe(LAGE_ANSICHT);
      expect(metierAnsicht(profil)).toBe(start);
    });
  }

  // 01.10.2026 · QM3 — CE POINT DISAIT « A TOUS OU A PERSONNE », ET C ETAIT
  //  TROP FORT D UNE MOITIE.
  //
  //  Ecrit pour `abweichungen`, qui entre au SOCLE COMMUN et arrive donc aux
  //  quinze, il confondait deux choses : une vue ajoutee au socle, et une vue
  //  ajoutee tout court. `qmcockpit` est le cockpit d un profil, comme
  //  `gfcockpit` ou `rentab` : il ne va pas aux quinze, et il ne doit pas.
  //
  //  Ce qu il tient maintenant est ce qu il voulait dire : aucun droit ne se
  //  donne EN PASSANT. Une vue neuve est soit au socle — et alors elle arrive
  //  aux quinze —, soit nommee avec la liste exacte des profils qu elle
  //  atteint. Un profil de plus ou de moins fait rougir ce point.
  const SEIT_QM1_JE_PROFIL = Object.freeze({
    // Au socle : signaler un ecart est ouvert aux quinze, et un droit sans
    // porte n est pas un droit.
    abweichungen: null,
    // Le cockpit du Qualitaetsmanagement : a lui, et a la direction parce que
    // l Aufgabe 8 lui adresse le rapport de qualite.
    qmcockpit: ["master", "chefin", "qm"],  fzteam: ["teamleiter"],   // fzteam (12.11.2026, PROPRIÉTAIRE, DECISIONS.md:47) : ses véhicules d équipe, en lecture, à lui seul
    // 01.10.2026 · clause 325 (fenetre 1) : l ecran du Josan-Assistent est le
    // collegue virtuel de CHAQUE profil. Il entre au socle commun, donc aux
    // quinze ; ce qu il repond, lui, se juge question par question par le
    // droit du profil, et jamais par l entree du menu.
    assistent: null,
    // 07.10.2026 · clause 384 (réponse 1) : la Lage est au socle, donc aux quinze.
    lage: null,
    // 08.10.2026 · clause 396 (lot Q6) : l Audit-Mappe va au Qualitaetsmanagement,
    // dont c est l outil, et aux deux profils qui ecrivent partout ; exactement
    // le standard du domaine `audit_mappe`.
    auditmappe: ["master", "chefin", "qm"],
  });

  it("les vues nées depuis QM1 vont au socle, ou à une liste NOMMÉE de profils", () => {
    expect(Object.keys(SEIT_QM1_JE_PROFIL).sort(), "une vue neuve sans destinataires écrits")
      .toEqual([...SEIT_QM1].sort());
    for (const [v, liste] of Object.entries(SEIT_QM1_JE_PROFIL)) {
      const quiLaVoit = Object.entries(DISPO_ALLOW)
        .filter(([, l]) => l.includes(v)).map(([p]) => p).sort();
      if (liste === null) {
        expect(quiLaVoit, `« ${v} » est au socle : elle doit arriver aux quinze`)
          .toEqual(Object.keys(DISPO_ALLOW).sort());
      } else {
        expect(quiLaVoit, `« ${v} » n'atteint pas exactement les profils nommés`)
          .toEqual([...liste].sort());
      }
    }
  });

  it("et le domaine de la QM-Freigabe n'a retiré personne", () => {
    for (const r of ["master", "chefin", "teamleiter"]) {
      expect(darfSchreiben("qm_freigabe", r, null), r).toBe(true);
    }
  });
});

describe("QM1 ⑦ les deux tables qui divergeaient de la matrice", () => {
  it("les rôles de la coordination le nomment : sans lui, aucune tâche ne lui revient", () => {
    expect(KOORD_ROLLEN).toContain(QM);
  });

  it("et chaque profil de la matrice y est, aucun ne manque", () => {
    const manquants = ALLE_PROFILE.filter((r) => !KOORD_ROLLEN.includes(r));
    expect(manquants, "une liste écrite à la main finit toujours par diverger").toEqual([]);
  });

  it("chaque profil a au moins une Abteilung à documenter", () => {
    const sans = ALLE_PROFILE.filter((d) => d !== "master" && d !== "chefin"
      && !ABTEILUNGEN.some((a) => (a.profile || []).includes(d)));
    expect(sans).toEqual([]);
  });
});

describe("QM1 ⑧ la base le connaît, sinon il n'aurait rien lu", () => {
  it("la valeur d'enum existe, dans son propre fichier", () => {
    expect(sql("20261001120000_qm1_rolle_qualitaetsmanagement.sql"))
      .toContain("add value if not exists 'qualitaetsmanagement'");
  });

  it("la correspondance le nomme, et le rattrapage ne touche que les rôles nuls", () => {
    const t = sql("20261001120100_qm1_rolle_aus_drole_qualitaetsmanagement.sql");
    expect(t).toMatch(/when p_drole = 'qm'\s+then 'qualitaetsmanagement'::public\.rolle/);
    expect(t).toMatch(/where p\.rolle is null/);
    expect(t, "un rattrapage ne réécrit jamais un rôle posé").not.toMatch(/where p\.rolle is not null/);
  });

  it("et les quinze profils de la matrice sont tous nommés dans la correspondance", () => {
    const t = sql("20261001120100_qm1_rolle_aus_drole_qualitaetsmanagement.sql");
    for (const d of ALLE_PROFILE) {
      expect(t, `${d} doit avoir un rôle serveur, sinon aucun droit`)
        .toMatch(new RegExp("p_drole = '" + d + "'"));
    }
  });

  it("la cloche de la libération le prévient, et il ne se prévient pas lui-même", () => {
    expect(QM_FREIGABE_MELDEN_AN).toContain(QM);
    expect(SCHREIB_BEREICHE.qm_freigabe.standard, "il libère donc il est sauté quand c'est lui")
      .toContain(QM);
  });
});
