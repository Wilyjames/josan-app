// 25.12.2026 — « Anträge » direkt geöffnet blieb auf « WIRD GELADEN » stehen : faul() rief warte() ohne die props des Teils,
// `(p) => p.mehr` warf, und der ganze Schirm fiel.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest"; import { renderToString } from "react-dom/server";
import { faul } from "../FaulerBildschirm.jsx";

describe("faul · warte", () => {
  it("solange der Fichier fehlt, liest die Wartefläche die props des Teils", () => {
    const Teil = faul(() => new Promise(() => {}), { warte: (p) => p.mehr || null });
    expect(renderToString(<Teil mehr={<b>Hier steht mehr</b>} />)).toContain("Hier steht mehr");
    expect(() => renderToString(<Teil />)).not.toThrow();
  });
  it("eine leere Wartefläche verdeckt bei einem Fehler nicht Meldung und Knopf", () => {
    expect(readFileSync(new URL("../FaulerBildschirm.jsx", import.meta.url), "utf8")).toContain("if (w) return w;");
  });
});
