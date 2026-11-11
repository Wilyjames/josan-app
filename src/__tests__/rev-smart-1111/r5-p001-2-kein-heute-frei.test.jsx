// ============================================================
//  REVUE smart · 11.11.2026 — P001-2, accueil MA : quand la Schicht de nuit d'hier court encore
//  (lage.naechste « läuft ») et que maHeute ne la donne pas encore (heuteSchichten sans `vortag`),
//  l'accueil ne dit pas « Heute frei » : la carte de la Schicht, « Heute im Einsatz · läuft seit ».
//  Monde INVENTÉ.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
vi.mock("../../modules/maHeute/components/HeuteFreiQuellen.jsx", () => ({ default: () => createElement("p", null, "HEUTE-FREI") }));
vi.mock("../../modules/maHeute/components/HeuteAufgaben.jsx", () => ({ AufgabenListe: () => null, HeuteAufgabenQuellen: () => null }));
vi.mock("../../modules/maHeute/components/HeuteKarten.jsx", () => ({ HeuteWoche: () => null, AllesZurSchicht: () => null }));
vi.mock("../../modules/maHeute/components/NeuInTeamQuellen.jsx", () => ({ default: () => null }));
vi.mock("../../modules/maHeute/components/FuerDichPlatz.jsx", () => ({ default: () => null }));
const { default: LageMitarbeiter } = await import("../../modules/smart/components/LageMitarbeiter.jsx");
const { lageMitarbeiter } = await import("../../lib/smart/lageMitarbeiter.js");

const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
const w = (tag, monday, plan) => ({ tag, monday, blocks: [{ titles: tage((d) => (plan[d] ? plan[d][0] : "")),
  days: tage((d) => (plan[d] ? { uhrzeit: plan[d][1] } : {})), pers: [{ perDay: tage((d) => (plan[d] ? { gemeldet: "Erika Muster" } : {})) }] }] });
const data = { weeks: [w("a", new Date("2026-11-09T00:00:00"), { 1: ["Nacht Bf (erfunden)", "20:00-04:30"], 4: ["Fr Bf (erfunden)", "07:00-15:00"] })] };
// ZÉRO ROUGE 11.11 : depuis mod-maheute 1 (129aa76421), heuteSchichten DONNE la nuit d'hier → le héros HeuteHeld (check-in,
// useSonstigeAntraege) se peint ; l'app le rend sous le QueryClientProvider de main.jsx — le banc le pose comme elle.
const qc = () => { const c = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  c.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: [] }); return c; };
const html = (jetzt) => renderToStaticMarkup(createElement(QueryClientProvider, { client: qc() }, createElement(LageMitarbeiter, { name: "Erika Muster", jetzt,
  lage: lageMitarbeiter({ data, person: { name: "Erika Muster" }, jetzt, dossiers: [] }), heuteQuellen: { data, me: { id: "" } } })));

describe("P001-2 · accueil MA pendant la nuit d'hier", () => {
  it("mer. 00:30 : pas « Heute frei », la Schicht qui court", () => {
    const h = html(new Date("2026-11-11T00:30:00"));
    expect(h).not.toContain("HEUTE-FREI");
    expect(h).toContain("Nacht Bf (erfunden)");
    expect(h).toMatch(/Heute im Einsatz/);
    expect(h).toMatch(/läuft seit/);
  });
  it("mer. 05:00 (finie) : « Heute frei » revient", () => {
    expect(html(new Date("2026-11-11T05:00:00"))).toContain("HEUTE-FREI");
  });
});
