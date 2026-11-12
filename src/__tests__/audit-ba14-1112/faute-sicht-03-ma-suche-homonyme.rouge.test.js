// ============================================================
//  AUDIT MÉTIER ba-14 · 12.11.2026 — FAUTE-SICHT-03 (mineure ; banc ROUGE, preuve ; rien n'est corrigé ici).
//  Deux Mitarbeiter portent le même nom. La recherche MA (maSuchTreffer, src/components/MaSearch.jsx:82-87,
//  appelée par modules/ma-suche/MaC2Suche.jsx) range sous « Mes Anträge » tout Antrag dont le NOM est le sien —
//  donc aussi la ligne (réduite) de l'homonyme, qui porte un AUTRE maId. Mauvaise attribution.
//  Attendu : « Mes Anträge » = ceux de mon id. Le monde MA s'identifie lui-même par le nom (App.jsx:19580
//  maByName), et maSuchTreffer ne reçoit aucun id : le correctif passe par App.jsx / src/components.
//  Données FICTIVES. Aucun réseau.
// ============================================================
import { describe, it, expect, vi } from "vitest";
vi.mock("../../modules/material/hooks.js", () => ({ useMaterial: () => ({ inventar: [], bewegungen: [] }) }));
const { maSuchTreffer } = await import("../../components/MaSearch.jsx");

const NAME = "Testperson Fiktiv";
const antraege = [
  { id: "a-eigen", name: NAME, maId: "ma-1", typ: "urlaub", status: "genehmigt", detail: "Familienfeier (fiktiv)", von: "2026-12-01", bis: "2026-12-03" },
  { id: "a-homonym", name: NAME, maId: "ma-2", typ: "abwesend", status: "genehmigt", von: "2026-12-08", bis: "2026-12-09" },
];

describe("FAUTE-SICHT-03 · « Mes Anträge » de la recherche MA ne prend pas l'Antrag de l'homonyme", () => {
  it("témoin : mon propre Antrag sort", () => {
    expect(maSuchTreffer({ q: "genehmigt", name: NAME, antraege }).filter((r) => r.tab === "antr").length).toBeGreaterThanOrEqual(1);
  });
  it("l'Antrag de l'homonyme (autre maId) ne sort PAS sous « Mes Anträge »", () => {
    expect(maSuchTreffer({ q: "genehmigt", name: NAME, antraege }).filter((r) => r.tab === "antr").length).toBe(1);
  });
});
