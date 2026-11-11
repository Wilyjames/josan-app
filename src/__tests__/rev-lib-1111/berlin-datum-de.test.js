// revue 11.11 (F34) : berlinDatum lit une date allemande JJ.MM.AAAA comme jour.mois.
import { describe, it, expect } from "vitest";
import { berlinDatum } from "../../lib/dates.js";

describe("berlinDatum · texte allemand", () => {
  it("« 05.10.2026 » reste le 5 octobre, « 13.10.2026 » n'est pas « — »", () => {
    expect(berlinDatum("05.10.2026")).toBe("05.10.2026");
    expect(berlinDatum("13.10.2026")).toBe("13.10.2026");
    expect(berlinDatum("5.1.2026")).toBe("05.01.2026");
  });
  it("une date impossible reste « — », l'ISO ne change pas", () => {
    expect(berlinDatum("31.02.2026")).toBe("—");
    expect(berlinDatum("2026-10-05")).toBe("05.10.2026");
    expect(berlinDatum(null)).toBe("—");
  });
});
