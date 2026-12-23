// ============================================================
//  PLANSPIEL-FASSUNG 1223 — clé planspiel:fassung_1223 (le bouton « Neue Fassung des Planspiels öffnen »).
//   ① AUS (absente / « aus » / « AN » / vide / true) : l'écran « Mein Zwilling | Planspiel » d'hier, au caractère près,
//      même pour la Geschäftsführung ;
//   ② AN, Leitung (chefin, master) : UN bouton, sous les deux onglets, avec son texte et son geste ;
//   ③ AN, tout autre profil du bureau : aucun bouton ; Mitarbeiter et compte inconnu : l'écran d'hier ;
//   ④ AN sans la clé du Planspiel (concept:planspiel_1215) : rien (l'écran n'a pas d'onglets) ;
//   ⑤ le lecteur : seul « an » allume ; une carte illisible éteint ;
//   ⑥ le bouton (host/fassungKnopf1223.jsx) ouvre « /planspiel-fassung/ » dans le même onglet ; la porte des bancs reçoit le clic ;
//   ⑦ le droit est jugé comme à la Zentrale : sonder.vollzugriff (rechtOderListe1219, repli PLANSPIEL_LEITUNG) ; PlanspielTor.jsx
//      ne gagne aucune ligne : deux lignes existantes complétées (listes fermées de puls-1218 ④ et de dossier-audit-3-1219 ③).
//  Aucune donnée réelle, aucun nom, aucun montant.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ce banc juge l'entrée SANS le cadre en direct ; avec lui : modules/planspielFassung/einstieg/__tests__
vi.mock("../../../planspielFassung/einstieg/host.js", () => ({ HOST: null }));
vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const HIER = path.dirname(fileURLToPath(import.meta.url));
const PS = "concept:planspiel_1215";
const KEY = "planspiel:fassung_1223";
const BUERO = ["chefin", "master", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];

const Gestern = (p) => h("div", { "data-anker": "mein-zwilling", "data-e": p && p.eingebettet ? "ja" : "nein" }, "Mein digitaler Zwilling");
async function tor(karte, drole, mehr = {}) {
  vi.resetModules();
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const { mitPlanspiel } = await import("../PlanspielTor.jsx");
  return mitPlanspiel(Gestern, { akteur: () => (drole ? { name: "Person A", drole } : null), starten: () => {}, ...mehr });
}
const html = async (karte, drole, mehr) => r(h(await tor(karte, drole, mehr), {}));
const KNOPF = 'data-geste="planspiel-fassung-oeffnen"';

describe("PLANSPIEL-FASSUNG 1223 · le bouton de l'écran Planspiel", () => {
  it("① AUS : l'écran d'hier au caractère près, Geschäftsführung comprise", async () => {
    for (const drole of ["chefin", "master", "einsatzleiter"]) {
      const gestern = await html({ [PS]: "an" }, drole);
      expect(gestern).not.toContain(KNOPF);
      for (const wert of ["aus", "AN", "An", "", "ein", "1", true, 1, null]) expect(await html({ [PS]: "an", [KEY]: wert }, drole)).toBe(gestern);
    }
  });
  it("② AN, Leitung : un bouton, après les onglets, avec son texte", async () => {
    for (const drole of ["chefin", "master"]) {
      const aus = await html({ [PS]: "an" }, drole);
      const an = await html({ [PS]: "an", [KEY]: "an" }, drole);
      expect(an.match(new RegExp(KNOPF, "g"))).toHaveLength(1);
      expect(an).toContain("Neue Fassung des Digitalen Zwillings öffnen");
      expect(an).toContain('data-anker="planspiel-1215.fassung"');
      expect(an).toContain('class="btn-prim"');
      expect(an.indexOf('role="tablist"')).toBeLessThan(an.indexOf(KNOPF));
      expect(an.indexOf(KNOPF)).toBeLessThan(an.indexOf('data-anker="mein-zwilling"'));
      // retirer le bloc du bouton rend l'écran d'hier : rien d'autre n'a bougé
      expect(an.replace(/<div style="[^"]*" data-anker="planspiel-1215\.fassung">.*?<\/div>/, "")).toBe(aus);
    }
  });
  it("③ AN, autres profils du bureau : aucun bouton ; Mitarbeiter et inconnu : l'écran d'hier", async () => {
    for (const drole of BUERO.filter((d) => d !== "chefin" && d !== "master")) {
      expect(await html({ [PS]: "an", [KEY]: "an" }, drole)).toBe(await html({ [PS]: "an" }, drole));
    }
    const gestern = r(h(Gestern, {}));
    for (const drole of ["mitarbeiter", null, "irgendwer"]) expect(await html({ [PS]: "an", [KEY]: "an" }, drole)).toBe(gestern);
  });
  it("③b planspiel:fassung_alle_profile_1223 : « an » ouvre les 13 autres, une liste seulement ses profils ; sans planspiel:fassung_1223 rien", async () => {
    const ALLE = "planspiel:fassung_alle_profile_1223", andere = BUERO.filter((d) => d !== "chefin" && d !== "master"), auf = async (k, d) => (await html({ [PS]: "an", ...k }, d)).includes(KNOPF);
    const { profilOffen, fassungFuer } = await import("../fassungRecht1223.js"), offen = (wert) => BUERO.concat("mitarbeiter", "", "irgendwer").filter((d) => fassungFuer(d, () => true, () => ({ [ALLE]: wert })));
    expect(andere).toHaveLength(13); expect(offen("an")).toEqual(BUERO);
    expect(offen("einsatzleiter, verwaltung").sort()).toEqual(["chefin", "einsatzleiter", "master", "verwaltung"]); expect(offen("mitarbeiter,einsatz")).toEqual(["chefin", "master"]);
    for (const wert of ["aus", "AN", "", "ein", true, 1, null, undefined, ["lnb"]]) expect(offen(wert)).toEqual(["chefin", "master"]);
    expect(profilOffen("lnb", () => { throw new Error("carte illisible"); })).toBe(false); expect(fassungFuer("lnb", () => false, () => ({ [ALLE]: "an" }))).toBe(false);
    expect(await auf({ [KEY]: "an", [ALLE]: "an" }, "qm")).toBe(true); expect(await auf({ [KEY]: "an", [ALLE]: "verwaltung" }, "verwaltung")).toBe(true); expect(await auf({ [KEY]: "an", [ALLE]: "verwaltung" }, "qm")).toBe(false); expect(await auf({ [ALLE]: "an" }, "qm")).toBe(false); expect(await auf({ [KEY]: "an", [ALLE]: "an" }, "mitarbeiter")).toBe(false);
  });
  it("④ AN sans le Planspiel : rien", async () => {
    const gestern = r(h(Gestern, {}));
    for (const k of [{ [KEY]: "an" }, { [KEY]: "an", [PS]: "aus" }]) expect(await html(k, "chefin")).toBe(gestern);
  });
  it("⑤ le lecteur : seul « an » allume", async () => {
    vi.resetModules();
    const { fassungAn, FASSUNG_SCHALTER } = await import("../schalter.js");
    expect(FASSUNG_SCHALTER).toBe(KEY);
    expect(fassungAn((k) => k === KEY)).toBe(true);
    for (const v of [false, "an", "aus", 1, null, undefined]) expect(fassungAn(() => v)).toBe(false);
    expect(fassungAn(() => { throw new Error("carte illisible"); })).toBe(false);
  });
  it("⑥ le bouton ouvre « /planspiel-fassung/ » dans le même onglet ; la porte des bancs reçoit le clic", async () => {
    vi.resetModules();
    const adressen = [];
    vi.stubGlobal("window", { location: { assign: (u) => adressen.push(u) } });
    const { FASSUNG_ADRESSE, fassungSeiteOeffnen, FassungKnopf } = await import("../fassungKnopf1223.jsx");
    expect(FASSUNG_ADRESSE).toBe("/planspiel-fassung/");
    fassungSeiteOeffnen();
    expect(adressen).toEqual(["/planspiel-fassung/"]);
    vi.stubGlobal("window", { location: { assign: () => { throw new Error("fenêtre fermée"); } } });
    expect(() => fassungSeiteOeffnen()).not.toThrow();
    // le composant est sans crochet : on lit l'élément qu'il rend, et on clique sa porte
    let klicks = 0;
    const el = FassungKnopf({ profil: "chefin", an: () => true, oeffnen: () => { klicks++; } });
    const knopf = el.props.children;
    expect(knopf.type).toBe("button"); expect(knopf.props["data-geste"]).toBe("planspiel-fassung-oeffnen");
    knopf.props.onClick(); expect(klicks).toBe(1);
    expect(FassungKnopf({ profil: "chefin", an: () => true }).props.children.props.onClick).toBe(fassungSeiteOeffnen);
    for (const [profil, an] of [["chefin", () => false], ["chefin", () => "an"], ["chefin", () => { throw new Error("x"); }], ["einsatzleiter", () => true], ["mitarbeiter", () => true], [null, () => true], [undefined, () => true]]) expect(FassungKnopf({ profil, an })).toBe(null);
  });
  it("⑦ le droit : sonder.vollzugriff, jugé comme à la Zentrale ; le montage complète deux lignes de PlanspielTor.jsx, sans ligne de plus", async () => {
    const k = fs.readFileSync(path.join(HIER, "../fassungKnopf1223.jsx"), "utf8");
    expect(k).toContain("fassungZeigen = (profil, an = fassungAn) => fassungFuer(profil, an)");
    expect(fs.readFileSync(path.join(HIER, "../fassungRecht1223.js"), "utf8")).toContain('return allumee && (rechtOderListe1219("sonder.vollzugriff", p, PLANSPIEL_LEITUNG) || profilOffen(p, karte));');
    const { PLANSPIEL_LEITUNG } = await import("../schalter.js");
    expect([...PLANSPIEL_LEITUNG]).toEqual(["chefin", "master"]);
    const { fassungZeigen } = await import("../fassungKnopf1223.jsx");
    expect(fassungZeigen("chefin", () => true)).toBe(true); expect(fassungZeigen("master", () => true)).toBe(true);
    expect(fassungZeigen("lohn", () => true)).toBe(false); expect(fassungZeigen("chefin", () => false)).toBe(false);
    const tor = fs.readFileSync(path.join(HIER, "../PlanspielTor.jsx"), "utf8");
    expect(tor.split('import { FassungKnopf, fassungZeigen } from "./fassungKnopf1223.jsx";')).toHaveLength(2);
    // sous les deux onglets, comme hier ; avec la ligne aux trois onglets (nav:zwilling_modul_1224), tout en bas de la page (Chef, 24.12.)
    expect(tor).toContain('      </div>{modul ? null : <FassungKnopf profil={profil} />}{/* FASSUNG 1223 */}\n      {reiter === "planspiel" ? <PlanspielBuehne');
    expect(tor.split("<FassungKnopf profil={profil} />")).toHaveLength(3); expect(tor).toContain("{modul ? <FassungKnopf profil={profil} /> : null}");
    expect(k).not.toMatch(/<select\b/);
    expect((k.replace(/\/\*[\s\S]*?\*\//g, "").match(/\b\d+(\.\d+)?px\b/g) || []).filter((x) => x !== "1px")).toEqual([]);
  });
});
