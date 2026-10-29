// ============================================================
//  29.10.2026 · Koordinator #36 6497736891 (Hinweis PRÜFER-5 6497775775) —
//  nachfuehren über MEHRERE Ketten (mehrere `wurzel` auf derselben AKTE) :
//  zuerst die Kette wie bisher (die der höchsten Fassung nach
//  versionsOrdnung), erst INNERHALB dieser Kette die « aktuelle » Fassung
//  (geltendeFassung, dieselbe Regel wie aktuelleVersion).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
const S = await import("../../storage.js");
S.setDemo(true);
const { neuesDokument, neueVersion, aktuelleVersion, Z_ARCHIVIERT } = await import("../objekt.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");

const nv = (d, id, jetzt, extra = {}) => ({ ...neueVersion(d, { id, jetzt }).dokument, ...extra });
const basis = { vorlage: "V-TEST", vorlageVersion: 1, akte: "A-1", baustelle: "K-1" };
// Kette A : a1 → a2 (lebend, spät erstellt). Kette C : c1 → c2 → c3 (c3 archiviert, höchste Nummer).
const a1 = neuesDokument({ ...basis, id: "dok-a1", jetzt: "2026-10-01T08:00:00.000Z" });
const a2 = nv(a1, "dok-a2", "2026-10-25T08:00:00.000Z");
const c1 = neuesDokument({ ...basis, id: "dok-c1", jetzt: "2026-10-02T08:00:00.000Z" });
const c2 = nv(c1, "dok-c2", "2026-10-03T08:00:00.000Z");
const c3 = nv(c2, "dok-c3", "2026-10-04T08:00:00.000Z");
const auftrag = (id) => ({ ...basis, felder: { neu: id }, von: "Test", id, am: "2026-10-29T18:00:00.000Z" });

describe("nachfuehren : erst die Kette, dann die « aktuelle » Fassung darin", () => {
  beforeEach(() => { S.MEM && S.MEM.clear && S.MEM.clear(); });
  it("höchste Fassung archiviert : Kette bleibt C, Basis ist c2 (aktuelleVersion von C), nicht a2 aus Kette A", async () => {
    await S.sSet(DOKUMENTE_KEY, [a1, a2, c1, c2, { ...c3, zustand: Z_ARCHIVIERT }]);
    const liste = await dokumentAblage.liste();
    expect(aktuelleVersion(liste, "dok-c1").id).toBe("dok-c2");
    const r = await dokumentAblage.nachfuehren(auftrag("dok-n1"));
    expect(r.art).toBe("neue_version");
    expect(r.dokument.vorgaenger).toBe("dok-c2");
    expect(r.dokument.wurzel || r.dokument.id).toBe("dok-c1");
  });
  it("höchste Fassung lebend : Basis ist sie selbst (wie bisher)", async () => {
    await S.sSet(DOKUMENTE_KEY, [a1, a2, c1, c2, c3]);
    const r = await dokumentAblage.nachfuehren(auftrag("dok-n2"));
    expect(r.dokument.vorgaenger).toBe("dok-c3");
    expect(r.dokument.version).toBe(4);
  });
});
