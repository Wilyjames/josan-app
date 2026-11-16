// 09.11.2026 · SUCHE-MODULE — banc de la cible générique (ziel.js) : une cible, une fois, au bon écran, fraîche ; la ligne marquée.
import { describe, it, expect } from "vitest";
import { zielSetzen, zielNehmen, zielAnwenden, ZIEL_FRIST_MS } from "../ziel.js";

describe("SUCHE-MODULE · ziel", () => {
  it("se prend une seule fois, et seulement par l'un des écrans nommés", () => {
    zielSetzen("kosten", "kosten:kp-5", { personId: null }, 1000);
    expect(zielNehmen(["dokumente", "schulungen"], 1100)).toBeNull();
    const z = zielNehmen(["dokumente", "kosten"], 1100);
    expect(z).toMatchObject({ view: "kosten", schluessel: "kosten:kp-5" });
    expect(zielNehmen("kosten", 1200)).toBeNull();
  });
  it("une cible trop vieille ne se prend plus", () => {
    zielSetzen("dokumente", "dokument:md-1", { personId: "p" }, 0);
    expect(zielNehmen("dokumente", ZIEL_FRIST_MS + 1)).toBeNull();
  });
  // Pas de DOM dans le dépôt (ni jsdom ni happy-dom) : un faux élément, juste ce que zielAnwenden touche.
  const el = (tag, key, zeile = null) => { const at = { "data-such-key": key }; const e = { tagName: tag, fokus: 0,
    getAttribute: (n) => (n in at ? at[n] : null), setAttribute: (n, v) => { at[n] = String(v); }, hasAttribute: (n) => n in at,
    removeAttribute: (n) => { delete at[n]; }, focus() { e.fokus++; }, scrollIntoView() {}, closest: (s) => (s === "tr" ? zeile : null) }; return e; };
  const doc = (liste) => ({ querySelector: (sel) => liste.find((e) => sel === `[data-such-key="${e.getAttribute("data-such-key")}"]`) || null });
  it("se pose sur la ligne de la clé, et la marque", () => {
    const a = el("TR", "kosten:kp-4"); const b = el("TR", "kosten:kp-5");
    const r = zielAnwenden(doc([a, b]), "kosten:kp-5", { markeMs: 10 });
    expect(r).toBe(b);
    expect(b.getAttribute("data-suchziel")).toBe("an");
    expect(b.fokus).toBe(1);
    expect(a.getAttribute("data-suchziel")).toBeNull();
    expect(zielAnwenden(doc([a, b]), "kosten:kp-9")).toBeNull();
  });
  it("une clé posée sur une cellule marque sa ligne", () => {
    const zeile = el("TR", null); const zelle = el("TD", "kosten:kp-7", zeile);
    expect(zielAnwenden(doc([zelle]), "kosten:kp-7", { markeMs: 10 })).toBe(zeile);
    expect(zeile.getAttribute("data-suchziel")).toBe("an");
  });
});
