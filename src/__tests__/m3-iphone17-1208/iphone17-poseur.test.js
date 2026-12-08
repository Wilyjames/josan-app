// ============================================================
//  M3-UI · 08.12.2026 — LE POSEUR DE `data-ui-iphone17` (lib/iphone17.js, lib/iphone17Start.js), clé `ui:iphone17_1208`.
//  Motif de p87-poseur-r311 : sous AUS rien n'est posé (ni attribut, ni feuille, ni borne déplacée) ; sous AN une fois,
//  pas deux ; la carte lue APRÈS le démarrage est revue un nombre borné de fois ; la borne 430/431 px se déplace
//  exactement (pas 4300 px, pas 1430 px), sur la règle même, y compris dans les groupes imbriqués.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";

const fausseWurzel = () => {
  const attrs = {};
  return { attrs, hasAttribute: (n) => n in attrs, setAttribute: (n, v) => { attrs[n] = v; }, removeAttribute: (n) => { delete attrs[n]; } };
};
/** Un document minimal : racine, <head> qui garde ses enfants, feuilles de style fournies, écouteurs. */
const fausseDoc = (racine, blaetter = []) => {
  const h = {}, kinder = [];
  return {
    documentElement: racine, readyState: "loading", visibilityState: "visible", styleSheets: blaetter, kinder,
    head: { appendChild: (k) => { kinder.push(k); return k; } },
    createElement: (tag) => ({ tagName: String(tag).toUpperCase(), id: "", textContent: "" }),
    getElementById: (id) => kinder.find((k) => k.id === id) || null,
    horcher: h,
    addEventListener: (t, f) => { (h[t] = h[t] || []).push(f); },
    removeEventListener: (t, f) => { h[t] = (h[t] || []).filter((x) => x !== f); },
    feuern: (t) => (h[t] || []).slice().forEach((f) => f()),
  };
};
/** Une règle @media dont la condition se réécrit, comme CSSMediaRule.media.mediaText. */
const media = (text, kinder) => ({ type: 4, media: { mediaText: text }, ...(kinder ? { cssRules: kinder } : {}) });
const stil = (text) => ({ type: 1, cssText: text });

async function lade(karte) {
  vi.resetModules();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  const F = await import("../../data/backendFlag.js");
  if (karte !== null) F._readFromFuerBank(karte);
  const S = await import("../../lib/iphone17.js");
  return { F, S };
}

describe("ui:iphone17_1208 — le poseur", () => {
  beforeEach(() => vi.unstubAllGlobals());

  it("① la clé, l'attribut, la feuille portent les noms attendus", async () => {
    const { S } = await lade({});
    expect(S.IPHONE17_SCHALTER).toBe("ui:iphone17_1208");
    expect(S.IPHONE17_ATTR).toBe("data-ui-iphone17");
    expect(S.IPHONE17_STIL_ID).toBe("ui-iphone17-stil");
    // chaque règle de la feuille est portée par l'attribut (aucune règle nue)
    const regeln = S.IPHONE17_CSS.replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}@]+\{[^{}]*\}/g) || [];
    expect(regeln.length).toBeGreaterThan(5);
    for (const r of regeln) expect(r.trim(), r).toMatch(/^html\[data-ui-iphone17\]/);
  });

  it("② AUS (absente, « aus », autre valeur, carte vide) : rien n'est posé — ni attribut, ni feuille, ni borne", async () => {
    for (const karte of [{}, { "ui:iphone17_1208": "aus" }, { "ui:iphone17_1208": "ein" }, { "ui:iphone17_1208": true }]) {
      const { S } = await lade(karte);
      const racine = fausseWurzel();
      const regel = media("(max-width: 430px)");
      const doc = fausseDoc(racine, [{ cssRules: [regel], ownerNode: { id: "x" } }]);
      expect(S.iphone17An()).toBe(false);
      expect(S.iphone17Einsetzen(doc, {})).toBe(false);
      expect(racine.attrs).toEqual({});
      expect(doc.kinder).toEqual([]);
      expect(regel.media.mediaText).toBe("(max-width: 430px)");
    }
  });

  it("③ AN : attribut, feuille et borne posés UNE fois (idempotent)", async () => {
    const { S } = await lade({ "ui:iphone17_1208": "an" });
    const racine = fausseWurzel();
    const regel = media("(max-width: 430px)");
    const blatt = { cssRules: [regel, stil(".a{}")], ownerNode: { id: "x" } };
    const doc = fausseDoc(racine, [blatt]);
    expect(S.iphone17Einsetzen(doc, {})).toBe(true);
    expect(racine.attrs).toEqual({ "data-ui-iphone17": "" });
    expect(doc.kinder.map((k) => k.id)).toEqual(["ui-iphone17-stil"]);
    expect(doc.kinder[0].textContent).toBe(S.IPHONE17_CSS);
    expect(regel.media.mediaText).toBe("(max-width: 440px)");
    expect(S.iphone17Einsetzen(doc, {}), "deuxième appel : rien à faire").toBe(false);
    expect(doc.kinder.length).toBe(1);
    expect(S.alleBlaetterVerschieben(doc), "feuille déjà vue : pas retraitée").toBe(0);
  });

  it("④ l'import à effet de bord pose sous AN et rien sous AUS", async () => {
    for (const [valeur, attendu] of [["an", { "data-ui-iphone17": "" }], ["aus", {}]]) {
      vi.resetModules();
      vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
      const F = await import("../../data/backendFlag.js");
      F._readFromFuerBank({ "ui:iphone17_1208": valeur });
      const racine = fausseWurzel();
      vi.stubGlobal("document", fausseDoc(racine));
      vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, setTimeout: () => 0, clearTimeout: () => {} });
      await import("../../lib/iphone17Start.js");
      expect(racine.attrs, "clé = " + valeur).toEqual(attendu);
      vi.unstubAllGlobals();
    }
  });

  it("⑤ carte pas encore lue au démarrage : le poseur regarde ENCORE et pose quand la clé arrive", async () => {
    vi.resetModules();
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
    const F = await import("../../data/backendFlag.js");
    F._readFromFuerBank(null);
    const racine = fausseWurzel();
    const doc = fausseDoc(racine);
    const minuteries = [];
    vi.stubGlobal("document", doc);
    vi.stubGlobal("window", { addEventListener: (t, f) => doc.addEventListener(t, f), removeEventListener: (t, f) => doc.removeEventListener(t, f),
      setTimeout: (f) => { minuteries.push(f); return minuteries.length; }, clearTimeout: () => {} });
    await import("../../lib/iphone17Start.js");
    expect(racine.attrs, "à l'import, carte nulle : rien").toEqual({});
    expect(minuteries.length + Object.keys(doc.horcher).length).toBeGreaterThan(0);
    F._readFromFuerBank({ "ui:iphone17_1208": "an" });
    minuteries.forEach((f) => f());
    doc.feuern("visibilitychange"); doc.feuern("load"); doc.feuern("DOMContentLoaded");
    expect(racine.attrs).toEqual({ "data-ui-iphone17": "" });
    expect(doc.kinder.length, "une seule feuille, malgré cinq regards").toBe(1);
    vi.unstubAllGlobals();
  });

  it("⑥ carte tardive ET clé éteinte : les rendez-vous ne posent rien", async () => {
    vi.resetModules();
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
    const F = await import("../../data/backendFlag.js");
    F._readFromFuerBank(null);
    const racine = fausseWurzel();
    const doc = fausseDoc(racine);
    const minuteries = [];
    vi.stubGlobal("document", doc);
    vi.stubGlobal("window", { addEventListener: (t, f) => doc.addEventListener(t, f), removeEventListener: (t, f) => doc.removeEventListener(t, f),
      setTimeout: (f) => { minuteries.push(f); return minuteries.length; }, clearTimeout: () => {} });
    await import("../../lib/iphone17Start.js");
    F._readFromFuerBank({ "ui:iphone17_1208": "aus" });
    minuteries.forEach((f) => f());
    doc.feuern("visibilitychange"); doc.feuern("load"); doc.feuern("DOMContentLoaded");
    expect(racine.attrs).toEqual({});
    expect(doc.kinder).toEqual([]);
    vi.unstubAllGlobals();
  });

  it("⑦ les rendez-vous sont BORNÉS", () => {
    const src = fs.readFileSync("src/lib/iphone17Start.js", "utf8");
    expect(src).not.toMatch(/setInterval/);
    expect(src).not.toMatch(/requestAnimationFrame/);
    const bornes = src.match(/setTimeout\s*\(/g) || [];
    expect(bornes.length).toBeLessThanOrEqual(2);
    expect(bornes.length).toBeGreaterThanOrEqual(1);
  });

  it("⑧ bedingungVerschoben : la borne 430/431 exactement, rien d'autre", async () => {
    const { S } = await lade({});
    const v = S.bedingungVerschoben;
    expect(v("(max-width: 430px)")).toBe("(max-width: 440px)");
    expect(v("(max-width:430px)")).toBe("(max-width: 440px)");
    expect(v("screen and (max-width: 430px)")).toBe("screen and (max-width: 440px)");
    expect(v("(min-width: 431px)")).toBe("(min-width: 441px)");
    expect(v("(min-width: 431px) and (max-width: 767px)")).toBe("(min-width: 441px) and (max-width: 767px)");
    expect(v("(max-width: 430px) and (orientation: portrait)")).toBe("(max-width: 440px) and (orientation: portrait)");
    expect(v("(max-width: 4300px)")).toBe(null);
    expect(v("(max-width: 1430px)")).toBe(null);
    expect(v("(min-width: 4310px)")).toBe(null);
    expect(v("(max-width: 431px)")).toBe(null);
    expect(v("(min-width: 430px)")).toBe(null);
    expect(v("(max-width: 420px)")).toBe(null);
    expect(v("print")).toBe(null);
    expect(v(null)).toBe(null);
  });

  it("⑨ regelnVerschieben : sur la règle même, groupes imbriqués compris ; une feuille illisible ne jette pas", async () => {
    const { S } = await lade({});
    const innen = media("(max-width: 430px)");
    const supports = { type: 12, cssRules: [innen, stil(".b{}")] };
    const aussen = media("(min-width: 431px) and (max-width: 767px)", [media("(max-width: 4300px)")]);
    const blatt = { cssRules: [stil(".a{}"), aussen, supports, media("(max-width: 620px)")] };
    expect(S.regelnVerschieben(blatt)).toBe(2);
    expect(aussen.media.mediaText).toBe("(min-width: 441px) and (max-width: 767px)");
    expect(aussen.cssRules[0].media.mediaText).toBe("(max-width: 4300px)");
    expect(innen.media.mediaText).toBe("(max-width: 440px)");
    expect(blatt.cssRules[3].media.mediaText).toBe("(max-width: 620px)");
    const fremd = { get cssRules() { throw new Error("SecurityError"); } };
    expect(S.regelnVerschieben(fremd)).toBe(0);
    expect(S.alleBlaetterVerschieben({ styleSheets: [fremd] })).toBe(0);
  });
});
