// ============================================================
//  MOD-NOTATION 1111 · ⑨ — LE PREMIER POINT D'UN HOMME : L'ÉCHEC EFFAÇAIT LE
//  NOM CHOISI.
//     « Noch keine Bewertungen » : on choisit un nom, on tape « LN
//     verspätet ». L'écriture échouait (réseau, refus) → toast rouge, ET la
//     liste retombait sur « Mitarbeiter auswählen … » : il fallait
//     rechercher l'homme parmi 66 pour réessayer. Le geste vit exporté hors
//     du `onClick` (patron `stellungnahmeLoeschenMitFrage`) pour être joué.
// ============================================================
import { describe, it, expect, vi } from "vitest";

vi.mock("../hooks.js", () => ({ useNotation: () => ({ laedt: true }) }));
vi.mock("../../bestaetigung/index.js", () => ({
  useBestaetigung: () => ({ statusMap: {} }), alleSchichtenVon: () => [], offeneVon: () => [],
}));
const { ersterPunktBuchen } = await import("../components/StellungnahmeBereich.jsx");

describe("mod-notation 1111 ⑨ · le premier point d'un homme", () => {
  it("écriture refusée : le nom choisi reste", async () => {
    const setze = vi.fn();
    await ersterPunktBuchen(async () => false, setze);
    expect(setze).not.toHaveBeenCalled();
  });
  it("écriture faite : la liste se vide pour le suivant", async () => {
    const setze = vi.fn();
    await ersterPunktBuchen(async () => true, setze);
    expect(setze).toHaveBeenCalledWith("");
  });
});
