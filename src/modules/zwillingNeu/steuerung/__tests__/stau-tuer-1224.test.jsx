// JUMEAU-3 (24.12.2026, COORD 18:13) — la cloche « N Punkte gehen nicht weiter … Die Gründe stehen in der Zwilling-Steuerung » mène à la page calme :
// celle-ci dit le nombre et ouvre les raisons (« Warum geht es nicht weiter? », derrière « Alle weiteren Einstellungen »).
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Steuerung from "../Steuerung.jsx";
import { stauZahl, STAU_ZIEL } from "../Host.jsx";
import { daten, JETZT } from "./beispiel.js";

const html = (mehr = {}) => renderToStaticMarkup(<Steuerung d={daten()} jetzt={JETZT} kannZurueck={() => true} {...mehr} />);

describe("la ligne sur la page calme", () => {
  it("sans nombre lu : la page d'hier, à l'octet", () => {
    expect(html({ stau: null })).toBe(html()); expect(html({ stau: { n: 0, auf: () => {} } })).toBe(html());
  });
  it("28 points : la phrase et le bouton ; 1 point : au singulier", () => {
    const h = html({ stau: { n: 28, auf: () => {} } });
    expect(h).toContain("28 Punkte gehen nicht weiter"); expect(h).toContain('data-geste="zst-stau"'); expect(h).toContain("Gründe ansehen");
    expect(html({ stau: { n: 1, auf: () => {} } })).toContain("1 Punkt geht nicht weiter");
  });
});

describe("le nombre : la somme que la cloche annonce", () => {
  it("somme des causes ; refus ou réponse illisible → null, jamais 0", async () => {
    expect(await stauZahl({ lesen: async () => ({ ursachen: [{ id: "auftrag_wartet_ja", anzahl: 15 }, { id: "schritt_ueberfaellig", anzahl: 13 }, { id: "fakt_alt", anzahl: 0 }] }) })).toBe(28);
    expect(await stauZahl({ lesen: async () => ({ fehler: true, code: "42501" }) })).toBeNull();
    expect(await stauZahl({ lesen: async () => { throw new Error("x"); } })).toBeNull();
    expect(await stauZahl({ lesen: async () => ({ ursachen: [] }) })).toBe(0);
  });
  it("la cible est la carte « Warum geht es nicht weiter? »", () => { expect(STAU_ZIEL).toBe('[data-anker="warum-stau"]'); });
});

// COORD 18:39 — la cloche ouvre directement les raisons : le clic note l'intention (glockeWeg.js), la page la prend une fois.
describe("la cloche mène droit aux raisons", () => {
  const lager = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
  it("l'intention se prend une fois ; un reste de plus d'une minute ne fait rien ; sans stockage : rien", async () => {
    const { stauAbsichtSetzen, stauAbsichtNehmen, istStauGlocke } = await import("../stauAbsicht1224.js");
    vi.stubGlobal("sessionStorage", lager());
    expect(stauAbsichtNehmen()).toBe(false);
    stauAbsichtSetzen(); expect(stauAbsichtNehmen()).toBe(true); expect(stauAbsichtNehmen()).toBe(false);
    stauAbsichtSetzen(); expect(stauAbsichtNehmen(Date.now() + 61000)).toBe(false);
    vi.unstubAllGlobals(); expect(stauAbsichtNehmen()).toBe(false);
    expect(istStauGlocke({ typ: "zwilling_stau" })).toBe(true); expect(istStauGlocke({ typ: "plan_geaendert" })).toBe(false); expect(istStauGlocke(null)).toBe(false);
  });
  it("le clic sur CETTE cloche note l'intention avant d'ouvrir l'écran ; une autre cloche ne note rien", async () => {
    const { glockeOeffnen } = await import("../../../notifications/glockeWeg.js"), { stauAbsichtNehmen } = await import("../stauAbsicht1224.js");
    vi.stubGlobal("sessionStorage", lager());
    const who = { drole: "chefin", menu: ["zwilling_regler", "dispo"] }, offen = [];
    await glockeOeffnen({ typ: "plan_geaendert", ziel: { view: "dispo" } }, who, { oeffne: (z) => { offen.push(z.view); } });
    expect(stauAbsichtNehmen()).toBe(false);
    await glockeOeffnen({ typ: "zwilling_stau", ziel: { view: "zwilling_regler" } }, who, { oeffne: (z) => { offen.push(z.view); } });
    expect(offen).toEqual(["dispo", "zwilling_regler"]); expect(stauAbsichtNehmen()).toBe(true);
    vi.unstubAllGlobals();
  });
});
