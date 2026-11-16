// M1.ba-03 · L17 (audit M2 lohn.md, MAJEURE, option « 13wochen ») — interrupteur AUS `lohn:urlaubsentgelt_nur_bezahlt`.
// La moyenne des 13 semaines (§ 11 BUrlG) ne compte que les Schichten PAYÉES. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { urlaubStundensatz, URLAUBSENTGELT_NUR_BEZAHLT_SCHALTER } from "../urlaubsentgelt.js";

beforeEach(() => { schalter.an = {}; });
const MA = { id: "x-3", name: "Ma Test", vertrag: "vollzeit_168" };
const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } }, urlaubsentgelt: "13wochen" });
const nacht = (iso, i, extra = {}) => ({ id: "s" + i, name: MA.name, date: new Date(iso + "T00:00:00"), funktion: "100 SI", von: "22:00", bis: "06:00", net: 450, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), ...extra });
const UNBEZAHLT = ["2026-09-06", "2026-09-13", "2026-09-20"].map((iso, i) => nacht(iso, i, { lohnZaehltNicht: true }));

describe("L17 · 13 semaines = heures payées", () => {
  it("la clé", () => expect(URLAUBSENTGELT_NUR_BEZAHLT_SCHALTER).toBe("lohn:urlaubsentgelt_nur_bezahlt"));
  it("AUS : comme aujourd'hui, les nuits non payées entrent dans la moyenne", () => {
    expect(urlaubStundensatz({ sd: SD, ma: MA, einsaetze: UNBEZAHLT, von: "2026-10-05" }).quelle).toBe("13-wochen");
  });
  it("AN : rien de payé dans la fenêtre → Grundlohn 15 €", () => {
    schalter.an[URLAUBSENTGELT_NUR_BEZAHLT_SCHALTER] = true;
    expect(urlaubStundensatz({ sd: SD, ma: MA, einsaetze: UNBEZAHLT, von: "2026-10-05" })).toMatchObject({ satz: 15, quelle: "grundlohn" });
  });
  it("AN : les nuits PAYÉES comptent toujours (même résultat qu'AUS)", () => {
    const bezahlt = UNBEZAHLT.map((e) => ({ ...e, lohnZaehltNicht: false }));
    const aus = urlaubStundensatz({ sd: SD, ma: MA, einsaetze: bezahlt, von: "2026-10-05" });
    schalter.an[URLAUBSENTGELT_NUR_BEZAHLT_SCHALTER] = true;
    expect(urlaubStundensatz({ sd: SD, ma: MA, einsaetze: bezahlt, von: "2026-10-05" })).toEqual(aus);
    expect(aus.quelle).toBe("13-wochen");
  });
});
