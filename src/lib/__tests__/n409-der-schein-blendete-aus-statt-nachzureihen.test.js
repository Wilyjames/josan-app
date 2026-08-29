// ============================================================
//  DEFAUT n°409 — LE TITRE MASQUAIT AU LIEU DE FAIRE RECULER.
//
//  MESURE EN PRODUCTION, 29.08.2026 (registre K-0190, Kasten
//  P-R08-BAUSTELLE, role master, temoin AVANT / APRES sur le meme ecran) :
//  une Funktion « 150 SA » posee sur une ligne du jour, un seul des six
//  candidats porteur du Sakra, et le panneau de l'Assistent passe de SEIZE
//  pastilles nommees a DOUZE. Les quatre fixtures P-R01-* sans Schein,
//  nommees a l'ecran une seconde plus tot, avaient disparu. Le libelle le
//  disait lui-meme, et c'est lui qui a trahi la regle :
//        « 🎓 Schein für 150 SA · 4 ohne Schein ausgeblendet »
//  AUSGEBLENDET : masques.
//
//  CE QUE LE WORTLAUT DEMANDE, verbatim (entree 30) : « celui qui n'a pas la
//  qualification de cette fonction n'a rien a faire EN TETE DE LISTE ». Un
//  RANG, pas une porte. Et le poids qui l'applique, `SCHEIN_GEWICHT.fehlt =
//  -400`, est commente dans le module comme un poids delibere ecrasant —
//  ecrasant, jamais supprimant. Le filtre de `rangliste` le court-circuitait :
//  l'ecarte n'etait plus la pour etre classe, donc le poids ne servait a rien.
//
//  CE QU'IL COUTAIT : le seul homme libre un samedi, sans Sakra SAISI mais
//  employable sur une autre ligne du meme jour, quittait l'assistant sans
//  qu'aucun ecran ne le nomme. `inReserve` portait bien ses noms — et
//  n'etait lu NULLE PART hors des bancs (verifie le 29.08). Un filtre
//  silencieux, celui-la meme que le n°325 avait chasse de la porte et qui
//  restait, intact, un etage plus bas.
//
//  LA CORRECTION, et sa limite : deux etages de classement (titulaires
//  d'abord, les autres ensuite), personne ne quitte la liste. L'etage
//  garantit ce que l'arithmetique ne garantissait pas : -400 est un grand
//  nombre, mais une charge mensuelle assez lourde finit par le rattraper et
//  le titulaire repassait deuxieme.
//
//  LES DEUX ETAGES DU BANC :
//   · UNIT — `rangliste` / `kandidatenBefund`, la surface exportee.
//   · KETTE — la porte reelle (conges) en amont : un RECUL ne doit jamais
//     ressusciter quelqu'un que la porte a REFUSE ; et le cablage de
//     l'ecran en aval, sans lequel le recul serait aussi muet que l'etait
//     le masquage.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { kandidatenBefund, freieKandidaten } from "../planungsAssistent.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };     // porte le Sakra
const BERND = { id: "ma-bernd", name: "Bernd Klein" };   // aucun Schein
const CARLA = { id: "ma-carla", name: "Carla Weiss" };   // Sakra perime

const SD = { mitarbeiter: [ANNA, BERND, CARLA] };
const QUALIS = [
  { id: "q1", maId: "ma-anna", name: "Sakra-Schein", ablauf: "2028-01-01" },
  { id: "q3", maId: "ma-carla", name: "Sakra-Schein", ablauf: "2025-01-01" },
];
const CTX = { sd: SD, namen: SD.mitarbeiter.map((m) => m.name), qualis: QUALIS };

const semaine = (pers = []) => ({
  tag: "KW30", monday: new Date("2026-07-20T00:00:00").toISOString(),
  blocks: [{
    titles: Array.from({ length: 7 }, () => ""),
    days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00", kunde: "", anr: "", status: "" })),
    pers, mat: [],
  }],
});

// ============================================================
//  ETAGE UNIT
// ============================================================
describe("UNIT · n°409 — le titre fait reculer, il n'efface plus", () => {
  it("ROUGE-AVANT · les deux sans titre restent PROPOSABLES — c'est le fait mesure", () => {
    const b = kandidatenBefund(semaine(), 0, CTX, { funktion: "150 SA" });
    // AVANT le correctif, cette liste valait exactement ["Anna Muster"] :
    // Bernd et Carla etaient sortis de la liste, comptes dans `gefiltert`,
    // nommes dans `inReserve` — un champ qu'aucun ecran ne lisait.
    expect(b.kandidaten, "les trois sont proposes, aucun ne disparait").toHaveLength(3);
    expect(b.kandidaten, "sans Schein, mais present").toContain(BERND.name);
    expect(b.kandidaten, "Schein perime, mais present").toContain(CARLA.name);
  });

  it("le titulaire est EN TETE — le Wortlaut (30) demande un rang, et le rang est tenu", () => {
    const b = kandidatenBefund(semaine(), 0, CTX, { funktion: "150 SA" });
    expect(b.kandidaten[0], "celui qui porte le Sakra passe le premier").toBe(ANNA.name);
  });

  it("l'ecran peut DIRE le recul : combien, et lesquels", () => {
    const b = kandidatenBefund(semaine(), 0, CTX, { funktion: "150 SA" });
    expect(b.nachgereiht.anzahl, "deux reculés, et on le dit").toBe(2);
    expect([...b.nachgereiht.namen].sort(), "nommement, comme le n°325 l'exige des refus")
      .toEqual([BERND.name, CARLA.name].sort());
    expect(b.abgelaufen, "et le titre PERIME reste nomme a part, a faire renouveler")
      .toEqual([CARLA.name]);
  });

  it("l'etage tient meme quand l'arithmetique lache : le titulaire surcharge reste devant", () => {
    // -400 est un grand nombre, pas un infini. `monatsLast` vaut -0,02 par
    // minute : 30 000 minutes de plus au compteur d'Anna suffisaient a la
    // faire passer DERRIERE Bernd, qui n'a aucun titre. Deux etages, et la
    // question ne se pose plus.
    const charge = { sd: SD, namen: CTX.namen, qualis: QUALIS,
      monatsMinuten: { "anna muster": 30000 } };
    const b = kandidatenBefund(semaine(), 0, charge, { funktion: "150 SA" });
    expect(b.kandidaten[0], "le titre passe avant le score, toujours").toBe(ANNA.name);
  });

  it("aucun titulaire enregistre : personne n'est recule, et l'ecran le dit deja", () => {
    const b = kandidatenBefund(semaine(), 0, { ...CTX, qualis: [] }, { funktion: "150 SA" });
    expect(b.kandidaten).toHaveLength(3);
    expect(b.nachgereiht.anzahl, "un fichier muet ne declasse personne").toBe(0);
    expect(b.keinScheinHinterlegt, "et ca, c'est deja dit depuis le n°325").toBe(true);
  });

  it("sans fonction demandee, le titre n'a rien a departager", () => {
    const b = kandidatenBefund(semaine(), 0, CTX, {});
    expect(b.kandidaten).toHaveLength(3);
    expect(b.nachgereiht.anzahl).toBe(0);
  });

  it("`alleZeigen` ne decide plus QUI est vu — tout le monde l'est — mais dans quel ORDRE", () => {
    const avecTitre = freieKandidaten(semaine(), 0, CTX, { funktion: "150 SA" });
    const scoreBrut = freieKandidaten(semaine(), 0, CTX, { funktion: "150 SA", alleZeigen: true });
    expect(avecTitre.slice().sort(), "la meme population des deux cotes")
      .toEqual(scoreBrut.slice().sort());
    expect(avecTitre[0], "titulaires d'abord").toBe(ANNA.name);
  });
});

// ============================================================
//  ETAGE KETTE — la porte en amont, l'ecran en aval
// ============================================================
describe("KETTE · un RECUL n'est pas une reouverture : la porte garde ses refus", () => {
  it("celui que la porte refuse ne revient pas par la liste des reculés", () => {
    // Anna porte le Sakra ET est en conge : le titre ne la fait pas rentrer,
    // et le recul des autres ne la ressuscite pas. Les exclusions dures
    // restent au-dessus du titre — c'est la regle que le n°409 ne touche pas.
    const ktx = {
      stammdaten: { dokumentRegel: "nur_vorhandene" },
      maDokumente: [], dokumentTypen: [], maFunktionen: {}, schulungen: [], verfuegbarkeit: {},
      antraege: [{ typ: "urlaub", art: "Urlaub", status: "genehmigt",
        name: ANNA.name, von: "2026-07-20", bis: "2026-07-20" }],
    };
    const b = kandidatenBefund(semaine(), 0, { ...CTX, tuerKontext: ktx }, { funktion: "150 SA" });
    expect(b.kandidaten, "un homme en conge n'est jamais un candidat").not.toContain(ANNA.name);
    expect(b.gesperrt.anzahl, "et la porte le compte, avec son motif").toBe(1);
    // Plus aucun titulaire libre : personne n'est donc recule, tout le monde
    // est a egalite devant le score.
    expect(b.nachgereiht.anzahl).toBe(0);
    expect(b.kandidaten.slice().sort()).toEqual([BERND.name, CARLA.name].sort());
  });
});

describe("KETTE · aval — le recul se DIT a l'ecran, sinon on a change de silence", () => {
  const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");

  it("le mot « ausgeblendet » a quitte le panneau de l'Assistent", () => {
    expect(APP.includes("ohne Schein ausgeblendet"),
      "ce mot decrivait un masquage qui n'existe plus").toBe(false);
  });

  it("le panneau lit `nachgereiht` et marque CHAQUE ligne reculee", () => {
    expect(APP).toMatch(/befund\.nachgereiht\.anzahl/);
    expect(APP).toMatch(/nachgereihtNamen\.has\(n\)/);
  });
});
