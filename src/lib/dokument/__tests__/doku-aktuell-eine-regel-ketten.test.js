// ============================================================
//  29.10.2026 · Koordinator #36 6497736891, Entscheid 6498153114 (a) nach dem
//  ROT von PRÜFER-5 6498136186 — nachfuehren :
//   · die Kette wie bisher : die der höchsten Fassung (versionsOrdnung), auch
//     wenn mehrere `wurzel` auf derselben AKTE stehen ;
//   · die Basis wie bisher : die HÖCHSTE Nummer dieser Kette ; nur wenn MEHRERE
//     Fassungen diese Nummer tragen, entscheidet geltendeFassung unter ihnen ;
//   · eine gewöhnliche Kette gabelt nie : v1 lebend → v2 archiviert → v3 auf v2,
//     und keine zwei Fassungen einer Kette haben denselben `vorgaenger`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
const S = await import("../../storage.js");
S.setDemo(true);
const { neuesDokument, neueVersion, Z_ARCHIVIERT } = await import("../objekt.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");

const nv = (d, id, jetzt, extra = {}) => ({ ...neueVersion(d, { id, jetzt }).dokument, ...extra });
const basis = { vorlage: "V-TEST", vorlageVersion: 1, akte: "A-1", baustelle: "K-1" };
// Kette A : a1 → a2 (lebend, spät erstellt). Kette C : c1 → c2 → c3.
const a1 = neuesDokument({ ...basis, id: "dok-a1", jetzt: "2026-10-01T08:00:00.000Z" });
const a2 = nv(a1, "dok-a2", "2026-10-25T08:00:00.000Z");
const c1 = neuesDokument({ ...basis, id: "dok-c1", jetzt: "2026-10-02T08:00:00.000Z" });
const c2 = nv(c1, "dok-c2", "2026-10-03T08:00:00.000Z");
const c3 = nv(c2, "dok-c3", "2026-10-04T08:00:00.000Z");
const auftrag = (id) => ({ ...basis, felder: { neu: id }, von: "Test", id, am: "2026-10-29T18:00:00.000Z" });
const keineGabel = (liste) => {
  const nach = new Map();
  for (const d of liste) if (d.vorgaenger) nach.set(d.vorgaenger, [...(nach.get(d.vorgaenger) || []), d.id]);
  return [...nach.entries()].filter(([, n]) => n.length > 1);
};

describe("nachfuehren : erst die Kette, dann ihre höchste Nummer ; geltendeFassung nur bei Gleichstand", () => {
  beforeEach(() => { S.MEM && S.MEM.clear && S.MEM.clear(); });
  it("① c3 archiviert und allein auf v3 : Basis c3, neue v4 (keine Gabel, keine doppelte Nummer)", async () => {
    await S.sSet(DOKUMENTE_KEY, [a1, a2, c1, c2, { ...c3, zustand: Z_ARCHIVIERT }]);
    const r = await dokumentAblage.nachfuehren(auftrag("dok-n1"));
    expect(r.art).toBe("neue_version");
    expect([r.dokument.version, r.dokument.vorgaenger]).toEqual([4, "dok-c3"]);
    expect(r.dokument.wurzel || r.dokument.id).toBe("dok-c1");
    expect(keineGabel(await dokumentAblage.liste())).toEqual([]);
  });
  it("② c3 lebend : Basis c3, neue v4 (wie bisher)", async () => {
    await S.sSet(DOKUMENTE_KEY, [a1, a2, c1, c2, c3]);
    const r = await dokumentAblage.nachfuehren(auftrag("dok-n2"));
    expect([r.dokument.version, r.dokument.vorgaenger]).toEqual([4, "dok-c3"]);
  });
  it("③ Gleichstand auf v3 in Kette C (c3 archiviert, c3b lebend) : Basis c3b, nicht a2 aus Kette A", async () => {
    const c3b = nv(c2, "dok-c3b", "2026-10-05T08:00:00.000Z");
    await S.sSet(DOKUMENTE_KEY, [a1, a2, c1, c2, { ...c3, zustand: Z_ARCHIVIERT }, c3b]);
    const r = await dokumentAblage.nachfuehren(auftrag("dok-n3"));
    expect([r.dokument.version, r.dokument.vorgaenger]).toEqual([4, "dok-c3b"]);
  });
});

describe("Kette ohne Rettung (PRÜFER-5 6498136186, Koordinator 6498153114 ③)", () => {
  beforeEach(() => { S.MEM && S.MEM.clear && S.MEM.clear(); });
  const v1 = neuesDokument({ ...basis, id: "dok-v1", jetzt: "2026-10-01T08:00:00.000Z" });
  const v2 = nv(v1, "dok-v2", "2026-10-02T08:00:00.000Z", { zustand: Z_ARCHIVIERT });
  it("v1 lebend, v2 archiviert → nachfuehren ergibt [version, vorgaenger] = [3, v2.id]", async () => {
    await S.sSet(DOKUMENTE_KEY, [v1, v2]);
    const r = await dokumentAblage.nachfuehren(auftrag("dok-v3"));
    expect([r.dokument.version, r.dokument.vorgaenger]).toEqual([3, "dok-v2"]);
  });
  it("nach nachfuehren haben keine zwei Fassungen einer Kette denselben vorgaenger", async () => {
    await S.sSet(DOKUMENTE_KEY, [v1, v2]);
    await dokumentAblage.nachfuehren(auftrag("dok-v3"));
    expect(keineGabel(await dokumentAblage.liste())).toEqual([]);
  });
});
