// M1.ba-03 · L11 (audit M2 lohn.md, MAJEURE) — interrupteur AUS `lohn:abzug_verfuegbar_altformat`.
// Un Vorschuss au format ancien (status « abgezogen », abzugMonat/abzugBetrag) que la paie retient
// doit être soustrait du disponible ; sinon la même somme peut être retenue deux fois. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
import { abzugVerfuegbar, ABZUG_VERFUEGBAR_ALTFORMAT_SCHALTER } from "../abzugVerfuegbar.js";
import { abzuegeJeMitarbeiter } from "../logic.js";

beforeEach(() => { schalter.an = {}; });
const zeilen = [{ name: "Ma Test", brutto: 1000, bruttoGerundet: 1000 }];
const alt = [{ typ: "vorschuss", name: "Ma Test", status: "abgezogen", betrag: 400, abzugMonat: "2026-10", abzugBetrag: 400 }];

describe("L11 · le disponible lit le Vorschuss ancien format comme la paie", () => {
  it("la clé", () => expect(ABZUG_VERFUEGBAR_ALTFORMAT_SCHALTER).toBe("lohn:abzug_verfuegbar_altformat"));
  it("AUS : comme aujourd'hui (1000)", () => {
    expect(abzugVerfuegbar({ name: "Ma Test", monat: "2026-10", zeilen, vorschuesse: alt })).toBe(1000);
  });
  it("AN : 1000 − 400 = 600, la somme que la paie retient", () => {
    schalter.an[ABZUG_VERFUEGBAR_ALTFORMAT_SCHALTER] = true;
    expect(abzuegeJeMitarbeiter({ antraege: alt, monat: "2026-10" }).get("Ma Test")).toBe(400);
    expect(abzugVerfuegbar({ name: "Ma Test", monat: "2026-10", zeilen, vorschuesse: alt })).toBe(600);
  });
  it("AN : sans abzugBetrag, le betrag ; un autre mois ne compte pas", () => {
    schalter.an[ABZUG_VERFUEGBAR_ALTFORMAT_SCHALTER] = true;
    const v = [{ typ: "vorschuss", name: "Ma Test", status: "abgezogen", betrag: 250, abzugMonat: "2026-10" }];
    expect(abzugVerfuegbar({ name: "Ma Test", monat: "2026-10", zeilen, vorschuesse: v })).toBe(750);
    expect(abzugVerfuegbar({ name: "Ma Test", monat: "2026-11", zeilen, vorschuesse: v })).toBe(1000);
  });
  it("AN : le format neuf (abzuege[]) prime et n'est pas compté deux fois", () => {
    schalter.an[ABZUG_VERFUEGBAR_ALTFORMAT_SCHALTER] = true;
    const v = [{ typ: "vorschuss", name: "Ma Test", status: "abgezogen", betrag: 400, abzugMonat: "2026-10", abzugBetrag: 400, abzuege: [{ monat: "2026-10", betrag: 300 }] }];
    expect(abzugVerfuegbar({ name: "Ma Test", monat: "2026-10", zeilen, vorschuesse: v })).toBe(700);
  });
  it("AN : un Vorschuss genehmigt (pas encore retenu) ne réduit rien", () => {
    schalter.an[ABZUG_VERFUEGBAR_ALTFORMAT_SCHALTER] = true;
    const v = [{ typ: "vorschuss", name: "Ma Test", status: "genehmigt", betrag: 400 }];
    expect(abzugVerfuegbar({ name: "Ma Test", monat: "2026-10", zeilen, vorschuesse: v })).toBe(1000);
  });
});
