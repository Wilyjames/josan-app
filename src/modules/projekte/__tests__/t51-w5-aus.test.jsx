// T51 · W5 (montage ba-04) — AUS : le panneau est celui de la prod, même avec un Los d'Antrag demandé ; le bouton garde le geste d'aujourd'hui. Données inventées.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: () => false }));
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import LvLosePanel from "../components/LvLosePanel.jsx";
import { vierLose, register } from "./fixtures/t51-vier-lose.js";

const PROD = readFileSync(new URL("./fixtures/t51-w2-aus-prod.html", import.meta.url), "utf8").trimEnd();
const rendre = (extra = {}) => { queryClient.setQueryData(["projekte", "lv-rechnungen"], { reg: [], zuordnung: {}, nachtraege: register() });
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={vierLose()} darf darfNachtrag {...extra} /></QueryClientProvider>); };
beforeEach(() => queryClient.clear());

describe("W5 sous AUS", () => {
  it("antragStart posé : aucun NT-Antrag, rendu = la prod octet pour octet", () => {
    const h = rendre({ antragStart: "los_010" });
    expect(h).not.toContain('data-testid="nt-antrag"');
    expect(h).toBe(PROD);
  });
  it("le bouton « Nachtrag beantragen » reste celui d'aujourd'hui : actif, sans blocage, même avec un NT eingereicht du même Los (F3 = AN seulement)", () => {
    const los = { id: "los_M-1", projektNr: "M-1", titel: "Los (erfunden)", positionen: [{ nr: "01", kurztext: "[h] X", einheit: "h", preis: 10, mengeLV: 100, mengeNT: 0 }], abrufe: [{ ln: "LN 1", rechnungNr: "R-1", mengen: { "01": 80 } }], rechnungsSchluessel: [] };
    queryClient.setQueryData(["projekte", "lv-rechnungen"], { reg: [{ nr: "R-1", anr: "M-1", netto: 800 }], zuordnung: { k: { nr: "R-1", bestaetigt: true } }, nachtraege: [{ id: "n", nr: "N-1", ref: "lv:los_M-1", status: "eingereicht", positionen: [] }] });
    const h = renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={{ id: "p", titel: "P", lose: [los] }} darf darfNachtrag /></QueryClientProvider>);
    expect(h).toContain('data-testid="lv-nachtrag-beantragen"');
    expect(h).not.toMatch(/data-testid="lv-nachtrag-beantragen"[^>]*disabled/);
    expect(h).not.toContain('data-testid="lv-nachtrag-gesperrt"');
  });
});
