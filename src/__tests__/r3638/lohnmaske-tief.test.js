// ============================================================
//  Folge-Lot r3638 · K1-BAU-FOLGE (01.11.2026) — die Client-Maske des Verlaufs
//  (gehaltMaskieren, src/modules/verlauf/lohnMaske.js) hatte dieselbe Lücke wie
//  die Server-Maske (R61 A1, #43 6550069938) : fixgehalt nur auf der obersten
//  Ebene. ① tiefer/Array ohne Recht ganzer Text « — » ; ② flache Form wie vorher ;
//  ③ mit Recht und für andere Aktionen unverändert ; ④ kein JSON → « — ».
//  ROT AUF DER BASIS : ①. ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { gehaltMaskieren } from "../../modules/verlauf/lohnMaske.js";

const e = (vorher, aktion = "buero_kondition") => ({ aktion, vorher, nachher: vorher });
const P = (x) => JSON.parse(x);

describe("r3638 · gehaltMaskieren auf allen Ebenen", () => {
  it("① tiefer oder im Array : ohne Recht der ganze Text « — » (im Zweifel überdeckend)", () => {
    const tief = JSON.stringify({ modus: "fix", alt: { fixgehalt: 3000 }, liste: [{ fixgehalt: 2900, ab: "2026-01" }] });
    const m = gehaltMaskieren(e(tief), "einsatzleiter");
    expect(m.vorher).toBe("—");
    expect(m.nachher).toBe("—");
    expect(gehaltMaskieren(e(JSON.stringify([{ fixgehalt: 2800 }, 1])), "teamleiter").vorher).toBe("—");
    // R63 B4 : Unicode-Escape im Schlüssel — flach maskiert wie die Basis, tief « — »
    expect(P(gehaltMaskieren(e('{"modus":"fix","fixgeh\\u0061lt":3210}'), "teamleiter").vorher)).toEqual({ modus: "fix", fixgehalt: "—" });
    expect(gehaltMaskieren(e('{"alt":{"fixgeh\\u0061lt":3000}}'), "teamleiter").vorher).toBe("—");
    expect(gehaltMaskieren(e('{"\\u0066ixgehalt":3210}'), "teamleiter").vorher.includes("3210")).toBe(false);
    // maskiertes Anführungszeichen im Schlüssel
    expect(gehaltMaskieren(e('{"a":{"\\"fixgehalt":3000}}'), "teamleiter").vorher).toBe("—");
  });
  it("② die flache Form rendert wie vorher", () => {
    expect(P(gehaltMaskieren(e(JSON.stringify({ modus: "fix", fixgehalt: 3210 })), "einsatzleiter").vorher)).toEqual({ modus: "fix", fixgehalt: "—" });
    expect(P(gehaltMaskieren(e(JSON.stringify({ modus: "stunden", fixgehalt: null })), "einsatzleiter").vorher)).toEqual({ modus: "stunden", fixgehalt: null });
    const ohne = JSON.stringify({ modus: "x" });
    expect(gehaltMaskieren(e(ohne), "einsatzleiter").vorher).toBe(ohne);
    expect(gehaltMaskieren(e("[1]"), "einsatzleiter").vorher).toBe("[1]");
    expect(gehaltMaskieren(e(null), "einsatzleiter").vorher).toBe(null);
  });
  it("③ mit Recht (lohn) und bei anderen Aktionen unverändert", () => {
    const tief = JSON.stringify({ alt: { fixgehalt: 3000 } });
    const x = e(tief);
    expect(gehaltMaskieren(x, "lohn")).toBe(x);
    const y = e(tief, "anderes");
    expect(gehaltMaskieren(y, "einsatzleiter")).toBe(y);
  });
  it("④ kein JSON → « — »", () => {
    expect(gehaltMaskieren(e("kein json"), "einsatzleiter").vorher).toBe("—");
  });
  it("⑤ DELTA R63 : 600 und 5000 Ebenen (Objekt und Array) — kein Fehler, kein Fixgehalt, mit Recht unverändert", () => {
    const arr = (n, innen) => "[".repeat(n) + innen + "]".repeat(n);
    const obj = (n, innen) => '{"a":'.repeat(n) + innen + "}".repeat(n);
    for (const v of [arr(600, '{"fixgehalt":3210}'), arr(5000, '{"fixgehalt":3210}'), obj(600, '{"fixgehalt":3210,"modus":"fix"}'),
      obj(5000, '{"fixgehalt":3210}'), obj(600, '{"fixgehalt":{"euro":3210}}'), arr(5000, '{"fixgehalt":[3210]}')]) {
      const m = gehaltMaskieren(e(v), "teamleiter");
      expect(m.vorher.includes("3210"), v.slice(-40)).toBe(false);
      expect(gehaltMaskieren(e(v), "lohn").vorher).toBe(v);
    }
  });
});
