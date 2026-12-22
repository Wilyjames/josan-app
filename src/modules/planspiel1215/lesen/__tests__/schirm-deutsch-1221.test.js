// C2-ROUGES-SUITE (22.12.2026) — fix:planspiel_schirm_deutsch_1221 : les « schirm » du catalogue 1217 en allemand sous AN ;
// AUS = les textes d'hier, à l'octet. Fiche docs/schalter/fix-planspiel-schirm-deutsch-1221.md.
import { describe, it, expect } from "vitest";
import K1217 from "../ablaeufeKatalog1217.gen.json";
import { SCHIRM_DE, SCHIRM_GESTERN, schirmText, katalogText, schirmDeutschAn, SCHIRM_DEUTSCH_SCHALTER } from "../schirmDe1221.js";
import { franzoesisch } from "../../../../../scripts/sprache-1218/francais-sichtbar.mjs";

const alleSchirme = (k) => k.ablaeufe.flatMap((a) => a.schritte.map((s) => s.schirm)).filter((x) => typeof x === "string");

describe("fix:planspiel_schirm_deutsch_1221", () => {
  it("la clé : absente, « aus » ou carte illisible → AUS ; « an » → AN", () => {
    expect(SCHIRM_DEUTSCH_SCHALTER).toBe("fix:planspiel_schirm_deutsch_1221");
    expect(schirmDeutschAn(() => ({}))).toBe(false);
    expect(schirmDeutschAn(() => ({ [SCHIRM_DEUTSCH_SCHALTER]: "aus" }))).toBe(false);
    expect(schirmDeutschAn(() => { throw new Error("x"); })).toBe(false);
    expect(schirmDeutschAn(() => ({ [SCHIRM_DEUTSCH_SCHALTER]: "an" }))).toBe(true);
  });
  it("la table : 16 couples, sans doublon, l'allemand n'est jamais français, le texte d'hier l'est", () => {
    const de = Object.values(SCHIRM_DE);
    expect(Object.keys(SCHIRM_DE)).toHaveLength(16);
    expect(new Set(de).size).toBe(16);
    for (const [alt, neu] of Object.entries(SCHIRM_DE)) {
      expect(franzoesisch(neu), neu).toBe(false);
      expect(franzoesisch(alt), alt).toBe(true);
      expect(SCHIRM_GESTERN[neu]).toBe(alt);
    }
  });
  it("le fichier généré porte l'allemand : aucun texte d'hier, et chaque texte traduit y figure", () => {
    const s = new Set(alleSchirme(K1217));
    for (const alt of Object.keys(SCHIRM_DE)) expect(s.has(alt), alt).toBe(false);
    for (const neu of Object.values(SCHIRM_DE)) expect(s.has(neu), neu).toBe(true);
  });
  it("AN : même référence, rien n'est changé", () => {
    expect(katalogText(K1217, true)).toBe(K1217);
    expect(schirmText("kein Bildschirm", true)).toBe("kein Bildschirm");
  });
  it("AUS : les textes d'hier, à l'octet — seuls les « schirm » traduits changent, tout le reste est identique", () => {
    const aus = katalogText(K1217, false);
    expect(aus.ablaeufe).toHaveLength(K1217.ablaeufe.length);
    let n = 0;
    aus.ablaeufe.forEach((a, i) => a.schritte.forEach((s, j) => {
      const neu = K1217.ablaeufe[i].schritte[j];
      if (SCHIRM_GESTERN[neu.schirm]) { n++; expect(s).toEqual({ ...neu, schirm: SCHIRM_GESTERN[neu.schirm] }); }
      else expect(s).toBe(neu);
    }));
    expect(n).toBeGreaterThanOrEqual(16);
    for (const x of alleSchirme(aus)) expect(Object.prototype.hasOwnProperty.call(SCHIRM_GESTERN, x), x).toBe(false);
    expect(schirmText("kein Bildschirm", false)).toBe("aucun \u00e9cran");
    expect(schirmText("Wochenplan", false)).toBe("Wochenplan");
  });
});
