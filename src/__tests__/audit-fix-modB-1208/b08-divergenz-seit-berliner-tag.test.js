// ============================================================
//  AUDIT-FIX modB 08.12.2026 · B08 — DIAGNOSE ⑫ : « OFFEN SEIT » WAR DER
//  UTC-TAG.
//  `divergenzFuerDiagnose` schnitt `gesetzt_am` (timestamptz, UTC) auf zehn
//  Zeichen : eine Marke, die um 00:30 Berliner Zeit gesetzt wurde
//  (23:30Z am Vortag), stand « seit » dem VORTAG. Der Tag ist der Berliner
//  Tag (lib/dates.js berlinTag).
//  ROT auf c7856fce90 (unter jeder Zeitzone : es ist eine Zeichenkette).
// ============================================================
import { describe, it, expect } from "vitest";
import { divergenzFuerDiagnose } from "../../modules/diagnose/sammler.js";

describe("B08 · der Tag der Divergenzmarke ist der Berliner Tag", () => {
  it("23:30Z am 07.12. → seit 2026-12-08 (Berlin 00:30)", () => {
    const d = divergenzFuerDiagnose([{ gesetzt_am: "2026-12-07T23:30:00+00:00", geste: "werksreset", aufgehoben_am: null }]);
    expect(d.seit).toBe("2026-12-08");
  });
  it("Mittag bleibt derselbe Tag ; ein reiner Tag bleibt ; Unlesbares bleibt leer", () => {
    expect(divergenzFuerDiagnose([{ gesetzt_am: "2026-07-01T10:00:00Z" }]).seit).toBe("2026-07-01");
    expect(divergenzFuerDiagnose([{ gesetzt_am: "2026-07-01" }]).seit).toBe("2026-07-01");
    expect(divergenzFuerDiagnose([{ gesetzt_am: "" }]).seit).toBe("");
  });
});
