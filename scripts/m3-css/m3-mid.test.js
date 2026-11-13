// 13.11.2026 · M3 (W11 pour le 37) — M3_MID, sans navigateur. Les 2 bancs NAV de W11 sont restés rouges au 36 faute de
// M3_MID (maMid() lève). Les enveloppes le prennent désormais dans l'environnement, ou, s'il manque, dans les données de
// démo du dépôt, à l'exécution, sans jamais l'écrire ni l'afficher (c'est le slug d'une personne de la démo).
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { midSetzen } from "./_garde-nav.mjs";

const ALT = process.env.M3_MID;
afterEach(() => { if (ALT === undefined) delete process.env.M3_MID; else process.env.M3_MID = ALT; });
const SLUG = /^[a-z0-9-]{3,60}$/;   // la règle de maMid() (abri.mjs)

describe("W11 · M3_MID des enveloppes navigateur", () => {
  it("sans M3_MID : valeur par défaut tirée des données de démo, valide pour maMid(), source « demo »", async () => {
    delete process.env.M3_MID;
    expect(await midSetzen()).toBe("demo");
    expect(SLUG.test(process.env.M3_MID)).toBe(true);
  });
  it("la valeur par défaut est le MA des bancs MA déjà verts (p007-team-ma-browser), comparée sans l'afficher", async () => {
    delete process.env.M3_MID;
    await midSetzen();
    const p007 = fs.readFileSync("src/__tests__/rev-mateam-1111/p007-team-ma-browser.test.js", "utf8").match(/mid=([a-z0-9-]+)/)[1];
    expect(process.env.M3_MID === p007).toBe(true);
  });
  it("avec M3_MID valide : il est gardé tel quel, source « env »", async () => {
    process.env.M3_MID = "abc-def";
    expect(await midSetzen()).toBe("env");
    expect(process.env.M3_MID).toBe("abc-def");
  });
  it("M3_MID invalide : remplacé par la valeur de démo (jamais une valeur que maMid() refuserait)", async () => {
    process.env.M3_MID = "Pas Valide!";
    expect(await midSetzen()).toBe("demo");
    expect(SLUG.test(process.env.M3_MID)).toBe(true);
  });
  it("les deux enveloppes posent M3_MID avant d'ouvrir le navigateur", () => {
    for (const f of ["scripts/m3-css/sticky-peinture.test.js", "scripts/m3-css/ma-remesure.test.js"]) {
      const s = fs.readFileSync(f, "utf8");
      expect([f, s.indexOf("await midSetzen()") > 0 && s.indexOf("await midSetzen()") < s.indexOf("await import(")]).toEqual([f, true]);
    }
  });
});
