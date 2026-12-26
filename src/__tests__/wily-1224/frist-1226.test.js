// Z0 26.12.2026 : « Frist … bis Donnerstag », gesagt an einem Donnerstag, meint den nächsten. Alle Namen erfunden.
import { describe, it, expect, beforeAll, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import { laden, firmaSetzen, KARTE, lies } from "./_lies1225.js"; import { fristTag } from "../../modules/assistent/voll1224/qmRegister.js"; import { werteImSatz } from "../../modules/assistent/voll1224/werteImSatz1225.js";
const DO = new Date("2026-12-24T09:00:00+01:00"), bis = (s) => werteImSatz(s, { jetzt: DO }).bisTag;
it("nur bei einer Frist, und nur wenn der Tag heute heißt", () => {
  for (const s of ["Die Frist beim Mangel in Testdorf bitte um drei Tage verlängern, bis Donnerstag.", "Verlängere die Mängelfrist bis Donnerstag", "gib denen mehr Zeit bis Donnerstag"]) expect(bis(s), s).toBe("31.12.2026");
  expect(bis("Frist verlängern bis Montag")).toBe("28.12.2026"); expect(bis("Frist verlängern bis heute")).toBe("24.12.2026"); expect(bis("Frist verlängern bis zum 24.12.2026")).toBe("24.12.2026"); expect(bis("Das muss bis Donnerstag fertig sein")).toBe("24.12.2026");
});
it("die Karte der Maßnahme liest denselben Tag", () => expect(["Donnerstag", "donnerstag", "Freitag", "heute", "24.12.2026", "Mittwoch"].map((w) => fristTag(w, DO))).toEqual(["2026-12-31", "2026-12-31", "2026-12-25", "2026-12-24", "2026-12-24", "2026-12-30"]));
describe.each([["aus", false], ["an", true]])("die ganze Antwort, Leser vor der Regel %s", (_, an) => {
  const K = { ...KARTE, "josan:wissen_voll_1213": "an", "josan:wily_trainiert_1225": "an", ...(an ? { "josan:wily_leser_vorn_1226": "an" } : {}) }; beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); firmaSetzen(); await laden(); }, 60000); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
  it.each(["Die Frist beim Mangel in Testdorf bitte um drei Tage verlängern, bis Donnerstag.", "Frist vom Mangel in Testdorf verlängern bis Donnerstag"])("%s", (s) => { const r = lies(s, "qm"), t = [r.ziel, r.satz, r.text, ...(r.knoepfe || [])].join(" | "); expect(t).toMatch(/bis 31\.12\.2026/u); expect(t).not.toMatch(/24\.12\.2026/u); });
});
