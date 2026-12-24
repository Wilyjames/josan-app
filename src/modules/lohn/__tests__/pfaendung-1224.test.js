// Z4 · 24.12.2026 — lohn:pfaendung_1224. Inventé, montants à la main.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { abzuegeJeMitarbeiter, mitAbzuegen, datevZeilen } from "../logic.js";
import { abzugVerfuegbar } from "../abzugVerfuegbar.js";
import { eingabeFehler, lohnartBelegt, ohneZeile, pfaendungNeutral, pfaendungNorm, pfaendungProMonat, pfaendungenImMonat, restVor } from "../pfaendungRegel.js";
import { darfPfaendung, lohnartenBelegt, pfaendungRepository, PFAENDUNG_SCHALTER } from "../pfaendung.js";
import { sGet, sSet } from "../../../lib/storage.js";

const P = (o = {}) => ({ id: "p1", maId: "m", maName: "Hanna Beispiel", glaeubiger: "Amt Muster", aktenzeichen: "AZ 1", von: "2027-01", bis: null, restschuld: null, stufen: [{ ab: "2027-01", betrag: 200 }], monate: {}, gebucht: {}, ...o });
const stand = (...l) => pfaendungNorm({ pfaendungen: l });
const zeile = (o = {}) => ({ name: "Hanna Beispiel", maId: "m", key: "m", brutto: 1000, bruttoGerundet: 1000, vma: 40, vmaLohnart: 1005, grund: 1000, zuschlagSum: 0, zuschlaege: {}, katJe: {}, rows: [], count: 1, netMin: 0, ...o });
const monat = (S, m = "2027-01", o = {}, antraege = []) => { const A = zeile(o); return mitAbzuegen({ monat: m, rows: [A], summe: { brutto: A.brutto, bruttoGerundet: A.brutto, vma: A.vma } }, abzuegeJeMitarbeiter({ antraege, monat: m, pfaendungen: S })); };
const vor = (betrag) => [{ id: "v", typ: "vorschuss", name: "Hanna Beispiel", mitarbeiterId: "m", betrag, status: "abgezogen", abzuege: [{ monat: "2027-01", betrag }] }];

describe("Pfändung : le montant du mois", () => {
  it("1000 Brutto + 40 VMA − 200 = 840", () => { const A = monat(stand(P())).rows[0]; expect(A.auszahlung).toBe(840); expect(A.abzuege).toBe(200); expect(A.pfaendung).toBe(200); });
  it("après un Vorschuss de 900 il reste 140 : la Pfändung prend 140, l'Auszahlung est 0", () => { const A = monat(stand(P()), "2027-01", {}, vor(900)).rows[0]; expect(A.pfaendung).toBe(140); expect(A.auszahlung).toBe(0); expect(A.pfaendungen[0]).toMatchObject({ betrag: 140, vorgesehen: 200 }); });
  it("deux Pfändungen : la plus ancienne d'abord (900, puis 140 sur 200)", () => { const A = monat(stand(P(), P({ id: "p0", von: "2026-12", stufen: [{ ab: "2026-12", betrag: 900 }] }))).rows[0]; expect(A.pfaendungen.map((x) => [x.id, x.betrag])).toEqual([["p0", 900], ["p1", 140]]); });
  it("avant le début et après la fin : rien ; sans Pfändung : la même ligne", () => { expect(monat(stand(P()), "2026-12").rows[0].auszahlung).toBe(1040); expect(monat(stand(P({ bis: "2027-02" })), "2027-03").rows[0].auszahlung).toBe(1040); expect(monat(null).rows[0]).not.toHaveProperty("pfaendungen"); });
  it("une étape : 200 en janvier, 150 dès mars ; un mois du Steuerberater passe devant", () => {
    const S = stand(P({ stufen: [{ ab: "2027-01", betrag: 200 }, { ab: "2027-03", betrag: 150 }], monate: { "2027-02": 80 } }));
    expect(["2027-01", "2027-02", "2027-03", "2027-04"].map((m) => monat(S, m).rows[0].pfaendung)).toEqual([200, 80, 150, 150]);
  });
  it("500 dus à 200 par mois : 200, 200, 100, puis rien ; un mois clos à 50 compte 50", () => {
    const p = P({ restschuld: 500 }); expect(["2027-01", "2027-02", "2027-03", "2027-04"].map((m) => monat(stand(p), m).rows[0].pfaendung || 0)).toEqual([200, 200, 100, 0]);
    expect(restVor(P({ restschuld: 500, gebucht: { "2027-01": 50 } }), "2027-02")).toBe(450);
  });
  it("reste dû sans montant : l'écran dit qu'il manque, rien n'est retenu", () => { const A = monat(stand(P({ restschuld: 500, stufen: [{ ab: "2027-01", betrag: null }] }))).rows[0]; expect(A.auszahlung).toBe(1040); expect(A.pfaendungen[0].fehlt).toBe(true); });
  it("une personne sans ligne de paie est nommée", () => { expect(ohneZeile(stand(P()), "2027-01", []).length).toBe(1); expect(ohneZeile(stand(P()), "2027-01", [zeile()]).length).toBe(0); });
});

describe("Pfändung : les sorties", () => {
  it("DATEV : le Vorschuss sous 2000, la Pfändung sous sa Lohnart, avec le numéro", () => {
    const z = datevZeilen(monat({ ...stand(P()), lohnart: 2450 }, "2027-01", {}, vor(100)), { mitarbeiter: [{ id: "m", name: "Hanna Beispiel" }] });
    const finde = (nr) => (z.zeilen || z).filter((x) => x.lohnart === nr).map((x) => [x.bezeichnung, x.betrag]);
    expect(finde(2000)).toEqual([["Abzuege (Vorschuss/Kraftstoff)", -100]]); expect(finde(2450)).toEqual([["Pfändung (AZ 1)", -200]]);
  });
  it("un autre profil : le même montant, aucun mot, aucun numéro", () => {
    const r = pfaendungNeutral(monat(stand(P())), false); expect(r.rows[0].auszahlung).toBe(840); expect(JSON.stringify(r)).not.toMatch(/Pfändung|AZ 1|Amt Muster/);
    const z = datevZeilen(r, { mitarbeiter: [{ id: "m", name: "Hanna Beispiel" }] }); expect(JSON.stringify(z)).not.toMatch(/Pfändung|AZ 1/);
    expect(darfPfaendung("lohn")).toBe(true); expect(["chefin", "teamleiter", "verwaltung", "einsatzleiter", "master"].some(darfPfaendung)).toBe(false);
  });
  it("le Verlauf : plafonné par la ligne du mois ; sans ligne, rien", () => {
    const m = pfaendungProMonat(stand(P()), { id: "m" }, new Map([["2027-01", 900]]), (k) => (k === "2027-03" ? null : zeile()), "2027-03");
    expect([...m]).toEqual([["2027-01", 1040], ["2027-02", 200]]);
  });
  it("un Vorschuss trouve 840 libres, pas 1000", () => {
    const o = { name: "Hanna Beispiel", maId: "m", monat: "2027-01", zeilen: [zeile()] }; expect(abzugVerfuegbar(o)).toBe(1000); expect(abzugVerfuegbar({ ...o, pfaendungen: stand(P()) })).toBe(840);
  });
  it("la Lohnart : 2000, 1005 et 8101 sont pris, 2002 et 2450 libres", () => { const l = lohnartenBelegt({ zuschlaege: { regeln: [{}, {}] } }); expect([2000, 1005, 8101, 2002, 2450].map((n) => lohnartBelegt(n, l))).toEqual([true, true, true, false, false]); });
});

describe("Pfändung : la porte", () => {
  beforeEach(async () => { schalterLeserSetzen(() => ({ [PFAENDUNG_SCHALTER]: "an" })); await sSet("state:lohnpfaendung", null); await sSet("state:monatsabschluss", { "2026-12": { status: "geschlossen" } }); });
  afterEach(() => schalterLeserSetzen(null));
  const neu = { maId: "m", maName: "Hanna Beispiel", glaeubiger: "Amt Muster", aktenzeichen: "AZ 1", betrag: "200", restschuld: "", von: "2027-01", bis: "", drole: "lohn" };
  it("la saisie : ce qui manque se dit", () => { expect(eingabeFehler({ ...neu, maId: "" })).toBe("Mitarbeiter wählen"); expect(eingabeFehler({ ...neu, betrag: "" })).toBe("Betrag je Monat oder Restschuld eintragen"); expect(eingabeFehler({ ...neu, bis: "2026-12" })).toBe("Das Ende liegt vor dem Beginn"); expect(eingabeFehler(neu)).toBe(""); });
  it("anlegen, ändern ab März, un mois à part, Abschluss", async () => {
    const p = await pfaendungRepository.anlegen(neu);
    await pfaendungRepository.aendern({ ...neu, id: p.id, ab: "2027-03", betrag: "150", restschuld: "1000" });
    await pfaendungRepository.monatSetzen({ id: p.id, monat: "2027-02", betrag: "80", drole: "lohn" });
    let S = await pfaendungRepository.stand(); expect(["2027-01", "2027-02", "2027-03"].map((m) => pfaendungenImMonat(S, m, { maId: "m" })[0].betrag)).toEqual([200, 80, 150]);
    await pfaendungRepository.monatFesthalten({ monat: "2027-01", rows: [{ pfaendungen: [{ id: p.id, betrag: 120 }] }] });
    S = await pfaendungRepository.stand(); expect(restVor(S.pfaendungen[0], "2027-02")).toBe(880);
  });
  it("mois clos, autre profil, clé AUS : refusé, rien d'écrit", async () => {
    await expect(pfaendungRepository.anlegen({ ...neu, von: "2026-12" })).rejects.toThrow("abgeschlossen"); await expect(pfaendungRepository.anlegen({ ...neu, drole: "chefin" })).rejects.toThrow("Lohnbuchhaltung");
    schalterLeserSetzen(() => ({})); await expect(pfaendungRepository.anlegen(neu)).rejects.toThrow("eingeschaltet"); expect(await pfaendungRepository.stand()).toBe(null); expect(await sGet("state:lohnpfaendung", null)).toBe(null);
  });
});
