// ============================================================
//  UK-05 (QCM A6 + K17.8, 30.10.2026 Inhaber) — LE LOYER AU JOUR PRÈS, SELON LE CYCLE.
//  Rouge avant : le champ `zyklus` est saisi à l'écran depuis toujours, mais aucun
//  calcul d'argent ne le lisait — un bail à la semaine ou à la nuit était compté
//  comme un loyer mensuel entier, et un mois entamé le 20 coûtait un mois plein.
//  Vert après, SOUS read_from["unterkunft:miete_anteilig"] = "an" ET à partir du
//  01.12.2026 : le Soll, le plan de paiement et le livre comptent les JOURS.
//  ÉTEINT, ou AVANT la date de départ : exactement le centime d'aujourd'hui.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

let SCHALTER = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" })); import { schalterLeserSetzen } from "../../../lib/schalterKarte.js"; schalterLeserSetzen(() => SCHALTER); /* 15.11.2026 · VERLAUF n°4 : le module lit désormais le drapeau par le LECTEUR PUR de lib/schalterKarte.js (t40-regel-graph-rein). Dans l app, backendFlag.js pose ce lecteur ; ici, c est ce banc qui le pose, sur SA source, inchangée. La doublure de backendFlag reste pour les autres modules de ce banc. */

import { sollKostenMonat, monatsKostenAm, vertragMonatsBetrag, vertragKostenImMonat,
  planSollImMonat, anteiligeMonatsKosten, mieteAnteiligAn, MIETE_ANTEILIG_AB,
  VERTRAG_ZYKLEN } from "../logic.js";

const U = { id: "u1", name: "Haus Linde", plaetze: 4 };
const bail = (o) => ({ id: "v1", unterkunftId: "u1", von: "2026-01-01", bis: "2027-12-31",
  betrag: 900, nebenkosten: 100, zyklus: "monatlich", status: "Aktiv", ...o });

const AN = () => { SCHALTER = { "unterkunft:miete_anteilig": "an" }; };

beforeEach(() => { SCHALTER = {}; });

describe("UK-05 ① les deux verrous", () => {
  it("l'interrupteur est AUS au départ, et la date de départ est le 01.12.2026", () => {
    expect(MIETE_ANTEILIG_AB).toBe("2026-12");
    expect(mieteAnteiligAn("2026-12")).toBe(false);
    AN();
    expect(mieteAnteiligAn("2026-11")).toBe(false);   // un mois d'avant ne bouge jamais
    expect(mieteAnteiligAn("2026-12")).toBe(true);
  });

  it("ÉTEINT — un mois entamé coûte un mois plein, comme aujourd'hui", () => {
    const v = bail({ von: "2026-12-20" });
    expect(sollKostenMonat(U, [v], "2026-12")).toBe(1000);
  });

  it("ALLUMÉ mais AVANT la date de départ — le mois clos ne bouge pas", () => {
    AN();
    const v = bail({ von: "2026-11-20" });
    expect(sollKostenMonat(U, [v], "2026-11")).toBe(1000);
  });
});

describe("UK-05 ② au jour près", () => {
  it("ALLUMÉ — un bail qui commence le 20 décembre paie 12 jours sur 31", () => {
    AN();
    const v = bail({ von: "2026-12-20" });
    expect(anteiligeMonatsKosten(U, [v], "2026-12")).toEqual({ betrag: 387.1, tage: 12 });
    expect(sollKostenMonat(U, [v], "2026-12")).toBe(387.1);
  });

  it("ALLUMÉ — un mois PLEINEMENT couvert rend exactement ce qu'il rendait", () => {
    AN();
    const v = bail({});
    expect(sollKostenMonat(U, [v], "2026-12")).toBe(1000);
  });

  it("ALLUMÉ — deux contrats qui se partagent le mois paient leurs jours, pas deux mois pleins", () => {
    AN();
    const a = bail({ id: "va", bis: "2026-12-15" });
    const b = bail({ id: "vb", von: "2026-12-16", betrag: 600, nebenkosten: 0 });
    // 15 jours à 1000/31 + 16 jours à 600/31
    expect(sollKostenMonat(U, [a, b], "2026-12")).toBe(793.55);
    // ÉTEINT, la porte Q2 du 04.11 : la somme des deux loyers entiers
    SCHALTER = {};
    expect(sollKostenMonat(U, [a, b], "2026-12")).toBe(1600);
  });
});

describe("UK-05 ③ selon le cycle", () => {
  it("K17.8 — le coût mensuel se convertit : semaine ×365/12/7, nuit ×365/12", () => {
    expect(vertragMonatsBetrag(bail({}))).toBe(1000);
    expect(vertragMonatsBetrag(bail({ betrag: 210, nebenkosten: 0, zyklus: "woechentlich" }))).toBe(912.5);
    expect(vertragMonatsBetrag(bail({ betrag: 30, nebenkosten: 0, zyklus: "pro_nacht" }))).toBe(912.5);
  });

  it("ALLUMÉ — monatsKostenAm lit enfin le cycle ; ÉTEINT il l'ignore, comme aujourd'hui", () => {
    const v = bail({ betrag: 30, nebenkosten: 0, zyklus: "pro_nacht" });
    expect(monatsKostenAm(U, [v], "2026-12-15")).toBe(30);
    AN();
    expect(monatsKostenAm(U, [v], "2026-12-15")).toBe(912.5);
  });

  it("ALLUMÉ — à la nuit, un demi-mois coûte les nuits comptées", () => {
    AN();
    const v = bail({ betrag: 30, nebenkosten: 0, zyklus: "pro_nacht", von: "2026-12-20" });
    expect(vertragKostenImMonat(v, "2026-12")).toBe(360);   // 12 nuits × 30
  });

  it("un forfait ne se découpe pas : pauschal et pro_person restent le montant entier", () => {
    AN();
    for (const z of ["pauschal", "pro_person"]) {
      const v = bail({ zyklus: z, von: "2026-12-20" });
      expect(vertragKostenImMonat(v, "2026-12"), z).toBe(1000);
      expect(anteiligeMonatsKosten(U, [v], "2026-12").betrag, z).toBe(1000);
    }
  });

  it("les cinq cycles de l'écran sont tous traités, aucun ne tombe à zéro", () => {
    AN();
    for (const z of VERTRAG_ZYKLEN) expect(vertragMonatsBetrag(bail({ zyklus: z })), z).toBeGreaterThan(0);
  });
});

describe("UK-05 ④ le plan de paiement suit la MÊME règle", () => {
  it("ÉTEINT — l'échéance reste le montant entier", () => {
    expect(planSollImMonat(bail({ von: "2026-12-20" }), "2026-12")).toBe(1000);
  });

  it("ALLUMÉ — l'échéance du mois entamé est celle des jours ; les mois pleins ne bougent pas", () => {
    AN();
    expect(planSollImMonat(bail({ von: "2026-12-20" }), "2026-12")).toBe(387.1);
    expect(planSollImMonat(bail({}), "2027-01")).toBe(1000);
    expect(planSollImMonat(bail({ von: "2026-11-20" }), "2026-11")).toBe(1000);   // avant la date de départ
  });
});
