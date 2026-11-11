// RETEST l.216 (audit plan, banc d'A.chef-lib m2/audit-plan-1111 alt-retest216-vt15, version VERTE, partie RETEST seule) :
// l'indicateur « Schicht prête » (lib/bereitschaft.js) sait proposer un conducteur, mais l'appel du Wochenplan
// ne lui passait jamais `fahrerKandidaten`. Patch A.chef-lib : la source est la Schicht elle-même — les gens sans
// auto, planifiables et présents. La partie VT2609 #15 (adresseNachUmbenennen) est une correction de lib
// (a/l-audit-mix-1111) : elle n'est pas ici.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { schichtBereitschaft } from "../../lib/bereitschaft.js";

const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

describe("RETEST l.216 — Bereitschaft sans fahrerKandidaten", () => {
  it("le module propose un conducteur quand on le lui donne (témoin)", () => {
    const base = { personen: [{ name: "A", funktion: "150 SA", bestaetigt: true }], zeitOk: true,
      fahrer: { noetig: true, vorhanden: false }, fahrgemeinschaft: "unnoetig", unterkunft: { fehlt: 0, pruefen: 0 },
      material: { geplant: 0, problem: 0 }, stundenBisStart: null, ersatzKandidaten: [], unterkunftFrei: 0, hinweise: [] };
    const r = schichtBereitschaft({ ...base, fahrerKandidaten: ["Fahrer Fiktiv"] });
    expect(JSON.stringify(r.offen)).toContain("Fahrer Fiktiv");
  });
  it("l'appel du Wochenplan passe fahrerKandidaten", () => {
    const i = app.indexOf("schichtBereitschaft({");
    expect(i).toBeGreaterThan(0);
    expect(app.slice(i, i + 900)).toContain("fahrerKandidaten");
  });
  it("la source est la Schicht : sans auto, planifiable, présent", () => {
    const m = app.match(/ersatzKandidaten:ersatz,unterkunftFrei:ukFrei,fahrerKandidaten:(leute\.filter\(.*?\)\.filter\(Boolean\)),/);
    expect(m, "fahrerKandidaten après unterkunftFrei").toBeTruthy();
    const isX = (v) => v === "x" || v === "X";
    const clean = (s) => String(s || "").trim();
    const leute = [
      { pd: { gemeldet: "P-Ohne Auto" } },
      { pd: { gemeldet: "P-Mit Auto", auto: "x" } },
      { pd: { gemeldet: "P-Gesperrt" }, nichtPlanbar: "gesperrt" },
      { pd: { gemeldet: "P-Krank" }, abwesend: "AU" },
      { pd: { gemeldet: "P-Gemeldet", abgerechnet: "P-Abgerechnet" } },
      { pd: {} },
    ];
    expect(new Function("leute", "isX", "clean", `return ${m[1]};`)(leute, isX, clean)).toEqual(["P-Ohne Auto", "P-Abgerechnet"]);
  });
});
