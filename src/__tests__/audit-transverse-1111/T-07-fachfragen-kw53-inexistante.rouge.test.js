// ROUGE VOULU (audit transverse 11.11) : src/lib/assistent/fachfragen.js, seiteAus (~l.107-113).
// « KW 53 2025 » est acceptée (seul 1..53 est contrôlé) ; 2025 n'a que 52 semaines ISO :
// la comparaison porte en réalité sur la KW 1/2026 sous le titre « KW 53/2025 ».
// faktenraum appelle kwGibtEs, fachfragen non. À verdir : refuser une KW qui n'existe pas.
import { describe, it, expect } from "vitest";
import "../../lib/assistent/faktenraum.js";
import { fachFrageStellen } from "../../lib/assistent/fachfragen.js";

describe("T-07 · fachfragen : une KW inexistante n'est pas comparée", () => {
  it("KW 53 2025 n'existe pas", () => {
    const r = fachFrageStellen("Vergleiche die Stunden KW 53 2025 mit KW 1 2026", { drole: "chefin" }, { jetzt: "2026-11-11T10:00:00Z" });
    expect(r && r.parameter && r.parameter.a).not.toBe("KW 53/2025");
  });
});
