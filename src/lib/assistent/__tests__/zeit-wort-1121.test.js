// ============================================================
//  SMART-FIN-1121 · LOT 2 — « ZEIT : [object Object] ».
//
//  VU AU NAVIGATEUR (local, ?demo=dispo, Administrator, 21.11.2026) : la phrase
//  « Jeden Freitag um 15 Uhr: bereite die LN der Woche vor » affiche, dans la
//  ligne « Verstanden », la pastille « ZEIT : [object Object] ».
//
//  CAUSE. `lesen` (grammatik.js) range la case « zeit » avec le morceau de
//  phrase `zeit.roh || "KW n" || ""`. Un temps dit par un JOUR DE LA SEMAINE,
//  par « nächste Woche », par une trace (Nacht, Früh, Spät) ou par une plage
//  horaire seule n'a ni `roh` ni `kw` : le morceau est vide, et `merken`
//  retombe sur `String(objet)`.
//
//  CE QUE LE BANC TIENT. Sous la clé `josan:zeit_wort_1121` allumée (« an »),
//  la pastille porte le MORCEAU DE PHRASE qui a donné le temps (le mot tel que
//  la personne l'a écrit, pour que la correction par clic le retrouve) ; elle
//  ne porte jamais « [object Object] ». Clé éteinte : la lecture d'hier, au
//  caractère près (témoin des cartes). Les cases lues (`zeit`, `fehlt`) ne
//  changent dans aucun des deux états : seul le TEXTE de la pastille change.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { lesen, ZEIT_WORT_SCHALTER, zeitWortAn } from "../grammatik.js";

const CLE = "josan:zeit_wort_1121";
const JETZT = "2026-11-21T09:00:00.000Z";
const zeitText = (satz) => {
  const v = lesen(satz, { jetzt: JETZT }).verstanden.find((x) => x.feld === "zeit");
  return v ? v.text : null;
};

/** phrase → le morceau attendu sous la clé allumée */
const FAELLE = [
  ["Jeden Freitag um 15 Uhr: bereite die LN der Woche vor", "Freitag"],
  ["Wer arbeitet am Montag?", "Montag"],
  ["Wer arbeitet nächste Woche?", "nächste Woche"],
  ["Wer macht die Nachtschicht?", "Nachtschicht"],
  ["Wer kann am Dienstag die Nachtschicht machen?", "Dienstag Nachtschicht"],
  ["Qui travaille lundi ?", "lundi"],
  ["Wer kann von 22 bis 6 Uhr?", "22:00–06:00"],
];

beforeEach(() => _readFromFuerBank(null));
afterAll(() => _readFromFuerBank(null));

describe("SMART-FIN-1121 · lot 2 — la clé", () => {
  it("son nom ; lue « an » seulement, dans un try/catch (témoin des cartes)", () => {
    expect(ZEIT_WORT_SCHALTER).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) {
      _readFromFuerBank(k); expect(zeitWortAn(), JSON.stringify(k)).toBe(false);
    }
    _readFromFuerBank({ [CLE]: "an" }); expect(zeitWortAn()).toBe(true);
  });
});

describe("SMART-FIN-1121 · lot 2 — clé éteinte : la lecture d'hier", () => {
  for (const [satz] of FAELLE) it(`« ${satz} » : la pastille est celle d'hier`, () => {
    expect(zeitText(satz)).toBe("[object Object]");
  });
  it("une date et une semaine gardent leur morceau", () => {
    expect(zeitText("Wer arbeitet am 2. Oktober?")).toBe("2. oktober");
    expect(zeitText("Bereite den LN der KW 40 vor")).toBe("KW 40");
  });
});

describe("SMART-FIN-1121 · lot 2 — clé allumée : la pastille porte le morceau de phrase", () => {
  for (const [satz, stueck] of FAELLE) it(`« ${satz} » → « ${stueck} »`, () => {
    _readFromFuerBank({ [CLE]: "an" });
    const t = zeitText(satz);
    expect(t).not.toMatch(/object/i);
    expect(t).toBe(stueck);
  });
  it("une date et une semaine gardent leur morceau, comme hier", () => {
    _readFromFuerBank({ [CLE]: "an" });
    expect(zeitText("Wer arbeitet am 2. Oktober?")).toBe("2. oktober");
    expect(zeitText("Bereite den LN der KW 40 vor")).toBe("KW 40");
  });
  it("les cases lues ne changent pas : seul le texte de la pastille change", () => {
    for (const [satz] of FAELLE) {
      _readFromFuerBank(null); const aus = lesen(satz, { jetzt: JETZT });
      _readFromFuerBank({ [CLE]: "an" }); const an = lesen(satz, { jetzt: JETZT });
      expect(an.zeit, satz).toEqual(aus.zeit);
      expect(an.fehlt, satz).toEqual(aus.fehlt);
      expect(an.verstanden.map((x) => [x.feld, x.wert]), satz).toEqual(aus.verstanden.map((x) => [x.feld, x.wert]));
    }
  });
});
