// ============================================================
//  AUD-D07-G2-008 (04.11.2026) — L'AUTEUR DU SCHWARZES BRETT, JAMAIS L'E-MAIL.
//   ① autorAnzeige : un nom reste ; une adresse devient le libellé du profil ;
//   ② les deux écrans (Dispo, MA) affichent par autorAnzeige (auteur et « geändert ») ;
//   ③ App.jsx n'écrit plus l'adresse comme nom du lecteur/auteur ;
//   ④ la modification garde le profil (geaendertVonRolle).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { autorAnzeige } from "../modules/anschlaege/autorAnzeige.js";

const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

describe("AUD-D07-G2-008 — auteur sans adresse", () => {
  it("① nom gardé, adresse → profil", () => {
    expect(autorAnzeige("Erika Muster", "einsatzleiter")).toBe("Erika Muster");
    expect(autorAnzeige("p-rolle-einsatzleiter@josan-test.invalid", "einsatzleiter")).toBe("Einsatzleitung");
    expect(autorAnzeige("x@y.invalid", null)).toBe("Disposition");
    expect(autorAnzeige("", "teamleiter")).toBe("");
  });
  it("② les écrans passent par autorAnzeige", () => {
    for (const f of ["modules/anschlaege/components/MaAnschlaege.jsx", "modules/anschlaege/components/SchwarzesBrett.jsx"]) {
      const s = lies(f);
      expect(s, f).not.toMatch(/\{a\.von\}/);
      expect(s, f).not.toContain('" · " + a.geaendertVon :');
      expect(s, f).toContain("autorAnzeige(a.von, a.vonRolle)");
    }
  });
  it("③ App.jsx : le nom du lecteur n'est jamais une adresse", () => {
    expect(lies("legacy/App.jsx")).toContain('name:(n&&!/\\S+@\\S+/.test(n)?n:"")||DROLE_LABEL[drole]||"Disposition",');
  });
  it("④ la modification garde le profil", () => {
    expect(lies("modules/anschlaege/repository.js")).toContain("geaendertVonRolle: vonRolle || null");
  });
});
