// « Ja, Schicht öffnen » (josan:loesung_knopf_1224) : la porte de l'app d'abord, puis la ligne sous les yeux ; jamais rien d'écrit. Noms INVENTÉS.
import { describe, it, expect, vi, beforeEach } from "vitest";
const zeigen = vi.fn(); vi.mock("../../zwillingNeu/kern/zeigen.js", () => ({ zeigen: (...a) => zeigen(...a) }));
import { genauOeffnen } from "../genauOeffnen1224.js";
import { adresseBauen } from "../../../lib/navigation/adresse.js";
beforeEach(() => zeigen.mockClear());
const fenster = (pathname) => ({ location: { pathname } });

describe("genauOeffnen", () => {
  it("l'écran s'ouvre, puis les mots de la ligne la cherchent", () => {
    const gehZu = vi.fn(() => true); expect(genauOeffnen({ ziel: { view: "fzwartung" }, worte: ["MU-ST 1"] }, gehZu, fenster("/wily"))).toBe(true);
    expect(gehZu).toHaveBeenCalledWith({ view: "fzwartung" }); expect(zeigen.mock.calls[0][0]).toEqual(["MU-ST 1"]); expect(zeigen.mock.calls[0][1].von).toBe("/wily");
  });
  it("déjà sur cet écran : on n'attend pas un changement d'adresse qui ne viendra pas", () => { genauOeffnen({ ziel: { view: "fzwartung" }, worte: ["MU-ST 1"] }, () => true, fenster(adresseBauen({ view: "fzwartung" }))); expect(zeigen.mock.calls[0][1].von).toBe("-"); });
  it("une cible que l'app pose elle-même (Kasten, LN, projet, taux) : pas de deuxième saut", () => { for (const x of [{ view: "plan", bi: 0 }, { view: "ln", lnKey: "kw52|1|2" }, { view: "projekte", projektId: "p1" }, { view: "loehne", name: "Alba Testmann" }]) genauOeffnen({ ziel: x, worte: ["Testdorf"] }, () => true, fenster("/wily")); expect(zeigen).not.toHaveBeenCalled(); });
  it("refusé ou sans porte : faux, et rien ne bouge", () => { expect(genauOeffnen({ ziel: { view: "lohn" }, worte: ["x"] }, () => false, fenster("/"))).toBe(false); expect(genauOeffnen({ ziel: { view: "lohn" } }, null, fenster("/"))).toBe(false); expect(genauOeffnen({}, () => true)).toBe(false); expect(zeigen).not.toHaveBeenCalled(); });
});
