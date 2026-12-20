// ============================================================
//  M10-C5 (04.12.2026) — C4-D2b sous la clé projekte:lv_summe_tracker_1204 (trackerSchalter1204.js) : l'en-tête « Alle Lose »
//  de LV & Lose lit le stand du Tracker. Même harnais que offenbach-tracker-1204-defauts.test.jsx (C4). AUS = le rendu d'hier
//  (même HTML qu'avec la clé absente) ; AN = « Rest 54.270,60 € » comme le Cockpit du même écran. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import LvLosePanel from "../components/LvLosePanel.jsx";
import { NACHTRAG_MODELL_SCHALTER } from "../nachtragModell.js";
import { bueroProjektMitLn, leereDaten } from "./fixtures/offenbach-tracker-1204.js";

const PROD = { [NACHTRAG_MODELL_SCHALTER]: "an", "projekte:nachtrag_tracker": "an" };
const rendre = (projekt) => { queryClient.clear(); queryClient.setQueryData(["projekte", "lv-rechnungen"], leereDaten());
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={projekt} darf darfNachtrag reiterStart="cockpit" /></QueryClientProvider>); };
const summe = (html) => (/data-testid="lv-projekt-summe">(.*?)<\/div>/.exec(html) || [])[1]?.replace(/<[^>]+>/g, "");

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2027-03-15T12:00:00Z")); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank(null); });

describe("C4-D2b — en-tête « Alle Lose » (projekte:lv_summe_tracker_1204)", () => {
  it("AUS (absente, « aus », « true ») : le HTML entier est celui d'hier", () => {
    _readFromFuerBank(PROD); const ref = rendre(bueroProjektMitLn());
    expect(summe(ref)).toContain("Rest 108.983,50 €");
    for (const w of ["aus", "true"]) { _readFromFuerBank({ ...PROD, "projekte:lv_summe_tracker_1204": w }); expect(rendre(bueroProjektMitLn())).toBe(ref); }
  });
  it("AN, Tracker AN : « Alle Lose » dit le reste du Cockpit (Rest 54.270,60 €)", () => {
    _readFromFuerBank({ ...PROD, "projekte:lv_summe_tracker_1204": "an" });
    expect(summe(rendre(bueroProjektMitLn()))).toContain("Rest 54.270,60 €");
  });
  it("AN, Tracker AUS : rien ne change (pas de stand du Tracker)", () => {
    _readFromFuerBank({ [NACHTRAG_MODELL_SCHALTER]: "an" }); const ref = rendre(bueroProjektMitLn());
    _readFromFuerBank({ [NACHTRAG_MODELL_SCHALTER]: "an", "projekte:lv_summe_tracker_1204": "an" });
    expect(rendre(bueroProjektMitLn())).toBe(ref);
  });
});
