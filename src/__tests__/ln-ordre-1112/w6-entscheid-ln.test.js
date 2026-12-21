// ============================================================
//  LN-ORDRE · WAGON W6 (12.11.2026) — LA DÉCISION AU LN-MANAGER (D1).
//  Interrupteur `ln:ordre_entscheid_ln` ("an"), AUS par défaut. Concept :
//  docs/ln-ordre/KONZEPT.md §0 (D1) et §8. Les profils se lisent à la matrice
//  (darfSchreiben / ansichtenVon), jamais par une liste recopiée ici : le banc
//  CALCULE qui a quel droit, puis vérifie la règle.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { postfachRechte, RECHT_TEXT, POSTFACH_BEREICH } from "../../modules/ln/postfachFile.js";
import { lnOrdreEntscheidAn, lnOrdreEntscheidSetzen, LN_ORDRE_ENTSCHEID_SCHALTER, LN_ENTSCHEID_GESTEN } from "../../modules/ln/lnOrdre.js";
import { darfSchreiben, ansichtenVon, ALLE_PROFILE } from "../../lib/roles.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

afterEach(() => lnOrdreEntscheidSetzen(null));

const sieht = (p) => ansichtenVon(p).includes("ln") || ansichtenVon(p).includes("postfach");
const ANDERE = ["sehen", "ablegen", "zuordnen", "abgleichen", "freigeben", "erwartung", "abschluss", "prioritaet"];

describe("W6 · la décision du Postfach demande le droit `ln` (sous AN)", () => {
  it("AUS par défaut, nom du runbook ; la porte serveur juge toujours « dateien » (limite dite)", () => {
    lnOrdreEntscheidSetzen(null);
    expect(lnOrdreEntscheidAn()).toBe(false);
    expect(LN_ORDRE_ENTSCHEID_SCHALTER).toBe("ln:ordre_entscheid_ln");
    expect(POSTFACH_BEREICH).toBe("dateien");
    const rb = readFileSync("docs/schalter/ln-ordre-entscheid-ln.md", "utf8");
    expect(rb).toContain("ln:ordre_entscheid_ln");
    expect(rb).toMatch(/porte serveur/);
  });
  it("le banc a des deux sortes de profils (sinon il ne prouverait rien)", () => {
    const zwischen = ALLE_PROFILE.filter((p) => sieht(p) && darfSchreiben("dateien", p) && !darfSchreiben("ln", p));
    const ln = ALLE_PROFILE.filter((p) => sieht(p) && darfSchreiben("ln", p));
    expect(zwischen.length).toBeGreaterThan(0);
    expect(ln.length).toBeGreaterThan(0);
  });
  it("AUS : pour tous les profils, la règle d'hier (vue + « dateien »)", () => {
    lnOrdreEntscheidSetzen(false);
    for (const p of ALLE_PROFILE) {
      const r = postfachRechte(p);
      for (const g of LN_ENTSCHEID_GESTEN) expect(r[g].darf, `${p}/${g}`).toBe(sieht(p) && darfSchreiben("dateien", p));
    }
  });
  it("AN : décision = vue + « dateien » + `ln` ; motif précis ; les autres gestes ne bougent pas", () => {
    for (const p of ALLE_PROFILE) {
      lnOrdreEntscheidSetzen(false); const hier = postfachRechte(p);
      lnOrdreEntscheidSetzen(true); const r = postfachRechte(p);
      for (const g of LN_ENTSCHEID_GESTEN) {
        const soll = sieht(p) && darfSchreiben("dateien", p) && darfSchreiben("ln", p);
        expect(r[g].darf, `${p}/${g}`).toBe(soll);
        if (hier[g].darf && !soll) expect(r[g].grund, `${p}/${g}`).toBe(RECHT_TEXT.entscheiden);
        expect(r[g].getrennt, "la porte ne sépare pas encore : l'écran ne le prétend pas").toBe(hier[g].getrennt);
      }
      for (const g of ANDERE) expect(r[g], `${p}/${g}`).toEqual(hier[g]);
    }
  });
});

describe("W6 · une seule valeur pour l'écran et la base (12.11, migration umlauf-natur ②)", () => {
  afterEach(() => _readFromFuerBank(null));
  it("« ein » allume l'écran (la forme schalter de la base ne connaît que « ein ») ; « an » aussi ; autre chose : AUS", () => {
    lnOrdreEntscheidSetzen(null);
    _readFromFuerBank({ [LN_ORDRE_ENTSCHEID_SCHALTER]: "ein" }); expect(lnOrdreEntscheidAn()).toBe(true);
    _readFromFuerBank({ [LN_ORDRE_ENTSCHEID_SCHALTER]: "an" }); expect(lnOrdreEntscheidAn()).toBe(true);
    _readFromFuerBank({ [LN_ORDRE_ENTSCHEID_SCHALTER]: "aus" }); expect(lnOrdreEntscheidAn()).toBe(false);
    _readFromFuerBank({}); expect(lnOrdreEntscheidAn()).toBe(false);
  });
});
