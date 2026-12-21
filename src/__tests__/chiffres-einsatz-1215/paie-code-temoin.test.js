// C23 (17.12.2026) — TÉMOIN de la garde ⑤ resserrée (chiffres-einsatz-1215, _paieCode.js) : un fichier lohn* du code la
// fait rougir ; la dissection de B (docs, bancs hors src) non.
import { describe, it, expect } from "vitest";
import { istPaieCode } from "./_paieCode.js";

describe("chiffres-einsatz ⑤ témoin — la paie du code", () => {
  it("rouge : un fichier de paie de src/, supabase/ ou scripts/", () => {
    for (const f of ["src/lib/lohn.js", "src/lib/lohnsaetze.js", "src/modules/lohn/components/X.jsx", "supabase/migrations/20990101000000_lohn_x.sql", "scripts/v10/schirm/proben/lohn-y.mjs", "src/modules/x/LohnBlatt.jsx", "src/modules/planspiel1215/lesen/innen/signalOhneAblaufLohn.js"])
      expect(istPaieCode(f), f).toBe(true);
  });
  it("vert : la dissection, les docs, un fichier sans « lohn »", () => {
    for (const f of ["docs/ablaeufe-1216/dissection/lohn/DL.md", "docs/stand-1216/D-LOHN.md", "tests/ablaeufe-1216/dlohn-banc.test.mjs", "src/lib/storage.js", "supabase/migrations/20990101000000_x.sql", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"])
      expect(istPaieCode(f), f).toBe(false);
  });
});
