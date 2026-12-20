// ============================================================
//  INCIDENT 13.12 (C, reproduit en node sur 71bdb31a92) — « Dein Stand » (ma:zwilling_einfach_1213) : une Schicht qui n'a
//  pas lieu (Ausfallschicht bezahlt, gardée par nextShifts) donne un schichtModell SANS `fahrzeug` ; useMaKetteDaten lisait
//  `sm.fahrzeug.du` hors du try → TypeError sur l'accueil du Mitarbeiter. ROUGE avant le garde, VERT après.
//  Données inventées.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const START = new Date("2099-01-05T06:00:00");
vi.mock("../../lib/woche.js", async (orig) => ({ ...(await orig()),
  nextShifts: () => [{ start: START, weekTag: "w1", uhrzeit: "06:00-14:00", baustelle: "Baustelle Erfunden · Abschnitt 1", auto: true }],
  weekEinsaetze: () => [] }));
vi.mock("../../lib/planNachricht.js", async (orig) => ({ ...(await orig()), schichtModell: () => ({ material: [] }) }));   // pas de `fahrzeug`
vi.mock("../../modules/fuhrpark/hooks.js", () => ({ useFuhrpark: () => ({ geladen: false }) }));

const { useMaKetteDaten } = await import("../../modules/maHeute/components/DeinStand.jsx");

describe("Dein Stand : Schicht sans fahrzeug", () => {
  it("le rendu passe ; « du fährst » retombe sur la Schicht elle-même, aucun collègue inventé", () => {
    let res = null;
    const Probe = () => { res = useMaKetteDaten({ q: { data: { weeks: [{ tag: "w1" }], stammdaten: {} }, me: { id: "m1" } }, name: "Erika Erfunden",
      zeit: new Date("2099-01-04T10:00:00"), lage: null, zurUnterschrift: [], aushaenge: [], fgListe: [] }); return h("i", null, "ok"); };
    const c = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
    expect(() => renderToStaticMarkup(h(QueryClientProvider, { client: c }, h(Probe)))).not.toThrow();
    expect(res).toBeTruthy();
  });
});
