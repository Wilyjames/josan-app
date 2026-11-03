// 03.11.2026 · Banc des Zentralen : chaque écran d'une Zentrale existe dans
// le menu (NAVG), n'appartient qu'à UNE Zentrale, et la bande suit les
// droits (seuls les écrans du menu filtré apparaissent). Rien n'est retiré.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ZENTRALEN, zentraleVon, zentraleSicht, menueWorte } from "../zentralen.js";
import { DISPO_ALLOW, DROLE_START } from "../../../lib/roles.js";

const app = readFileSync("src/legacy/App.jsx", "utf8");
const navg = app.slice(app.indexOf("const NAVG=["), app.indexOf("const NAVG=[") + 20000);

describe("Zentralen", () => {
  it("chaque écran existe dans le menu", () => {
    for (const z of ZENTRALEN) for (const g of z.glieder)
      expect(navg.includes(`["${g.view}","`), `${z.id}:${g.view}`).toBe(true);
  });
  it("chaque écran appartient à une seule Zentrale", () => {
    const alle = ZENTRALEN.flatMap((z) => z.glieder.map((g) => g.view));
    expect(new Set(alle).size).toBe(alle.length);
  });
  it("une Zentrale ne mélange pas deux profils : son propriétaire voit TOUS ses écrans", () => {
    for (const z of ZENTRALEN) {
      const allow = DISPO_ALLOW[z.eigner];
      expect(Array.isArray(allow), `${z.id}: eigner ${z.eigner}`).toBe(true);
      for (const g of z.glieder) expect(allow.includes(g.view), `${z.id}: ${z.eigner} ne voit pas ${g.view}`).toBe(true);
    }
  });
  it("aucune Zentrale n'avale l'écran d'accueil d'un AUTRE profil (deux profils = deux Zentralen)", () => {
    const fautes = [];
    for (const z of ZENTRALEN) for (const g of z.glieder)
      for (const [p, start] of Object.entries(DROLE_START))
        if (start === g.view && p !== z.eigner && !["master", "chefin"].includes(p)) fautes.push(`${z.id} contient ${g.view}, accueil du profil ${p}`);
    expect(fautes).toEqual([]);
  });
  it("Unterkunft et Fahrgemeinschaft sont deux Zentralen", () => {
    expect(zentraleVon("unterkunft").id).toBe("unterkunft");
    expect(zentraleVon("fahrgemeinschaft").id).toBe("fahrgemeinschaft");
  });
  it("Kraftstoff ne contient ni Fahrten ni Kfz-Kosten (domaine Fuhrpark)", () => {
    const k = ZENTRALEN.find((z) => z.id === "kraftstoff");
    expect(k.glieder.map((g) => g.view)).toEqual(["fuel"]);
    expect(zentraleVon("fzfahrten").id).toBe("fuhrpark");
    expect(zentraleVon("fzkosten").id).toBe("fuhrpark");
  });
  it("les Zentralen demandées existent", () => {
    for (const id of ["kraftstoff", "unterkunft", "lohn", "statistik", "fuhrpark", "kommunikation", "qualitaet", "koordination", "planung", "protokoll"])
      expect(ZENTRALEN.some((z) => z.id === id), id).toBe(true);
  });
  it("la bande suit les droits du menu", () => {
    const nav = [["VERWALTUNG", [["lohnauto", "Lohn"], ["lohnmonat", "Lohn-Monat"]]]];
    const s = zentraleSicht("lohnauto", nav);
    expect(s.glieder.map((g) => g.view)).toEqual(["lohnauto", "lohnmonat"]);
    expect(s.glieder[0].an).toBe(true);
    expect(s.glieder[0].label).toBe("Lohn");
    expect(zentraleSicht("lohnauto", [["V", [["lohnauto", "Lohn"]]]])).toBe(null);
    expect(zentraleSicht("plan", nav)).toBe(null);
    expect(zentraleVon("rentab").id).toBe("statistik");
    expect(menueWorte(null)).toEqual({});
  });
  it("la bande est montée une fois, avant les écrans", () => {
    expect(app.match(/<ZentraleBand view=\{view\} nav=\{NAV\} go=\{go\}\/>/g)).toHaveLength(1);
  });
});
