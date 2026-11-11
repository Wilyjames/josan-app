// ============================================================
//  11.11.2026 · AUDIT einsatzsteuerung — F4. LE LIT D'UN HOMONYME ÉTEIGNAIT
//  « KEINE UNTERKUNFT ». Le Befund cherchait le lit par l'identifiant, puis
//  par le NOM : deux fiches du même nom, une seule logée — l'autre passait
//  pour logée. Doctrine de la maison (S129-1) : un nom partagé ne prête rien.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { planungsKontext, befund, HINWEIS } from "../logic.js";

const a1 = { id: "a1", name: "Thomas Beispiel", start: "10115 Berlin" };
const b2 = { id: "b2", name: "Thomas Beispiel", start: "20095 Hamburg" };
const einzel = { id: "c3", name: "Carla Probe", start: "10115 Berlin" };
const uk = (maId, name) => ({ id: "u-" + maId, name: "Pension Nord", adresse: "Hafenweg 1, 80331 München",
  belegungen: [{ maId, name, von: "2026-11-16", bis: "2026-11-20" }] });
const kb = (r) => r.b.filter((x) => x.code === HINWEIS.KEIN_BETT).map((x) => x.wer);
const tag = new Date(2026, 10, 17);

describe("Befund — le lit d'un homonyme ne loge pas l'autre", () => {
  it("a1 sans lit, b2 logé : KEIN_BETT pour a1", () => {
    const k = planungsKontext({ stammdaten: { mitarbeiter: [a1, b2] }, qualis: [], unterkuenfte: [uk("b2", "Thomas Beispiel")] });
    const r = befund(k, { datum: tag, tag: 1, unterkunftNoetig: true,
      posten: [{ zelle: { gemeldet: "Thomas Beispiel", maId: "a1", funktion: "Sipo" }, funktion: "Sipo" }] });
    expect(kb(r)).toEqual(["Thomas Beispiel"]);
  });
  it("b2 logé par son identifiant : aucun KEIN_BETT (témoin)", () => {
    const k = planungsKontext({ stammdaten: { mitarbeiter: [a1, b2] }, qualis: [], unterkuenfte: [uk("b2", "Thomas Beispiel")] });
    const r = befund(k, { datum: tag, tag: 1, unterkunftNoetig: true,
      posten: [{ zelle: { gemeldet: "Thomas Beispiel", maId: "b2", funktion: "Sipo" }, funktion: "Sipo" }] });
    expect(kb(r)).toEqual([]);
  });
  it("un nom UNIQUE garde le repli par le nom (Belegung ancienne sans identifiant)", () => {
    const k = planungsKontext({ stammdaten: { mitarbeiter: [einzel] }, qualis: [], unterkuenfte: [uk("", "Carla Probe")] });
    const r = befund(k, { datum: tag, tag: 1, unterkunftNoetig: true,
      posten: [{ zelle: { gemeldet: "Carla Probe", maId: "c3", funktion: "Sipo" }, funktion: "Sipo" }] });
    expect(kb(r)).toEqual([]);
  });
});
