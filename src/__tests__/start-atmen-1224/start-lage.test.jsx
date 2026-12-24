// S5-LAGE (24.12.2026) — « wird geladen », au bureau : les premières choses de « Bei dir » dès que le serveur les a dites ; jamais un nombre pas sûr, jamais hors de la Lage, jamais dans le monde de démonstration.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { startZeilen, START_ZEILEN } from "../../modules/smart/startZeilen1224.js";
import { START_BUERO } from "../../lib/startAnzeige1224.js";
import StartLetzterPlan from "../../components/StartLetzterPlan.jsx";
import "../../modules/smart/StartLage.jsx";

const e = (id, was, mehr = {}) => ({ id, was, art: "fall", regel: "x", wann: "", ...mehr });
const eintraege = [e("a", "Fehlende Rechnungen: 12", { wo: "Musterstadt Gbf", anzahl: 12 }), e("b", "Nachweis fehlt", { wo: "Probeheim" }), e("c", "Tank prüfen"), e("d", "Vierte Sache")];
const LISTE = { gelesen: true, vorlaeufig: true, eintraege, karten: eintraege, vorn: eintraege, gruppen: [], laedt: [], nichtGelesen: [], andere: [] };
const gut = () => ({ hier: () => true, echt: async () => true, erste: { direkt: vi.fn(async () => ({ wert: { FAELLE: {}, DRAN: {}, gelesen: 1 } })) }, liste: () => LISTE, speicher: () => null });

describe("les premières lignes", () => {
  it("trois au plus, avec leur lieu, sans le nombre qui n'est pas encore sûr", async () => {
    const z = await startZeilen("chefin", gut());
    expect(z).toHaveLength(START_ZEILEN); expect(z[0].was).toBe("Fehlende Rechnungen"); expect(z[0].dazu).toContain("Musterstadt Gbf"); expect(JSON.stringify(z)).not.toMatch(/12/);
  });
  it("pas lu, liste pas lue, démonstration, autre écran, sans poste, panne : rien", async () => {
    for (const o of [{ erste: { direkt: async () => null } }, { erste: { direkt: async () => ({ wert: null }) } }, { liste: () => ({ ...LISTE, gelesen: false }) }, { echt: async () => false }, { hier: () => false }, { erste: { direkt: async () => { throw new Error("503"); } } }])
      expect(await startZeilen("chefin", { ...gut(), ...o })).toEqual([]);
    expect(await startZeilen("", gut())).toEqual([]);
  });
  it("autre écran : rien n'est lu", async () => { const g = gut(); await startZeilen("chefin", { ...g, hier: () => false }); expect(g.erste.direkt).not.toHaveBeenCalled(); });
});
describe("l'écran de démarrage", () => {
  it("le bureau a son affichage ; un Mitarbeiter ne charge rien du bureau", () => {
    expect(typeof START_BUERO.Zeigen).toBe("function"); expect(r(h(StartLetzterPlan, { konto: { role: "disposition", drole: "chefin" } }))).toBe("");
    const s = readFileSync("src/components/StartLetzterPlan.jsx", "utf8") + readFileSync("src/lib/startAnzeige1224.js", "utf8"); expect(s).not.toMatch(/from "[^"]*modules\/(smart|zwilling)/);
  });
  it("App.jsx : la même image jusqu'au premier dessin, au bureau, clé allumée ; sinon l'attente d'hier", () => {
    const a = readFileSync("src/legacy/App.jsx", "utf8");
    expect(a).toContain('if(account&&!session&&screen!=="profilwahl")if(account.role==="disposition"&&!demoGlobal&&lageNeuAn())return bootBild();else'); expect(a).toContain("if(!loaded)return bootBild();"); expect(a).toContain('<div className="laedt">{tt("Lädt …")}');
  });
});
