// HOTFIX 21.12 (Chef, captures téléphone, compte GF) — fix:planspiel_flux_lesen_1221 (host/flussLesen1221.js) : les flux lisent leurs
// sources dès qu'elles sont lues (pas à la fin de appDatenLaden) ; « nicht gelesen » seulement si la lecture a vraiment échoué ;
// la légende rangée dans le tiroir « Zeichen ». AUS : spaet.js et la ville d'hier, à l'octet.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { flussAnlegen } from "../host/fluss1221.js";
import { flussLesenAn, flussLadenUm, flussAnlegenFix, FIX_FLUSS_LESEN_SCHALTER } from "../host/flussLesen1221.js";

const Q = { draehte: [], netzVerlauf: { vorgaenge: [], aktionen: [], vorschlaege: [] } };

describe("fix:planspiel_flux_lesen_1221", () => {
  it("① la clé : « an »/« ein » seulement ; carte illisible → AUS", () => {
    expect(FIX_FLUSS_LESEN_SCHALTER).toBe("fix:planspiel_flux_lesen_1221");
    expect(flussLesenAn(() => ({ [FIX_FLUSS_LESEN_SCHALTER]: "an" }))).toBe(true);
    expect(flussLesenAn(() => ({ [FIX_FLUSS_LESEN_SCHALTER]: "aus" }))).toBe(false);
    expect(flussLesenAn(() => ({}))).toBe(false);
    expect(flussLesenAn(() => { throw new Error("x"); })).toBe(false);
  });

  it("② AUS (fix absent) : l'accesseur d'hier — _flussQ ignoré, aucun « stand »", () => {
    const app = {}; Object.defineProperty(app, "_flussQ", { value: Q, enumerable: false });
    flussAnlegen(app, () => Date.parse("2026-12-21T12:00:00Z"));
    expect(app.fluss.draehte).toBe(null); expect(app.fluss.netz).toBe(null); expect(app.fluss.stand).toBeUndefined();
    expect(Object.keys(app)).toEqual([]);
  });

  it("③ AN : les sources lues AVANT la fin de appDatenLaden suffisent ; pendant la lecture : gelesen = false", async () => {
    const app = {}; let fertig = null; const spaeter = new Promise((r) => { fertig = r; });
    const laden = Object.assign(async () => Q, { voll: "garde" });
    const datenLaden = async (a, profil, l) => { expect(profil).toBe("chefin"); expect(l.voll).toBe("garde"); await l({ profil }); await spaeter; a._q = Q; };   // la fin (app._q) tarde
    const lauf = datenLaden(flussAnlegenFix(app, (a, u, o) => flussAnlegen(a, () => Date.parse("2026-12-21T12:00:00Z"), o)), "chefin", flussLadenUm(app, laden));
    expect(app.fluss.stand).toEqual({ fix: true, gelesen: false });   // la lecture court : la ville dit « wird gelesen … »
    await new Promise((r) => setTimeout(r, 0));
    expect(app._q).toBeUndefined();
    expect(app.fluss.stand).toEqual({ fix: true, gelesen: true });
    expect(app.fluss.draehte).not.toBe(null); expect(app.fluss.netz).not.toBe(null); expect(app.fluss.katalog.folgen.length).toBeGreaterThan(0);
    expect(Object.keys(app)).toEqual([]);   // _flussQ et fluss : non énumérables
    fertig(); await lauf;
    expect(app.fluss.draehte).not.toBe(null);
  });

  it("④ AN : une lecture qui échoue → lecture finie, sources pas lues (« nicht gelesen » vrai)", async () => {
    const app = {}; flussAnlegen(app, () => 1, { fix: true });
    const um = flussLadenUm(app, async () => { throw new Error("réseau"); });
    await expect(um({})).rejects.toThrow("réseau");
    expect(app.fluss.stand).toEqual({ fix: true, gelesen: true }); expect(app.fluss.draehte).toBe(null); expect(app.fluss.netz).toBe(null);
  });

  it("⑤ spaet.js : 7 lignes ; AUS = l'appel d'hier ; la ville : « nicht gelesen » seulement lecture finie, légende dans « Zeichen »", () => {
    const sp = fs.readFileSync("src/modules/planspiel1215/host/spaet.js", "utf8");
    expect(sp.trimEnd().split("\n")).toHaveLength(7);
    expect(sp).toContain("export const appDatenLaden = (app, ...r) => passationNach(app, datenLaden0(engagementAnlegen(flussAnlegen(app)), ...r));");   // la ligne entière : engagementAnlegen (planspiel:konzept_engagement_1221) autour du flux, passationNach (planspiel:ville_passation_1222 ; AUS : la promesse telle quelle) autour de la lecture
    expect(sp).toContain("flussLesenAn() ? flussAnlegenFix(app, anlegen0) : anlegen0(app)"); expect(sp).toContain("flussLesenAn() ? flussLadenUm(app, laden || quellenLesen0) : laden");
    const p3 = fs.readFileSync("docs/planspiel-1215/plan/p3-karte.js", "utf8"), gen = fs.readFileSync("src/modules/planspiel1215/host/planspiel.gen.js", "utf8");
    for (const t of [p3, gen]) {
      expect(t).toContain('return "wird gelesen …"'); expect(t).toContain('"Netz-Verlauf: wird gelesen …"');
      expect(t).toContain('querySelector(".pl-zeichen")'); expect(t).not.toMatch(/<select/);
    }
    const css = fs.readFileSync("docs/planspiel-1215/plan/plan-app.css", "utf8").split("\n").filter((z) => /fluss1221|fx1221/.test(z) && !/^\s*\/\*|^\s{2,}\S/.test(z)).join("\n");
    expect(css.replace(/\b1px\b/g, "")).not.toMatch(/\dpx/);   // pas de px sauf 1px
  });
});
