// S1, 25.12.2026 — « Urlaub 3. bis 7. März, ne warte, 4. bis 8. » : beide Tage sind neu, der Monat bleibt.
import { test, expect } from "vitest";
test("wer sich bei zwei Tagen verbessert, meint beide neuen Tage", async () => {
  const { selbstKorrektur } = await import("../../modules/assistent/voll1224/selbstKorrektur.js");
  expect(selbstKorrektur("urlaub 3. bis 7. märz, ne warte, 4. bis 8.")).toBe("urlaub 4. bis 8. märz");
  expect(selbstKorrektur("urlaub vom 3.3. bis 7.3., nein, 4.3. bis 8.3.")).toBe("urlaub vom 4.3. bis 8.3.");
  expect(selbstKorrektur("arbeit von 7 bis 15 uhr, nein 8 bis 16 uhr")).not.toContain("..");
  expect(selbstKorrektur("urlaub am 12. januar, ne wart, am 13.")).toBe("urlaub am 13. januar");
});
