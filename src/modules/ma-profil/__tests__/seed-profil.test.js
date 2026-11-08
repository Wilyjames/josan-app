// Le fragment seed du Profil est trouvé et versé par l'assembleur d'A1 (forme `…Palette()`).
import { it, expect } from "vitest";
import { paletteWelt } from "../../ma-design/seedPalette.js";
import * as profil from "../seedPalette.profil.js";

it("profilPalette : Nachweise, Verfügbarkeit et Stammdaten de MA-13 arrivent dans le monde palette", () => {
  const w = paletteWelt({ stammdaten: {} }, { "../ma-profil/seedPalette.profil.js": profil });
  expect(w.demoStates.qualis).toHaveLength(4);
  expect(w.demoStates.verf["ma-13"]["2026-11-18"]).toBe("plus");
  expect(w.stammdaten.mitarbeiter.find((m) => m.id === "ma-13").start).toBe("Depot Nord, Halle 2");   // 2c : le Fahrzeug-Start de plan.png
});

it("profilPalette : une Unterkunft pseudonyme avec la Belegung de MA-13 (rangées 📆 📍 ☎ 🏗 mesurables), forme du magasin state:unterkunft", () => {
  const w = paletteWelt({ stammdaten: {} }, { "../ma-profil/seedPalette.profil.js": profil });
  const u = w.demoStates.unterkunft.unterkuenfte[0];
  expect(u.belegungen[0].maId).toBe("ma-13");
  for (const t of [u.name, u.adresse, u.kontakt]) expect(t).toMatch(/Test|Muster|0000/);   // aucune donnée réelle : pseudonymes seulement
  for (const f of ["name", "adresse", "kontakt", "baustelle"]) expect(u[f]).toBeTruthy();
});
