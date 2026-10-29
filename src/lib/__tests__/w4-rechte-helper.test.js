// W4 · 27.10.2026 — hatRecht et la table vivante : le repli ne donne jamais
// « personne » ni « tout le monde », et la table l'emporte une fois lue.
import { describe, it, expect, afterEach } from "vitest";
import { hatRecht, rollenMitRecht, rechteVorschau, katalogZusammen, schreibListeSetzen } from "../rechte.js";
import { setRechteZeilen, liveRollen, rechteGeladen } from "../rechteSpeicher.js";
import { rechteKatalog, standardMatrix, ANSICHT_LABEL } from "../rechteKatalog.js";
import { ansichtenVon, schreibRollen, siehtLohnJePerson, istAdmin, darfRechteAendern, DISPO_ALLOW, SCHREIB_BEREICHE } from "../roles.js";

afterEach(() => setRechteZeilen([]));

describe("W4 — hatRecht", () => {
  it("sans table : le standard du code", () => {
    expect(rechteGeladen()).toBe(false);
    expect(hatRecht("sonder.verdienst_je_person", "lohn")).toBe(true);
    expect(hatRecht("sonder.verdienst_je_person", "teamleiter")).toBe(false);
    expect(hatRecht("schreiben.plan", "einsatzleiter")).toBe(true);
    expect(hatRecht("plan.write", "fuhrpark"), "droit serveur inconnu du code : non").toBe(false);
    expect(hatRecht("plan.write", "fuhrpark", ["fuhrpark"]), "repli explicite").toBe(true);
  });

  it("avec table : la table décide, union pour une liste de rôles", () => {
    setRechteZeilen([
      { rolle: "teamleiter", permission: "sonder.verdienst_je_person" },
      { rolle: "administrator", permission: "sonder.verdienst_je_person" },
      { rolle: "fuhrpark", permission: "plan.write" },
    ]);
    expect(hatRecht("sonder.verdienst_je_person", "teamleiter")).toBe(true);
    expect(hatRecht("sonder.verdienst_je_person", "lohn")).toBe(false);
    expect(siehtLohnJePerson("lohn"), "roles.js suit la même table").toBe(false);
    expect(hatRecht("sonder.verdienst_je_person", ["lohn", "teamleiter"])).toBe(true);
    expect(hatRecht("plan.write", "fuhrpark")).toBe(true);
  });

  it("un droit que le serveur n'a pas encore semé retombe sur le standard (jamais « personne »)", () => {
    setRechteZeilen([{ rolle: "administrator", permission: "plan.select" }]);
    expect(liveRollen("ansicht.plan")).toBe(null);
    expect(ansichtenVon("lohn")).toEqual(DISPO_ALLOW.lohn);
    expect(istAdmin("chefin")).toBe(true);
    expect(darfRechteAendern("teamleiter"), "Inhaber 27.10.2026 : Administrator seul").toBe(false);
    expect(darfRechteAendern("master")).toBe(true);
  });

  it("le menu suit `ansicht.<vue>` : retirer et accorder", () => {
    const zeilen = [];
    for (const e of rechteKatalog()) for (const d of e.standard)
      zeilen.push({ rolle: { master: "administrator", chefin: "geschaeftsfuehrung", material: "materialwirtschaft", lnb: "ln_manager", qm: "qualitaetsmanagement" }[d] || d, permission: e.recht });
    setRechteZeilen(zeilen.filter((z) => !(z.rolle === "lohn" && z.permission === "ansicht.lohnmonat"))
      .concat([{ rolle: "lohn", permission: "ansicht.fzliste" }]));
    const a = ansichtenVon("lohn");
    expect(a).not.toContain("lohnmonat");
    expect(a).toContain("fzliste");
    expect(a.indexOf("lage")).toBe(DISPO_ALLOW.lohn.indexOf("lage"));
  });

  // K4-LESEN-LOHN · 29.10.2026 (Koordinator #43) : un droit que la table connaît, elle seule le juge — l'Administrator
  // n'est plus accolé d'office. Un droit qu'elle ne connaît pas encore suit le standard (surcharge, sinon code),
  // lui aussi sans Administrator d'office. Sans table, rien ne change.
  it("schreibRollen lit `schreiben.<bereich>` — la table pour un droit connu, sans Administrator d'office", () => {
    setRechteZeilen([{ rolle: "kraftstoff", permission: "schreiben.material" }]);
    expect(schreibRollen("material", { material: ["lohn"] })).toEqual(["kraftstoff"]);
    expect(schreibRollen("plan", { plan: ["lohn"] })).toEqual(["lohn"]);
    expect(schreibRollen("plan", null)).toEqual(["master", "chefin", "einsatzleiter"]);
    setRechteZeilen([]);
    expect(schreibRollen("material", { material: ["lohn"] })).toEqual(["master", "lohn"]);
  });

  it("le catalogue couvre chaque domaine, chaque menu, et dit chaque droit en allemand", () => {
    const k = rechteKatalog();
    const namen = new Set(k.map((e) => e.recht));
    for (const b of Object.keys(SCHREIB_BEREICHE)) expect(namen.has("schreiben." + b)).toBe(true);
    for (const v of new Set(Object.values(DISPO_ALLOW).flat())) {
      expect(namen.has("ansicht." + v), v).toBe(true);
      expect(ANSICHT_LABEL[v], "libellé du menu " + v).toBeTruthy();
    }
    for (const e of k) expect(e.erklaerung.length, e.recht).toBeGreaterThan(20);
    expect(namen.size).toBe(k.length);
    expect(standardMatrix().mitarbeiter.has("sonder.verdienst_eigen")).toBe(true);
  });

  it("Vorschau, catalogue fusionné, et la ligne de matrice part en une seule RPC", async () => {
    expect(rechteVorschau("lohn")).toContain("sonder.verdienst_je_person");
    const z = katalogZusammen([{ recht: "plan.write", art: "schreiben", gruppe: "Datenbank", label: "plan.write", erklaerung: "x" }]);
    expect(z.some((e) => e.recht === "plan.write")).toBe(true);
    expect(rollenMitRecht("schreiben.plan")).toContain("master");
    const rufe = [];
    const sb = { rpc: async (n, a) => { rufe.push([n, a]); return { error: null }; },
      from: () => { const q = { select: () => q, order: () => q, range: async () => ({ data: [], error: null }) }; return q; } };   // 27.10.2026 (R3.2) : rechteLaden lit par pages (order + range)
    await schreibListeSetzen(sb, "plan", ["master", "chefin"], ["master", "teamleiter"]);
    expect(rufe).toEqual([["rechte_setzen", { p_aenderungen: [
      { rolle: "teamleiter", recht: "schreiben.plan", an: true },
      { rolle: "geschaeftsfuehrung", recht: "schreiben.plan", an: false }] }]]);
  });
});
