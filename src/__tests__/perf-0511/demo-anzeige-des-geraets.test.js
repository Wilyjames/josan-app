// ============================================================
//  PERF 05.11.2026 · DÉFAUT (b) — EN DÉMO, L'AFFICHAGE DE L'APPAREIL
//  ÉTAIT IGNORÉ.
//
//  `DEMO` (lib/storage.js, posé par App.jsx#setDemo) = démo LOCALE
//  (sessionStorage `josan_demo`) ou harnais de développement (`__devDemo`,
//  lib/dev-harnisch.js). L'effet de démarrage sortait aussitôt :
//  `if(DEMO){setLoaded(true);return;}` — `applyUi` n'était jamais appelé
//  (l'effet de relecture en temps réel sort aussi en DEMO). Le thème, la
//  taille et la police choisis sur CET appareil restaient lettre morte toute
//  la session de démo, jusqu'au premier geste.
//
//  DÉCISION : poser l'affichage comme hors démo, depuis l'appareil SEUL
//  (`mitLokalerAnzeige({})` : `josan:anzeige`, aucun magasin partagé lu), et
//  l'état React `ui` suit (`setUiS`).
//
//  Le banc joue LE TEXTE de la branche DEMO et de `applyUi` tirés d'App.jsx,
//  sur un faux <html> (pas de jsdom).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import * as schrift from "../../lib/ui-schrift.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

/** Un magasin `Storage` minimal, comme les autres bancs de la maison. */
function magasin() {
  const m = new Map();
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
  };
}

/** Un faux <html> : dataset et style.setProperty. */
function fauxHtml() {
  const vars = {};
  return { dataset: {}, vars, style: { setProperty: (k, v) => { vars[k] = v; } } };
}

/** `applyUi` tel qu'écrit dans App.jsx, rejoué avec le vrai `schriftAnwenden`. */
function applyUiAusApp() {
  const a = APP.indexOf("function applyUi(u){");
  const b = APP.indexOf("schriftAnwenden(r,u);}", a);
  expect(a, "applyUi introuvable").toBeGreaterThan(0);
  const src = APP.slice(a, b + "schriftAnwenden(r,u);}".length);
  return new Function("schriftAnwenden", "document", src + "\nreturn applyUi;")(schrift.schriftAnwenden, globalThis.document);
}

/** La branche DEMO de l'effet de démarrage, telle qu'écrite dans App.jsx. */
function demoZweig() {
  const kopf = "useEffect(()=>{if(DEMO){";
  const a = APP.indexOf(kopf);
  expect(a, "effet de démarrage introuvable").toBeGreaterThan(0);
  const b = APP.indexOf("return;}", a);
  return APP.slice(a + kopf.length, b + "return;".length);
}

let HTML;
beforeEach(() => {
  vi.stubGlobal("localStorage", magasin());
  HTML = fauxHtml();
  vi.stubGlobal("document", { documentElement: HTML });
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("PERF 05.11 · défaut (b) — en DEMO, thème/taille/police de l'appareil se posent", () => {
  it("préférence locale sombre / cran > 100 % / police → <html> et l'état ui la portent dès le démarrage", () => {
    const stufe = schrift.SCHRIFT_STUFEN.filter((x) => x > 100)[0];
    const schriftId = schrift.SCHRIFTEN.find((s) => s.id !== schrift.normUi({}).schrift).id;
    expect(schrift.lokaleAnzeigeSchreiben({ theme: "dunkel", fsProzent: stufe, schrift: schriftId })).not.toBe(false);
    expect(schrift.lokaleAnzeige()).toMatchObject({ theme: "dunkel", fsProzent: stufe, schrift: schriftId });

    const applyUi = applyUiAusApp();
    const setUiS = vi.fn();
    const setLoaded = vi.fn();
    const sGet = vi.fn();   // le magasin partagé : la démo ne doit pas le lire
    new Function("DEMO", "mitLokalerAnzeige", "setUiS", "applyUi", "setLoaded", "sGet", demoZweig())(
      true, schrift.mitLokalerAnzeige, setUiS, applyUi, setLoaded, sGet);

    expect(setLoaded).toHaveBeenCalledWith(true);
    expect(sGet).not.toHaveBeenCalled();
    // <html>
    expect(HTML.dataset.theme).toBe("dark");
    expect(HTML.dataset.fs).toBe("big");
    expect(HTML.dataset.fsProzent).toBe(String(stufe));
    expect(HTML.dataset.schrift).toBe(schriftId);
    expect(HTML.vars["--jf"]).toBe(schrift.SCHRIFTEN.find((s) => s.id === schriftId).stack);
    expect(Object.keys(HTML.vars).some((k) => k.startsWith("--fs-"))).toBe(true);
    // l'état React correspond à ce qui est posé
    expect(setUiS).toHaveBeenCalledTimes(1);
    const u = setUiS.mock.calls[0][0];
    expect(u).toMatchObject({ theme: "dunkel", fsProzent: stufe, schrift: schriftId });
    expect(u).toEqual(schrift.mitLokalerAnzeige({}));
  });

  it("sans préférence sur l'appareil : valeurs de la maison, thème clair", () => {
    const applyUi = applyUiAusApp();
    const setUiS = vi.fn();
    new Function("DEMO", "mitLokalerAnzeige", "setUiS", "applyUi", "setLoaded", "sGet", demoZweig())(
      true, schrift.mitLokalerAnzeige, setUiS, applyUi, () => {}, () => {});
    expect(HTML.dataset.theme).toBe("light");
    expect(HTML.dataset.fsProzent).toBe(String(schrift.normUi({}).fsProzent));
    expect(setUiS.mock.calls[0][0]).toMatchObject({ theme: "hell" });
  });
});
