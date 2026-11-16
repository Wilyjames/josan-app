// 11.11.2026 · audit du domaine « suche » — le filtre d'une liste et la cible :
// « × » rend la main au champ, Échap vide sans fermer ce qui entoure, une ligne
// visée deux fois garde sa marque toute la durée de la seconde visée.
import { describe, it, expect, vi, afterEach } from "vitest";
import FilterSuche from "../FilterSuche.jsx";
import { zielAnwenden } from "../ziel.js";

// Pas de DOM dans le dépôt : <FilterSuche> n'a pas de hook, on lit son arbre et on joue ses gestes.
const teile = (props) => {
  const baum = FilterSuche(props);
  const kinder = [].concat(baum.props.children).filter(Boolean);
  return { feld: kinder.find((k) => k.type === "input"), leeren: kinder.find((k) => k.type === "button") };
};

describe("mod-suche-1111 · <FilterSuche>", () => {
  it("F1 · « × » vide le filtre ET rend le focus au champ (on continue à taper)", () => {
    const gesetzt = []; let fokus = 0;
    const feldDom = { focus: () => { fokus++; } };
    const knopfDom = { parentNode: { querySelector: (s) => (s === "input" ? feldDom : null) } };
    teile({ wert: "abc", setzen: (v) => gesetzt.push(v) }).leeren.props.onClick({ currentTarget: knopfDom });
    expect(gesetzt).toEqual([""]);
    expect(fokus).toBe(1);
  });
  it("F2 · Échap sur un filtre rempli le vide et ne remonte pas (ce qui l'entoure reste ouvert)", () => {
    const gesetzt = []; const e = { key: "Escape", verhindert: 0, gestoppt: 0, preventDefault() { this.verhindert++; }, stopPropagation() { this.gestoppt++; } };
    teile({ wert: "abc", setzen: (v) => gesetzt.push(v) }).feld.props.onKeyDown(e);
    expect(gesetzt).toEqual([""]);
    expect(e.verhindert).toBe(1);
    expect(e.gestoppt).toBe(1);
  });
  it("F2 · Échap sur un filtre vide reste à l'écran qui l'entoure", () => {
    const gesetzt = []; const e = { key: "Escape", gestoppt: 0, preventDefault() {}, stopPropagation() { this.gestoppt++; } };
    teile({ wert: "", setzen: (v) => gesetzt.push(v) }).feld.props.onKeyDown(e);
    expect(gesetzt).toEqual([]);
    expect(e.gestoppt).toBe(0);
  });
});

describe("mod-suche-1111 · ziel", () => {
  afterEach(() => { vi.useRealTimers(); });
  it("Z1 · une ligne visée une seconde fois garde sa marque toute la durée de la seconde visée", () => {
    vi.useFakeTimers();
    const at = { "data-such-key": "kosten:kp-5" };
    const zeile = { tagName: "TR", getAttribute: (n) => (n in at ? at[n] : null), setAttribute: (n, v) => { at[n] = String(v); },
      hasAttribute: (n) => n in at, removeAttribute: (n) => { delete at[n]; }, focus() {}, scrollIntoView() {}, closest: () => null };
    const doc = { querySelector: () => zeile };
    zielAnwenden(doc, "kosten:kp-5", { markeMs: 1000 });
    vi.advanceTimersByTime(800);
    zielAnwenden(doc, "kosten:kp-5", { markeMs: 1000 });   // même ligne, 0,8 s plus tard
    vi.advanceTimersByTime(300);                            // 1,1 s : la première minuterie est échue
    expect(zeile.getAttribute("data-suchziel")).toBe("an");
    vi.advanceTimersByTime(800);                            // 1,9 s : la seconde aussi
    expect(zeile.getAttribute("data-suchziel")).toBeNull();
  });
});
