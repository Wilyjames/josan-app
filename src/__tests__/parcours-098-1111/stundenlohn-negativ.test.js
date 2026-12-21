// ROUGE VOULU : la table « Stundenlöhne » enregistre un Grundlohn négatif (−3 €/h) sans un mot,
// et le Lohn-Monat paie alors −24,00 € d'Urlaubsentgelt — à verdir par la correction dans
// src/modules/lohn/stundenlohnTabelle.js (stundenlohnSetzen, l.95-104).
//
// Parcours 098 (Administrator · Lohn), joué au navigateur sur le monde de banc local :
// Stundenlöhne › ligne « Linus Tannreich » › Std. = « -3 » › Tab → aucun dialogue ; après
// rechargement, Lohn-Monat : « Linus Tannreich … -24,00 € », Summe 126,00 € au lieu de 290,00 €.
// La porte des Konditionen refuse pourtant ce montant (konditionen.js l.162 :
// « Ein Stundensatz ist nie negativ ») — la voie `basis` (Grundbestand) la contourne.
import { describe, it, expect, vi } from "vitest";
import { stundenlohnSetzen } from "../../modules/lohn/stundenlohnTabelle.js";

const ohneAbschluss = async () => ({ konditionen: [], bau: {}, buero: {} });

describe("parcours 098 · Stundenlöhne — un taux négatif ne s'enregistre jamais", () => {
  for (const feld of ["std", "325", "zusatz:325"]) {
    it(`« -3 » dans le champ ${feld} : refusé, rien n'est écrit`, async () => {
      const basis = vi.fn(async () => {});
      const konditionSetzen = vi.fn(async () => {});
      await expect(stundenlohnSetzen({ maId: "ma-1", feld, wert: "-3", basis, lesen: ohneAbschluss, konditionSetzen, drole: "master", heute: "2026-11-11" }))
        .rejects.toThrow(/negativ/i);
      expect(basis).not.toHaveBeenCalled();
      expect(konditionSetzen).not.toHaveBeenCalled();
    });
  }

  it("un taux lisible et positif passe comme avant (« 17,5 » → Grundbestand)", async () => {
    const basis = vi.fn(async () => {});
    const r = await stundenlohnSetzen({ maId: "ma-1", feld: "std", wert: "17.5", basis, lesen: ohneAbschluss, konditionSetzen: vi.fn(), drole: "master", heute: "2026-11-11" });
    expect(r.weg).toBe("stammdaten");
    expect(basis).toHaveBeenCalledTimes(1);
  });

  it("vider le champ reste permis hors mois fermé (« » → Grundbestand)", async () => {
    const basis = vi.fn(async () => {});
    await stundenlohnSetzen({ maId: "ma-1", feld: "325", wert: "", basis, lesen: ohneAbschluss, konditionSetzen: vi.fn(), drole: "master", heute: "2026-11-11" });
    expect(basis).toHaveBeenCalledTimes(1);
  });
});
