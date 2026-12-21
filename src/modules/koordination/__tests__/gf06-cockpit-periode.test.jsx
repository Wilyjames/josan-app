// ============================================================
//  GF-06 · période du GF-Cockpit (train 41, C1a, M2.a2-durch, 14.11.2026) — Monat / Quartal / Jahr
//  avec ‹ ›, sous read_from["gf:cockpit_periode"] = "an". AUS = l'écran d'aujourd'hui (année en
//  cours, pas de sélecteur, pas de lecture d'archive). Source : fix/luecken-statistik @e897795485.
// ============================================================
import { createElement } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";

const schalter = { an: false };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an && d === "gf:cockpit_periode" }));

const { queryClient } = await import("../../../data/queryClient.js");
const { gfKennzahlen, abteilungsKacheln } = await import("../logic.js");
const { ZahlenCockpit } = await import("../components/GfCockpit.jsx");
const { periodeSchritt, gfCockpitPeriodeAn, GF_COCKPIT_PERIODE_SCHALTER, GF_COCKPIT_PERIODEN } = await import("../gfPeriode.js");

const DIGEST = { unbestaetigt: 0, belegeFehlen: 0, dokAb: 0, maNichtPlanbar: 0, baustellenMinus: 0, baustellenOhneErloes: 0, lnOffen: 0, matUeberfaellig: 0 };
const rendre = (extra = {}) => renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(ZahlenCockpit, {
  zahlen: { kennzahlen: { ...gfKennzahlen({ erloese: 10000, lohn: 3000, kraftstoff: 500, kfzKosten: 500, verwaltungKosten: 1000 }) },
    kacheln: abteilungsKacheln({}), stundenJeName: new Map(), fuelModus: {}, geldFehler: false, lohnFehlt: false, digest: DIGEST },
  mitarbeiter: [], noten: {}, ko: {}, akteur: "chefin", oeffne: () => {}, welt: null, ...extra,
})));
const ISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

beforeEach(() => { schalter.an = false; });

describe("GF-06 · période du GF-Cockpit", () => {
  it("la clé est gf:cockpit_periode, AUS par défaut", () => {
    expect(GF_COCKPIT_PERIODE_SCHALTER).toBe("gf:cockpit_periode");
    expect(gfCockpitPeriodeAn()).toBe(false);
    schalter.an = true;
    expect(gfCockpitPeriodeAn()).toBe(true);
    expect(GF_COCKPIT_PERIODEN).toEqual(["monat", "quartal", "jahr"]);
  });

  it("periodeSchritt : le premier du mois avant de changer de mois, un Quartal = trois mois, ne touche pas l'ancre", () => {
    const a = new Date(2026, 0, 31, 12);
    expect(ISO(periodeSchritt(a, "monat", 1))).toBe("2026-02-01");
    expect(ISO(periodeSchritt(a, "monat", -1))).toBe("2025-12-01");
    expect(ISO(periodeSchritt(a, "quartal", 1))).toBe("2026-04-01");
    expect(ISO(periodeSchritt(a, "jahr", -1))).toBe("2025-01-01");
    expect(ISO(a)).toBe("2026-01-31");
    expect(periodeSchritt("pas une date", "monat", 1)).toBeInstanceOf(Date);
  });

  it("AUS (pas de période donnée) : ni sélecteur, et l'indication d'aujourd'hui, mot pour mot", () => {
    const html = rendre();
    expect(html).not.toContain('data-anker="koordination.gf.periode"');
    expect(html).toContain("Alle Abteilungen auf einen Blick. Geld: laufendes Jahr, dieselbe Rechnung wie die Statistik (Jahr)");
  });

  it("« an » : le sélecteur Monat / Quartal / Jahr, les flèches nommées, la période dans l'indication", () => {
    const html = rendre({ periode: { periode: "quartal", anker: new Date(2026, 4, 15, 12) }, onPeriode: () => {} });
    expect(html).toContain('data-anker="koordination.gf.periode"');
    for (const w of ["Monat", "Quartal", "Jahr"]) expect(html).toContain(`>${w}</button>`);
    expect(html).toContain('aria-pressed="true">Quartal<');
    expect(html).toContain("2. Quartal 2026");
    expect(html).toContain('aria-label="1. Quartal 2026"');
    expect(html).toContain('aria-label="3. Quartal 2026"');
    expect(html).not.toContain("Geld: laufendes Jahr");
  });

  it("« an », année en cours choisie : l'indication reste celle d'aujourd'hui", () => {
    const html = rendre({ periode: { periode: "jahr", anker: new Date() }, onPeriode: () => {} });
    expect(html).toContain("Geld: laufendes Jahr, dieselbe Rechnung wie die Statistik (Jahr)");
  });
});
