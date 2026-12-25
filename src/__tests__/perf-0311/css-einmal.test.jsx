// ============================================================
//  PERF 03.11 · LA FEUILLE DE L'APP EST INJECTÉE UNE SEULE FOIS.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

/** Un document minimal : head, getElementById, createElement. */
function dokument() {
  const kinder = [];
  const head = { appendChild: (el) => { kinder.push(el); el.parentNode = head; return el; }, kinder };
  return {
    head,
    getElementById: (id) => kinder.find((k) => k.id === id) || null,
    createElement: (tag) => ({ tagName: tag.toUpperCase(), id: "", textContent: "" }),
  };
}

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("PERF 03.11 · AppStil", () => {
  it("sept rendus, sept branches : UN <style> dans <head>, écrit une fois", async () => {
    const doc = dokument();
    vi.stubGlobal("document", doc);
    const { AppStil, appStilSchreibungen, APP_STIL_ID } = await import("../../hooks/useAppStil.js");
    const { css } = await import("../../styles.js");
    for (let i = 0; i < 7; i++) expect(renderToStaticMarkup(createElement(AppStil, { css }))).toBe("");
    expect(doc.head.kinder.length).toBe(1);
    expect(doc.head.kinder[0].id).toBe(APP_STIL_ID);
    expect(doc.head.kinder[0].textContent.length).toBe(css.length);
    expect(appStilSchreibungen()).toBe(1);
  });

  it("hors navigateur : rien n'est injecté, rien ne tombe", async () => {
    const { appStilEinsetzen } = await import("../../hooks/useAppStil.js");
    expect(appStilEinsetzen("a{}")).toBe(false);
  });

  it("App.jsx : les <style>{css}</style> sont remplacés, sur leur ligne", () => {
    expect(APP).not.toContain("<style>{css}</style>");
    expect((APP.match(/<AppStil css=\{css\}\/>/g) || []).length).toBe(6);   // 25.12. (ab7296c4055) : le septième était l'ancien écran de démarrage, remplacé par le logo seul
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
