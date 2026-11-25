// n°1058 · ENTÊTES PARTOUT — socle : clé NEUVE `ui:entete_alle_1123` (AUS) ; `enteteVueAn(view)` juge les vues de n°1055
// par leur clé (inchangé) et les autres vues à gros entête par la nouvelle. AUS = la bande d'aujourd'hui.
// ROUGE sur 007d46ec30 (enteteVueAn absent), VERT avec le socle.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const NAV = [["FAHRGEMEINSCHAFT", [["fahrgemeinschaft", "Fahrgemeinschaften", null]]], ["KRAFTSTOFF", [["fuel", "Kraftstoff", null]]], ["ASSISTENZ", [["lage", "Lage", null], ["assistent", "Josan-Assistent", null]]], ["PLANUNG", [["projektierung", "Projektierung", null]]], ["MATERIAL", [["material", "Material", null], ["matverfolgung", "Material-QR", null]]]];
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
    expect(M.ENTETE_ALLE_VIEWS).toEqual(["material", "matverfolgung", "fahrgemeinschaft", "msgs", "ln", "projektierung", "lage", "tagesbericht", "tagesberichte_team", "tagesbericht_stand"]);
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
  it("v2 · Lage (vue sans Bereiche) : AN 1058, la bande n'est plus compacte (modèle Personal) ; AUS, compacte comme aujourd'hui", async () => {
    const aus = r(h((await lade({ "ui:entete_modell_1123": "an" })).Z, { view: "lage", nav: NAV, go: () => {} }));
    expect(aus).toContain('data-kompakt="ja"');
    const an = r(h((await lade({ "ui:entete_alle_1123": "an" })).Z, { view: "lage", nav: NAV, go: () => {} }));
    expect(an).not.toContain("data-kompakt");
    expect(an).toContain('data-anker="zentrale.assistenz.lage"');
    expect(an).toContain('data-anker="zentrale.assistenz.assistent"');
  });
  it("v2 · Kraftstoff (vue 1055) : la clé 1058 ne touche pas sa bande compacte sans annonce", async () => {
    const html = r(h((await lade({ "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an" })).Z, { view: "fuel", nav: NAV, go: () => {} }));
    expect(html).toContain('data-kompakt="ja"');
  });
  it("v2 · Projektierung (aucune Zentrale) : AN, le Ressort de repli annoncé porte la bande ; AUS, rien (comme aujourd'hui)", async () => {
    const Z0 = { id: "projekt", linie: "doc", titel: "Projektierung", satz: "Schritte" };
    const SCHRITTE = [{ id: "s1", icon: "doc", titel: "Erfassen", unter: "u", segs: ["a"] }, { id: "s2", icon: "doc", titel: "Prüfen", unter: "u", segs: ["b"] }];
    const vorher = r(h((await lade({})).Z, { view: "projektierung", nav: NAV, go: () => {} }));
    expect(vorher).toBe("");
    const aus = await lade({});
    aus.M.modulBandMelden("projektierung", { bereiche: SCHRITTE, aktiv: "s1", onWahl: () => {}, zentrale: Z0 });
    expect(r(h(aus.Z, { view: "projektierung", nav: NAV, go: () => {} }))).toBe("");
    const { M, Z } = await lade({ "ui:entete_alle_1123": "an" });
    M.modulBandMelden("projektierung", { bereiche: SCHRITTE, aktiv: "s2", onWahl: () => {}, zentrale: Z0 });
    const html = r(h(Z, { view: "projektierung", nav: NAV, go: () => {} }));
    expect(html).toContain(">Projektierung</h2>");
    expect(html).toMatch(/class="zentrale-glied an"[^>]*data-anker="zentrale.projekt.s2"/);
    expect(html).toContain('data-anker="zentrale.projekt.s1"');
  });
  it("v3 · Material (Ressort à 2 modules) : AN, les Bereiche annoncés PUIS le module voisin (matverfolgung) restent dans la bande", async () => {
    const { M, Z } = await lade({ "ui:entete_alle_1123": "an" });
    M.modulBandMelden("material", { bereiche: BEREICHE, aktiv: "vorschlag", onWahl: () => {} });
    const html = r(h(Z, { view: "material", nav: NAV, go: () => {} }));
    expect(html).toContain('data-anker="zentrale.material.vorschlag"');
    expect(html).toContain('data-anker="zentrale.material.matverfolgung"');
    expect(html).not.toContain('data-anker="zentrale.material.material"');
    expect(html.indexOf("zentrale.material.bestaetigt")).toBeLessThan(html.indexOf("zentrale.material.matverfolgung"));
  });
});
