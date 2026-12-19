// ============================================================
//  I24 C2-RELECTURE-C2-ECRANS (compte 2, 19.12.2026) — relecture indépendante de « Heute zuerst » (concept 10.4,
//  « jusqu'à trois actions prioritaires »). B-A1 : erster.js `ausV2` prend l'échéance d'une action V2 dans `a.datum`,
//  champ que mzModell ne produit pas (l'échéance y est `frist`, minute epoch) → toute action V2 non urgente était triée
//  « sans échéance » et passait APRÈS n'importe quel Schritt/Auftrag daté : l'action la plus proche sortait des trois.
//  erster.js reste à l'octet de f66f78b5fa (règle V2-MZ) : la correction est dans le relais HeuteZuerst.jsx
//  (`mitFristTag`, clé concept:v2_audit_10_4_1219 ; AUS : rien n'est calculé). V2-MZ (mz/**) : BESOIN, même lecture.
// ============================================================
import { describe, it, expect } from "vitest";
import { ersterSchirm } from "../erster.js";
import { mitFristTag } from "../HeuteZuerst.jsx";
import { berlinMinuten } from "../../kern/index.js";

/** Une action V2 telle que mzModell la rend (aufgabeBauen) : échéance = début de la Schicht, en minutes. */
const v2Aktion = (id, tag, uhr) => ({ key: `${id}|disposition|Besetzen`, verdiktId: id, baustelle: "Nord", verb: "Besetzen", ergebnis: "Schicht besetzt",
  frist: berlinMinuten(tag, uhr), fristText: `bis ${tag} ${uhr}`, dringend: false, ueberschritten: false, fuer: null });
const schritt = (n, frist) => ({ aufgabe_id: `s${n}`, titel: `Schritt ${n}`, frist });
const mz = (aktionen) => mitFristTag({ prioritaer: aktionen, weitere: [], imBlick: [], unvollstaendig: false });

describe("B-A1 · concept 10.4 · l'échéance d'une action V2 compte dans l'ordre des trois", () => {
  it("action V2 demain 22:00 (17.12.), trois Schritte le 20.12. : l'action V2 est la première des trois", () => {
    const s = ersterSchirm({ mz: mz([v2Aktion("v-1", "2026-12-17", "22:00")]), heute: "2026-12-16",
      daten: { schritte: [schritt(1, "2026-12-20"), schritt(2, "2026-12-20"), schritt(3, "2026-12-20")], auftraege: [] } });
    expect(s.prioritaer.map((a) => a.key)).toContain("v2:v-1|disposition|Besetzen");
    expect(s.prioritaer[0].key).toBe("v2:v-1|disposition|Besetzen");
  });
  it("action V2 le 22.12., Schritt le 18.12. : le Schritt d'abord", () => {
    const s = ersterSchirm({ mz: mz([v2Aktion("v-2", "2026-12-22", "06:00")]), heute: "2026-12-16",
      daten: { schritte: [schritt(1, "2026-12-18")], auftraege: [] } });
    expect(s.prioritaer.map((a) => a.art)).toEqual(["schritt", "v2"]);
  });
  it("minuit : action V2 le 18.12. à 00:30 Berlin (= 17.12. 23:30 UTC) comptée le 18.12.", () => {
    const s = ersterSchirm({ mz: mz([v2Aktion("v-3", "2026-12-18", "00:30")]), heute: "2026-12-16",
      daten: { schritte: [schritt(1, "2026-12-17")], auftraege: [] } });
    expect(s.prioritaer.map((a) => a.art)).toEqual(["schritt", "v2"]);
    expect(s.prioritaer[1].frist).toBe("2026-12-18");
  });
  it("sans échéance lisible : rien n'est inventé (null)", () => {
    expect(mitFristTag({ prioritaer: [{ key: "x", frist: null }], weitere: [] }).prioritaer[0].datum).toBeUndefined();
    expect(mitFristTag(null)).toBe(null);
  });
});
