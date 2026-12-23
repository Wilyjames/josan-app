// A6 lot 12 — la tête d'un LN nomme toutes ses Baustellen (clé ln:kopf_alle_baustellen_1223, AUS). Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import { kopfBaustellen, KOPF_ALLE_BAUSTELLEN_SCHALTER } from "../../lib/lnwPlanEingaben.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const k = (title) => ({ kasten: { title } }), g = { baustelle: "Probeheim Strecke" };
const an = () => schalterLeserSetzen(() => ({ [KOPF_ALLE_BAUSTELLEN_SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(() => ({})));
describe("LN-Kopf", () => {
  it("AUS : le nom d'hier, tel quel", () => { schalterLeserSetzen(() => ({})); expect(kopfBaustellen(g, [k("Probeheim Strecke"), k("Testdorf BÜ")])).toBe("Probeheim Strecke"); });
  it("AN : chaque Baustelle une fois, d'abord celle d'hier ; une autre graphie n'est pas une autre Baustelle", () => {
    an(); expect(kopfBaustellen(g, [k("Testdorf BÜ"), k("Probeheim  strecke"), k("Testdorf BÜ"), k("")])).toBe("Probeheim Strecke / Testdorf BÜ");
  });
  it("AN, une seule Baustelle : rien ne change", () => { an(); expect(kopfBaustellen(g, [k("Probeheim Strecke")])).toBe("Probeheim Strecke"); expect(kopfBaustellen({ baustelle: "" }, [])).toBe(""); });
});
