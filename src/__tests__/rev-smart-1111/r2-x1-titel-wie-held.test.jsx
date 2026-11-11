// ============================================================
//  REVUE smart · 11.11.2026 — X1 (trouvé par l'audit maHeute) : à 01:30, la Schicht de nuit
//  d'hier (22:00–06:00) « läuft » dans le héros, mais le titre de la liste disait « Vor deiner
//  Schicht » (calcul local : 01:30 < 22:00). Le titre lit désormais la MÊME phase que le héros
//  (`schichtPhase` de maHeute). Dépendance : la Schicht `vortag` vient de maHeute/logic.js
//  (audit maHeute H1) ; ici, les fonctions de maHeute sont remplacées par leur règle H1.
//  Monde INVENTÉ.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const NACHT = { id: "n1", von: "22:00", bis: "06:00", baustelle: "Nacht Bf (erfunden)", vortag: true, dd: new Date("2026-11-08T12:00:00"), team: [] };
vi.mock("../../modules/maHeute/logic.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    heuteSchichten: () => [NACHT],
    heuteHauptSchicht: (l) => l[0] || null,
    // la règle H1 : une Schicht commencée hier compte ses minutes depuis la veille
    schichtPhase: (s, j) => { const m = j.getHours() * 60 + j.getMinutes() + (s.vortag ? 1440 : 0); return m < 1320 ? { phase: "vor" } : m >= 1800 ? { phase: "nach" } : { phase: "laeuft" }; },
    wocheMoSo: () => [] };
});
vi.mock("../../modules/maHeute/components/HeuteHeld.jsx", () => ({ default: () => null }));
vi.mock("../../modules/maHeute/components/HeuteAufgaben.jsx", () => ({
  AufgabenListe: ({ titel }) => createElement("h3", { "data-titel": "" }, titel),
  HeuteAufgabenQuellen: ({ titel }) => createElement("h3", { "data-titel": "" }, titel) }));
vi.mock("../../modules/maHeute/components/HeuteKarten.jsx", () => ({ HeuteWoche: () => null, AllesZurSchicht: () => null }));
vi.mock("../../modules/maHeute/components/HeuteFreiQuellen.jsx", () => ({ default: () => null }));
vi.mock("../../modules/maHeute/components/NeuInTeamQuellen.jsx", () => ({ default: () => null }));

const { default: LageMitarbeiter } = await import("../../modules/smart/components/LageMitarbeiter.jsx");
const titel = (jetzt) => {
  const html = renderToStaticMarkup(createElement(LageMitarbeiter, { lage: { stand: "leer", horizonte: [], dimensionen: [], naechste: null, schichten: [] },
    name: "Erika Muster", jetzt, heuteQuellen: { data: { weeks: [] }, me: { id: "" } } }));
  return (/data-titel="">([^<]*)</.exec(html) || [])[1];
};

describe("X1 · le titre de la liste suit la phase du héros", () => {
  it("01:30, nuit d'hier en cours : « Noch offen », pas « Vor deiner Schicht »", () => {
    expect(titel(new Date("2026-11-09T01:30:00"))).toBe("Noch offen");
  });
});
