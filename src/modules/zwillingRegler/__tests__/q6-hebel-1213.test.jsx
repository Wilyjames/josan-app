// ============================================================
//  Z1 · Q6 15.11 (13.12.2026) — « Durchspielen » d'une Stellschraube dans l'onglet Glieder (clé zwilling:q6_konzept_1213).
//   ① le composant : champ texte + bouton, aucun <select> ni date ; le port appelle zwilling_hebel_rejeu(élément, valeur, 28)
//   ② AUS (absente, « aus », « AN ») : l'onglet Glieder d'hier, au caractère près ; AN : la feuille Q6 est posée
//  DONNÉES INVENTÉES (hotfix-regler-1213.welt.js).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const HEUTE = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const BASIS = { "zwilling:regler_1213": "an", "zwilling:leitstand_voll_1213": "an", "zwilling:fristen_wirken_1213": "an", "zwilling:regler_premium_1213": "an" };
const Q6 = "zwilling:q6_konzept_1213";

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  const W = await import("./hotfix-regler-1213.welt.js");
  const daten = W.leitstand(HEUTE);
  vi.doMock("../leitstand/laden.js", async (orig) => ({ ...(await orig()), useLeitstandDaten: () => ({ daten, neu: () => {} }) }));
  return W;
}
afterEach(() => { vi.doUnmock("../leitstand/laden.js"); vi.unstubAllGlobals(); vi.resetModules(); });

describe("① le composant et son port", () => {
  it("champ + bouton (désactivé sans valeur) ; le port nomme la porte serveur et ses arguments", async () => {
    await lade({ ...BASIS, [Q6]: "an" });
    const { HebelRejeu } = await import("../q6/HebelRejeu.jsx");
    const p = { art: "objektiv", element: "plan_bestaetigt", einheit: "tage", hier: 2, text: "Plan vor Wochenbeginn bestätigt" };
    const x = r(h(HebelRejeu, { p, porten: { hebelRejeu: async () => ({}) } }));
    expect(x).toContain('data-element="plan_bestaetigt"');
    expect(x).toMatch(/data-geste="hebel-durchspielen" title="Bitte zuerst einen anderen Wert eingeben \(0 oder mehr\)." disabled=""/);   // audit-knopf-ohne-grund : le refus dit pourquoi
    expect(x).not.toMatch(/<select|type="date"/);
    const rufe = [];
    const { leitstandPorten } = await import("../leitstand/laden.js");
    await leitstandPorten(async (n, a) => { rufe.push([n, a]); return { gemessen: true }; }).hebelRejeu("ln_3t", 4);
    expect(rufe).toEqual([["zwilling_hebel_rejeu", { p_element: "ln_3t", p_wert: 4, p_tage: 28 }]]);
  });
});

describe("② l'onglet Glieder", () => {
  const html = async (karte) => {
    const W = await lade(karte);
    const { default: GliederPremium } = await import("../reglerPremium/GliederPremium.jsx");
    return r(h(GliederPremium, { daten: W.lesen(true) }));
  };
  it("AUS (absente, « aus », « AN ») : identique ; AN : la feuille Q6 est posée", async () => {
    const ohne = await html(BASIS);
    expect(ohne).not.toContain(".zqh{");
    for (const v of ["aus", "AN"]) expect(await html({ ...BASIS, [Q6]: v })).toBe(ohne);
    expect(await html({ ...BASIS, [Q6]: "an" })).toContain(".zqh{");
  });
});
