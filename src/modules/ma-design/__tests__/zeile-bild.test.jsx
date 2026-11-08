// ============================================================
//  08.11.2026 · MA-DESIGN (A 15:30Z, heute-nach / charte « icônes ») — chaque ligne de la liste à faire a l'icône de la
//  palette, jamais l'icône par défaut (« list ») par oubli. La Unterweisung de Team (id « team-unterweisung ») prenait
//  la liste au lieu de la toque de heute-nach.png.
//  Mutant tué : la règle remise à /^unterweisung/ → « team-unterweisung » retombe sur « list » (rouge).
// ============================================================
import { describe, it, expect } from "vitest";
import { zeileBild } from "../zeileBild.js";

describe("Heute · une icône dessinée par ligne", () => {
  it("toutes les lignes que aufgabenQuellen.js produit ont leur icône", () => {
    const ERWARTET = { unterschreiben: "pen", ln: "doc", bestaetigen: "plan", nachweise: "doc", "psa-s5": "tool", "praesenz-s5": "users",
      "einweisung-s5": "learn", unterweisung: "learn", "team-unterweisung": "learn", fg: "car", tankbeleg: "receipt", verfuegbarkeit: "inbox" };
    for (const [id, ic] of Object.entries(ERWARTET)) expect(zeileBild(id)[0], id).toBe(ic);
    expect(zeileBild("team-unterweisung")[1]).toBe("blue");
  });
});
