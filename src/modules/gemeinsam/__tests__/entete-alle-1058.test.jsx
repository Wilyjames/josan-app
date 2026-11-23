// n°1058 · ENTÊTES PARTOUT — socle : clé NEUVE `ui:entete_alle_1123` (AUS) ; `enteteVueAn(view)` juge les vues de n°1055
// par leur clé (inchangé) et les autres vues à gros entête par la nouvelle. AUS = la bande d'aujourd'hui.
// ROUGE sur 007d46ec30 (enteteVueAn absent), VERT avec le socle.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const NAV = [["FAHRGEMEINSCHAFT", [["fahrgemeinschaft", "Fahrgemeinschaften", null]]], ["KRAFTSTOFF", [["fuel", "Kraftstoff", null]]]];
const BEREICHE = [{ id: "vorschlag", icon: "auto", titel: "Vorschläge", unter: "u1", segs: ["v"] }, { id: "bestaetigt", icon: "check", titel: "Bestätigt", unter: "u2", segs: ["b"] }];

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const M = await import("../enteteModell.js");
  const Z = (await import("../ZentraleBand.jsx")).default;
  return { M, Z };
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("n°1058 · ui:entete_alle_1123 (socle)", () => {
  it("la clé, la liste des vues, === an seulement", async () => {
    const { M } = await lade({ "ui:entete_alle_1123": "an" });
    expect(M.ENTETE_ALLE_SCHALTER).toBe("ui:entete_alle_1123");
    expect(M.ENTETE_ALLE_VIEWS).toEqual(["material", "matverfolgung", "fahrgemeinschaft", "msgs", "ln", "projektierung", "lage"]);
    expect(M.enteteAlleAn()).toBe(true);
    for (const v of M.ENTETE_ALLE_VIEWS) expect(M.enteteVueAn(v)).toBe(true);
    for (const autre of ["aus", "", "AN", "ein", true]) { const x = await lade({ "ui:entete_alle_1123": autre }); expect(x.M.enteteAlleAn()).toBe(false); }
  });
  it("AUS (carte prod d'aujourd'hui : 1055 an, 1058 absente) : aucune vue nouvelle n'est jugée AN ; les 3 vues de 1055 inchangées", async () => {
    const { M } = await lade({ "ui:entete_modell_1123": "an" });
    for (const v of M.ENTETE_ALLE_VIEWS) expect(M.enteteVueAn(v)).toBe(false);
    for (const v of ["fuel", "unterkunft", "projekte"]) expect(M.enteteVueAn(v)).toBe(true);
    expect(M.enteteVueAn("personal")).toBe(false);
  });
  it("la clé 1058 seule n'allume PAS les 3 vues de 1055 (chacune sa clé)", async () => {
    const { M } = await lade({ "ui:entete_alle_1123": "an" });
    for (const v of ["fuel", "unterkunft", "projekte"]) expect(M.enteteVueAn(v)).toBe(false);
  });
  it("AN : la bande de Fahrgemeinschaft porte les Bereiche annoncés en pastilles, ni compacte ni einzeln", async () => {
    const { M, Z } = await lade({ "ui:entete_alle_1123": "an" });
    M.modulBandMelden("fahrgemeinschaft", { bereiche: BEREICHE, aktiv: "bestaetigt", onWahl: () => {} });
    const html = r(h(Z, { view: "fahrgemeinschaft", nav: NAV, go: () => {} }));
    for (const b of BEREICHE) expect(html).toContain(`data-anker="zentrale.fahrgemeinschaft.${b.id}"`);
    expect(html).toMatch(/class="zentrale-glied an"[^>]*data-anker="zentrale.fahrgemeinschaft.bestaetigt"/);
    expect(html).not.toContain("data-einzeln");
  });
  it("AUS : même si l'écran annonce, la bande d'aujourd'hui (rien n'est lu)", async () => {
    const vorher = r(h((await lade({})).Z, { view: "fahrgemeinschaft", nav: NAV, go: () => {} }));
    const { M, Z } = await lade({});
    M.modulBandMelden("fahrgemeinschaft", { bereiche: BEREICHE, aktiv: "bestaetigt", onWahl: () => {} });
    const html = r(h(Z, { view: "fahrgemeinschaft", nav: NAV, go: () => {} }));
    expect(html).toBe(vorher);
    expect(html).not.toContain("zentrale.fahrgemeinschaft.bestaetigt");
  });
});
