// A6 · 26.12.2026 — was gelöst und nachgelesen ist, lässt den berechneten Fall sofort neu rechnen.
import { describe, it, expect } from "vitest";
import { geloestHoeren, geloestSeit } from "../geloest.js";
const J = Date.parse("2026-12-26T14:00:00Z"), e = (id, min) => ({ id, am: new Date(J + min * 60000).toISOString() });
describe("geloestSeit", () => {
  it("nichts Neues : 0 ; neu gelöst : seine Uhrzeit ; nie in der Zukunft", () => {
    const f = geloestSeit([e("a", -60)]); expect(f([e("a", -60)], J)).toBe(0); expect(f([e("b", -1), e("a", -60)], J)).toBe(J - 60000); expect(f([e("b", -1), e("a", -60)], J)).toBe(0); expect(f([e("c", 5), e("b", -1), e("a", -60)], J)).toBe(J);
  });
  it("zurückgenommen oder wieder offen : jetzt ; ohne Konto oder Liste : nichts", () => { const f = geloestSeit([e("a", -60)]); expect(f([], J)).toBe(J); expect(geloestSeit(null)(null, J)).toBe(0); });
  it("weckt die Rechnung einmal je Lösung ; alte Einträge vom Server wecken nicht", () => {
    let l = [], h = null, n = 0, t = J, zu = false; const ab = geloestHoeren(() => { n += 1; }, { abonnieren: (f) => { h = f; return () => { zu = true; }; }, liste: () => l, jetzt: () => t });
    l = [e("alt", -300)]; h(); expect(n).toBe(0); t = J + 60000; l = [e("neu", 1), ...l]; h(); h(); expect(n).toBe(1); l = [e("alt", -300)]; h(); expect(n).toBe(2); ab(); expect(zu).toBe(true);
  });
});
