// ============================================================
//  12.08 · DÉFAUT n°85 — L'INVENTAIRE COMPTAIT MOINS QUE LE MOTEUR.
//
//  Deux écrans du même module, la même minute, la même période. Mesuré en
//  production :
//
//    · coût TRIMESTRIEL de 400 € (11.08.26)
//        Rentabilität **+800,00 €** (deux occurrences dans l'année)
//        Inventaire    **+400,00 €**
//    · coût au TAUX de 10 €/Einsatztag, 5 Einsatztage
//        Rentabilität **+50,00 €**
//        Inventaire    **+0,00 €**
//
//  `summe` lisait `kp.betrag` — le champ BRUT — et ne dépliait aucune
//  récurrence. Un loyer mensuel comptait pour un mois ; un taux, pour rien.
//
//  Ce n'est pas un défaut d'arrondi : c'est le panneau qui promet de montrer
//  « ce que chaque euro va devenir » et qui en oublie la moitié. Même famille
//  que le n°50 — deux vues du même fait qui ne disent pas la même chose — mais
//  sur l'argent.
//
//  Ces bancs tiennent l'ÉGALITÉ : ce que l'inventaire annonce est ce que le
//  moteur impute.
// ============================================================
import { describe, it, expect } from "vitest";
import { kostenInventar, rentabilitaetJeBaustelle, expandRecurring } from "../logic.js";

const ANKER = new Date(2026, 7, 12);
const SATZ_BASIS = { einsatztag: 5, einsatz: 5 };

const pos = (o) => ({ id: "k1", kategorie: "frei", kategorieFrei: "FT",
  bezeichnung: "FT", betrag: 400, datum: "2026-08-11", baustelle: "",
  verteilungsregel: "gleichverteilung", rhythmus: "einmalig", satzModus: "betrag", ...o });

const total = (kp, extra = {}) => kostenInventar({ kostenPositionen: [kp],
  periode: "jahr", ankerIso: ANKER, satzBasis: SATZ_BASIS, ...extra })
  .reduce((s, z) => s + z.summe, 0);

describe("n°85 · l'inventaire compte les euros que le moteur impute", () => {
  it("① un coût trimestriel compte ses DEUX occurrences de l'année, pas une", () => {
    expect(total(pos({ rhythmus: "quartalsweise" }))).toBe(800);
  });

  it("② un coût annuel n'en compte qu'une — la récurrence n'invente rien", () => {
    expect(total(pos({ rhythmus: "jaehrlich" }))).toBe(400);
  });

  it("③ un coût mensuel du 11.08 compte les cinq mois qui restent", () => {
    expect(total(pos({ rhythmus: "monatlich" }))).toBe(2000);
  });

  it("④ un coût au TAUX vaut taux × base — il ne comptait rien du tout", () => {
    expect(total(pos({ satzModus: "satz", satz: 10, einheit: "einsatztag", betrag: "" })))
      .toBe(50);
  });

  it("⑤ €/Einsatz et €/Einsatztag lisent chacun leur base", () => {
    const t = kostenInventar({ kostenPositionen: [pos({ satzModus: "satz", satz: 4, einheit: "einsatz", betrag: "" })],
      periode: "jahr", ankerIso: ANKER, satzBasis: { einsatztag: 5, einsatz: 3 } })
      .reduce((s, z) => s + z.summe, 0);
    expect(t).toBe(12);
  });

  it("⑥ une occurrence HORS période ne se compte pas", () => {
    expect(total(pos({ datum: "2025-08-11", rhythmus: "einmalig" }))).toBe(0);
  });

  it("⑦ ÉGALITÉ — inventaire et Rentabilität sur le même trimestriel", () => {
    const kp = pos({ rhythmus: "quartalsweise" });
    const inv = total(kp);
    const res = rentabilitaetJeBaustelle({
      einsaetze: [], kostenPositionen: expandRecurring([kp]),
      periode: "jahr", ankerIso: ANKER,
    });
    expect(inv, "ce que l'inventaire annonce").toBe(800);
    expect(res.pauschal.gesamt, "ce que le moteur impute").toBe(inv);
  });

  it("⑧ le moteur publie la base des taux — sans elle, l'inventaire compte zéro", () => {
    const res = rentabilitaetJeBaustelle({ einsaetze: [], kostenPositionen: [], periode: "jahr", ankerIso: ANKER });
    expect(res.basis).toBeTruthy();
    expect(res.basis).toHaveProperty("einsatztag");
    expect(res.basis).toHaveProperty("einsatz");
  });

  it("⑨ sans période demandée, la lecture brute reste possible (compat)", () => {
    const inv = kostenInventar({ kostenPositionen: [pos({ rhythmus: "quartalsweise" })] });
    expect(inv.reduce((s, z) => s + z.summe, 0), "pas de dépliage sans période").toBe(400);
  });
});
