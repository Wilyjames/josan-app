import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const MAIN = readFileSync(new URL("../../../main.jsx", import.meta.url), "utf8");

describe("mise a jour automatique de l'application", () => {
  it("recherche une nouvelle version au chargement puis chaque minute", () => {
    expect(MAIN).toContain("const reg = await navigator.serviceWorker.register");
    // rev-pwa PW1 (11.11.2026) : hors ligne, pruefen ne demande rien ; en ligne, c'est toujours reg.update().
    expect(MAIN).toMatch(/const pruefen = \(\) => [^\n]*reg\.update\(\)/);
    expect(MAIN).toContain("window.setInterval(pruefen, 60_000)");
  });

  it("recherche aussi immédiatement quand l'utilisateur revient dans l'application", () => {
    expect(MAIN).toContain('document.visibilityState === "visible"');
    expect(MAIN).toContain('document.addEventListener("visibilitychange", beiSichtbar)');
  });

  it("retire ses observateurs lorsque la page se ferme", () => {
    expect(MAIN).toContain("window.clearInterval(timer)");
    expect(MAIN).toContain('document.removeEventListener("visibilitychange", beiSichtbar)');
  });
});
