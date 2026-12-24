// HOTFIX 22.11.2026 (2) · la pastille à deux sommes et le panneau « pourquoi la Freigabe »
// (clé planung:vertrag_kontingent_monat_1122). Sans `beides` (clé éteinte) : la pastille d'hier.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import KontingentMarke from "../components/KontingentMarke.jsx";
import { KontingentZweiSummen } from "../components/KontingentPanel.jsx";
import { STUFE } from "../../../lib/planung/vertragsKontingent.js";

const woche = { istMin: 960, sollMin: 552, prozent: 73.9, stufe: STUFE.UEBER };
const monat = (ist, stufe) => ({ schluessel: "2026-11", istMin: ist, sollMin: 2400, prozent: ((ist - 2400) / 2400) * 100, stufe });
const urteil = (ist, stufe) => ({ stufe, sollMin: 552, istMin: 960, prozent: 73.9, quelle: "vertragsart", toleranz: 15,
  monat: { schluessel: "2026-11", istMin: ist, sollMin: 2400, prozent: ((ist - 2400) / 2400) * 100 },
  beides: { basis: "vertrag", grund: "monat", woche, monat: monat(ist, stufe) } });

describe("la pastille à deux sommes", () => {
  it("deux segments, une infobulle chacun, celui qui juge est marqué", () => {
    const h = renderToStaticMarkup(<KontingentMarke urteil={urteil(1920, STUFE.FREI)} />);
    expect(h).toContain('class="kt2"'); expect(h).not.toContain("wchip");
    expect(h).toContain('data-anker="plan.vertrag-kontingent"');
    expect(h).toContain('title="Woche: 16,0 Std. geplant · 9,2 Std. Wochenkontingent (+73,9 %) — nur zur Information"');
    expect(h).toContain('title="Monat 11.2026: 32,0 Std. geplant · 40,0 Std. im Monat — maßgeblich"');
    expect(h).toMatch(/data-seg="monat" data-stufe="frei" data-massgeblich=""/);
    expect(h).not.toMatch(/data-seg="woche"[^>]*data-massgeblich/);
  });
  it("sans `beides` : la pastille d'hier (wchip)", () => {
    const h = renderToStaticMarkup(<KontingentMarke urteil={{ stufe: STUFE.UEBER, sollMin: 552, istMin: 960, prozent: 73.9, quelle: "vertragsart" }} />);
    expect(h).toContain("wchip red kontingent-marke"); expect(h).not.toContain("kt2");
  });
});

describe("le panneau : les deux sommes et le pourquoi", () => {
  it("au-delà : la phrase qui dit pourquoi, avec les chiffres", () => {
    const h = renderToStaticMarkup(<KontingentZweiSummen urteil={urteil(2880, STUFE.UEBER)} />);
    expect(h).toContain("Diese Woche"); expect(h).toContain("Monat 11.2026");
    expect(h).toContain("Freigabe nötig: Im Monat 11.2026 sind 48,0 Std. geplant, erlaubt sind 40,0 Std. (+20 %, Toleranz 15 %).");
  });
  it("dans le contrat : pas de phrase ; sans `beides` : rien", () => {
    expect(renderToStaticMarkup(<KontingentZweiSummen urteil={urteil(1920, STUFE.FREI)} />)).not.toContain("Freigabe nötig");
    expect(renderToStaticMarkup(<KontingentZweiSummen urteil={{ stufe: STUFE.FREI }} />)).toBe("");
  });
});
