// ============================================================
//  13.11.2026 · T31 (M3.css37) — FENÊTRES ET BOUTONS « × » ACCESSIBLES.
//  Repris le 14.11 par A11Y-TUTO (M4, train 41) avec l'interrupteur
//  ui:barrierefrei, exigé par M4 pour tout nouveau comportement.
//  ③ dialogA11y : {} sous AUS ; rôle, aria-modal, nom, tabIndex sous EIN ;
//  ④ le focus entre dans la fenêtre à l'ouverture, sauf si un champ l'a déjà ;
//  ⑤ Tab et Maj+Tab tournent dans la fenêtre.
//  ① (chaque `.modal` a le rôle dialog) et ② (chaque « × » a un nom) arrivent
//  avec le commit des 11 composants : une assertion ne vient jamais sans son
//  correctif, et aucune n'est retirée.
//  App.jsx (fichier de remplacements, lignes déposées dans le bus) est hors de ce banc.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

// Le même chargement que le banc de gemeinsam/barrierefrei.js : l'interrupteur est
// lu au module, donc on le pose AVANT d'importer dialogFokus.js.
async function lade(an) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null),
    setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k),
    key: () => null, length: 0,
  });
  const F = await import("../../data/backendFlag.js");
  F._readFromFuerBank(an ? { "ui:barrierefrei": "an" } : {});
  return import("../dialogFokus.js");
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("T31 · dialogA11y et l'interrupteur ui:barrierefrei", () => {
  it("③ AUS (standard) : dialogA11y ne rend aucun attribut", async () => {
    const { dialogA11y } = await lade(false);
    expect(dialogA11y("Dokument prüfen")).toEqual({});
    expect(dialogA11y(null)).toEqual({});
  });
  it("③ EIN : rôle, aria-modal, nom, tabIndex", async () => {
    const { dialogA11y } = await lade(true);
    const a = dialogA11y("Dokument prüfen");
    expect(a.role).toBe("dialog");
    expect(a["aria-modal"]).toBe("true");
    expect(a["aria-label"]).toBe("Dokument prüfen");
    expect(a.tabIndex).toBe(-1);
    expect(dialogA11y(null)["aria-label"]).toBeUndefined();
  });
  it("③ EIN : la fenêtre reçoit bien le focus et le piège de Tab", async () => {
    const { dialogA11y, dialogFokus, dialogTab } = await lade(true);
    const a = dialogA11y("Fenster");
    expect(a.ref).toBe(dialogFokus);
    expect(a.onKeyDown).toBe(dialogTab);
  });
});

// Faux DOM minimal (le dépôt n'a pas jsdom) : un document, des éléments focusables.
const welt = () => {
  const doc = { activeElement: null };
  const el = (id, o = {}) => ({ id, hidden: false, ownerDocument: doc, getAttribute: () => null, focus() { doc.activeElement = this; }, ...o });
  return { doc, el };
};

describe("T31 · focus et Tab dans la fenêtre", () => {
  it("④ le focus entre dans la fenêtre ; un champ autoFocus le garde", async () => {
    const { dialogFokus } = await lade(true);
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
    const { dialogTab } = await lade(true);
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
describe("T31 · remarques s-lib37", () => {
  it("① dialogTab ignore un Tab déjà prévenu", async () => {
    const { dialogTab } = await lade(true);
    let pris = false;
    dialogTab({ key: "Tab", defaultPrevented: true, preventDefault() { pris = true; }, currentTarget: { querySelectorAll: () => [] } });
    expect(pris).toBe(false);
  });
  it("② dialogFokus éteint le contour de la boîte, sans écraser un contour posé", async () => {
    const { dialogFokus } = await lade(true);
    const box = { style: { outline: "" }, ownerDocument: { activeElement: null }, contains: () => false, focus() {} };
    dialogFokus(box); expect(box.style.outline).toBe("none");
    const b2 = { style: { outline: "1px solid red" }, ownerDocument: { activeElement: null }, contains: () => false, focus() {} };
    dialogFokus(b2); expect(b2.style.outline).toBe("1px solid red");
  });
});
