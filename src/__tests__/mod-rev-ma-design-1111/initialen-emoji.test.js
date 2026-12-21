// ============================================================
//  11.11.2026 · REVUE MA-DESIGN (R5) — les initiales des avatars (Heute : kopfLogik.initialen ; Plan : kuerzel).
//  Un nom dont un mot commence par un émoji ou un caractère hors du plan de base (« 🦊 Fuchs », « 𝐀nna Berg ») était
//  coupé au milieu de sa paire UTF-16 : l'avatar montrait un demi-caractère (« \uD83E »). Attendu : le caractère entier.
// ============================================================
import { describe, it, expect } from "vitest";
import { initialen } from "../../modules/ma-design/kopfLogik.js";
import { kuerzel } from "../../modules/maDesign2/plan/Plan.jsx";

const ganz = (s) => [...s].every((c) => !/^[\uD800-\uDFFF]$/.test(c));

describe("revue 11.11 · initiales : jamais un demi-caractère", () => {
  it("Heute (initialen)", () => {
    expect(initialen("🦊 Fuchs")).toBe("🦊F");
    expect(initialen("Anna 🦊")).toBe("A🦊");
    expect(ganz(initialen("𝐀nna Berg"))).toBe(true);
    expect(initialen("Arvid Brachfeld")).toBe("AB");
    expect(initialen("MA-13")).toBe("13");
    expect(initialen("")).toBe("");
  });
  it("Plan (kuerzel)", () => {
    expect(kuerzel("🦊 Fuchs")).toBe("🦊F");
    expect(ganz(kuerzel("𝐀nna Berg"))).toBe(true);
    expect(kuerzel("Arvid Brachfeld")).toBe("AB");
    expect(kuerzel("MA-14")).toBe("14");
    expect(kuerzel("")).toBe("?");
  });
});
