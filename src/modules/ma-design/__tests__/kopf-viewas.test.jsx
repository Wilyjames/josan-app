// ============================================================
//  08.11.2026 · MA-DESIGN — C.rel-k4 M1 : sous viewAs (nurLesen), l'en-tête palette ne lit PAS « Nicht stören »
//  (réglage de l'appareil qui regarde) et n'en affiche rien.
//  Mutant tué : retirer `nurLesen` de la garde de nichtStoerenAbfrage (ou de l'effet) fait tomber ① et ③.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { nichtStoerenAbfrage } from "../kopfLogik.js";
import MaKopfTor from "../MaKopfTor.jsx";

describe("MA-DESIGN · en-tête sous viewAs", () => {
  it("① nurLesen : aucune lecture", () => {
    const lesen = vi.fn(() => Promise.resolve({ moeglich: true, an: true }));
    expect(nichtStoerenAbfrage({ nurLesen: true, lesen })).toBeNull();
    expect(nichtStoerenAbfrage({ alt: true, lesen })).toBeNull();
    expect(lesen).not.toHaveBeenCalled();
  });
  it("② le MA lui-même : une lecture", () => {
    const lesen = vi.fn(() => Promise.resolve(null));
    expect(nichtStoerenAbfrage({ lesen })).toBeInstanceOf(Promise);
    expect(lesen).toHaveBeenCalledTimes(1);
  });
  it("③ l'effet passe par la garde, avec nurLesen ; la cloche palette (écriture) aussi", () => {
    const src = readFileSync(new URL("../MaKopfTor.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/nichtStoerenAbfrage\(\{ alt, nurLesen, lesen: nichtStoerenPaletteLeser\(nichtStoerenLesen, frei\) \}\)/);
    expect(src).not.toMatch(/[^:] nichtStoerenLesen\(\)/);
    expect(src).toMatch(/if \(alt \|\| nurLesen \|\| !werId\) return undefined;/);
  });
  it("④ App passe nurLesen à l'en-tête", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toMatch(/<MaHeuteTor\.Kopf [^>]*nurLesen=\{nurLesen\}/);
  });
  it("⑤ rendu sous nurLesen : pas de « Nicht stören »", () => {
    const alt = <header className="mahead"><div className="mahead-r" /></header>;
    expect(renderToStaticMarkup(<MaKopfTor altEl={alt} name="MA-13" nurLesen alt={false} />)).not.toContain("ma-kopf-nicht-stoeren");
  });
});
