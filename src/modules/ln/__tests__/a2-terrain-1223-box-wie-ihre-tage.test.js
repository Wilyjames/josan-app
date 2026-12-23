// A2-TERRAIN · lot 22 (23.12.2026) — les jours disaient « ✓ » et la carte « ohne LN » : la Baustelle dit maintenant comme ses jours. Données inventées.
import { describe, it, expect } from "vitest";
import { lnBaustellenboxen, boxKey } from "../management.js";
import { lnKey } from "../logic.js";
const TAG = "14.12-20.12.26", tag = (x = {}) => ({ uhrzeit: "07:00-15:00", kunde: "Kunde Eins", anr: "A-1", status: "Bestätigt", rows: [{ n: "Enno Sandmark", f: "200 SAKRA" }], ...x });
const woche = (x) => ({ tag: TAG, monday: "14.12.2026", blocks: [{ titles: Array(7).fill("Musterstadt Gbf"), days: [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 3 ? tag(x && x[d]) : {})) }] });
const rec = (st, ts = "2026-12-20T10:00:00Z") => ({ st, fileId: "f1", ts });
const box = (staende, extra = {}, x) => lnBaustellenboxen(woche(x), { ...Object.fromEntries(staende.map((s, d) => [lnKey(TAG, 0, d), s]).filter(([, s]) => s)), ...extra })[0];
describe("LN : die Karte einer Baustelle sagt dasselbe wie ihre Tage", () => {
  it("alle Tage angenommen → kein LN fehlt", () => { const b = box([rec("geprueft"), rec("geprueft"), rec("geprueft")]); expect(b.anzahlTage).toBe(3); expect([b.lnStatus, b.needsLn]).toEqual(["akzeptiert", false]); });
  it("ein Tag fehlt, ist eingereicht oder abgelehnt → der LN fehlt weiter", () => {
    expect(box([rec("geprueft"), rec("geprueft"), null]).needsLn).toBe(true);
    expect(box([rec("geprueft"), rec("geprueft"), rec("hochgeladen")]).lnStatus).toBe("eingereicht");
    expect(box([rec("geprueft"), rec("geprueft"), rec("abgelehnt")]).lnStatus).toBe("abgelehnt");
  });
  it("ein stornierter Tag braucht keinen LN", () => { expect(box([rec("geprueft"), rec("geprueft"), null], {}, { 2: { status: "Storniert" } }).needsLn).toBe(false); });
  it("nichts eingereicht → fehlt", () => { expect(box([], { [boxKey(TAG, 0)]: null }).lnStatus).toBe("angefordert"); });
});
