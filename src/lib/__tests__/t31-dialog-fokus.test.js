// ============================================================
//  13.11.2026 · T31 (M3.css37) — FENÊTRES ET BOUTONS « × » ACCESSIBLES.
//  ① aucune fenêtre `.modal` des modules/composants sans rôle dialog
//    (sur elle ou sur son fond) ;
//  ② aucun bouton « × » (.m-x) des modules/composants sans nom accessible ;
//  ③ dialogA11y : rôle, aria-modal, nom ;
//  ④ le focus entre dans la fenêtre à l'ouverture, sauf si un champ l'a déjà ;
//  ⑤ Tab et Maj+Tab tournent dans la fenêtre.
//  Rouge sans le correctif (① ② : fichiers sans dialogFokus.js), vert avec.
//  App.jsx (fichier d'A, jeton M1) est hors de ce banc.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const RACINE = path.resolve(__dirname, "../../..");
function jsx(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = path.join(dir, n);
    if (n === "__tests__" || n === "node_modules") continue;
    if (statSync(p).isDirectory()) jsx(p, out); else if (/\.jsx$/.test(n)) out.push(p);
  }
  return out;
}
const DATEIEN = [...jsx(path.join(RACINE, "src/modules")), ...jsx(path.join(RACINE, "src/components"))];
const rel = (p) => path.relative(RACINE, p);

describe("T31 · fenêtres et boutons × accessibles", () => {
  it("① chaque `.modal` a le rôle dialog (sur elle ou sur son fond, 2 lignes au-dessus)", () => {
    const fautes = [];
    for (const f of DATEIEN) {
      const L = readFileSync(f, "utf8").split("\n");
      L.forEach((s, i) => {
        if (!/<div className="modal(?: [^"]*)?"/.test(s)) return;
        const fenster = [L[i - 2] || "", L[i - 1] || "", s, L[i + 1] || ""].join(" ");
        if (!/role="dialog"|dialogA11y\(/.test(fenster)) fautes.push(`${rel(f)}:${i + 1}`);
      });
    }
    expect(fautes).toEqual([]);
  });
  it("② chaque bouton « × » (.m-x) porte un nom (aria-label)", () => {
    const fautes = [];
    for (const f of DATEIEN) {
      readFileSync(f, "utf8").split("\n").forEach((s, i) => {
        for (const m of s.matchAll(/<button className="m-x"[^>]*>/g)) if (!/aria-label=/.test(m[0])) fautes.push(`${rel(f)}:${i + 1}`);
      });
    }
    expect(fautes).toEqual([]);
  });
  it("③ dialogA11y : rôle, aria-modal, nom, tabIndex", async () => {
    const { dialogA11y } = await import("../dialogFokus.js");
    const a = dialogA11y("Dokument prüfen");
    expect(a.role).toBe("dialog");
    expect(a["aria-modal"]).toBe("true");
    expect(a["aria-label"]).toBe("Dokument prüfen");
    expect(a.tabIndex).toBe(-1);
    expect(dialogA11y(null)["aria-label"]).toBeUndefined();
  });
  // Faux DOM minimal (le dépôt n'a pas jsdom) : un document, des éléments focusables.
  const welt = () => {
    const doc = { activeElement: null };
    const el = (id, o = {}) => ({ id, hidden: false, ownerDocument: doc, getAttribute: () => null, focus() { doc.activeElement = this; }, ...o });
    return { doc, el };
  };
  it("④ le focus entre dans la fenêtre ; un champ autoFocus le garde", async () => {
    const { dialogFokus } = await import("../dialogFokus.js");
    const { doc, el } = welt();
    const feld = el("feld"); const dehors = el("dehors");
    const box = el("box", { contains: (x) => x === box || x === feld });
    dehors.focus();
    dialogFokus(box);
    expect(doc.activeElement.id).toBe("box");
    feld.focus();
    dialogFokus(box);
    expect(doc.activeElement.id).toBe("feld");
    expect(() => dialogFokus(null)).not.toThrow();
  });
  it("⑤ Tab et Maj+Tab tournent dans la fenêtre", async () => {
    const { dialogTab } = await import("../dialogFokus.js");
    const { doc, el } = welt();
    const a = el("a"), b = el("b"), d = el("d");
    const box = el("box", { querySelectorAll: () => [a, b, d] });
    const taste = (shiftKey) => { let verhindert = false; dialogTab({ key: "Tab", shiftKey, currentTarget: box, preventDefault: () => { verhindert = true; } }); return verhindert; };
    d.focus();
    expect(taste(false)).toBe(true);
    expect(doc.activeElement.id).toBe("a");
    expect(taste(true)).toBe(true);
    expect(doc.activeElement.id).toBe("d");
    b.focus();
    expect(taste(false)).toBe(false);   // au milieu : le navigateur fait son travail
    box.focus();
    expect(taste(true)).toBe(true);     // depuis la fenêtre elle-même, Maj+Tab va au dernier
    expect(doc.activeElement.id).toBe("d");
    expect(() => dialogTab({ key: "Escape", currentTarget: box, preventDefault: () => { throw new Error("non"); } })).not.toThrow();
  });
});

// Relecture s-lib37 (…wsx3) : ① Tab déjà traité par une fenêtre fille → la mère ne fait rien ; ② la boîte n'a pas de contour.
import { dialogFokus as _f, dialogTab as _t } from "../dialogFokus.js";
describe("T31 · remarques s-lib37", () => {
  it("① dialogTab ignore un Tab déjà prévenu", () => {
    let pris = false;
    _t({ key: "Tab", defaultPrevented: true, preventDefault() { pris = true; }, currentTarget: { querySelectorAll: () => [] } });
    expect(pris).toBe(false);
  });
  it("② dialogFokus éteint le contour de la boîte, sans écraser un contour posé", () => {
    const box = { style: { outline: "" }, ownerDocument: { activeElement: null }, contains: () => false, focus() {} };
    _f(box); expect(box.style.outline).toBe("none");
    const b2 = { style: { outline: "1px solid red" }, ownerDocument: { activeElement: null }, contains: () => false, focus() {} };
    _f(b2); expect(b2.style.outline).toBe("1px solid red");
  });
});
