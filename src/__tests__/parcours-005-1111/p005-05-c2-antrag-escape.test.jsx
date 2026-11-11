// PARCOURS 005 · P005-05 (repris par la revue ma-einreichen, renommé sans .rouge) — au bureau, Échap ferme le formulaire Urlaub
// (AntragModal) ; il doit fermer AUSSI Krankmeldung, Gespräch, Sonstiger Antrag et Vorschuss (MaC2Antrag).
// Correction : l'écouteur vit dans les vues de la palette (src/modules/ma-einreichen/c2Tasten.js, useC2Escape, monté par C2Krank,
// C2Gespraech, C2Sonst, C2Vorschuss, C2Menu, C2ProblemWahl) et rend le geste « w-sheetx » à l'hôte, qui appelle onClose.
// Le banc d'origine n'exécutait que les effets de MaC2Antrag lui-même ; celui-ci rend AUSSI les composants enfants (fonctions)
// et exécute tous leurs effets, puis envoie un vrai `keydown` « Escape » sur window et document. Aussi strict : onClose doit être appelé.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const effekte = [];
vi.mock("react", async (orig) => {
  const echt = await orig();
  const useState = (v) => [typeof v === "function" ? v() : v, () => {}];
  const useRef = (v) => ({ current: v });
  const useEffect = (fn) => { effekte.push(fn); };
  return { ...echt, default: { ...echt, useState, useRef, useEffect }, useState, useRef, useEffect };
});

const { default: MaC2Antrag } = await import("../../modules/ma-einreichen/MaC2Antrag.jsx");
const { default: MaC2EinreichenBlatt } = await import("../../modules/ma-einreichen/MaC2EinreichenBlatt.jsx");
const { useEffect } = await import("react");

let aufraeumen = [];
/** Rend l'arbre : chaque élément dont le type est une fonction est appelé (avec ses props), récursivement. */
function rendern(knoten) {
  if (Array.isArray(knoten)) { knoten.forEach(rendern); return; }
  if (!knoten || typeof knoten !== "object" || !knoten.props) return;
  if (typeof knoten.type === "function") { rendern(knoten.type(knoten.props)); return; }
  rendern(knoten.props.children);
}
function montieren(Komp, props) {
  effekte.length = 0;
  rendern(Komp(props));
  for (const fn of effekte.splice(0)) { const r = fn(); if (typeof r === "function") aufraeumen.push(r); }
}
function escape(taste = "Escape") {
  for (const ziel of [globalThis.window, globalThis.document]) {
    const e = new Event("keydown"); Object.defineProperty(e, "key", { value: taste });
    ziel.dispatchEvent(e);
  }
}

let altWindow, altDocument;
beforeEach(() => {
  altWindow = globalThis.window; altDocument = globalThis.document;
  globalThis.window = new EventTarget();
  globalThis.document = Object.assign(new EventTarget(), { getElementById: () => null });
  aufraeumen = [];
});
afterEach(() => { for (const f of aufraeumen) f(); globalThis.window = altWindow; globalThis.document = altDocument; });

function MitEscape({ onClose }) {
  useEffect(() => { const esc = (e) => { if (e.key === "Escape" || e.key === "Esc") onClose && onClose(); }; window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc); }, [onClose]);
  return null;
}

describe("P005-05 · Échap ferme aussi les formulaires C2 (Krank, Gespräch, Sonstige, Vorschuss)", () => {
  it("témoin (vert) : le moteur voit la fermeture d'un composant qui écoute Échap (règle d'AntragModal)", () => {
    const onClose = vi.fn();
    montieren(MitEscape, { onClose });
    escape();
    expect(onClose).toHaveBeenCalled();
  });
  for (const typ of ["krank", "gespraech", "sonstige", "vorschuss"]) {
    it(`${typ} : Échap appelle onClose ; une autre touche non`, () => {
      const onClose = vi.fn();
      montieren(MaC2Antrag, { typ, onClose, onSubmit: () => {} });
      escape("Enter");
      expect(onClose).not.toHaveBeenCalled();
      escape();
      expect(onClose).toHaveBeenCalled();
    });
  }
  it("la feuille « Anträge & Belege » se ferme aussi à Échap", () => {
    const onClose = vi.fn();
    montieren(MaC2EinreichenBlatt, { onClose, onWahl: () => {} });
    escape();
    expect(onClose).toHaveBeenCalled();
  });
  it("démontée, la feuille n'écoute plus Échap (pas de fuite d'écouteur)", () => {
    const onClose = vi.fn();
    montieren(MaC2Antrag, { typ: "krank", onClose, onSubmit: () => {} });
    for (const f of aufraeumen.splice(0)) f();
    escape();
    expect(onClose).not.toHaveBeenCalled();
  });
});
