// KOMM-DESIGN-9 · verdict 76dedf795d, MJ-B5a/b : l'appui long (langDruck) et le câblage du menu de la bulle dans KommTeam.jsx.
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { langDruck, LANGDRUCK_MS } from "../komm/langDruck.js";

const el = {};
const ev = (o) => ({ currentTarget: el, clientX: 10, clientY: 10, preventDefault: vi.fn(), stopPropagation: vi.fn(), ...o });
afterEach(() => { vi.useRealTimers(); });

describe("MJ-B5a · appui long", () => {
  it("toucher : ≥ 450 ms ouvre le menu, et le clic qui suit ne déclenche rien", () => {
    vi.useFakeTimers(); const f = vi.fn(); const h = langDruck(f);
    h.onPointerDown(ev({ pointerType: "touch" }));
    vi.advanceTimersByTime(LANGDRUCK_MS - 1); expect(f).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1); expect(f).toHaveBeenCalledTimes(1);
    h.onPointerUp(ev({ pointerType: "touch" }));
    const k = ev({}); h.onClickCapture(k); expect(k.preventDefault).toHaveBeenCalled(); expect(k.stopPropagation).toHaveBeenCalled();
    expect(LANGDRUCK_MS).toBeGreaterThanOrEqual(400); expect(LANGDRUCK_MS).toBeLessThanOrEqual(500);
  });
  it("appui court, glissé (défilement) ou souris : rien", () => {
    vi.useFakeTimers(); const f = vi.fn(); const h = langDruck(f);
    h.onPointerDown(ev({ pointerType: "touch" })); vi.advanceTimersByTime(100); h.onPointerUp(ev({ pointerType: "touch" })); vi.advanceTimersByTime(1000);
    h.onPointerDown(ev({ pointerType: "touch" })); h.onPointerMove(ev({ clientX: 40, clientY: 10 })); vi.advanceTimersByTime(1000);
    h.onPointerDown(ev({ pointerType: "mouse" })); vi.advanceTimersByTime(1000);
    expect(f).not.toHaveBeenCalled();
    const k = ev({}); h.onClickCapture(k); expect(k.preventDefault).not.toHaveBeenCalled();
  });
});

describe("câblage (jetons A 12:28Z, KommTeam.jsx sur place)", () => {
  const src = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
  it("la bulle porte l'appui long, le menu passe par BlasenMenue (replacé, Échap)", () => {
    expect(src).toMatch(/data-m=\{m\.id\} \{\.\.\.langDruck\(onReaktMenu\)\}>/);
    expect(src).toMatch(/<BlasenMenue onZu=\{onReaktMenu\}>/);
    expect(src).not.toMatch(/<div className="menu km-menu" role="menu">/);
  });
  it("Postfach reçoit nurLesen / toast (B4 : ⋮ Aktionen hors Nur-Ansicht seulement)", () => {
    // KOMM-12 (09.11, le propriétaire « bien plus que Schulung ») : + écrire (fil MA dans Team), écrans de prod permis (allow)
    expect(src).toMatch(/<PostfachPanel .*nurLesen=\{!!nurLesen\} toast=\{toast\} onSchreiben=\{Array\.isArray\(msgs\) \? \(id\) => oeffnen\(maZeilenId\(id\)\) : null\} go=\{go\} ansichten=\{ansichten\} \/>/);
  });
  it("BlasenMenue : Échap ferme, le fil borne", () => {
    const b = readFileSync("src/modules/dispoteam/komm/BlasenMenue.jsx", "utf8");
    expect(b).toMatch(/e\.key !== "Escape"/);
    expect(b).toMatch(/closest\("\.msgs"\)/);
    const c = readFileSync("src/modules/dispoteam/komm/blasenMenue.css", "utf8");
    expect(c).toMatch(/@media \(hover:none\)\{\s*#komm-maquette\.teamapp \.m \.chev\{display:grid\}/);
  });
});
