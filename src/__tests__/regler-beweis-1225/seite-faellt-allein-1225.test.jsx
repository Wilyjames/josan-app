// Z3 · 25.12.2026 — une page qui tombe ne prend plus toute l'app : « Kein Stundensatz » → Stundenlöhne, une personne sans nom, et il ne restait que l'image de départ.
import { describe, it, expect, vi } from "vitest"; import React from "react"; import { renderToStaticMarkup } from "react-dom/server"; import fs from "node:fs"; import { faul } from "../../components/FaulerBildschirm.jsx";
const G = faul.Grenze, stehen = (ort, fehler = null) => { const g = new G({ ort, children: "Seite " + ort }); g.setState = (x) => { g.state = { ...g.state, ...x }; }; if (fehler) g.setState(G.getDerivedStateFromError(fehler)); return g; };
const text = (g) => renderToStaticMarkup(React.createElement(React.Fragment, null, g.render()));
describe("une page tombe seule", () => {
  it("la page le dit en allemand, la page suivante s'ouvre, la même page garde son message", () => { vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(text(stehen("lohn"))).toBe("Seite lohn"); const g = stehen("loehne", new TypeError("Cannot read properties of undefined (reading 'toLowerCase')"));
    expect(text(g)).toContain("Dieser Bereich konnte nicht geladen werden."); expect(text(g)).not.toContain("toLowerCase");
    g.componentDidUpdate({ ort: "loehne" }); expect(g.state.fehler).not.toBeNull(); g.componentDidUpdate({ ort: "lohn" }); expect(g.state.fehler).toBeNull(); vi.restoreAllMocks(); });
  it("App.jsx : la page montrée est dedans, le filtre des Stundenlöhne supporte un nom absent", () => { const s = fs.readFileSync("src/legacy/App.jsx", "utf8"), a = s.indexOf("<faul.Grenze ort={view}>"), z = s.indexOf("</faul.Grenze>");
    expect(a).toBeGreaterThan(s.indexOf('<main className="main">')); expect(s.indexOf('{view==="loehne"&&')).toBeGreaterThan(a); expect(s.indexOf('{view==="loehne"&&')).toBeLessThan(z); expect(z).toBeLessThan(s.indexOf("</main>")); expect(s).not.toContain("m.name.toLowerCase().includes(q.toLowerCase())"); });
});
