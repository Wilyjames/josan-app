// 09.11.2026 · SUCHE-MODULE L4 — banc des sources de recherche du Controlling (lire / champs / ouvrir).
import { describe, it, expect } from "vitest";
import { controllingSuchQuellen } from "../sucheQuellen.js";
import { modulSuchen } from "../../gemeinsam/modulSuche.js";

const zeilen = [{ baustelle: "Bahnhof Bruchsal", kunde: "DB InfraGO", anr: "A-4711", gewinn: -1200, defizit: true }, { baustelle: "Karlsruhe Hbf", kunde: "AVG", gewinn: 800 }];
const zuordnung = [{ id: "kp-1", bezeichnung: "Leasingrate VW Crafter", kategorie: "leasing", betrag: 420, datum: "2026-10-30", status: "vorschlag", vorschlag: { label: "Karlsruhe Hbf (Einsatztage)" } },
  { id: "kp-2", bezeichnung: "Kfz-Steuer Flotte", kategorie: "steuern", betrag: 1240, status: "abgelehnt", vorschlag: { label: "Pauschal" } }];
const eigeneKosten = [{ id: "ek-1", bezeichnung: "Büromiete Speyer", kategorie: "frei", betrag: 900 }, { id: "ek-2", bezeichnung: "Alt", deletedAt: "2026-01-01" }];
const geoeffnet = [];
const q = controllingSuchQuellen({ zeilen, zuordnung, eigeneKosten, label: { status: (x) => ({ vorschlag: "Vorschlag", abgelehnt: "abgelehnt (pauschal)" }[x] || x) }, oeffnen: (v, k) => geoeffnet.push([v, k]) });

describe("SUCHE-MODULE L4 · sources Controlling", () => {
  it("lire : Baustellen, Zuordnung (offen ET entschieden), Eigene Kosten vivantes", () => {
    expect(q.map((x) => x.id)).toEqual(["baustelle", "zuordnung", "eigene"]);
    expect(q[1].lesen()).toHaveLength(2);
    expect(q[2].lesen().map((k) => k.id)).toEqual(["ek-1"]);
  });
  it("champs : Kunde, A-Nr, Defizit, Vorschlag, statut, montant", () => {
    expect(modulSuchen(q, "infrago")[0].treffer[0].schluessel).toBe("baustelle:Bahnhof Bruchsal");
    expect(modulSuchen(q, "a4711")[0].id).toBe("baustelle");
    expect(modulSuchen(q, "defizit")[0].gesamt).toBe(1);
    expect(modulSuchen(q, "karlsruhe").map((g) => g.id)).toEqual(["baustelle", "zuordnung"]);
    expect(modulSuchen(q, "pauschal")[0].treffer[0].schluessel).toBe("zuordnung:kp-2");
    expect(modulSuchen(q, "speyer")[0].treffer[0].schluessel).toBe("eigene:ek-1");
  });
  it("ouvrir : le bon écran du Controlling, et la ligne", () => {
    for (const w of ["infrago", "crafter", "speyer"]) { const g = modulSuchen(q, w); const t = g[g.length - 1].treffer[0]; t.quelle.oeffnen(t.objekt); }
    expect(geoeffnet).toEqual([["rentab", "baustelle:Bahnhof Bruchsal"], ["statzuord", "zuordnung:kp-1"], ["statkosten", "eigene:ek-1"]]);
  });
});
