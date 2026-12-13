// ============================================================
//  INCIDENT PROD 13.12 16:58 UTC (Z1) — un sens ne casse jamais l'écran qui l'héberge.
//  Cause (PORTE-3, en local) : zwilling:alle_sinne_1213 + zwilling:ein_zustand_1213 « an » ; MaterialWaechter passe
//  `null` comme source au premier rendu (inventaire pas encore chargé) et son bâtisseur lit `m.inventar` → TypeError
//  → limite d'erreur sur l'écran d'accueil (chefin, master). Ce banc est ROUGE sur 71bdb31a92, VERT après le garde.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
});
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ZUSTAND_SCHALTER } from "../zustand.js";
import { SINNE_SCHALTER, sinneAn, useSinnMelden, sinnAbgleichen, _bruckeZuruecksetzen } from "../assistenten.js";

schalterLeserSetzen(() => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])));
beforeEach(() => { KARTE.an.clear(); KARTE.an.add(ZUSTAND_SCHALTER); KARTE.an.add(SINNE_SCHALTER); _bruckeZuruecksetzen(); });

// le bâtisseur de MaterialWaechter, tel quel (lit m.inventar sans garde)
const materialBauen = (m) => m.inventar.map((a) => ({ id: a.id }));

describe("un sens ne casse jamais l'écran", () => {
  it("les deux clés « an »", () => { expect(sinneAn()).toBe(true); });
  it("source null (premier rendu, inventaire pas chargé) : le rendu passe, bauen n'est pas appelé", () => {
    const bauen = vi.fn(materialBauen);
    const Probe = () => { useSinnMelden("material_nachbestell_radar", bauen, null); return h("i", null, "ok"); };
    expect(() => r(h(Probe))).not.toThrow();
    expect(r(h(Probe))).toBe("<i>ok</i>");
    expect(bauen).not.toHaveBeenCalled();
  });
  it("source undefined : idem ; veilleur hors React : null, sans exception", () => {
    const bauen = vi.fn(materialBauen);
    const Probe = () => { useSinnMelden("material_nachbestell_radar", bauen, undefined); return h("i"); };
    expect(() => r(h(Probe))).not.toThrow();
    expect(sinnAbgleichen("material_nachbestell_radar", bauen, null)).toBeNull();
    expect(bauen).not.toHaveBeenCalled();
  });
  it("bâtisseur qui lève sur une source inattendue : aucun constat, avertissement console seulement, rendu intact", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const Probe = () => { useSinnMelden("material_nachbestell_radar", materialBauen, { laedt: false }); return h("i", null, "ok"); };
    expect(r(h(Probe))).toBe("<i>ok</i>");
    expect(sinnAbgleichen("material_nachbestell_radar", materialBauen, {})).toBeNull();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
  it("source réelle : le constat est bâti comme avant", () => {
    const bauen = vi.fn(materialBauen);
    const Probe = () => { useSinnMelden("material_nachbestell_radar", bauen, { inventar: [{ id: "a1" }] }); return h("i"); };
    r(h(Probe));
    expect(bauen).toHaveBeenCalledTimes(1);
  });
});
