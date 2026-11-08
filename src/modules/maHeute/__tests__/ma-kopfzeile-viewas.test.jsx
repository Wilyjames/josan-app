// 08.11.2026 · lot kopfzeile-viewas : en vue empruntée, aucune lecture de
// nicht_stoeren_lesen et pas de 🌙 ; hors vue empruntée, lecture et affichage.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import KopfZeile from "../components/KopfZeile.jsx";
import { kopfNichtStoerenLaden, kopfNichtStoerenSichtbar } from "../kopfNichtStoeren.js";

const AN = { moeglich: true, an: true };

describe("KopfZeile · viewAs", () => {
  it("viewAs : 0 appel de lesen, rien d'affiché", async () => {
    const lesen = vi.fn(() => Promise.resolve(AN));
    const r = await kopfNichtStoerenLaden({ nurLesen: true, lesen });
    expect(lesen).toHaveBeenCalledTimes(0);
    expect(r).toBeNull();
    expect(kopfNichtStoerenSichtbar(AN, true)).toBe(false);
  });
  it("hors viewAs : 1 appel, 🌙 visible", async () => {
    const lesen = vi.fn(() => Promise.resolve(AN));
    const r = await kopfNichtStoerenLaden({ nurLesen: false, lesen });
    expect(lesen).toHaveBeenCalledTimes(1);
    expect(kopfNichtStoerenSichtbar(r, false)).toBe(true);
    expect(kopfNichtStoerenSichtbar({ moeglich: true, an: false }, false)).toBe(false);
  });
  it("le composant passe par la garde et accepte nurLesen", async () => {
    const src = (await import("node:fs")).readFileSync(new URL("../components/KopfZeile.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/kopfNichtStoerenLaden\(\{ nurLesen \}\)/);
    expect(src).not.toMatch(/\bnichtStoerenLesen\(\)/);
    expect(renderToStaticMarkup(<KopfZeile nurLesen jetzt={new Date(2026, 10, 9)} />)).not.toContain("🌙");
  });
  it("App.jsx transmet nurLesen à la KopfZeile (jeton A cbsy, L19795)", async () => {
    const app = (await import("node:fs")).readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect((app.match(/<MaCab\.KopfZeile nurLesen=\{nurLesen\}\/>/g) || []).length).toBe(1);
    expect(app).not.toMatch(/<MaCab\.KopfZeile\s*\/>/);
  });
});
