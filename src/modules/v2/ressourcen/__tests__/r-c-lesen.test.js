// V2 · R-C — les lecteurs (lecture seule) avec les VRAIES règles de l'app, chargées à la demande. Données fictives.
import { describe, it, expect } from "vitest";
import { quelleLesen } from "../lesen/quelle.js";
// les vraies règles de l'app : importées par le BANC seulement (le lot ne les importe pas, voir lesen/werkzeuge.js)
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../fuhrpark/logic.js";
import { sitzplaetze } from "../../../fahrgemeinschaft/logic.js";
import { artikelStand, materialVerlauf } from "../../../material/logic.js";
import { planProjizieren } from "../../../tagesbericht/vertretungQuelle.js";
const werkzeugeLaden = async () => ({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, artikelStand, materialVerlauf });
import { fahrzeugeAusApp, fahrerAusApp, fahrzeugeLesen } from "../lesen/fahrzeugeLesen.js";
import { materialAusApp } from "../lesen/materialLesen.js";
import { bettenLesen } from "../lesen/bettenLesen.js";
import { bueroLesen } from "../lesen/bueroLesen.js";
import { fahrzeugePruefen } from "../fahrzeug.js";
import { materialPruefen } from "../material.js";
import { berlinMinuten } from "../kernBruecke.js";

const NACHT = { von: berlinMinuten("2026-12-14", "22:00"), bis: berlinMinuten("2026-12-15", "06:00") };

describe("lecteurs R-C", () => {
  it("une source qui échoue ou ne répond rien est « nicht gelesen », jamais vide", async () => {
    expect((await quelleLesen(async () => { throw new Error("offline"); })).stand).toBe("nicht gelesen");
    expect((await quelleLesen(async () => null)).stand).toBe("nicht gelesen");
    expect((await quelleLesen(async () => [])).stand).toBe("gelesen");
    expect((await quelleLesen(null)).stand).toBe("nicht gelesen");
  });
  it("Fuhrpark → Ressourcen : panne (werkstatt), TÜV expiré, places de la règle Fahrgemeinschaft", async () => {
    const w = await werkzeugeLaden();
    const { ressourcen, belegt } = fahrzeugeAusApp({ pruefBis: NACHT.bis, fahrzeuge: [
      { id: "f1", kennzeichen: "X-1", status: "verfuegbar", typ: "bus", tuevBis: "2027-06-01" },
      { id: "f2", kennzeichen: "X-2", status: "werkstatt", tuevBis: "2027-06-01" },
      { id: "f3", kennzeichen: "X-3", status: "verfuegbar", sitze: 5, tuevBis: "2026-11-01" }],
    zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "P9", von: "2026-12-14", bis: "2026-12-14" }] }, w);
    expect(ressourcen.find((r) => r.id === "f1").eigenschaften.sitze).toBeGreaterThan(2);
    expect(ressourcen.find((r) => r.id === "f3").eigenschaften.sperre).toMatch(/TÜV/);
    expect(belegt[0]).toMatchObject({ ressourceId: "f1", personId: "P9" });
    const fahrer = fahrerAusApp({ personIds: ["P1"], fuehrerscheine: { P1: { nummer: "N1", gueltigBis: "2030-01-01" } }, bis: NACHT.bis }, w);
    expect(fahrer[0].fuehrerschein).toBe("gueltig");
    const v = fahrzeugePruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, personen: 2, fahrer, personIds: ["P1"] }], fahrzeuge: ressourcen, belegt, quellen: { fuehrerscheine: "gelesen" } }).verdikte[0];
    expect(v.zustand).toBe("nicht_moeglich");   // f1 pris par P9 ce jour, f2 en panne, f3 TÜV expiré
    expect(v.gruende.map((g) => g.code)).toEqual(expect.arrayContaining(["FZ_BELEGT", "FZ_PANNE", "FZ_SPERRE"]));
  });
  it("Material → stock par lieu (artikelStand) : ce qui est dehors n'est pas au Lager", async () => {
    const w = await werkzeugeLaden();
    const { artikel } = materialAusApp({ inventar: [{ id: "F", name: "Funkgerät", bestand: 3 }],
      bewegungen: [{ artikelId: "F", typ: "ausgabe", menge: 1, baustelle: "B", datum: "2026-12-10" }], weeks: [] }, w);
    expect(artikel[0].imLager).toBe(2);
    const v = materialPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ name: "Funkgerät", menge: 3 }] }], artikel }).verdikte[0];
    expect(v.zustand).toBe("zu_bestaetigen");   // la troisième est sur B : retour et transport non lisibles
  });
  it("Unterkunft et Büro : sans lecteur, « nicht gelesen » ; aucune recherche externe", async () => {
    const b = await bettenLesen({});
    expect(b.unterkuenfte).toBe(null);
    expect(b.quellen.unterkuenfte).toBe("nicht gelesen");
    expect((await bueroLesen({ laden: async () => { throw new Error("42501"); }, werkzeuge: { planProjizieren } })).plan).toBe(null);
    expect((await bueroLesen({ laden: async () => ({ von: "2026-12-14", bis: "2026-12-14" }) })).plan).toBe(null);   // sans outil : non lu
    expect((await bueroLesen({ laden: async () => ({ von: "2026-12-14", bis: "2026-12-14", funktionen: [], tage: [] }), werkzeuge: { planProjizieren } })).quellen.vertretungsplan).toBe("gelesen");
    const f = await fahrzeugeLesen({ laden: {} });
    expect(f.fahrzeuge).toBe(null);
  });
});
