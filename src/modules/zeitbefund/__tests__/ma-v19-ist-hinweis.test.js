import { describe, it, expect } from "vitest";
import { maIstHinweise } from "../maIstHinweis.js";

describe("MA-App v19 · Hinweise unter « Zeiten erfassen »", () => {
  it("standard : 15 Min. et la règle de pause 5 / 9 / 10 Std.", () => {
    const [a, p] = maIstHinweise({});
    expect(a).toBe("Mehr als 15 Min. neben dem Plan: die Einsatzleitung prüft. Bis dahin zählt der Plan.");
    expect(p).toBe("Pausen laut Pausenregel (Stammdaten, einstellbar): ab 5 Std. → 30 Min., ab 9 Std. → 45 Min., ab 10 Std. → 60 Min.");
  });
  it("la tolérance et la règle se lisent à leur source, pas recopiées", () => {
    const [a, p] = maIstHinweise({ istToleranz: 10 }, [{ h: 6, min: 20 }, { h: 4, min: 10 }]);
    expect(a).toContain("Mehr als 10 Min.");
    expect(p).toContain("ab 4 Std. → 10 Min., ab 6 Std. → 20 Min.");
  });
  it("tolérance 0 : tout écart se voit (lohn.js:1001), la phrase ne dit pas « 0 Min. »", () => {
    expect(maIstHinweise({ istToleranz: 0 })[0]).toBe("Jede Abweichung vom Plan prüft die Einsatzleitung. Bis dahin zählt der Plan.");
  });
});
