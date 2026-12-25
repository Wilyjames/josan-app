// A4 (23.12.2026) : la carte « echte Daten » disait toujours « nicht gelesen » : le relais V2 n'est rempli que par une vue V2.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fgZeilen } from "../../v2/ansicht/fahrgemeinschaft/fgEcht.js";

const wert = (mehr) => ({ vorschlaege: [{ datum: "2026-12-24", baustelle: "Testdorf", fahrer: { maId: "a" }, ...mehr }], staende: {} });

describe("R58 dans l'écran Fahrgemeinschaft", () => {
  it("un écran qui a lu zéro proposition n'est pas « nicht gelesen »", () => {
    expect(fgZeilen({ vorschlaege: [] }, { heute: "2026-12-23" })).toEqual([]);
    expect(fgZeilen(null, { heute: "2026-12-23" })).toBeNull();
  });
  it("sans véhicule dans la proposition, le motif ne met pas le Fuhrpark en cause", () => {
    const [ohne] = fgZeilen(wert({}), { heute: "2026-12-23", fuhrpark: { zuordnungen: [] } });
    expect(ohne.text).toContain("Der Fahrer hat an diesem Tag kein Fahrzeug im Fuhrpark"); expect(ohne.text).not.toContain("Fuhrpark nicht gelesen");
    const [ungelesen] = fgZeilen(wert({ fahrzeugId: "f" }), { heute: "2026-12-23", fuhrpark: null });
    expect(ungelesen.text).toContain("Fuhrpark nicht gelesen");
  });
  it("l'écran donne à la carte ce qu'il a lu lui-même", () => {
    const t = readFileSync(resolve(__dirname, "../components/FahrgemeinschaftBereich.jsx"), "utf8");
    expect(t).toMatch(/fgEchtLesen\(\{ profil: drole, stand: \{ fgVorschlaege: qVr\.data/);
  });
});
