// Prévision carburant hebdomadaire (P8, Wortlaut « prévisions »).
// La Prognose projette le carburant d'une semaine à partir des Schichten
// « mit Auto » PLANIFIÉES × la moyenne €/L par Auto-Schicht observée sur les
// AUTRES semaines déjà calculées (state:fuelwk). Fonction pure, indicative.
import { describe, it, expect } from "vitest";
import { fuelPrognose } from "../logic.js";

// --- Constructeur minimal d'une semaine avec N Schichten « mit Auto » ---
function woche(tag, nAuto) {
  const day = { uhrzeit: "06:00-14:00", kunde: "DB Netz", anr: "A-1", status: "" }; // statut normal → wirk.fuel=true
  const pers = [];
  for (let i = 0; i < nAuto; i++) {
    pers.push({ perDay: [{ gemeldet: `MA${i}`, abgerechnet: "", funktion: "Sakra", auto: "X" }] });
  }
  // 1 seul jour (index 0) actif ; les autres jours vides.
  const days = [ { ...day }, {}, {}, {}, {}, {}, {} ];
  const titles = ["Baustelle Nord", "", "", "", "", "", ""];
  return { tag, monday: "01.01.2026", blocks: [{ days, titles, pers }] };
}

const DATA = { weeks: [woche("2026-W30", 2), woche("2026-W31", 4)] };

describe("fuelPrognose", () => {
  it("compte les Schichten « mit Auto » planifiées de la semaine ciblée", () => {
    const pg = fuelPrognose(DATA, {}, "2026-W31");
    expect(pg.autoSchichten).toBe(4);
    expect(pg.weekTag).toBe("2026-W31");
  });

  it("sans base historique : pas de prognose €/L, mais le compte reste", () => {
    const pg = fuelPrognose(DATA, {}, "2026-W30");
    expect(pg.hatBasis).toBe(false);
    expect(pg.prognoseEur).toBeNull();
    expect(pg.prognoseL).toBeNull();
    expect(pg.autoSchichten).toBe(2);
    expect(pg.basisWochen).toBe(0);
  });

  it("projette €/L à partir de la moyenne par Auto-Schicht des AUTRES semaines calculées", () => {
    // W30 déjà calculée : 4 Auto-Schichten → 200 € / 100 L ⇒ Ø 50 €/schicht, 25 L/schicht.
    const fuelwk = { "2026-W30": { km: 400, l: 100, eur: 200, n: 4 } };
    const pg = fuelPrognose(DATA, fuelwk, "2026-W31"); // W31 = 4 Auto-Schichten planifiées
    expect(pg.hatBasis).toBe(true);
    expect(pg.basisWochen).toBe(1);
    expect(pg.prognoseEur).toBe(200); // 4 × 50 €
    expect(pg.prognoseL).toBe(100);   // 4 × 25 L
  });

  it("exclut la semaine ciblée de sa PROPRE base (pas d'auto-référence)", () => {
    // Seule W31 est calculée, et c'est justement la semaine ciblée → aucune base.
    const fuelwk = { "2026-W31": { km: 400, l: 100, eur: 200, n: 4 } };
    const pg = fuelPrognose(DATA, fuelwk, "2026-W31");
    expect(pg.hatBasis).toBe(false);
    expect(pg.basisWochen).toBe(0);
    expect(pg.ist).toEqual({ km: 400, l: 100, eur: 200, n: 4 }); // mais l'Ist reste exposé
  });

  it("robuste aux entrées absentes (pas de crash)", () => {
    expect(fuelPrognose(null, null, "x").autoSchichten).toBe(0);
    expect(fuelPrognose({ weeks: [] }, {}, "inconnu").autoSchichten).toBe(0);
  });
});
