// ============================================================
//  WORTLAUT 273 — quatre décisions tranchées selon la proposition.
//  « tu tranches selon ton vorschlag » (le propriétaire, 30.09 au soir).
//   ① les seuils 150 €, 2 jours, 400 €, 5 jours confirmés ;
//   ② la règle de trajet = Tankgeld, valeurs de Kraftstoff, une seule source ;
//   ③ la publication du planning n'est pas bloquée (rien à programmer : le
//     contrôle reste à la Freigabe, banc w269 ⑪) ;
//   ④ aucun plafond fixe : la limite par nuit = le prix de bascule du
//     dossier ; au-dessus, un motif.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { regelMitKraftstoff, wirtschaftlichkeitsGrenze, fahrtRegelStand, entscheidungFehler,
  entscheidungFuerMitarbeiter } from "../entscheidung.js";
import { tankParameterMarken, TANK_PRUEFUNG_STANDARD } from "../tankgeld.js";
import { unterkunftEntscheidungRepository } from "../repository.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("273 ① · les seuils tranchés", () => {
  it("① 150 €, 2 jours, 400 €, 5 jours, et la marque dit qui a tranché", () => {
    // 01.10.2026 — DÉCISION 47 : un CINQUIÈME paramètre a rejoint les quatre
    // seuils tranchés, le facteur du repos d'un passager de covoiturage
    // (défaut 2, donc le double du seuil du conducteur). Les quatre valeurs du
    // Wortlaut 273 ne bougent pas d'un chiffre, et l'objet reste épinglé : un
    // SIXIÈME paramètre arrivé sans décision rougira ici.
    expect(TANK_PRUEFUNG_STANDARD).toEqual({ tankAufmerksamkeitAbEuro: 150, tankAufmerksamkeitAbTagen: 2,
      tankHochAbEuro: 400, ruheHinweisAbTagenInFolge: 5, ruheMitfahrerFaktor: 2 });
    const m = tankParameterMarken(null);
    expect(m.map((x) => x.marke))
      .toEqual(["bestaetigt", "bestaetigt", "bestaetigt", "bestaetigt", "bestaetigt"]);
    expect(m[0].text).toContain("Wortlaut 273");
  });
});

describe("273 ② · la règle de trajet : le Tankgeld de Kraftstoff", () => {
  it("② sans règle dite, le Tankgeld avec la consommation et le prix de Kraftstoff", () => {
    const r = regelMitKraftstoff(null, { verbrauchL100: 8, preisEurL: 1.8 });
    expect(r.fahrtRegel).toBe("tankgeld");
    expect(r.regelQuelle).toBe("kraftstoff");
    expect(fahrtRegelStand(r)).toMatchObject({ bereit: true, regel: "tankgeld" });
  });

  it("③ une règle dite dans les paramètres garde la priorité", () => {
    const r = regelMitKraftstoff({ fahrtRegel: "km_satz", kmSatzEuro: 0.3 }, { verbrauchL100: 8, preisEurL: 1.8 });
    expect(r.fahrtRegel).toBe("km_satz");
    expect(r.regelQuelle).toBeUndefined();
  });

  it("④ un prix du litre absent chez Kraftstoff reste absent : « Regel fehlt », pas 2 €", () => {
    const r = regelMitKraftstoff(null, { verbrauchL100: 8, preisEurL: null });
    expect(fahrtRegelStand(r)).toMatchObject({ bereit: false, fehlt: ["preisEurL"] });
    expect(regelMitKraftstoff(null, null).fahrtRegel, "sans Kraftstoff, rien ne se devine").toBeNull();
  });

  it("⑤ la route se chiffre enfin par la distance : 250 km, cinq jours, 8 l à 1,80 €", () => {
    const d = entscheidungFuerMitarbeiter({ mitarbeiterName: "P-273-MA", baustelle: "P-273-BS",
      tage: ["2099-10-05", "2099-10-06", "2099-10-07", "2099-10-08", "2099-10-09"], routeKm: 250,
      heute: "2099-09-01", regeln: regelMitKraftstoff(null, { verbrauchL100: 8, preisEurL: 1.8 }) });
    // 5 allers-retours × 2 × 250 km = 2 500 km × 8 l/100 km × 1,80 €/l = 360 €
    expect(d.fahrt.betrag).toBe(360);
    expect(d.anAbreise.betrag, "l'aller et le retour du séjour").toBe(72);
  });
});

describe("273 ④ · la limite par nuit = le prix de bascule du dossier", () => {
  it("⑥ 288 € de budget pour 4 nuits : 72 € par nuit ; 80 € est au-dessus, 60 € en dessous", () => {
    expect(wirtschaftlichkeitsGrenze({ budgetEuro: 288, naechte: 4, preisProNachtEuro: 80 }))
      .toEqual({ grenzeProNacht: 72, bekannt: true, ueber: true });
    expect(wirtschaftlichkeitsGrenze({ budgetEuro: 288, naechte: 4, preisProNachtEuro: 60 }).ueber).toBe(false);
    expect(wirtschaftlichkeitsGrenze({ budgetEuro: null, naechte: 4 }).bekannt, "sans budget, aucune limite inventée")
      .toBe(false);
  });

  it("⑦ au-dessus de la limite, l'Unterkunft reste possible avec un motif, et la porte le garde", async () => {
    const basis = { mitarbeiterName: "P-273-MA", baustelle: "P-273-BS", von: "2099-10-05", bis: "2099-10-09",
      wahl: "unterkunft", entschiedenVon: "P-273-DISPO", angebotName: "P-273-PENSION", quelle: "Booking",
      kostenEuro: 320, naechte: 4, ueberGrenze: true, grenzeProNacht: 72 };
    expect(entscheidungFehler(basis)).toContain("Wirtschaftlichkeitsgrenze");
    await expect(unterkunftEntscheidungRepository.entscheidungFesthalten(basis, "P-273-DISPO")).rejects.toThrow(/Wirtschaftlichkeitsgrenze/);
    const e = await unterkunftEntscheidungRepository.entscheidungFesthalten(
      { ...basis, notiz: "fünf Nachtschichten in Folge, Ruhe geht vor" }, "P-273-DISPO");
    expect(e.ueberGrenze).toBe(true);
    expect(e.grenzeProNacht).toBe(72);
    expect(e.notiz).toContain("Ruhe");
  });
});
