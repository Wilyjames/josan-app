// F10d (audit einsatzsteuerung H3) — le tiroir du Kasten ne recevait pas l'adresse du chantier :
// `maBedarfStufe` rendait « pruefen » et le tiroir ne pouvait JAMAIS dire « Keine Unterkunft ».
import { describe, it, expect } from "vitest";
import { zeile, block, ausfuehren } from "./_app.js";

describe("LOT C · F10d — le tiroir connaît l'adresse du chantier et le seuil réglé", () => {
  it("schichtBefund reçoit baustellenAdr (l'adresse du Kasten)", () => {
    const z = zeile("const sekt=befundAnsicht(schichtBefund(planKontext,{datum:dayDate(week.monday,d)");
    let gesehen = null;
    ausfuehren(`${z}\nreturn sekt;`, { befundAnsicht: (x) => x, schichtBefund: (_k, e) => { gesehen = e; return []; }, planKontext: {},
      dayDate: () => new Date(2026, 10, 11), week: { monday: "x" }, d: 2, b: { titles: ["", "", "Teststelle"], addr: "  Bankweg 1, 76131 Karlsruhe " },
      posten: [], clean: (s) => String(s || "").trim() });
    expect(gesehen.baustellenAdr).toBe("Bankweg 1, 76131 Karlsruhe");
    expect(gesehen.baustelle).toBe("Teststelle");
  });
  it("planungsKontext reçoit ukRegeln, et le contexte se recalcule quand le seuil change", () => {
    const code = block("const planKontext=useMemo(()=>planungsKontext({", "unterkuenfte,ukRegeln,distanzMatrix]);");
    const ukRegeln = { bedarfAbStufe: "mittel" };
    const fpk = { fuehrerscheine: { m1: { gueltigBis: "2020-01-01" } }, fahrzeuge: [{ id: "f1" }], zuordnungen: [{ id: "z1" }] };
    let roh = null, deps = null;
    ausfuehren(`const qualisPlan=null;${code.slice(code.indexOf("const planKontext="))}\nreturn planKontext;`, {
      useMemo: (f, d) => { deps = d; return f(); }, planungsKontext: (r) => { roh = r; return r; }, data: { stammdaten: {} }, vw: {},
      antraege: [], verf: {}, qualis: [], arbzg: {}, unterkuenfte: [], ukRegeln, distanzMatrix: null, fpk });
    expect(roh.ukRegeln).toBe(ukRegeln);
    expect(deps).toContain(ukRegeln);
    // vague 3 F2 (30.11, couche F2FLOTTE) : la fiche du permis et la flotte du Fuhrpark entrent aussi, et dans les dépendances
    expect([roh.fuehrerscheine, roh.fahrzeuge, roh.fahrzeugZuordnungen]).toEqual([fpk.fuehrerscheine, fpk.fahrzeuge, fpk.zuordnungen]);
    for (const x of [fpk.fuehrerscheine, fpk.fahrzeuge, fpk.zuordnungen]) expect(deps).toContain(x);
  });
});
