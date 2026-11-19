// 09.11.2026 · SUCHE-MODULE L3 — banc des sources de recherche d'Unterkunft (lire / champs / ouvrir).
import { describe, it, expect } from "vitest";
import { unterkunftSuchQuellen } from "../sucheQuellen.js";
import { modulSuchen } from "../../gemeinsam/modulSuche.js";

const unterkuenfte = [
  { id: "uk-1", name: "Pension Rheinblick", typ: "Pension", adresse: "Rheinstr. 4, Speyer", baustelle: "Bahnhof Bruchsal", eigentuemer: "Frau Albers", belegungen: [{ name: "Sverre Morgental" }] },
  { id: "uk-2", name: "Monteurhaus Süd", adresse: "Am Ring 9, Landau" },
  { id: "uk-3", name: "Alte Mühle", deletedAt: "2026-10-01" },
];
const zuordnungen = [{ id: "z-1", unterkunftId: "uk-2", baustelle: "Karlsruhe Hbf", von: "2026-11-02", bis: "2026-11-20" }, { id: "z-2", unterkunftId: "uk-3", baustelle: "Geisterbaustelle" }];
const vertraege = [{ id: "v-1", unterkunftId: "uk-1", von: "2026-01-01", bis: "2026-12-31", notiz: "Nebenkosten pauschal" }];
const geoeffnet = [];
const q = unterkunftSuchQuellen({ unterkuenfte, zuordnungen, vertraege, oeffnen: (seg, k, h) => geoeffnet.push([seg, k, h]) });

describe("SUCHE-MODULE L3 · sources Unterkunft", () => {
  it("lire : maisons vivantes, et ce qui s'y rattache seulement", () => {
    expect(q.map((x) => x.id)).toEqual(["haus", "zuordnung", "vertrag"]);
    expect(q[0].lesen().map((u) => u.id)).toEqual(["uk-1", "uk-2"]);
    expect(q[1].lesen().map((z) => z.id)).toEqual(["z-1"]);
  });
  it("champs : nom, adresse, Baustelle, Eigentümer, notice du contrat", () => {
    expect(modulSuchen(q, "speyer")[0].treffer[0].schluessel).toBe("haus:uk-1");
    expect(modulSuchen(q, "albers").map((g) => g.id)).toEqual(["haus", "vertrag"]);
    expect(modulSuchen(q, "karlsruhe")[0]).toMatchObject({ id: "zuordnung" });
    expect(modulSuchen(q, "karlsruhe")[0].treffer[0]).toMatchObject({ art: "Monteurhaus Süd", bezug: "02.11.2026 – 20.11.2026" });
    expect(modulSuchen(q, "pauschal")[0].id).toBe("vertrag");
    expect(modulSuchen(q, "sverre")[0].treffer[0].schluessel).toBe("haus:uk-1");
    expect(modulSuchen(q, "geisterbaustelle")).toEqual([]);
    expect(modulSuchen(q, "mühle")).toEqual([]);
  });
  it("ouvrir : la maison par fokusHaus, sinon l'onglet et la ligne", () => {
    for (const w of ["speyer", "karlsruhe", "pauschal"]) { const t = modulSuchen(q, w)[0].treffer[0]; t.quelle.oeffnen(t.objekt); }
    expect(geoeffnet).toEqual([["haeuser", "haus:fokus", "uk-1"], ["zuordnungen", "zuordnung:z-1", null], ["vertraege", "vertrag:v-1", null]]);
  });
});
