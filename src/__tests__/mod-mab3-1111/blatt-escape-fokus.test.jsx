// MOD-MAB3 10 (n° 13) · la feuille palette (Blatt) ne se fermait pas avec Échap, ne prenait pas le focus (le clavier restait sur la
// page derrière) et n'avait pas de nom accessible. Sans navigateur ici : la logique vit dans blattHilfe.js et se joue sur un faux DOM.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Blatt from "../../modules/maB3/Blatt.jsx";
import { blattEinrichten } from "../../modules/maB3/blattHilfe.js";

const welt = ({ fokusInnen = false } = {}) => {
  const horcher = {}; const log = [];
  const innen = { name: "feld" }, aussen = { name: "knopf", isConnected: true, focus: () => log.push("fokus:knopf") };
  const el = { attr: {}, setAttribute(k, v) { this.attr[k] = v; }, querySelector: (s) => (s === ".mx-sh-h b" ? { textContent: " Mein Kraftstoff-Konto " } : null),
    contains: (x) => x === innen, focus: () => log.push("fokus:blatt") };
  const doc = { activeElement: fokusInnen ? innen : aussen, addEventListener: (t, f) => { horcher[t] = f; }, removeEventListener: (t, f) => { if (horcher[t] === f) delete horcher[t]; } };
  return { el, doc, horcher, log };
};

describe("Blatt : Échap, Fokus, Name", () => {
  it("Markup : Dialog, modal, fokussierbar ; Schleier und Kinder bleiben", () => {
    const h = renderToStaticMarkup(<Blatt onClose={() => {}}><p>Inhalt</p></Blatt>);
    expect(h).toBe('<div class="mx-scrim on"></div><div class="mx-sheet on" role="dialog" aria-modal="true" tabindex="-1"><p>Inhalt</p></div>');
  });
  it("Escape schließt einmal ; andere Tasten und ein schon behandeltes Escape nicht", () => {
    const w = welt(); let n = 0; blattEinrichten(w.el, w.doc, () => { n++; });
    w.horcher.keydown({ key: "a" }); expect(n).toBe(0);
    w.horcher.keydown({ key: "Escape", defaultPrevented: true }); expect(n).toBe(0);   // z. B. die Datei-Vorschau über der Feuille
    w.horcher.keydown({ key: "Escape", stopPropagation() {} }); expect(n).toBe(1);
  });
  it("beim Öffnen : Name aus dem Kopf, Fokus auf die Feuille ; beim Schließen : Horcher weg, Fokus zurück zum Auslöser", () => {
    const w = welt(); const ab = blattEinrichten(w.el, w.doc, () => {});
    expect(w.el.attr["aria-label"]).toBe("Mein Kraftstoff-Konto");
    expect(w.log).toEqual(["fokus:blatt"]);
    ab();
    expect(w.horcher.keydown).toBeUndefined();
    expect(w.log).toEqual(["fokus:blatt", "fokus:knopf"]);
  });
  it("ein Feld der Feuille hat den Fokus schon (autoFocus der Teilannahme) : er bleibt dort", () => {
    const w = welt({ fokusInnen: true }); blattEinrichten(w.el, w.doc, () => {});
    expect(w.log).toEqual([]);
  });
  it("ohne DOM (Server) : nichts, kein Wurf", () => { expect(() => blattEinrichten(null, null, () => {})()).not.toThrow(); });
});
