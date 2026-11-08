// ============================================================
//  BANC B.r33 (08.11.2026, R3.3, A 3pms option a) — LE DÉPÔT DE L AGREGAT
//  AU LOHN-MONAT, RENDU. Le bouton se REND pour qui porte
//  `schreiben.lohnkosten_ablage` (lohn, chefin, master) ; il est ABSENT —
//  jamais disabled — sous nurLesen et pour qui n a pas le droit
//  (statistiker). Le calcul est celui de la Statistik (useRentabilitaet).
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import LohnkostenAblage from "../components/LohnkostenAblage.jsx";

const rendre = (props) => renderToStaticMarkup(
  <QueryClientProvider client={new QueryClient()}>
    <LohnkostenAblage data={{ weeks: [], stammdaten: {} }} fin={{}} fuelwk={{}} rechnreg={{}} ist={{}} {...props} />
  </QueryClientProvider>);
const KNOPF = 'data-anker="lohn.lohnkosten-ablegen"';

describe("B.r33 · R3.3 — le Lohn-Monat dépose l agregat", () => {
  it("lohn, chefin, master : le geste se rend (44 px, icône de la palette)", () => {
    for (const drole of ["lohn", "chefin", "master"]) {
      const html = rendre({ drole });
      expect(html, drole).toContain(KNOPF);
      expect(html, drole).toContain('class="sx-ic"');
    }
    expect(rendre({ drole: "lohn" })).toMatch(/\.lka-knopf\{[^}]*min-height:var\(--mx-ziel,44px\)/);
  });
  it("sous nurLesen, et sans le droit : le geste est ABSENT, pas disabled", () => {
    const lesend = rendre({ drole: "lohn", nurLesen: true });
    expect(lesend).toContain('data-anker="lohn.lohnkosten-ablage"');
    expect(lesend).not.toContain(KNOPF);
    expect(rendre({ drole: "statistiker" })).not.toContain(KNOPF);
    expect(rendre({ drole: "disponent" })).not.toContain(KNOPF);
  });
});

describe("B.r33 · charte premium — l état désactivé dit son motif", () => {
  it("sans Einsatz dans la période : bouton disabled, motif dit (title + texte), jamais muet", () => {
    const html = rendre({ drole: "lohn" });
    expect(html).toMatch(/data-anker="lohn\.lohnkosten-ablegen"[^>]*disabled=""|disabled=""[^>]*data-anker="lohn\.lohnkosten-ablegen"/);
    expect(html).toContain('data-anker="lohn.lohnkosten-ablage.motiv"');
    expect(html).toContain("nichts abzulegen");
    expect(html).toMatch(/\.lka-knopf:focus-visible\{outline:2px solid var\(--fokus\)/);
    expect(html).toMatch(/\.lka-knopf:disabled\{/);
    expect(html).toMatch(/\[data-theme=dark\] \.lka/);
    expect(html).toMatch(/\.lka-knopf\[aria-invalid=true\]\{[^}]*var\(--st-gefahr\)/);
  });
});
