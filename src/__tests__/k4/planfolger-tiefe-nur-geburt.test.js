// K4-PLANFOLGER-TIEFE · 30.10.2026 — Auflage (b) PRÜFER-25 : Tiefenverteidigung.
// Der Lade-Durchgang (`anlass: "laden"`) legt nie eine NEUE VERSION an — auch dann nicht, wenn der
// planFolger keinen Vergleich hat (keine ABGLEICH-Tür, Doublure, Köpfe und Katalog gefallen) oder wenn
// die Köpfe keine Kette sehen, die Ablage aber eine findet. Er reicht „nur Geburt“ (`nurGeburt`) an
// `dokumentAblage.nachfuehren` durch ; die Ablage hält dann eine bestehende Kette (`gehalten`) statt sie
// zu versionieren. Gesten (LnwTab, PhaseCSchirme, ketten/repository) rufen ohne die Marke : unverändert.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const ABGLEICH = Symbol.for("josan.dokumentAblage.nachfuehrenAbgleich");
const PLAN_AM = "2026-10-30T05:10:00.000Z";

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-30T05:28:00Z")); vi.spyOn(console, "info").mockImplementation(() => {}); vi.spyOn(console, "warn").mockImplementation(() => {}); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.resetModules(); });

async function welt() {
  const S = await import("../../lib/storage.js"); S.setDemo(true);
  Object.keys(S.MEM).forEach((k) => delete S.MEM[k]);
  (await import("../../lib/roles.js")).setSchreibRechteAktuell(null);
  (await import("../../lib/verlauf.js")).setVerlaufAkteur({ name: "Bank Master", drole: "master" });
  const A = await import("../../lib/dokument/ablage.js");
  const P = await import("../../lib/dokument/planFolger.js");
  const E = await import("../../lib/dokument/einmalJeTab.js");
  const data = (await import("../../lib/demoData.js")).demoData();
  for (const w of data.weeks) for (const b of (w.blocks || [])) for (const d of (b.days || [])) if (d) d.stand = { am: PLAN_AM, von: "Dispo früh" };
  return { A, P, E, data, alle: async () => (await A.dokumentAblage.liste()) || [] };
}

describe("K4-PLANFOLGER-TIEFE (b) · ablage.nachfuehren mit nurGeburt", () => {
  const auftrag = (felder) => ({ vorlage: "checkliste", baustelle: "bank-k1", akte: "A-BANK-1", felder, von: "Bank" });
  it("bestehende Kette, anderer Inhalt, nurGeburt : gehalten, keine neue Version", async () => {
    const { A, alle } = await welt();
    const v1 = await A.dokumentAblage.nachfuehren(auftrag({ a: "1" }));
    expect(v1.art).toBe("angelegt");
    const r = await A.dokumentAblage.nachfuehren({ ...auftrag({ a: "2" }), nurGeburt: true });
    expect(r.art).toBe("unveraendert");
    expect(r.gehalten).toBe(true);
    expect(r.dokument && r.dokument.id).toBe(v1.dokument.id);
    expect((await alle()).length).toBe(1);
  });
  it("Geste (ohne Marke) : neue Version wie bisher", async () => {
    const { A, alle } = await welt();
    await A.dokumentAblage.nachfuehren(auftrag({ a: "1" }));
    const r = await A.dokumentAblage.nachfuehren(auftrag({ a: "2" }));
    expect(r.art).toBe("neue_version");
    expect(r.dokument.version).toBe(2);
    expect((await alle()).length).toBe(2);
  });
  it("keine Kette, nurGeburt : die Geburt bleibt ; gleicher Inhalt : unverändert ohne gehalten", async () => {
    const { A } = await welt();
    const r = await A.dokumentAblage.nachfuehren({ ...auftrag({ a: "1" }), nurGeburt: true });
    expect(r.art).toBe("angelegt");
    const s = await A.dokumentAblage.nachfuehren({ ...auftrag({ a: "1" }), nurGeburt: true });
    expect(s.art).toBe("unveraendert");
    expect(s.gehalten).toBeUndefined();
  });
});

describe("K4-PLANFOLGER-TIEFE (b) · planFolger reicht laden als nurGeburt durch", () => {
  async function doublure(anlass) {
    const { P, data } = await welt();
    const rufe = [];
    const ablage = { nachfuehren: async (a) => { rufe.push(a); return { art: "angelegt", dokument: { id: "x" } }; } };   // keine ABGLEICH-Tür : die Ablage allein
    await P.planFolgen(data, { ablage, von: "Bank", ...(anlass ? { anlass } : {}) });
    return rufe;
  }
  it("ohne Vergleich, anlass laden : jeder Auftrag trägt nurGeburt", async () => {
    const rufe = await doublure("laden");
    expect(rufe.length).toBeGreaterThan(0);
    expect(rufe.every((a) => a.nurGeburt === true)).toBe(true);
  });
  it("anlass plan / ohne anlass : keine Marke", async () => {
    for (const anlass of ["plan", null]) {
      const rufe = await doublure(anlass);
      expect(rufe.length).toBeGreaterThan(0);
      expect(rufe.some((a) => "nurGeburt" in a), String(anlass)).toBe(false);
    }
  });
  it("Köpfe blind, Ablage kennt die Kette (echte Ablage) : laden versioniert nicht, plan wie bisher", async () => {
    const { A, P, E, data, alle } = await welt();
    // 1. Die Aufträge des Durchgangs, dann je eine bestehende Kette mit ANDEREM Inhalt (eine frühere Fassung).
    const rufe = [];
    await P.planFolgen(data, { ablage: { nachfuehren: async (a) => { rufe.push(a); return { art: "unveraendert" }; } }, von: "Bank" });
    expect(rufe.length).toBeGreaterThan(0);
    for (const a of rufe) {
      const rest = { ...a }; for (const k of ["id", "am", "ohneGeste", "nurGeburt"]) delete rest[k];
      const r = await A.dokumentAblage.nachfuehren({ ...rest, felder: { bank: "frühere Fassung" }, tabellen: null });
      expect(["angelegt", "unveraendert"]).toContain(r.art);
    }
    const vorher = (await alle()).length;
    expect(vorher).toBeGreaterThan(0);
    // 2. Köpfe sehen keine Kette (letzte → null), die Ablage schon.
    const blind = { nachfuehren: (...x) => A.dokumentAblage.nachfuehren(...x), [ABGLEICH]: async () => ({ pruefe: () => null, letzte: () => null, gesehen: () => {} }) };
    E._einmalJeTabVergessen();
    const laden = await P.planFolgen(data, { ablage: blind, von: "Bank", anlass: "laden" });
    expect(laden.ln.neue_version.length + laden.checkliste.neue_version.length, "laden : keine neue Version").toBe(0);
    expect(laden.gehalten).toBeGreaterThan(0);
    expect((await alle()).length).toBe(vorher);
    // 3. Gegenprobe : derselbe blinde Durchgang mit anlass plan versioniert wie bisher.
    E._einmalJeTabVergessen();
    const plan = await P.planFolgen(data, { ablage: blind, von: "Bank", anlass: "plan" });
    expect(plan.ln.neue_version.length + plan.checkliste.neue_version.length).toBeGreaterThan(0);
  });
});
