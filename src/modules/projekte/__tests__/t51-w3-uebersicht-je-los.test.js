// ============================================================
//  T51 · W3 — « ÜBERSICHT JE LOS » ET LE REGISTRE (SPEC §2.5, §9.6) sur le jeu fictif des 4 Lose :
//  valeurs attendues de docs/T51-BANCS.md §8 (B-REG-010…013, B-REG-E1, B-REG-E2), E16, storniert.
//  Rouge sans trackerStatus.js, vert avec.
// ============================================================
import { describe, it, expect } from "vitest";
import { registerZeilen, uebersichtJeLos, registerFiltern, beantragtAmVon } from "../trackerStatus.js";
import { LOSE, NACHTRAEGE, P1, P3 } from "./fixtures/t51-w3-register.js";

const Z = registerZeilen(NACHTRAEGE, LOSE, { mwstSatz: 0.19 });
const U = uebersichtJeLos(Z, LOSE, { mwstSatz: 0.19 });
const g = (id) => U.find((x) => x.losId === id);

describe("T51 W3 · Übersicht je Los (B-REG)", () => {
  it("B-REG-010 : 1 beantragt offen (R1), 15 000,00 ; Entwurf et storniert nulle part", () => {
    expect(g("los_010")).toMatchObject({ beantragtOffen: 1, genehmigt: 0, abgelehnt: 0, beantragtOffenNetto: 15000, genehmigtNetto: 0, genehmigtBrutto: 0 });
  });
  it("B-REG-011 : 2 genehmigt (R3 ET R5, des lignes), 1 abgelehnt, 16 000,00 netto, 19 040,00 brutto", () => {
    expect(g("los_011")).toMatchObject({ beantragtOffen: 0, genehmigt: 2, abgelehnt: 1, beantragtOffenNetto: 0, genehmigtNetto: 16000, genehmigtBrutto: 19040 });
  });
  it("B-REG-012 : tout à 0", () => {
    expect(g("los_012")).toMatchObject({ beantragtOffen: 0, genehmigt: 0, abgelehnt: 0, beantragtOffenNetto: 0, genehmigtNetto: 0, positionen: 0 });
  });
  it("B-REG-013 : 1 beantragt offen (R6), 2 500,00", () => {
    expect(g("los_013")).toMatchObject({ beantragtOffen: 1, genehmigt: 0, abgelehnt: 0, beantragtOffenNetto: 2500, genehmigtNetto: 0 });
  });
  it("B-REG-E1 : un Entwurf (erfasst comme pruefung) ne compte nulle part", () => {
    const r2 = Z.find((z) => z.nachtragId === "r2");
    expect(r2).toMatchObject({ wort: "Entwurf", wirkung: "keine", mengeGenehmigt: null, betragGenehmigt: 0 });
    const mitPruefung = uebersichtJeLos(registerZeilen(NACHTRAEGE.map((n) => (n.id === "r2" ? { ...n, status: "pruefung" } : n)), LOSE), LOSE);
    expect(mitPruefung.find((x) => x.losId === "los_010")).toMatchObject({ beantragtOffen: 1, genehmigt: 0, abgelehnt: 0 });
  });
  it("B-REG-E2 : R5 Genehmigt sans Menge genehmigt — signalée, Betrag genehmigt 0", () => {
    const r5 = Z.find((z) => z.nachtragId === "r5");
    expect(r5).toMatchObject({ position: P3, wort: "Genehmigt", mengeGenehmigt: null, mengeFehlt: true, betragGenehmigt: 0 });
    const r3 = Z.find((z) => z.nachtragId === "r3");
    expect(r3).toMatchObject({ mengeBeantragt: 500, betragBeantragt: 20000, mengeGenehmigt: 400, mengeFehlt: false, betragGenehmigt: 16000, brutto: 19040 });
  });
  it("E16 : le Nachtrag sans Los forme un groupe « ohne Los », en dernier, hors des 4 totaux", () => {
    expect(U.map((x) => x.los)).toEqual(["Los 010", "Los 011", "Los 012", "Los 013", "ohne Los"]);
    expect(U.at(-1)).toMatchObject({ losId: null, beantragtOffen: 1, beantragtOffenNetto: 400 });
    expect(U.slice(0, 4).reduce((s, x) => s + x.beantragtOffenNetto, 0)).toBe(17500);
  });
  it("storniert : hors compteurs, masqué au registre par défaut, visible sur demande", () => {
    expect(registerFiltern(Z).some((z) => z.storniert)).toBe(false);
    expect(registerFiltern(Z, { stornierteZeigen: true }).filter((z) => z.storniert).map((z) => z.nachtragId)).toEqual(["x2"]);
    expect(U.reduce((s, x) => s + x.positionen, 0)).toBe(7);
  });
  it("une ligne par position ; « n Nachträge · m Positionen » ; filtres Los / mot / position", () => {
    const zwei = registerZeilen([{ ...NACHTRAEGE[0], id: "m", positionen: [NACHTRAEGE[0].positionen[0], { ...NACHTRAEGE[0].positionen[0], nr: P3, preis: 100, menge: 2 }] }], LOSE);
    expect(zwei.map((z) => z.position)).toEqual([P1, P3]);
    expect(uebersichtJeLos(zwei, LOSE)[0]).toMatchObject({ nachtraege: 1, positionen: 2, beantragtOffen: 2, beantragtOffenNetto: 15200 });
    expect(registerFiltern(Z, { losId: "los_011" }).map((z) => z.nachtragId)).toEqual(["r3", "r4", "r5"]);
    expect(registerFiltern(Z, { wort: "Beantragt" }).map((z) => z.nachtragId)).toEqual(["r1", "r6", "x1"]);
    expect(registerFiltern(Z, { position: P1 }).map((z) => z.nachtragId)).toEqual(["r1", "r4", "r6"]);
    expect(registerFiltern(Z, { losId: "__ohne" }).map((z) => z.nachtragId)).toEqual(["x1"]);
  });
  it("sans taux de MwSt (W6) : pas de brutto, jamais un 19 % inventé", () => {
    expect(uebersichtJeLos(registerZeilen(NACHTRAEGE, LOSE), LOSE).every((x) => x.genehmigtBrutto === null)).toBe(true);
    expect(registerZeilen(NACHTRAEGE, LOSE).every((z) => z.brutto === null)).toBe(true);
  });
  it("E11 : la date de la demande est FIGÉE (antragDatum de W5) ; sinon le 1er passage à eingereicht ; jamais aujourd'hui", () => {
    const v = [{ von: "erfasst", nach: "eingereicht", ts: "2026-10-02T08:00:00Z" }, { von: "eingereicht", nach: "genehmigt", ts: "2026-10-09T10:00:00Z" },
      { von: "genehmigt", nach: "genehmigt", aktion: "geaendert", ts: "2026-11-01T00:00:00Z" }];
    const basis = { ...NACHTRAEGE[2], verlauf: v };
    expect(beantragtAmVon({ ...basis, antragDatum: "2026-09-30T15:00:00Z" }), "figée à la génération du PDF").toBe("2026-09-30");
    const [z] = registerZeilen([basis], LOSE);
    expect(z).toMatchObject({ beantragtAm: "2026-10-02T08:00:00Z", genehmigtAm: "2026-10-09T10:00:00Z" });
    const [ohne] = registerZeilen([{ ...NACHTRAEGE[0], verlauf: [] }], LOSE);
    expect(ohne.beantragtAm, "rien d'enregistré : vide, pas la date du jour").toBeNull();
    const [entwurf] = registerZeilen([{ ...NACHTRAEGE[1], antragDatum: "2026-10-01" }], LOSE);
    expect(entwurf.beantragtAm, "un Entwurf n'est pas demandé").toBeNull();
  });
});
