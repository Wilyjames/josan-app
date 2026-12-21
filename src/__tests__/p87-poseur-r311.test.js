// ============================================================
//  14.11.2026 · P3 P87 (A11Y-TUTO, train 41) — LE POSEUR DE `data-r311`
//
//  Décision M4 (15:41Z) : la feuille R3.1.1 entre sous la clé
//  `ui:responsive_gesamt`, et le poseur est UN import à effet de bord dans
//  src/main.jsx, comme lib/maResponsiv.js. Ce banc tient les deux bords :
//  sous AUS, l'attribut n'est JAMAIS posé (le rendu reste celui d'aujourd'hui) ;
//  sous EIN, il l'est.
//
//  ⑤ est le cas que le banc doit avoir, sinon il serait vert sur un trou :
//  `schalterAn` lit une carte REMPLIE APRÈS le démarrage (backendFlag.js,
//  `ladeKonfig` est asynchrone, cache rafraîchi toutes les 5 min). À l'instant
//  de l'import, la carte est donc nulle et toute clé vaut AUS. Un poseur qui
//  ne regarderait qu'une fois serait éteint sur un démarrage à froid MÊME
//  quand l'équipe a allumé la clé. Le poseur doit donc regarder encore, un
//  nombre BORNÉ de fois, aux moments déjà prévus par la maison.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const fausseWurzel = () => {
  const attrs = {};
  return { attrs, hasAttribute: (n) => n in attrs, setAttribute: (n, v) => { attrs[n] = v; }, removeAttribute: (n) => { delete attrs[n]; } };
};
const fausseDoc = (racine) => {
  const h = {};
  return {
    documentElement: racine, readyState: "loading", visibilityState: "visible",
    horcher: h,
    addEventListener: (t, f) => { (h[t] = h[t] || []).push(f); },
    removeEventListener: (t, f) => { h[t] = (h[t] || []).filter((x) => x !== f); },
    feuern: (t) => (h[t] || []).slice().forEach((f) => f()),
  };
};

/** Charge le poseur avec la carte demandée (`null` = carte pas encore lue). */
async function lade(karte) {
  vi.resetModules();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  const F = await import("../data/backendFlag.js");
  if (karte !== null) F._readFromFuerBank(karte);
  const S = await import("../styles/responsiveGesamtSchalter.js");
  return { F, S };
}

describe("P87 — le poseur de l'attribut data-r311", () => {
  beforeEach(() => vi.unstubAllGlobals());

  it("① la clé et l'attribut portent les noms attendus", async () => {
    const { S } = await lade({});
    expect(S.R311_SCHALTER).toBe("ui:responsive_gesamt");
    expect(S.R311_ATTR).toBe("data-r311");
  });

  it("② AUS : l'attribut n'est pas posé", async () => {
    const { S } = await lade({ "ui:responsive_gesamt": "aus" });
    const racine = fausseWurzel();
    expect(S.responsiveGesamtAn()).toBe(false);
    expect(S.responsiveGesamtEinsetzen({ documentElement: racine })).toBe(false);
    expect(racine.attrs).toEqual({});
  });

  it("③ EIN : l'attribut est posé, une seule fois", async () => {
    const { S } = await lade({ "ui:responsive_gesamt": "an" });
    const racine = fausseWurzel();
    expect(S.responsiveGesamtAn()).toBe(true);
    expect(S.responsiveGesamtEinsetzen({ documentElement: racine })).toBe(true);
    expect(racine.attrs).toEqual({ "data-r311": "" });
    expect(S.responsiveGesamtEinsetzen({ documentElement: racine }), "deuxième appel : rien à faire").toBe(false);
  });

  it("④ l'import à effet de bord pose l'attribut sous EIN et rien sous AUS", async () => {
    for (const [valeur, attendu] of [["an", { "data-r311": "" }], ["aus", {}]]) {
      vi.resetModules();
      vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
      const F = await import("../data/backendFlag.js");
      F._readFromFuerBank({ "ui:responsive_gesamt": valeur });
      const racine = fausseWurzel();
      vi.stubGlobal("document", fausseDoc(racine));
      vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, setTimeout: () => 0, clearTimeout: () => {} });
      await import("../styles/responsiveGesamtStart.js");
      expect(racine.attrs, "clé = " + valeur).toEqual(attendu);
      vi.unstubAllGlobals();
    }
  });

  it("⑤ carte pas encore lue au démarrage : le poseur regarde ENCORE, et pose quand la clé arrive", async () => {
    vi.resetModules();
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
    const F = await import("../data/backendFlag.js");
    F._readFromFuerBank(null);                       // la carte n'est pas là : tout vaut AUS
    const racine = fausseWurzel();
    const doc = fausseDoc(racine);
    const minuteries = [];
    vi.stubGlobal("document", doc);
    vi.stubGlobal("window", { addEventListener: (t, f) => doc.addEventListener(t, f), removeEventListener: (t, f) => doc.removeEventListener(t, f),
      setTimeout: (f) => { minuteries.push(f); return minuteries.length; }, clearTimeout: () => {} });
    await import("../styles/responsiveGesamtStart.js");
    expect(racine.attrs, "à l'import, la carte est nulle : rien n'est posé").toEqual({});
    expect(minuteries.length + Object.keys(doc.horcher).length, "le poseur a laissé au moins un rendez-vous").toBeGreaterThan(0);

    F._readFromFuerBank({ "ui:responsive_gesamt": "an" });   // l'équipe a allumé ; la carte arrive
    minuteries.forEach((f) => f());
    doc.feuern("visibilitychange"); doc.feuern("load"); doc.feuern("DOMContentLoaded");
    expect(racine.attrs, "la clé est arrivée après le démarrage : l'attribut est posé").toEqual({ "data-r311": "" });
    vi.unstubAllGlobals();
  });

  it("⑥ carte pas encore lue ET clé éteinte : les rendez-vous ne posent rien", async () => {
    vi.resetModules();
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
    const F = await import("../data/backendFlag.js");
    F._readFromFuerBank(null);
    const racine = fausseWurzel();
    const doc = fausseDoc(racine);
    const minuteries = [];
    vi.stubGlobal("document", doc);
    vi.stubGlobal("window", { addEventListener: (t, f) => doc.addEventListener(t, f), removeEventListener: (t, f) => doc.removeEventListener(t, f),
      setTimeout: (f) => { minuteries.push(f); return minuteries.length; }, clearTimeout: () => {} });
    await import("../styles/responsiveGesamtStart.js");
    F._readFromFuerBank({ "ui:responsive_gesamt": "aus" });
    minuteries.forEach((f) => f());
    doc.feuern("visibilitychange"); doc.feuern("load"); doc.feuern("DOMContentLoaded");
    expect(racine.attrs, "AUS reste AUS, quoi qu'il arrive").toEqual({});
    vi.unstubAllGlobals();
  });

  it("⑦ les rendez-vous sont BORNÉS : le poseur ne boucle pas", async () => {
    const src = await import("node:fs").then((fs) => fs.readFileSync("src/styles/responsiveGesamtStart.js", "utf8"));
    expect(src, "pas d'intervalle").not.toMatch(/setInterval/);
    expect(src, "pas de rappel qui se replanifie sans fin").not.toMatch(/requestAnimationFrame/);
    // on compte les APPELS, pas le mot : `typeof win.setTimeout === "function"` n'est pas une minuterie.
    const bornes = src.match(/setTimeout\s*\(/g) || [];
    expect(bornes.length, "au plus deux minuteries").toBeLessThanOrEqual(2);
    expect(bornes.length, "et au moins une, sinon la carte tardive n'est jamais revue").toBeGreaterThanOrEqual(1);
  });
});
