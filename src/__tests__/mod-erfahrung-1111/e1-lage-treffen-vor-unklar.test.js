// ============================================================
//  mod-erfahrung 1 — LA LAGE : UNE LEÇON ÉTABLIE NE DEVIENT PAS « UNKLAR »
//  PARCE QU'UN AUTRE CHANTIER DE LA SEMAINE N'A PAS DE CLIENT.
//
//  Cas : la semaine porte « Alt-Ort » (client inconnu) puis « Musterstadt
//  Nord » (client Musterbahn). La leçon vaut pour Musterbahn. Avant : le
//  premier chantier lu la rangeait « unklar — Kunde unbekannt », rattachée à
//  « Alt-Ort », et le second, qui l'établit, arrivait trop tard (« on garde la
//  première »). Attendu : « treffen », rattachée à « Musterstadt Nord ».
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { lektionenFuerLage } from "../../modules/erfahrung/lageQuellen.js";

const lehre = (id, geltung, bereich = "ln") => ({ id, text: "Text " + id, bereich, geltung,
  quelle: { verlaufIds: ["v1"] }, am: "2026-09-01T10:00:00.000Z", ereignisse: [] });
const L_KUNDE = lehre("l-kunde", { kunde: "Musterbahn" });
const L_PENSION = lehre("l-pension", { unterkunft: "Pension Muster" }, "unterkunft");

describe("mod-erfahrung 1 — treffen gewinnt über unklar, egal in welcher Reihenfolge die Baustellen stehen", () => {
  const OHNE = { name: "Alt-Ort", kunde: "" }, MIT = { name: "Musterstadt Nord", kunde: "Musterbahn" };
  for (const [titel, orte] of [["Kunde unbekannt ZUERST", [OHNE, MIT]], ["Kunde bekannt zuerst", [MIT, OHNE]]]) {
    it(`${titel} : die Lehre des Kunden ist « treffen », an SEINER Baustelle`, () => {
      const l = lektionenFuerLage([L_KUNDE], { baustellen: orte });
      expect(l).toHaveLength(1);
      expect(l[0]).toMatchObject({ id: "l-kunde", stand: "treffen", baustelle: "Musterstadt Nord", kunde: "Musterbahn", fehlt: [] });
    });
  }
  it("keine Baustelle kennt den Kunden : weiter « unklar », mit dem Feld, das fehlt", () => {
    const l = lektionenFuerLage([L_KUNDE], { baustellen: [OHNE] });
    expect(l[0]).toMatchObject({ stand: "unklar", baustelle: "Alt-Ort", fehlt: ["kunde"] });
  });
  it("eine Lehre bleibt EINE Lehre, und die nicht prüfbare bleibt sichtbar", () => {
    const l = lektionenFuerLage([L_KUNDE, L_PENSION], { baustellen: [OHNE, MIT, MIT] });
    expect(l.map((x) => [x.id, x.stand])).toEqual([["l-kunde", "treffen"], ["l-pension", "unklar"]]);
  });
  it("die drei Zustände der Quelle bleiben drei", () => {
    expect(lektionenFuerLage(undefined, { baustellen: [MIT] })).toBeUndefined();
    expect(lektionenFuerLage(null, { baustellen: [MIT] })).toBeNull();
    expect(lektionenFuerLage([L_KUNDE], { baustellen: [] })).toEqual([]);
  });
});
