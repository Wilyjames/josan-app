// revue 11.11 (F34) : berlinDatum lit une date allemande JJ.MM.AAAA comme jour.mois.
import { describe, it, expect } from "vitest";
import { berlinDatum, berlinZeit } from "../../lib/dates.js";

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
  // suite l-f19 : les formes que F34 laissait encore inversées.
  it("avec une heure, avec une année à deux chiffres : toujours jour.mois", () => {
    expect(berlinDatum("05.10.2026 14:30")).toBe("05.10.2026");
    expect(berlinDatum("5.10.26")).toBe("05.10.2026");
    expect(berlinDatum("13.10.2026, 07:05 Uhr")).toBe("13.10.2026");
    expect(berlinDatum("05.10.2026 25:00")).toBe("—");
    expect(berlinDatum("29.02.2028")).toBe("29.02.2028");
    expect(berlinDatum("29.02.2027")).toBe("—");
  });
  it("berlinZeit lit aussi l'allemand, et n'invente pas d'heure à un jour écrit seul", () => {
    expect(berlinZeit("05.10.2026 14:30")).toBe("05.10.2026, 14:30");
    expect(berlinZeit("13.10.2026")).toBe("13.10.2026");
    expect(berlinZeit("2026-10-05")).toBe("05.10.2026");
    expect(berlinZeit("2026-10-05T12:30:00Z")).toBe("05.10.2026, 14:30");
    expect(berlinZeit("2026-12-31T23:30:00Z")).toBe("01.01.2027, 00:30");
    expect(berlinZeit("31.02.2026 08:00")).toBe("—");
    expect(berlinZeit(null)).toBe("—");
  });
});
