// ============================================================
//  TAGESBERICHT · M9 point 6 — kontenNamen.js (client) : la lecture de tagesbericht_konten_namen et la fusion des noms.
//   ① namenMitProfil : profiles.name remplace le nom d'aujourd'hui pour les personnes connues seulement ; sans nom (ou
//     nom vide), le nom d'aujourd'hui ; sans lecture (null) : LE MÊME objet ;
//   ② kontenNamenLesen : { profil_id: name } ; un refus (42501 d'un compte Büro, 42883 avant la pose), une panne ou une
//     réponse illisible → null (jamais d'exception) ; démo sans client : aucune lecture.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { kontenNamenLesen, namenMitProfil, _bancKontenNamenClientSetzen } from "../kontenNamen.js";

afterEach(() => _bancKontenNamenClientSetzen(null));
const client = (antwort) => { const rufe = []; return { rufe, rpc: async (name, args) => { rufe.push([name, args]); if (antwort instanceof Error) throw antwort; return antwort; } }; };

describe("M9 · point 6 · namenMitProfil", () => {
  const HEUTE = Object.freeze({ a: "Konto A", b: "Konto B" });
  it("① profiles.name d'abord, pour les personnes connues ; sinon le nom d'aujourd'hui", () => {
    expect(namenMitProfil(HEUTE, { a: "  Name A  ", b: "   ", z: "Fremd" })).toEqual({ a: "Name A", b: "Konto B" });
    expect(HEUTE).toEqual({ a: "Konto A", b: "Konto B" });
  });
  it("① sans lecture, ou rien de neuf : le même objet", () => {
    expect(namenMitProfil(HEUTE, null)).toBe(HEUTE);
    expect(namenMitProfil(HEUTE, {})).toBe(HEUTE);
    expect(namenMitProfil(HEUTE, { a: "Konto A" })).toBe(HEUTE);
  });
});

describe("M9 · point 6 · kontenNamenLesen", () => {
  it("② la leitung : { profil_id: name }, lignes illisibles écartées", async () => {
    const c = client({ data: [{ profil_id: "p1", name: " Name Eins " }, { profil_id: "p2", name: "" }, { name: "ohne id" }, null], error: null });
    _bancKontenNamenClientSetzen(c);
    expect(await kontenNamenLesen()).toEqual({ p1: "Name Eins" });
    expect(c.rufe).toEqual([["tagesbericht_konten_namen", {}]]);
  });
  it.each([
    ["compte Büro (42501)", { data: null, error: { code: "42501", message: "Keine Berechtigung" } }],
    ["avant la pose (42883)", { data: null, error: { code: "42883", message: "function does not exist" } }],
    ["réponse illisible", { data: { x: 1 }, error: null }],
    ["panne", new Error("netz")],
  ])("② %s → null, sans exception", async (_n, antwort) => {
    _bancKontenNamenClientSetzen(client(antwort));
    expect(await kontenNamenLesen()).toBeNull();
  });
});
