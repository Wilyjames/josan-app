// 09.11.2026 · SUCHE-MODULE L2b — banc des sources de recherche de Material (lire / champs / ouvrir).
import { describe, it, expect } from "vitest";
import { materialSuchQuellen, wochenPositionen } from "../sucheQuellen.js";
import { modulSuchen } from "../../gemeinsam/modulSuche.js";

const week = { blocks: [
  { titles: ["", "Bahnhof Bruchsal"], mat: [{ name: "ATWS", menge: 4, tag: 1, standort: "Hof" }, { name: "" }] },
  { titles: [], mat: [] },
  { titles: ["Karlsruhe Hbf"], mat: [{ name: "Absperrgitter (Bauzaun)", menge: 20, tag: 2 }] },
] };
const inventar = [{ id: "inv-signal", name: "Signalflaggen-Set", kategorie: "signalmittel", standort: "Lager Regal B3", bestand: 3, einheit: "Satz" },
  { id: "inv-alt", name: "Alt", deletedAt: "2026-01-01" }];
const geoeffnet = [];
const q = materialSuchQuellen({ week, inventar, label: { tag: (i) => ["Mo", "Di", "Mi"][i] || "" }, oeffnen: (seg, k) => geoeffnet.push([seg, k]) });

describe("SUCHE-MODULE L2b · sources Material", () => {
  it("lire : positions nommées de la semaine (avec leur bi/mi d'écran), Artikel vivants", () => {
    expect(wochenPositionen(week).map((p) => `${p.bi}:${p.mi}`)).toEqual(["0:0", "2:0"]);
    expect(q[1].lesen().map((a) => a.id)).toEqual(["inv-signal"]);
    expect(wochenPositionen(null)).toEqual([]);
  });
  it("champs : Material, Baustelle, Standort, jour ; Artikel par nom, catégorie, lieu", () => {
    expect(modulSuchen(q, "bruchsal")[0].treffer[0].schluessel).toBe("pos:0:0");
    expect(modulSuchen(q, "bauzaun")[0].treffer[0].schluessel).toBe("pos:2:0");
    expect(modulSuchen(q, "signalmittel")[0].treffer[0].schluessel).toBe("artikel:inv-signal");
    expect(modulSuchen(q, "regal b3")[0].id).toBe("artikel");
  });
  it("ouvrir : l'onglet du module, puis la ligne", () => {
    for (const w of ["atws", "signalflaggen"]) { const t = modulSuchen(q, w)[0].treffer[0]; t.quelle.oeffnen(t.objekt); }
    expect(geoeffnet).toEqual([["woche", "pos:0:0"], ["bestand", "artikel:inv-signal"]]);
  });
});
