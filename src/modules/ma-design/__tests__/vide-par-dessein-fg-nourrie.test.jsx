// ============================================================
//  08.11.2026 · MA-DESIGN (C.rel-cets MJ1 via A 12:38Z) — portée ⑨ d'audit-schirm-rendu : `maHeute/SchichtFahrgemeinschaft`
//  est muet PAR DESSEIN sans Fahrgemeinschaft (`if (!f) return null`). Ce banc le NOURRIT et le voit peindre.
//  Mutant tué : `return null` forcé en tête du composant (① rougit). Données INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SchichtFahrgemeinschaft from "../../maHeute/components/SchichtFahrgemeinschaft.jsx";

const FG = [{ id: "fg-x", datum: "2026-11-10", baustelle: "BS-014 · Nordring · Gleis 3", status: "Bestätigt", abfahrtZeit: "06:15",
  fahrer: { name: "MA-14", maId: "ma-14" }, mitfahrer: [{ name: "MA-13", maId: "ma-13" }] }];
const rend = (fg, extra = {}) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], fg);
  return renderToStaticMarkup(<QueryClientProvider client={qc}><SchichtFahrgemeinschaft me={{ id: "ma-13" }} name="MA-13"
    datum="2026-11-10" baustelle="BS-014 · Nordring · Gleis 3" {...extra} /></QueryClientProvider>);
};

describe("portée ⑨ · SchichtFahrgemeinschaft nourrie peint", () => {
  it("① une FG du jour où je suis Mitfahrer : la carte, le Fahrer, l'Abfahrt et les trois gestes", () => {
    const h = rend(FG);
    expect(h).toContain('data-anker="ma-plan-fahrgemeinschaft"');
    expect(h).toContain("Fahrer: MA-14");
    expect(h).toContain("Abfahrt 06:15");
    for (const a of ["ma-plan-fg-komme", "ma-plan-fg-absage", "ma-plan-fg-problem"]) expect(h).toContain(`data-anker="${a}"`);
  });
  it("② sans FG pour ce jour : muet (la raison de la portée ⑨)", () => {
    expect(rend([])).toBe("");
    expect(rend(FG, { datum: "2026-11-11" })).toBe("");
  });
});
