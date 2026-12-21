// BA09-R1 (audit terrain communication, 11.11) — ouvrir un fil ENCORE VIDE (1:1 « ✉ Fabian » avant le premier mot)
// lisait ses réactions : la clé chat:konv:… n'existe pas encore, team_reaktionen_lesen répond 42501 (403 en console,
// puis toutes les 30 s tant que le fil reste ouvert). Un fil sans message n'a pas de réaction : rien à lire.
import { describe, it, expect, vi } from "vitest";
import { miniReact, rendern, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
const R = await import("react");
const { useReaktionen } = await import("../useReaktionen.js");

function Sonde({ konvId, stand, repo }) { useReaktionen(konvId, { stand, repo }); return null; }

describe("BA09-R1 réactions d'un fil vide", () => {
  it("fil sans message : aucune lecture des réactions", async () => {
    zuruecksetzen && zuruecksetzen();
    const repo = { lesen: vi.fn(() => Promise.resolve([])), setzen: vi.fn() };
    await rendern(R.createElement(Sonde, { konvId: "d_b_x_b0_a__b", stand: 0, repo }), R);
    await new Promise((r) => setTimeout(r, 5));
    expect(repo.lesen).not.toHaveBeenCalled();
  });
  it("témoin : fil avec messages → les réactions se lisent", async () => {
    zuruecksetzen && zuruecksetzen();
    const repo = { lesen: vi.fn(() => Promise.resolve([])), setzen: vi.fn() };
    await rendern(R.createElement(Sonde, { konvId: "b_x_b0", stand: 3, repo }), R);
    await new Promise((r) => setTimeout(r, 5));
    expect(repo.lesen).toHaveBeenCalledWith("b_x_b0");
  });
});
