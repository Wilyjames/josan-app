// 09.11.2026 · SUCHE-MODULE L2 — banc des sources de recherche du LN-Management (lire / champs / ouvrir).
import { describe, it, expect } from "vitest";
import { lnSuchQuellen } from "../sucheQuellen.js";
import { modulSuchen } from "../../gemeinsam/modulSuche.js";

const mgmt = {
  boxen: [
    { key: "KW45|0", title: "Bahnhof Bruchsal", kunde: "DB InfraGO", anr: "A-4711", sakra: "Linus Tannreich", team: ["Enno Sandmark"], zaehlt: true, lnStatus: "fehlt", von: new Date(2026, 10, 2), bis: new Date(2026, 10, 4), vonD: 0, bisD: 2, tage: [{ anr: "A-4712" }] },
    { key: "KW45|1", title: "Karlsruhe Hbf", anr: "A-5000", zaehlt: false, lnStatus: "fehlt" },
    { key: "KW45|2", title: "Graben-Neudorf", anr: "A-6000", zaehlt: true, lnStatus: "akzeptiert" },
  ],
  arbeit: [{ key: "KW45|0|1", title: "Bahnhof Bruchsal", anr: "A-4711", kunde: "DB InfraGO", sakra: "Linus Tannreich", lnStatus: "fehlt", dd: new Date(2026, 10, 3) }],
};
const geoeffnet = [];
const q = lnSuchQuellen({ mgmt, statusLabel: (x) => ({ fehlt: "fehlt", akzeptiert: "akzeptiert" }[x] || x), oeffnen: (seg, k) => geoeffnet.push([seg, k]) });

describe("SUCHE-MODULE L2 · sources LN", () => {
  it("lire : les boxes qui comptent et les jours sans LN/RE", () => {
    expect(q.map((x) => x.id)).toEqual(["box", "tag"]);
    expect(q[0].lesen().map((b) => b.key)).toEqual(["KW45|0", "KW45|2"]);
    expect(q[1].lesen()).toHaveLength(1);
  });
  it("champs : A-Nummer (même d'un jour de la box), Kunde, Sakra, Team", () => {
    expect(modulSuchen(q, "A-4712").map((g) => g.id)).toEqual(["box"]);
    expect(modulSuchen(q, "a4711").map((g) => g.id)).toEqual(["box", "tag"]);
    expect(modulSuchen(q, "infrago").map((g) => g.gesamt)).toEqual([1, 1]);
    expect(modulSuchen(q, "sandmark")[0].treffer[0].schluessel).toBe("box:KW45|0");
    expect(modulSuchen(q, "karlsruhe")).toEqual([]);
  });
  it("ligne : statut en pastille, A-Nr et période en rapport", () => {
    const t = modulSuchen(q, "bruchsal")[0].treffer[0];
    expect(t).toMatchObject({ titel: "Bahnhof Bruchsal", art: "fehlt", bezug: "A-4711, A-4712 · 02.11.–04.11." });
  });
  it("ouvrir : l'onglet de la carte, et la carte", () => {
    const g = modulSuchen(q, "graben"); g[0].treffer[0].quelle.oeffnen(g[0].treffer[0].objekt);
    const h = modulSuchen(q, "bruchsal"); h[1].treffer[0].quelle.oeffnen(h[1].treffer[0].objekt);
    expect(geoeffnet).toEqual([["zeitraum", "box:KW45|2"], ["offen", "tag:KW45|0|1"]]);
  });
  it("vide : sans mgmt, aucune exception", () => {
    expect(modulSuchen(lnSuchQuellen({}), "bruchsal")).toEqual([]);
  });
});
