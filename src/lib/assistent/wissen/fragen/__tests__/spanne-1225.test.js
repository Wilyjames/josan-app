import { it, expect } from "vitest"; import { ganzeMonate } from "../index.js";
it("eine Spanne aus ganzen Monaten wird gesagt, wie die Statistik sie liest ; andere Tage nie auf ein Jahr gedehnt", () => {
  const g = (t) => ganzeMonate(t, "2026-12-24");
  expect(g("Stunden je Baustelle vom 01.07. bis 30.09.2026.")).toBe("Stunden je Baustelle von Juli bis September 2026."); expect(g("Umsatz vom 01.11. bis 30.11.2026")).toBe("Umsatz im November 2026"); expect(g("Umsatz (01.01. bis 24.12.2026)")).toBe("Umsatz (im Jahr 2026)");
  expect(g("Stunden vom 01.12. bis 24.12.2026")).toBe("Stunden im Dezember 2026"); expect(g("Stunden vom 03.07. bis 09.09.2026")).toBe(""); expect(g("Umsatz im November")).toBe(null);
});
