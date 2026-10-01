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
//      rouvre un jour, ce sera par une parole de Wilfrid et non par mégarde.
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
import { readFileSync } from "node:fs";
import {
  DISPO_ALLOW, DROLE_LABEL, DROLE_IC, DROLE_DESC, DROLE_ORDER, DROLE_START,
  ROLE_TOPICS, SCHREIB_BEREICHE, ALLE_PROFILE, startAnsicht, darfSchreiben,
  bilanzAbschnitte, schreibRollen, istProfil,
} from "../roles.js";
import { KOORD_ROLLEN } from "../../modules/koordination/logic.js";
import { ABTEILUNGEN } from "../../modules/dokumentation/logic.js";
import { QM_FREIGABE_MELDEN_AN } from "../../modules/projekte/qmFreigabe.js";

const QM = "qm";
const sql = (f) => readFileSync(new URL("../../../supabase/migrations/" + f, import.meta.url), "utf8");

/** Les vues du Qualitätsmanagement, nommées une par une, dans leur ordre. */
const VUES = [
  "postfach",                                              // l'atterrissage (Wortlaut 287)
  "plan", "quartal", "bilanz", "monat", "datencenter", "dokumentation", // le socle
  // QM2 (01.10) : le registre des écarts, « Abweichungen und Maßnahmen » du
  // §8 du concept. Il entre par le socle commun, parce que signaler est
  // ouvert aux quinze ; mais c'est ICI qu'il compte vraiment, puisque le
  // Qualitätsmanagement est le seul profil dont ce registre est la matière.
  "abweichungen",
  // Wortlaut 325 (01.10) : le Josan-Assistent, au socle commun lui aussi.
  "assistent",
  "projekte",                                              // le cadre commandé, en lecture
  "ln", "bestaetigungen",                                  // la couverture et le confirmé
  "material", "fzliste", "unterkunft", "fahrgemeinschaft", "fuel", // les faits traversés
  "lohnauto", "loehne",                                    // la paie, EN LECTURE
  "msgs", "todos", "konto", "showroom",                    // le socle commun
];

/** Ce que les quatorze autres avaient AVANT, relevé sur la tête du 01.10 et
 *  figé ici : le nombre de leurs vues et leur écran d'accueil. */
const AUTRES = {
  master: [63, "datencenter"], chefin: [62, "gfcockpit"], teamleiter: [33, "koord"],
  einsatzleiter: [32, "cockpit"], unterkunft: [14, "unterkunft"],
  fahrgemeinschaft: [16, "fahrgemeinschaft"], statistiker: [17, "rentab"],
  kraftstoff: [23, "fuel"], fuhrpark: [23, "fzliste"], verwaltung: [24, "dokumente"],
  lohn: [20, "lohnauto"], material: [13, "material"], lnb: [13, "ln"],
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
    expect(DROLE_DESC[QM].split("·")[0].trim()).toMatch(/Postfach/);
    for (const mot of ["Audit-Probe", "Baustellenkontrollen", "QM-Freigabe", "Datenqualität"]) {
      expect(DROLE_DESC[QM], mot).toContain(mot);
    }
  });

  it("et il atterrit sur le Baustellen-Postfach, pas sur le module des Projekte", () => {
    expect(DROLE_START[QM]).toBe("postfach");
    expect(startAnsicht(QM)).toBe("postfach");
    expect(DISPO_ALLOW[QM][0], "et le repli allow[0] dit la même chose").toBe("postfach");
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

describe("QM1 ③ les quatre vues retirées restent dehors, chacune pour sa raison", () => {
  const FERMEES = {
    // 01.10.2026 : ces deux-ci ne sont pas un cloisonnement mais une regle de
    // coherence. Un ecran d ecriture de la Verwaltung exige la permission
    // d ecrire, et le concept ferme la Personalakte au Qualitaetsmanagement :
    // il lit la validite des pieces au Datencenter, leur source unique.
    dokumente: "un ecran d ecriture de la Verwaltung, et il n y ecrit pas",
    schulungen: "la meme regle de coherence",
    entscheidungen: "le n°60 réserve les menus à Wilfrid",
    berichte: "la direction seule",
    durchfuehrung: "ceux qui planifient, surveillent ou paient",
    verlauf: "le cloisonnement n°99, trois profils",
  };

  for (const [vue, raison] of Object.entries(FERMEES)) {
    it(`« ${vue} » lui reste fermée — ${raison}`, () => {
      expect(DISPO_ALLOW[QM]).not.toContain(vue);
    });
  }

  it("et les trois écrans que le concept nomme fermés le sont aussi", () => {
    for (const vue of ["medizinisch", "diagnose", "stamm"]) {
      expect(DISPO_ALLOW[QM], vue).not.toContain(vue);
    }
  });

  it("témoin positif : les vues qu'il DOIT avoir y sont bien", () => {
    for (const vue of ["postfach", "ln", "datencenter", "projekte", "loehne"]) {
      expect(DISPO_ALLOW[QM], vue).toContain(vue);
    }
  });
});

describe("QM1 ④ il lit la paie et il ne l'écrit pas", () => {
  it("les deux vues de paie que l'ordre du 01.10 lui donne", () => {
    expect(DISPO_ALLOW[QM]).toContain("lohnauto");
    expect(DISPO_ALLOW[QM]).toContain("loehne");
  });

  it("et aucune des deux autres : ni les abrechnungen, ni le mois clos", () => {
    expect(DISPO_ALLOW[QM]).not.toContain("lohn");
    expect(DISPO_ALLOW[QM]).not.toContain("lohnmonat");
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
  // Wortlaut 325 (01.10) : l'écran du Josan-Assistent, le collègue virtuel de
  // CHAQUE profil. Ce qu'il répond se juge question par question, par le droit
  // du profil (`lib/assistent/faktenraum.js`), jamais par l'entrée du menu.
  "assistent",
]);

describe("QM1 ⑥ personne d'autre n'a rien perdu", () => {
  for (const [profil, [vues, start]] of Object.entries(AUTRES)) {
    it(`${profil} garde ses ${vues} vues et son accueil « ${start} »`, () => {
      const avantQM2 = DISPO_ALLOW[profil].filter((v) => !SEIT_QM1.includes(v));
      expect(avantQM2, `${profil} a gagné ou perdu une vue hors de SEIT_QM1`)
        .toHaveLength(vues);
      expect(startAnsicht(profil)).toBe(start);
    });
  }

  it("les vues nées depuis QM1 sont données à TOUS, ou à personne de nouveau", () => {
    // Une vue du socle commun qui n'arriverait qu'à une partie des profils
    // serait un droit donné en passant, sans décision. Celles-là sont au
    // socle : elles arrivent aux quinze, master et chefin compris.
    for (const v of SEIT_QM1) {
      const sans = Object.entries(DISPO_ALLOW).filter(([, l]) => !l.includes(v)).map(([p]) => p);
      expect(sans, `« ${v} » manque à : ${sans.join(", ")}`).toEqual([]);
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
