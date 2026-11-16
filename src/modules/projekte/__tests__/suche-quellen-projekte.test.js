// 09.11.2026 · SUCHE-MODULE L6 — banc des sources de recherche des Projekte.
import { describe, it, expect } from "vitest";
import { projekteSuchQuellen } from "../sucheQuellen.js";
import { modulSuchen } from "../../gemeinsam/modulSuche.js";

const projekte = [{ id: "p-1", titel: "Rheintalbahn Los 3", kunde: "DB InfraGO", pnr: "P-2026-014", anrs: ["4711"], baustellen: ["Bahnhof Bruchsal"] },
  { id: "p-2", titel: "Alt", deletedAt: "2026-01-01" }];
const nachtraege = [{ id: "n-1", projektId: "p-1", nr: "NT-03", betreff: "Mehrstunden Sperrpause", status: "eingereicht", betrag: 1800 },
  { id: "n-2", projektId: "p-2", nr: "NT-01", betreff: "Waise" }];
const geoeffnet = [];
const q = projekteSuchQuellen({ projekte, nachtraege, label: { status: (x) => ({ eingereicht: "eingereicht" }[x] || x) }, oeffnen: (k, pid) => geoeffnet.push([k, pid]) });

describe("SUCHE-MODULE L6 · sources Projekte", () => {
  it("lire : projets vivants, Nachträge de ces projets seulement", () => {
    expect(q[0].lesen().map((p) => p.id)).toEqual(["p-1"]);
    expect(q[1].lesen().map((n) => n.id)).toEqual(["n-1"]);
  });
  it("champs : Kunde, P-Nr, A-Nr, Baustelle ; Nachtrag par Nr, objet, montant, projet", () => {
    expect(modulSuchen(q, "infrago")[0].treffer[0].schluessel).toBe("projekt:p-1");
    expect(modulSuchen(q, "4711")[0].id).toBe("projekt");
    expect(modulSuchen(q, "bruchsal")[0].gesamt).toBe(1);
    expect(modulSuchen(q, "sperrpause")[0].treffer[0].schluessel).toBe("nachtrag:n-1");
    expect(modulSuchen(q, "1800,00")[0].id).toBe("nachtrag");
  });
  it("ouvrir : la liste pour un projet, le projet pour un Nachtrag", () => {
    for (const w of ["infrago", "nt-03"]) { const g = modulSuchen(q, w); const t = g[g.length - 1].treffer[0]; t.quelle.oeffnen(t.objekt); }
    expect(geoeffnet).toEqual([["projekt:p-1", null], ["nachtrag:n-1", "p-1"]]);
  });
});
