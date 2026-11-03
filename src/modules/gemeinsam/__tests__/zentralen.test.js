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
  it("chaque écran a UNE Zentrale principale (une seconde n'est qu'un repli « ersatz », Inhaber 03.11 soir)", () => {
    const haupt = ZENTRALEN.flatMap((z) => z.glieder.filter((g) => !g.ersatz).map((g) => g.view));
    expect(new Set(haupt).size).toBe(haupt.length);
    const ersatz = ZENTRALEN.flatMap((z) => z.glieder.filter((g) => g.ersatz).map((g) => g.view));
    for (const v of ersatz) expect(haupt.includes(v), `${v} : repli sans Zentrale principale`).toBe(true);
  });
  it("Berichte et Meine Aufgaben : Koordination pour la Leitung, Protokoll pour les autres", () => {
    const nav = (views) => [["X", views.map((v) => [v, v, null])]];
    const leitung = nav(["koord", "todosall", "ziele", "ueberwachung", "gfcockpit", "berichte", "todos", "dokumentation", "verlauf"]);
    expect(zentraleVon("berichte", leitung).id).toBe("koordination");
    expect(zentraleVon("todos", leitung).id).toBe("koordination");
    const andere = nav(["todos", "dokumentation", "verlauf", "monat"]);
    expect(zentraleVon("todos", andere).id).toBe("protokoll");
    expect(zentraleSicht("dokumentation", leitung).glieder.map((g) => g.view)).toEqual(["dokumentation", "verlauf"]);
    expect(zentraleSicht("dokumentation", andere).glieder.map((g) => g.view)).toEqual(["dokumentation", "verlauf", "todos"]);
  });
  it("une Zentrale ne mélange pas deux profils : son propriétaire voit TOUS ses écrans", () => {
    for (const z of ZENTRALEN) {
      const allow = DISPO_ALLOW[z.eigner];
      expect(Array.isArray(allow), `${z.id}: eigner ${z.eigner}`).toBe(true);
      // Un repli (« ersatz ») ou un écran réservé à la Leitung (« leitung ») ne s'affiche
      // qu'au profil qui le voit déjà dans son menu : aucun droit ne s'ouvre par la Zentrale.
      for (const g of z.glieder) if (!g.ersatz && !g.leitung) expect(allow.includes(g.view), `${z.id}: ${z.eigner} ne voit pas ${g.view}`).toBe(true);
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
  it("chaque profil ne voit dans un Ressort QUE ses écrans autorisés (Inhaber 03.11 soir)", () => {
    for (const [profil, allow] of Object.entries(DISPO_ALLOW)) {
      const nav = [["X", allow.map((v) => [v, v, null])]];
      for (const v of allow) {
        const s = zentraleSicht(v, nav);
        if (s) for (const g of s.glieder) expect(allow.includes(g.view), `${profil} voit ${g.view} dans ${s.id}`).toBe(true);
      }
    }
  });
  it("la bande est montée une fois, avant les écrans", () => {
    expect(app.match(/<ZentraleBand view=\{view\} nav=\{NAV\} go=\{go\}\/>/g)).toHaveLength(1);
  });
});
