// T6 lot 6 : prévu → réel d'un plan pris par « Ja ». Monde inventé, aucune base.
import { describe, it, expect } from "vitest";
import { planIstAus, zielPlaeneAus } from "../planIst.js";
import { geplantAus, zielPlanTueren } from "../uebernehmenTuer.js";
import { ZP_TUER, wocheBild } from "../uebernehmen.js";
import { gedaechtnisEins } from "../../../lib/gedaechtnisEins1224/eins.js";

const zelle = (maId, ab = "") => ({ funktion: "100 SI", gemeldet: maId ? "P-" + maId : "", abgerechnet: ab, maId: maId || "" });
const kasten = (zeilen) => ({ titles: ["Baustelle X", "", "", "", "", "", ""], days: [], pers: zeilen.map((r) => ({ perDay: r })) });
const leer = () => zelle("");
const WOCHE = (pers) => ({ tag: "2027-01-11", monday: "2027-01-11", blocks: [{ titles: ["Baustelle 01"], pers: [] }, kasten(pers)] });
const AN = { id: 7, ts: "2027-01-05T10:00:00Z", aktion: "schichten_angelegt", nachher: "Baustelle X", details: { woche: "2027-01-11", block: 1, zielPlan: "B", tage: [0, 1], geplant: { 0: ["m1", "m2"], 1: ["m1", "m2"] }, ueber: "zwilling" } };

describe("planIst : ce que le plan choisi a donné", () => {
  it("avant la semaine : pas encore couru, ne compte pas", () => {
    const [z] = planIstAus([AN], new Map([["2027-01-11", WOCHE([[zelle("m1"), zelle("m1")], [zelle("m2"), zelle("m2")]])]]), { heute: "2027-01-08" });
    expect(z).toMatchObject({ text: "Baustelle X, KW 2, Plan B: noch nicht gelaufen", stand: "läuft noch", zaehlt: false, beleg: "Beginnt am 11.01.2027." });
  });
  it("après : tenu, changé, facturé — en nombres, sans personne", () => {
    const w = WOCHE([[zelle("m1", "P-m1"), zelle("m1", "P-m1"), leer(), leer(), leer(), leer(), leer()], [zelle("m2", "P-m2"), zelle("m9"), leer(), leer(), leer(), leer(), leer()]]);
    const [z] = planIstAus([AN], new Map([["2027-01-11", w]]), { heute: "2027-01-18" });
    expect(z.text).toBe("Baustelle X, KW 2, Plan B: 3 von 4 geplanten Einsätzen blieben wie geplant, 1 wurde umbesetzt oder gestrichen");
    expect(z.beleg).toBe("3 von 3 sind abgerechnet."); expect(z.stand).toBe("gemessen");
    expect(JSON.stringify(z)).not.toMatch(/P-m|m1|m2/);
    const g = gedaechtnisEins({ plan: [z] });
    expect(g.zahl).toBe(1); expect(g.eintraege[0]).toMatchObject({ quelle: "plan", seit: "05.01.2027" });
  });
  it("en cours de semaine : ce qui est passé est mesuré, le reste « kommt noch »", () => {
    const w = WOCHE([[zelle("m1", "P-m1"), zelle("m1")], [zelle("m2"), zelle("m2")]]);
    const [z] = planIstAus([AN], new Map([["2027-01-11", w]]), { heute: "2027-01-12" });
    expect(z.text).toBe("Baustelle X, KW 2, Plan B: 2 von 2 geplanten Einsätzen blieben wie geplant");
    expect(z.beleg).toBe("1 von 2 sind abgerechnet. 2 Einsätze kommen noch."); expect(z.stand).toBe("läuft noch");
  });
  it("repris par « Rückgängig », semaine pas lue, chantier disparu, Verlauf pas lu", () => {
    const weg = { id: 8, ts: "2027-01-05T10:05:00Z", aktion: "schicht_geloescht", details: { woche: "2027-01-11", block: 1, ueber: "zwilling", rueckgaengig: true } };
    expect(planIstAus([AN, weg], new Map(), { heute: "2027-01-18" })[0]).toMatchObject({ text: "Baustelle X, 2027-01-11, Plan B: eingetragen und wieder zurückgenommen", stand: "zurückgenommen" });
    expect(planIstAus([AN], new Map([["2027-01-11", null]]), { heute: "2027-01-18" })[0]).toMatchObject({ stand: "nicht gelesen", zaehlt: false });
    expect(planIstAus([AN], new Map([["2027-01-11", { tag: "2027-01-11", monday: "2027-01-11", blocks: [] }]]), { heute: "2027-01-18" })[0].text).toBe("Baustelle X, KW 2, Plan B: die Baustelle steht nicht mehr im Plan");
    expect(planIstAus(null, new Map(), { heute: "2027-01-18" })).toBe(null);
    expect(zielPlaeneAus([{ aktion: "schichten_angelegt", details: { ueber: "assistent" } }])).toEqual([]);
  });
  it("le « Ja » laisse au Verlauf ce qu'il a prévu, sans nom", async () => {
    expect(geplantAus([0, 2], [{ perDay: { 0: { name: "Testperson 001", maId: "m1" }, 2: { name: "", maId: "" } } }, { perDay: { 0: { name: "Testperson 002", maId: "m2" } } }])).toEqual({ 0: ["m1", "m2"] });
    const lager = { tag: "2027-01-11", monday: "2027-01-11", blocks: [] }, spur = [];
    const repo = async () => ({ readWeek: async () => JSON.parse(JSON.stringify(lager)), writeWeekZusammengefuehrt: async (t, _, { ausServer }) => { const x = ausServer(JSON.parse(JSON.stringify(lager))); if (!x) return { gespeichert: false }; Object.assign(lager, x); return { gespeichert: true, woche: JSON.parse(JSON.stringify(x)) }; } });
    const T = zielPlanTueren({ repo, verlauf: async (e) => { spur.push(e); }, monatZu: async () => null, nachlesen: () => {} });
    const r = await T[ZP_TUER.NEHMEN]({ weekTag: "2027-01-11", baustelle: "Baustelle X", uhrzeit: "07:00-15:00", tage: [0], zeilen: [{ funktion: "100 SI", perDay: { 0: { name: "Testperson 001", maId: "m1" } } }], gesehen: wocheBild(lager), plan: "A" });
    expect(r.ok).toBe(true);
    expect(spur[0].details.geplant).toEqual({ 0: ["m1"] }); expect(JSON.stringify(spur[0].details)).not.toMatch(/Testperson/);
    const [z] = planIstAus([{ id: 1, ts: "2027-01-05T10:00:00Z", ...spur[0] }], new Map([["2027-01-11", lager]]), { heute: "2027-01-18" });
    expect(spur[0].details).toMatchObject({ uhrzeit: "07:00-15:00", minuten: 480 });
    expect(z.text).toBe("Baustelle X, KW 2, Plan A: 8 Std. geplant, 0 gelaufen, 8 noch nicht abgerechnet"); expect(z.beleg).toBe("1 von 1 geplanten Einsatz blieb wie geplant. 0 von 1 sind abgerechnet.");
  });
});
