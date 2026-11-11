// ============================================================
//  M1.ba-10 (11.11.2026) — T-11 (routée par M2.audit-transverse) : un écran
//  chargé à la demande qui plante n'affiche plus le message JS brut anglais.
//  Avant : « Dieser Bereich konnte nicht geladen werden. » puis
//  « Cannot read properties of undefined (reading 'x') » dans une app en
//  allemand. Après : une phrase allemande ; un message déjà allemand reste
//  lisible ; l'original part en console.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import * as FB from "../FaulerBildschirm.jsx";

afterEach(() => vi.restoreAllMocks());
const text = (e) => { vi.spyOn(console, "warn").mockImplementation(() => {}); return FB.grenzFehlerText(e); };

describe("ba-10 · T-11 · la Grenze parle allemand", () => {
  it("la porte existe (fonction pure du texte de la Grenze)", () => {
    expect(typeof FB.grenzFehlerText).toBe("function");
  });
  it("une TypeError anglaise n'arrive pas à l'écran", () => {
    const t = text(new TypeError("Cannot read properties of undefined (reading 'x')"));
    expect(t).not.toMatch(/Cannot read|undefined|reading/);
    expect(t).toMatch(/Fehler/);   // la phrase de lib/fehlerKlartext.js (« Ein interner Fehler ist aufgetreten — bitte die Seite neu laden … »)
  });
  it("un message déjà allemand reste lisible", () => {
    expect(text(new Error("Die Woche ist nicht mehr vorhanden."))).toBe("Die Woche ist nicht mehr vorhanden.");
  });
  it("un objet sans message, ou rien, donne la phrase allemande", () => {
    expect(text({})).toBe("Ein unerwarteter Fehler ist aufgetreten.");
    expect(text(null)).toBe("Ein unerwarteter Fehler ist aufgetreten.");
  });
  it("l'original part en console", () => {
    const w = vi.spyOn(console, "warn").mockImplementation(() => {});
    FB.grenzFehlerText(new TypeError("x is not a function"));
    expect(w.mock.calls.flat().map(String).join(" ")).toMatch(/x is not a function/);
  });
});
