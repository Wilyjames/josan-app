// T4 : l'Anfahrt dans les trois plans. Monde inventé.
import { describe, it, expect } from "vitest";
import { anfahrtDesPlans, adresseVon } from "../anfahrt.js";
import { dreiPlaene } from "../dreiPlaene.js";
import { entfernung } from "../../planenSmart/planung/saetze.js";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";

const TAGE = [{ personen: [{ id: "a" }, { id: "b" }, { id: "x", extern: true }] }, { personen: [{ id: "a" }, { id: "c" }] }];
describe("anfahrtDesPlans", () => {
  it("somme sur les Einsätze, la plus longue, et ce qui n'est pas calculé — jamais zéro pour une absence", () => {
    const km = { a: 40, b: 86 }, r = anfahrtDesPlans(TAGE, (id) => (km[id] != null ? { km: km[id] } : { km: null, grund: "Startadresse der Person fehlt" }));
    expect(r).toMatchObject({ gelesen: true, km: 166, weiteste: 86, einsaetze: 4, ohne: 1 });
    expect(r.text).toBe("166\u00a0km in der Woche · weiteste 86\u00a0km · 1 ohne Strecke");
  });
  it("matrice pas lue, adresse absente, plan sans personne", () => {
    expect(anfahrtDesPlans(TAGE, null)).toMatchObject({ gelesen: false, text: "nicht gelesen" });
    expect(anfahrtDesPlans(TAGE, () => ({ km: null, grund: "Adresse der Baustelle fehlt" }))).toMatchObject({ km: null, text: "Adresse der Baustelle fehlt", ohne: 3 });
    expect(anfahrtDesPlans([{ personen: [{ id: "x", extern: true }] }], () => ({ km: 1 })).text).toBe("keine eigene Person im Plan");
  });
  it("adresseVon : dite, sinon celle du Kasten qui porte ce chantier", () => {
    const weeks = [{ blocks: [{ addr: "Musterweg 1, 00000 Musterstadt", titles: ["Baustelle 07", "", "", "", "", "", ""] }] }];
    expect([adresseVon(weeks, "Baustelle 07"), adresseVon(weeks, "Baustelle 07", "Testallee 2"), adresseVon(weeks, "Baustelle X")]).toEqual(["Musterweg 1, 00000 Musterstadt", "Testallee 2", ""]);
  });
});

describe("dans les trois plans, avec la lecture du Wochenplan", () => {
  const W = welt4Wochen({ wochen: 2 }), STAND = { weeks: W.wochen, sd: W.stammdaten, verf: null }, ZIEL = { baustelle: "Baustelle X", anzahl: 2, montag: "2026-11-30" };
  it("sans lecture : « nicht gelesen », et la limite le dit", () => {
    const r = dreiPlaene(STAND, { heute: W.von, ziel: ZIEL, rolle: "chefin" });
    expect(r.plaene.length).toBeGreaterThan(0);
    expect(r.plaene.every((p) => p.anfahrt.text === "nicht gelesen")).toBe(true);
    expect(r.grenzen[0]).toBe("Anfahrt: die Entfernungs-Matrix ist hier nicht gelesen.");
  }, 60000);
  it("avec la matrice : la même fonction que le Wochenplan ; sans adresse du chantier, c'est dit", () => {
    const fn = (addr) => (id) => entfernung({}, { id }, { addr }, W.stammdaten);
    const ohne = dreiPlaene(STAND, { heute: W.von, ziel: ZIEL, rolle: "chefin", anfahrt: fn("") });
    expect(new Set(ohne.plaene.map((p) => p.anfahrt.text)).size).toBe(1);
    expect(ohne.plaene[0].anfahrt.text).toMatch(/^(Adresse der Baustelle fehlt|Startadresse der Person fehlt)$/);
    expect(ohne.plaene[0].anfahrt.km).toBe(null);
    expect(ohne.grenzen[0]).toMatch(/^Anfahrt: einfache Strecke/);
  }, 60000);
});
