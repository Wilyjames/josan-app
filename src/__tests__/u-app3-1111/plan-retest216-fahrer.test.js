// u-app3 · audit M2.audit-plan (alt-retest216-vt15.rouge.test.js, m2/audit-plan-1111), part App.jsx : RETEST l.216 —
// le Wochenplan appelait schichtBereitschaft sans fahrerKandidaten : « Fahrer fehlt » sans jamais proposer qui peut conduire.
// Repris mot pour mot de la 1re partie du banc M2 (la 2e partie, VT2609 #15, est dans src/lib : son porteur).
// Rouge sur la prod ba579f7185, vert sur a/u-app3-d-1111.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { schichtBereitschaft } from "../../lib/bereitschaft.js";

describe("RETEST l.216 — Bereitschaft sans fahrerKandidaten", () => {
  it("le module propose un conducteur quand on le lui donne (témoin)", () => {
    const base = { personen: [{ name: "A", funktion: "150 SA", bestaetigt: true }], zeitOk: true,
      fahrer: { noetig: true, vorhanden: false }, fahrgemeinschaft: "unnoetig", unterkunft: { fehlt: 0, pruefen: 0 },
      material: { geplant: 0, problem: 0 }, stundenBisStart: null, ersatzKandidaten: [], unterkunftFrei: 0, hinweise: [] };
    const r = schichtBereitschaft({ ...base, fahrerKandidaten: ["Fahrer Fiktiv"] });
    expect(JSON.stringify(r.offen)).toContain("Fahrer Fiktiv");
  });
  it("l'appel du Wochenplan passe fahrerKandidaten", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const i = app.indexOf("schichtBereitschaft({");
    expect(i).toBeGreaterThan(0);
    expect(app.slice(i, i + 900)).toContain("fahrerKandidaten");
  });
});
