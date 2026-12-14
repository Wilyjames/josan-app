// AUTO-TERRAIN lot 2 (14.12.2026) — Absage / Problem à UN profil sous les deux clés ; AUS = la liste d'hier.
import { describe, it, expect } from "vitest";
import { meldungRollen, autopilotTerrainAn, TERRAIN_REGELN } from "../autopilotTerrain.js";
import { maMeldungNotifs } from "../../notifications/maMeldung.js";

const karte = (o) => (k) => o[k] === "an";
const AN = karte({ "zwilling:autopilot_1214": "an", "autopilot:terrain_1214": "an" });
const ALLE = ["chefin", "einsatzleiter", "master"];

describe("meldungRollen", () => {
  it("AUS (aucune clé ou une seule) : la liste d'hier, à l'identique", () => {
    for (const an of [karte({}), karte({ "autopilot:terrain_1214": "an" }), karte({ "zwilling:autopilot_1214": "an" })]) {
      expect(autopilotTerrainAn(an)).toBe(false);
      for (const art of ["absage", "problem", "notfall"]) expect(meldungRollen(art, ALLE, an)).toBe(ALLE);
    }
  });
  it("AN : absage et problem → l'Einsatzleiter seul ; sinon le premier de l'ordre", () => {
    expect(meldungRollen("absage", ALLE, AN)).toEqual(["einsatzleiter"]);
    expect(meldungRollen("problem", ALLE, AN)).toEqual(["einsatzleiter"]);
    expect(meldungRollen("absage", ["master", "chefin"], AN)).toEqual(["chefin"]);
    expect(meldungRollen("absage", ["master"], AN)).toEqual(["master"]);
    expect(meldungRollen("absage", [], AN)).toEqual([]);
  });
  it("niveau 1 (Vorschlag) dans la ligne de réglage : la liste d'hier", () => {
    expect(meldungRollen("absage", ALLE, AN, { klasse: "plan", stufe: 1 })).toBe(ALLE);
    expect(TERRAIN_REGELN["terrain:meldung_ein_profil"]).toEqual({ klasse: "plan", stufe: 3 });
  });
  it("AN : le Notfall n'est jamais réduit", () => {
    expect(meldungRollen("notfall", ALLE, AN)).toBe(ALLE);
  });
  it("une seule cloche par Meldung sous les clés", () => {
    const l = maMeldungNotifs("absage", { msgId: "m-1", text: "Kann nicht", rollen: meldungRollen("absage", ALLE, AN) });
    expect(l.map((n) => n.an)).toEqual(["dispo:einsatzleiter"]);
  });
  it("un lecteur qui lève : AUS", () => {
    expect(meldungRollen("absage", ALLE, () => { throw new Error("x"); })).toBe(ALLE);
  });
});
