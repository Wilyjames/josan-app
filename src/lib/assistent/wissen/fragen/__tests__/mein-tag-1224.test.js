// Z0 (24.12.2026, A6) — « Was habe ich heute gemacht? » : die eigenen Einträge, nicht die offenen Aufgaben. Alles erfunden, heute ist der 16.12.2026.
import { describe, it, expect } from "vitest";
import { frag, mit, id, text } from "./hilfe-neu-1224.js";
describe("dok-f8", () => {
  it("heute, gestern, die Woche", () => {
    const e = frag("einsatzleiter", "Was habe ich heute gemacht?"); expect(id(e)).toBe("dok-f8"); expect(e.antwort.kopf).toMatch(/: Du hast 2 Änderungen gemacht\.$/); expect(text(e)).toContain("KW51"); expect(text(e)).not.toContain("x-77_ab");
    expect(frag("fuhrpark", "Was habe ich gestern geändert?").antwort.kopf).toContain("1 Änderung"); expect(frag("chefin", "Was habe ich diese Woche alles gemacht?").antwort.kopf).toContain("3 Änderungen");
  });
  it("nichts, nicht gelesen, Konto ohne Namen : gesagt, nie eine falsche 0", () => {
    expect(frag("qm", "Was habe ich heute gemacht?", mit("meinVerlauf", { liste: [] })).antwort.kopf).toContain("Von dir steht nichts im Verlauf"); expect(frag("qm", "Was habe ich heute gemacht?", mit("meinVerlauf", null)).antwort.kopf).toContain("nicht gelesen");
    const e = frag("qm", "Was habe ich heute gemacht?", mit("meinVerlauf", { ohneNamen: true, liste: [] })); expect(e.antwort.kopf).toContain("keinen eigenen Namen"); expect(e.antwort.gemessen).toBe(false);
  });
});
