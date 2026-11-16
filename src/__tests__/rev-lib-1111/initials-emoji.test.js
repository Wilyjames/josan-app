// revue 11.11 : les initiales se prennent par caractère — un emoji ou une lettre hors BMP n'est pas coupé en deux.
import { describe, it, expect } from "vitest";
import { initials } from "../../lib/format.js";

describe("initials", () => {
  it("un emoji en tête reste entier", () => {
    expect(initials("😀 Max")).toBe("😀M");
    expect(initials("Max 😀")).toBe("M😀");
    expect(initials("😀 Max")).not.toMatch(/[\uD800-\uDFFF](?![\uDC00-\uDFFF])/u);
  });
  it("le cas courant ne change pas", () => {
    expect(initials("Ömer Çelik")).toBe("ÖÇ");
    expect(initials("anna maria muster")).toBe("AM");
    expect(initials("  ")).toBe("");
    expect(initials(null)).toBe("");
  });
});
