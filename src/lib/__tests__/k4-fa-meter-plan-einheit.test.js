/**
 * K4-FA-METER · 30.10.2026 — « Immer noch das Problem mit dem Fa-Meter ».
 *
 * R35 (d42ee080e) a appris à `bestellungLesen` que « Meter » est « m ». Mais
 * la commande du LN ne vient pas d'une ligne saisie avec son unité : elle
 * vient du Wochenplan, par `materialAusPlan` (lnwPlanEingaben.js). Et
 * `materialAusPlan` ne lisait que le NOM et la QUANTITÉ de `block.mat` ;
 * l'unité choisie dans le plan (« Meter », App.jsx, wochenplan.material.einheit)
 * restait en route. La FA retombait sur l'unité du catalogue (« st ») :
 * la Pflichtangabe « Material FA — material.meter » restait ouverte chaque
 * jour, et le document imprimait « 100 x FA » pour cent mètres.
 *
 * Le banc R35 construisait la commande à la main, avec `einheit: "Meter"`
 * déjà posé : il ne passait jamais par le plan.
 *
 * DONNÉES INVENTÉES.
 */
import { describe, it, expect } from "vitest";
import { materialAusPlan } from "../nachweis.js";
import { bemerkungBefund, VORLAGE } from "../lnwMaterial.js";

const tag = (datum, ...mat) => ({ datum, mat });
const tage = ["2026-10-20", "2026-10-21", "2026-10-22"];
const faImPlan = (einheit) => tage.map((d) => tag(d, { tag: 0, artikelId: "", name: "FA Normal", menge: "100", einheit }));

describe("K4-FA-METER — l'unité du plan arrive dans la commande du LN", () => {
  it("« Meter » planifié : la commande garde son unité", () => {
    const z = materialAusPlan(faImPlan("Meter"));
    expect(z).toHaveLength(1);
    expect(z[0].artikel).toBe("fa");
    expect(z[0].einheit).toBe("Meter");
  });

  it("FA en « Meter » au plan : aucune Pflichtangabe material.meter, et « 100 m FA »", () => {
    const material = materialAusPlan(faImPlan("Meter"));
    for (const t of tage) {
      const b = bemerkungBefund({ vorlage: "FWD", material, tag: t, gemeldet: null });
      expect(b.offen.map((o) => o.feld), t).toEqual([]);
      expect(b.text, t).toMatch(/^100 m FA/);
      expect(b.text, t).not.toMatch(/100 x FA/);
    }
  });

  it("témoin : sans unité au plan, le catalogue reste le repli (st) et le point reste ouvert", () => {
    const material = materialAusPlan(faImPlan(""));
    expect(material[0].einheit).toBe("st");
    const b = bemerkungBefund({ vorlage: "FWD", material, tag: tage[1], gemeldet: null });
    expect(b.offen.map((o) => o.feld)).toEqual(["material.meter"]);
  });

  it("témoin : « Stück » au plan reste « Stück »", () => {
    expect(materialAusPlan(faImPlan("Stück"))[0].einheit).toBe("Stück");
  });

  it("un jour sans unité ne fait pas perdre celle des autres jours", () => {
    const plan = faImPlan("Meter");
    plan[2].mat[0].einheit = ""; // le DERNIER jour : un écrasement sans garde perdrait « Meter »
    const z = materialAusPlan(plan);
    expect(z).toHaveLength(1);
    expect(z[0].einheit).toBe("Meter");
  });

  // DELTA (revue K4, #43 6523181517) : une unité du plan d'une AUTRE famille
  // n'écrase pas une unité de catalogue qui ne compte pas en pièces.
  const mfwImPlan = (einheit) => tage.map((d) => tag(d, { tag: 0, artikelId: "", name: "MFW", menge: "8", einheit }));

  it("MFW + « Stück » au plan → « 8 h MFW », jamais « 8 x MFW »", () => {
    const material = materialAusPlan(mfwImPlan("Stück"));
    expect(material).toHaveLength(1);
    expect(material[0].artikel).toBe("mfw");
    expect(material[0].einheit).toBe("h");
    const b = bemerkungBefund({ vorlage: VORLAGE.INFRAGO, material, tag: tage[1], gemeldet: null });
    expect(b.text).toMatch(/8 h MFW/);
    expect(b.text).not.toMatch(/8 x MFW/);
  });

  it("MFW + « Meter » au plan → l'heure du catalogue tient aussi", () => {
    expect(materialAusPlan(mfwImPlan("Meter"))[0].einheit).toBe("h");
  });

  it("témoin : « h » au plan pour la MFW reste « h », un article hors catalogue garde l'unité du plan", () => {
    expect(materialAusPlan(mfwImPlan("h"))[0].einheit).toBe("h");
    const hors = tage.map((d) => tag(d, { tag: 0, artikelId: "", name: "Bauzaun", menge: "40", einheit: "Meter" }));
    expect(materialAusPlan(hors)[0].einheit).toBe("Meter");
  });
});
