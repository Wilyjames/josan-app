// ============================================================
//  Décision 118 de M10 (05.12.2026, D45 de M40 ; suite de B1 e10ca498d1, porte visuelle BV1).
//  La feuille du board « Unbestätigt » (boardStil.js, `<style id="ub-board-format-1204">`) n'est plus posée à
//  l'IMPORT du module, mais au PREMIER MONTAGE de UnbestaetigtBoard (useLayoutEffect, avant la peinture).
//  Les autres écrans restent identiques à hier, jusque dans <head> : importer le module (ou le board, qu'un
//  autre écran importe sans l'afficher) ne pose rien.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";

// Un faux document, posé AVANT les imports dynamiques : avec l'ancien code (appel en fin de boardStil.js),
// l'import y posait la feuille. Le dépôt n'a pas de DOM de banc (ni jsdom ni happy-dom).
function fauxDocument() {
  const kinder = [];
  return {
    kinder,
    head: { appendChild(n) { kinder.push(n); return n; } },
    createElement(tag) { return { tagName: String(tag).toUpperCase(), id: "", textContent: "" }; },
    getElementById(id) { return kinder.find((n) => n.id === id) || null; },
  };
}
let vorher;
beforeAll(() => { vorher = globalThis.document; globalThis.document = fauxDocument(); });
afterAll(() => { if (vorher === undefined) delete globalThis.document; else globalThis.document = vorher; });

const ID = "ub-board-format-1204";
const BRETT = readFileSync("src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", "utf8");
const STIL = readFileSync("src/modules/bestaetigung/boardStil.js", "utf8");

describe("décision 118 — la feuille du board au premier montage, pas à l'import", () => {
  it("① importer boardStil.js ne pose rien dans <head>", async () => {
    const m = await import("../boardStil.js");
    expect(m.BOARD_STIL_ID).toBe(ID);
    expect(document.getElementById(ID)).toBeNull();
    expect(document.kinder.length).toBe(0);
  });
  it("② importer le board sans l'afficher ne pose rien dans <head>", async () => {
    await import("../components/UnbestaetigtBoard.jsx");
    expect(document.getElementById(ID)).toBeNull();
    expect(document.kinder.length).toBe(0);
  });
  it("③ le module n'appelle plus boardStilEinsetzen() à son chargement", () => {
    expect(STIL).not.toMatch(/^boardStilEinsetzen\(\);?\s*$/m);
    expect(BRETT).not.toContain('import "../boardStil.js"');
  });
  it("④ le board l'appelle une fois, au montage (useLayoutEffect, tableau vide)", () => {
    expect(BRETT).toContain('import { boardStilEinsetzen } from "../boardStil.js"');
    expect(BRETT.split("useLayoutEffect(() => { boardStilEinsetzen(); }, []);").length - 1).toBe(1);
  });
  it("⑤ boardStilEinsetzen pose la feuille une seule fois, et rien sans document", async () => {
    const { boardStilEinsetzen, BOARD_CSS } = await import("../boardStil.js");
    expect(boardStilEinsetzen(null)).toBe(false);
    expect(boardStilEinsetzen(document)).toBe(true);
    expect(boardStilEinsetzen(document)).toBe(false);
    const st = document.kinder.filter((n) => n.id === ID);
    expect(st.length).toBe(1);
    expect(st[0].tagName).toBe("STYLE");
    expect(st[0].textContent).toBe(BOARD_CSS);
    expect(BOARD_CSS).toContain(".ub-ic");
    expect(BOARD_CSS).toContain(".ub-nw");
  });
});
