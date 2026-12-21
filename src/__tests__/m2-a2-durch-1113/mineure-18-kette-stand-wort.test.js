// M2.a2-durch (13.11) — FAUTE-A2-partiels-18 (mineure) : la pastille de l'en-tête
// de la chaîne montrait « vorbereitet », « teilweise » ou « abgebrochen » en code
// brut, et une chaîne interrompue était orange au lieu de rouge.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { KETTE_STAND_WORT } from "../../modules/ketten/wortlaut.js";

describe("FAUTE-A2-partiels-18 · le mot et la couleur de la chaîne", () => {
  it("chaque état de la chaîne (kette.js) a son mot", () => {
    const K = readFileSync(new URL("../../lib/ketten/kette.js", import.meta.url), "utf8");
    for (const st of ["vorbereitet", "teilweise", "erledigt", "abgebrochen"]) {
      expect(K).toContain(`"${st}"`);
      expect(KETTE_STAND_WORT[st], st).toBeTruthy();
    }
    expect(KETTE_STAND_WORT.teilweise).not.toBe("teilweise");
  });
  it("l'en-tête lit le mot de la chaîne, et « abgebrochen » est rouge", () => {
    const J = readFileSync(new URL("../../modules/ketten/components/ErsatzVorbereiten.jsx", import.meta.url), "utf8");
    expect(J).toContain('(zaehler.fehlgeschlagen.anzahl || zaehler.stand === "abgebrochen") ? "rot"');
    expect(J).toContain("tt(KETTE_STAND_WORT[zaehler.stand] ||");
  });
});
