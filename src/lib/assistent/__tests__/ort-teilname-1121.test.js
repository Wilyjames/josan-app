// ============================================================
//  SMART-FIN-1121 · LOT 8 — « in Germersheim » N'EST PAS LU COMME UN LIEU.
//
//  VU AU NAVIGATEUR (local, ?demo=dispo, Administrator, 21.11.2026) : le Kasten
//  s'appelle « Germersheim Bf ». « Plane Arvid Brachfeld am Montag in
//  Germersheim ein » est refusé : « Auf welche Baustelle? Es fehlt der Name
//  des Kastens. » Personne ne tape « Bf ».
//
//  CAUSE. `nameAus` (grammatik.js) ne lit un nom à plusieurs mots que s'ils
//  sont TOUS dans la phrase, dans l'ordre.
//
//  CE QUE LE BANC TIENT. Sous la clé `josan:ort_teilname_1121` allumée
//  (« an »), quand aucun lieu n'est lu en entier, le MOT PORTEUR d'un nom de
//  Baustelle (son premier mot d'au moins cinq lettres, hors mots de service :
//  Demo, Bahnhof, Strecke, Nord…) dit en mot entier désigne cette Baustelle —
//  SEULEMENT si elle est la seule à le porter. Deux Baustellen qui le portent :
//  rien n'est deviné, la question reste. Un mot du nom de la personne ou du
//  client lus n'est jamais un lieu. Un nom complet gagne toujours.
//  Clé éteinte : la lecture d'hier (témoin des cartes).
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { lesen, ORT_TEILNAME_SCHALTER, ortTeilnameAn } from "../grammatik.js";

const CLE = "josan:ort_teilname_1121";
const WOERTER = {
  baustellen: ["Germersheim Bf", "Demo · Pirmasens Bf (kommt noch)", "Mannheim Strecke", "Musterstadt Nord", "Musterstadt Mitte", "Germersheim Bf", "Brachfeld Tunnel"],
  personen: ["Arvid Brachfeld", "Berta Muster"],
  kunden: ["Musterbahn"],
};
const ort = (satz) => lesen(satz, { woerter: WOERTER }).ort;
const ortText = (satz) => { const v = lesen(satz, { woerter: WOERTER }).verstanden.find((x) => x.feld === "ort"); return v ? v.text : null; };

/** phrase → la Baustelle attendue sous la clé allumée */
const EINDEUTIG = [
  ["Plane Berta Muster am Montag in Germersheim ein", "Germersheim Bf", "Germersheim"],
  ["Wer arbeitet morgen in Pirmasens?", "Demo · Pirmasens Bf (kommt noch)", "Pirmasens"],
  ["Wer arbeitet heute in mannheim?", "Mannheim Strecke", "mannheim"],
];
const NICHT = [
  "Wer arbeitet morgen in Musterstadt?",          // deux Baustellen portent ce mot : rien n'est deviné
  "Plane Arvid Brachfeld am Montag ein",           // « Brachfeld » est le nom de la personne lue, pas le Tunnel
  "Wer arbeitet morgen am Bahnhof?",               // mot de service
  "Wer arbeitet morgen in Demo?",                  // mot de service
  "Wer arbeitet morgen?",
];

beforeEach(() => _readFromFuerBank(null));
afterAll(() => _readFromFuerBank(null));

describe("SMART-FIN-1121 · lot 8 — la clé", () => {
  it("son nom ; lue « an » seulement, dans un try/catch (témoin des cartes)", () => {
    expect(ORT_TEILNAME_SCHALTER).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) {
      _readFromFuerBank(k); expect(ortTeilnameAn(), JSON.stringify(k)).toBe(false);
    }
    _readFromFuerBank({ [CLE]: "an" }); expect(ortTeilnameAn()).toBe(true);
  });
});

describe("SMART-FIN-1121 · lot 8 — clé éteinte : la lecture d'hier", () => {
  for (const [satz] of EINDEUTIG) it(`« ${satz} » : aucun lieu`, () => { expect(ort(satz)).toBeNull(); });
  it("un nom complet est lu", () => {
    expect(ort("Plane Berta Muster am Montag in Germersheim Bf ein")).toBe("Germersheim Bf");
  });
});

describe("SMART-FIN-1121 · lot 8 — clé allumée : le mot porteur, s'il est sans ambiguïté", () => {
  for (const [satz, name, stueck] of EINDEUTIG) it(`« ${satz} » → « ${name} »`, () => {
    _readFromFuerBank({ [CLE]: "an" });
    expect(ort(satz)).toBe(name);
    expect(ortText(satz)).toBe(stueck);   // la pastille porte le mot écrit : la correction par clic le retrouve
  });
  for (const satz of NICHT) it(`« ${satz} » : rien n'est deviné`, () => {
    _readFromFuerBank({ [CLE]: "an" });
    expect(ort(satz)).toBeNull();
  });
  it("un nom complet gagne toujours ; toute phrase sans mot porteur se lit comme hier", () => {
    for (const satz of ["Plane Berta Muster am Montag in Germersheim Bf ein", "Wer arbeitet morgen in Musterstadt Nord?", "Wer arbeitet am 2. Oktober?", "Zeig mir die Leistungsnachweise", ...NICHT]) {
      _readFromFuerBank(null); const aus = lesen(satz, { woerter: WOERTER });
      _readFromFuerBank({ [CLE]: "an" }); const an = lesen(satz, { woerter: WOERTER });
      expect(JSON.stringify(an), satz).toBe(JSON.stringify(aus));
    }
  });
  it("sans liste de Baustellen, aucun lieu (rien n'est cherché que l'hôte n'ait donné)", () => {
    _readFromFuerBank({ [CLE]: "an" });
    expect(lesen("Wer arbeitet morgen in Germersheim?", { woerter: {} }).ort).toBeNull();
  });
});
