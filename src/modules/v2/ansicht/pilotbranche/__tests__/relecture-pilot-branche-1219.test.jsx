// ============================================================
//  I24 C2-RELECTURE-C2-ECRANS (compte 2, 19.12.2026) — relecture indépendante de la carte « Pilot · Stand aus den Daten »
//  (concept 17.3 / 17.4). B-P1 : la comparaison V1/V2 était calculée pour `heuteIso()` (l'horloge) et mémorisée sur
//  [echt, stand] seulement, alors que la population de la MÊME carte prend le jour `heute` de l'écran Pilot :
//   · jour de l'écran ≠ jour de l'horloge → deux jours différents dans une carte ;
//   · passé minuit sans nouvel état chargé → la comparaison de la veille reste affichée (useMemo sans le jour).
//  Corrigé dans PilotBranche.jsx (clé concept:v2_pilot_1218). Clé AUS : null, inchangé.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const tage = [];
vi.mock("../../../vergleich/echt.js", () => ({ vergleichEcht: (_s, { heute } = {}) => { tage.push(heute); return { stand: "nicht_gemessen", grund: "Banc" }; } }));
vi.mock("../../../anschluss/leserHook.js", () => ({ useLeser: () => ({ profil: "chefin", gelesen: true, darf: { plan: true } }) }));

const { schalterLeserSetzen } = await import("../../../../../lib/schalterKarte.js");
const { PilotBrancheTor } = await import("../PilotBranche.jsx");
const { appStandMelden, _appStandLeeren } = await import("../../../anschluss/appStand.js");

const AN = { "concept:v2_pilot_1218": "an", "concept:v2_echte_daten_1217": "an", "concept:v2_vergleich_1219": "an" };
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); vi.useRealTimers(); tage.length = 0; });

describe("B-P1 · concept 17.3 · un seul jour pour toute la carte Pilot", () => {
  it("l'écran Pilot passe heute = 15.12. alors que l'horloge dit 16.12. : la comparaison est faite pour le 15.12.", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-16T09:00:00Z"));
    schalterLeserSetzen(() => AN);
    appStandMelden({ weeks: [] });
    renderToStaticMarkup(h(PilotBrancheTor, { karte: {}, heute: "2026-12-15", ich: { drole: "chefin" } }));
    expect(tage).toEqual(["2026-12-15"]);
  });
  it("sans jour passé : le jour de Berlin de l'horloge (23:30 UTC le 15.12. = 16.12. à Berlin)", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-15T23:30:00Z"));
    schalterLeserSetzen(() => AN);
    appStandMelden({ weeks: [] });
    renderToStaticMarkup(h(PilotBrancheTor, { karte: {}, ich: { drole: "chefin" } }));
    expect(tage).toEqual(["2026-12-16"]);
  });
});
