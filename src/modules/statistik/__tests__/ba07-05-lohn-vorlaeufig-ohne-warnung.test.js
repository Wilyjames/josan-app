// BA-07 F7 (12.11.2026, M1.ba-07, BLOQUANT TERRAIN) — ex-.rouge.mjs de m1/ba-07-gf-1111 @35b248da74, repris tel quel
// en vitest (même monde, même assertion) + la porte de la paie lue par buildGeld. Le cockpit disait « Grün 100 % » sur
// un Lohn à 0 € que la paie tient pour provisoire (Schichten non confirmées). Un Lohn inconnu ne se montre jamais
// comme 0 € (G15 GESAMT-K4). Données inventées.
import { describe, it, expect } from "vitest";
import { einsatzKennzahlenJeBaustelle } from "../wirtschaft.js";
import { buildGeld } from "../../../lib/geld.js";

const tag = new Date("2026-11-09T07:00:00");
const e = (id) => ({ id, baustelle: "Karlsruhe Gbf", date: tag, net: 450, wirk: { zaehlt: true, lohn: true }, unbestaetigt: false });

describe("ba-07 F7 · Lohn vorläufig, jamais Grün", () => {
  it("① les Schichten que la paie refuse comptent « nicht bestätigt — Lohn vorläufig »", () => {
    const r = einsatzKennzahlenJeBaustelle({ einsaetze: [e("a"), e("b"), e("c")], periode: "monat", anker: tag, lohnZaehlt: () => false });
    expect(r.unbestaetigt["karlsruhe gbf"] || 0).toBe(3);
  });
  it("② la paie qui les compte : aucune alarme ; sans juge : comme avant", () => {
    expect(einsatzKennzahlenJeBaustelle({ einsaetze: [e("a")], periode: "monat", anker: tag, lohnZaehlt: () => true }).unbestaetigt["karlsruhe gbf"]).toBeUndefined();
    expect(einsatzKennzahlenJeBaustelle({ einsaetze: [e("a")], periode: "monat", anker: tag }).unbestaetigt["karlsruhe gbf"]).toBeUndefined();
    expect(einsatzKennzahlenJeBaustelle({ einsaetze: [{ ...e("a"), unbestaetigt: true }], periode: "monat", anker: tag }).unbestaetigt["karlsruhe gbf"]).toBe(1);
  });
  it("③ buildGeld nomme les Schichten que la porte de la paie refuse (lohnNicht), sans toucher aux euros", () => {
    const g0 = buildGeld({ weeks: [], stammdaten: {} }, {}, {});
    expect(g0.lohnNicht instanceof Set && g0.lohnNicht.size).toBe(0);
  });
});

import { baustellenStatus, pilotUebersicht } from "../wirtschaft.js";
describe("ba-07 F7 · le statut", () => {
  it("④ marge 100 % sur un Lohn vorläufig : jamais « gruen », provisoire, le motif est dit", () => {
    const s = baustellenStatus({ marge: 100, datenQualitaet: 70, lohnVorlaeufig: 17 });
    expect(s.stufe).not.toBe("gruen");
    expect(s.provisorisch).toBe(true);
    expect(s.gruende.join(" ")).toMatch(/17 Schichten nicht bestätigt — Lohn vorläufig/);
  });
  it("⑤ sans Lohn vorläufig : comme avant (Grün) ; rot reste rot", () => {
    expect(baustellenStatus({ marge: 100, datenQualitaet: 90 })).toMatchObject({ stufe: "gruen", provisorisch: false });
    expect(baustellenStatus({ marge: 1, datenQualitaet: 90, lohnVorlaeufig: 2 }).stufe).toBe("rot");
  });
  it("⑥ le tableau de pilotage lit l'alarme du cockpit (17 Schichten, poids 6 → qualité 70 %) et ne dit pas Grün", () => {
    const z = { baustelle: "Karlsruhe Gbf", erloes: 3944.05, kosten: 0, marge: 100, gewinn: 3944.05, anzahl: 17 };
    const fehlendBy = { "karlsruhe gbf": [{ text: "17 Schichten nicht bestätigt — Lohn vorläufig", gewicht: 6, lohnVorlaeufig: true, anzahl: 17 }] };
    const p = pilotUebersicht({ zeilen: [z], fehlendBy });
    const row = (p.rows || p.zeilen || [])[0];
    expect(row.status.stufe).not.toBe("gruen");
    expect(row.status.provisorisch).toBe(true);
  });
});

import { wirtschaftsAlarme } from "../wirtschaft.js";
describe("ba-07 F7 · rejeu M1 (12.11, 02:28Z) : la Wirtschafts-Alarme nomme le Lohn vorläufig", () => {
  const z = { baustelle: "Karlsruhe Gbf", erloes: 3944.05, kosten: 0, marge: 100, gewinn: 3944.05, anzahl: 17 };
  const lv = { text: "17 Schichten nicht bestätigt — Lohn vorläufig", gewicht: 6, lohnVorlaeufig: true, anzahl: 17 };
  it("⑦ qualité 70 % (au-dessus du seuil) : l'alarme cite Karlsruhe et les 17 Schichten", () => {
    const p = pilotUebersicht({ zeilen: [z], fehlendBy: { "karlsruhe gbf": [lv] } });
    const a = wirtschaftsAlarme({ rows: p.rows });
    const t = a.map((x) => x.text).join(" | ");
    expect(t).toMatch(/Karlsruhe Gbf: 17 Schichten nicht bestätigt — Lohn vorläufig/);
  });
  it("⑧ sans Lohn vorläufig : aucune alarme de ce type ; qualité sous le seuil : une seule alarme pour la ligne", () => {
    const p0 = pilotUebersicht({ zeilen: [z], fehlendBy: {} });
    expect(wirtschaftsAlarme({ rows: p0.rows }).filter((x) => x.typ === "lohn_vorlaeufig")).toEqual([]);
    const schwer = [lv, { text: "keine Erlöse erfasst — LN/Rechnung fehlt", gewicht: 6 }, { text: "x", gewicht: 6 }];
    const p1 = pilotUebersicht({ zeilen: [z], fehlendBy: { "karlsruhe gbf": schwer } });
    const a1 = wirtschaftsAlarme({ rows: p1.rows }).filter((x) => x.baustelle === "Karlsruhe Gbf" && (x.typ === "lohn_vorlaeufig" || x.typ === "daten_unvollstaendig"));
    expect(a1.length).toBe(1);
  });
});
