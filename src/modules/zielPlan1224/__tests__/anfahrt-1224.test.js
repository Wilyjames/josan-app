// T4 : l'Anfahrt dans les trois plans. Monde inventé.
import { describe, it, expect } from "vitest";
import { anfahrtDesPlans, adresseVon, spritDesPlans, mitErfahrung, fahrzeitText } from "../anfahrt.js";
import { dreiPlaene } from "../dreiPlaene.js"; import { anfahrtLaden } from "../anfahrtLaden.js";
import { entfernung } from "../../planenSmart/planung/saetze.js";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";

const TAGE = [{ personen: [{ id: "a" }, { id: "b" }, { id: "x", extern: true }] }, { personen: [{ id: "a" }, { id: "c" }] }];
describe("anfahrtDesPlans", () => {
  it("somme sur les Einsätze, la plus longue, et ce qui n'est pas calculé — jamais zéro pour une absence", () => {
    const km = { a: 40, b: 86 }, r = anfahrtDesPlans(TAGE, (id) => (km[id] != null ? { km: km[id] } : { km: null, grund: "Startadresse der Person fehlt" }));
    expect(r).toMatchObject({ gelesen: true, km: 166, weiteste: 86, einsaetze: 4, ohne: 1 });
    expect(r.text).toBe("166\u00a0km in der Woche · weiteste 86\u00a0km, etwa 1\u00a0Std. 43\u00a0Min. Fahrt (geschätzt) · 1 ohne Strecke");
  });
  it("des vrais trajets : là où rien n'est mesuré, les km déjà déclarés pour ce chantier ; le mesuré passe d'abord ; un autre chantier ne compte pas", () => {
    const f = mitErfahrung((id) => ({ a: { km: 40 }, b: { km: 90, geschaetzt: true } })[id] || { km: null, grund: "Diese Strecke ist noch nicht berechnet." }, [["a", "Nord", 55], ["b", "nord ", 86.4], ["c", "Süd", 12]], "Nord");
    expect([f("a"), f("b"), f("c")]).toEqual([{ km: 40 }, { km: 86, gelernt: true }, { km: null, grund: "Diese Strecke ist noch nicht berechnet." }]);
    const r = anfahrtDesPlans(TAGE, f); expect(r).toMatchObject({ km: 166, gelernt: 1, ohne: 1 }); expect(r.text).toMatch(/ · 1 aus früheren Fahrten · 1 ohne Strecke$/);
    expect([fahrzeitText(20), fahrzeitText(50)]).toEqual(["etwa 24\u00a0Min. Fahrt (geschätzt)", "etwa 1\u00a0Std. Fahrt (geschätzt)"]);
  });
  it("la lecture : les Tankanfragen seulement pour qui les voit ; la matrice tombée : rien d'inventé", async () => {
    const gefragt = [], L0 = await anfahrtLaden("chefin", { matrix: async () => ({}), gefahren: async (d) => { gefragt.push(d); return [["a1", "Nord", 30]]; } }); expect(gefragt).toEqual(["chefin"]); expect(L0({ weeks: [], sd: null })({ baustelle: "Nord" })("a1")).toEqual({ km: 30, gelernt: true });
    expect(await anfahrtLaden("chefin", { matrix: async () => { throw new Error("Netz"); }, gefahren: async () => [] })).toBe(null);
  });
  it("matrice pas lue, adresse absente, plan sans personne", () => {
    expect(anfahrtDesPlans(TAGE, null)).toMatchObject({ gelesen: false, text: "nicht gelesen" });
    expect(anfahrtDesPlans(TAGE, () => ({ km: null, grund: "Adresse der Baustelle fehlt" }))).toMatchObject({ km: null, text: "Adresse der Baustelle fehlt", ohne: 3 });
    expect(anfahrtDesPlans([{ personen: [{ id: "x", extern: true }] }], () => ({ km: 1 })).text).toBe("keine eigene Person im Plan");
  });
  it("der Sprit : dieselbe Regel wie im Kraftstoff, hin und zurück ; fehlt Verbrauch oder Preis, wird es gesagt ; ohne Strecke nichts", () => {
    const a = (o = {}) => ({ gelesen: true, km: 500, ohne: 0, ...o }), sd = { verbrauch: 8, preis: 2 };
    expect(spritDesPlans(a(), sd)).toEqual({ euro: 160, text: "etwa 160\u00a0€ Sprit hin und zurück, wenn jeder selbst fährt" }); expect(spritDesPlans(a({ ohne: 1 }), sd).text).toMatch(/^mindestens 160/);
    expect(spritDesPlans(a(), { verbrauch: 8 })).toEqual({ euro: null, text: "Sprit nicht gerechnet: Der Preis fehlt in den Stammdaten" }); expect(spritDesPlans(a(), null).text).toContain("Verbrauch und Preis fehlen"); expect(spritDesPlans(a({ km: null }), sd)).toBeNull();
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
    expect(ohne.plaene[0].anfahrt.km).toBe(null); expect(ohne.plaene[0].anfahrt.sprit).toBeNull();
    //  ohne das Recht auf Beträge steht der Sprit nicht einmal im Ergebnis
    const zu = dreiPlaene({ ...STAND, sd: { ...W.stammdaten, verbrauch: 8, preis: 2 } }, { heute: W.von, ziel: ZIEL, rolle: "einsatzleiter", anfahrt: () => ({ km: 10 }) }); expect(zu.plaene[0].anfahrt.km).toBeGreaterThan(0); expect(zu.plaene.every((p) => p.betraegeVerborgen && !("sprit" in p.anfahrt))).toBe(true);
    const auf = dreiPlaene({ ...STAND, sd: { ...W.stammdaten, verbrauch: 8, preis: 2 } }, { heute: W.von, ziel: ZIEL, rolle: "chefin", anfahrt: () => ({ km: 10 }) }); expect(auf.plaene[0].anfahrt.sprit.text).toMatch(/^etwa \d+/);
    expect(ohne.grenzen[0]).toMatch(/^Anfahrt: einfache Strecke/);
  }, 60000);
});
