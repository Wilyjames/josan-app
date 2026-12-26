// S2 25.12.2026 (« Ça doit être valable dans tous les profils ») : dieselbe Frage in jedem Profil. Sie bekommt ihre Antwort, oder Wily sagt, wer es weiß ; nie etwas anderes (Betten statt Autos, Material statt Menschen).
import { beforeAll, describe, expect, it } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { KARTE, laden, lauf } from "../ma2-sprache-1224/_lauf.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js";
schalterLeserSetzen(() => KARTE); beforeAll(laden);
const blk = (t) => ({ titles: Array(7).fill(t) }), welt = { fragen: {}, wissen: { r_fuhrpark: { fahrzeuge: [] }, r_material: { inventar: [], bewegungen: [] } }, file: {}, data: { stammdaten: { mitarbeiter: ["Alba Testmann", "Bruno Probst-Probe"].map((name, i) => ({ id: `m${i}`, name })), kunden: [] }, weeks: [{ monday: "2026-12-21", tag: "W0", blocks: [blk("Musterstadt Gbf")] }] } };
const ziel = (s, d) => [].concat(lauf(s, d, welt).ziel || [])[0], text = (s, d) => String(lauf(s, d, welt).text || "");
const eins = (s, d, ids) => expect([].concat(ids), `${d} : ${s}`).toContain(ziel(s, d));
const OHNE = ["fuhrpark", "material", "unterkunft", "kraftstoff"], ALLE = ["teamleiter", "einsatzleiter", "projektmanager", "qm", "lohn", "verwaltung", "statistiker", "lnb", ...OHNE];
describe("dieselbe Frage in jedem Profil", () => {
  it.each(ALLE)("%s : die Menschen, das Auto, der Lohn", (d) => {
    expect(ziel("warum fehlt Bruno", d)).toBe("plan-f17"); expect(["plan-f2", "plan-f50"]).toContain(ziel("wer hat am montag frei", d)); expect(ziel("wer fehlt morgen", d)).toBe("plan-f8");
    expect(ziel("welches auto ist morgen frei", d)).toBe("fz-f1"); expect(ziel("wie viele mitarbeiter haben wir", d)).toBe("pers-f9"); expect(ziel("sind die löhne fertig", d)).toBe("lohn-f2"); expect(ziel("wer hat urlaub beantragt", d)).toBe("pers-f6");
    expect(ziel("wer kommt am montag nicht", d)).toBe("plan-f8"); expect(ziel("welche häuser haben wir", d)).toBe("unt-f16");
    for (const s of ["wer kommt am montag nicht", "welche häuser haben wir", "wie viele mitarbeiter haben wir", "sind die löhne fertig", "wer hat urlaub beantragt"]) expect(text(s, d), s).not.toMatch(/nicht sicher verstanden|kenne ich nicht/u);
  });
  it.each(ALLE)("%s : Haus, Wagen, Projekt, Stunden", (d) => {
    for (const [q, id] of [["ist die unterkunft in Musterstadt voll", "unt-f2"], ["was ist mit dem Kombi 3", "fz-f20"], ["wann beginnt das projekt Eins", "pro-f20"], ["welche ist-zeiten fehlen", "lohn-f4"], ["wer hat seine stunden nicht abgegeben", "lohn-f4"], ["welche tankbelege fehlen", "fuel-f2"], ["wann hat Bruno feierabend", "plan-f17"], ["brauchen wir am montag noch leute", ["plan-f6", "plan-f50"]], ["wer hat gestern gefehlt", "plan-f8"], ["wie weit ist die baustelle Musterstadt", "plan-f47"], ["wer darf als sakra arbeiten", "pers-f14"], ["wer hat keine arbeitsschuhe", "pers-f17"], ["seit wann sind wir in Musterstadt", ["plan-f40", "plan-f50"]], ["gibt es neue nachrichten", "kom-f1"]]) eins(q, d, id);
  });
  it.each(OHNE)("%s : ein anderer Tag ist, wer wo arbeitet ; heute bleibt die eigene Liste", (d) => {
    const u = (s) => (unterwegs(s, { kontext: { drole: d, person: { name: "Muster" } }, faden: [], jetzt: new Date("2026-12-25T18:00:00+01:00") }) || {}).satz;
    expect(u("was kommt morgen auf uns zu")).toBe("Wer arbeitet morgen?"); expect(u("wer muss übermorgen raus")).toBe("Wer arbeitet übermorgen?"); expect(u("was steht heute an") || "").not.toMatch(/^Wer arbeitet/u);
  });
  it("die Leitung : wer am meisten gearbeitet hat ; wer der Beste ist, bewertet Wily nicht", () => { for (const s of ["wer hat am meisten in Musterstadt gearbeitet", "wer ist unser bester mann"]) expect(["plan-f40", "plan-f50"], s).toContain(ziel(s, "chefin")); });
});
