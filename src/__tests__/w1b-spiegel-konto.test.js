// ============================================================
//  W1-b · G32 (Audit 30.10.2026) — DER SPIEGEL BLEIBT NACH EINEM
//  KONTOWECHSEL NICHT LIEGEN.
//   ① spiegelKontoPruefen : anderes Konto → vergessen ; gleiches Konto,
//     erste Marke, kein Konto → nichts ;
//   ② echt : der Spiegel von A (spiegel:*, spiegelstand:*) geht, ausstand:*
//     bleibt, die Marke steht auf B ;
//   ③ AuthGate : SIGNED_OUT und josan:sitzung-tot vergessen Spiegel und
//     Konto-Werte (ROT vor dem Fix : nur profilVergessen/weltVergessen) ;
//     beide Anmeldewege prüfen die Marke.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import { spiegelKontoPruefen, SPIEGEL_KONTO_KEY } from "../lib/spiegelKonto.js";

function speicher(start = {}) {
  const m = new Map(Object.entries(start));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); }, key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, m };
}

describe("W1-b G32 · spiegelKontoPruefen", () => {
  it("① anderes Konto → vergessen, Marke auf B", () => {
    const s = speicher({ [SPIEGEL_KONTO_KEY]: "konto-a" }); const vergessen = vi.fn();
    expect(spiegelKontoPruefen("konto-b", { speicher: s, vergessen })).toBe(true);
    expect(vergessen).toHaveBeenCalledTimes(1);
    expect(s.getItem(SPIEGEL_KONTO_KEY)).toBe("konto-b");
  });
  it("① gleiches Konto, erste Marke, kein Konto, kein Speicher → nichts", () => {
    const vergessen = vi.fn();
    expect(spiegelKontoPruefen("konto-a", { speicher: speicher({ [SPIEGEL_KONTO_KEY]: "konto-a" }), vergessen })).toBe(false);
    const leer = speicher();
    expect(spiegelKontoPruefen("konto-a", { speicher: leer, vergessen })).toBe(false);
    expect(leer.getItem(SPIEGEL_KONTO_KEY)).toBe("konto-a");
    expect(spiegelKontoPruefen(null, { speicher: speicher({ [SPIEGEL_KONTO_KEY]: "konto-a" }), vergessen })).toBe(false);
    expect(spiegelKontoPruefen("konto-a", { speicher: null, vergessen })).toBe(false);
    expect(vergessen).not.toHaveBeenCalled();
  });
});

describe("W1-b G32 · echt, mit localStorage", () => {
  beforeEach(() => { vi.stubGlobal("localStorage", speicher()); });
  afterEach(() => { vi.unstubAllGlobals(); });
  it("② der Spiegel von A geht, ausstand:* bleibt", () => {
    localStorage.setItem(SPIEGEL_KONTO_KEY, "konto-a");
    localStorage.setItem("spiegel:state:conf2", JSON.stringify({ "KW44_fremd": { grund: "x" } }));
    localStorage.setItem("ausstand:state:msgs", "[]");
    expect(spiegelKontoPruefen("konto-b")).toBe(true);
    expect(localStorage.getItem("spiegel:state:conf2")).toBeNull();
    expect(localStorage.getItem("ausstand:state:msgs")).toBe("[]");
    expect(localStorage.getItem(SPIEGEL_KONTO_KEY)).toBe("konto-b");
  });
});

describe("W1-b G32 · AuthGate", () => {
  const src = fs.readFileSync(new URL("../AuthGate.jsx", import.meta.url), "utf8");
  const zweig = (anfang, ende) => { const i = src.indexOf(anfang); return src.slice(i, src.indexOf(ende, i)); };
  it("③ SIGNED_OUT vergisst Spiegel und Konto-Werte", () => {
    const z = zweig('if (event === "SIGNED_OUT") {', "abmeldungAnzeige(");
    expect(z).toMatch(/spiegelVergessen\(\);\s*kontoWerteVergessen\(\);/);
  });
  it("③ josan:sitzung-tot vergisst Spiegel und Konto-Werte", () => {
    const z = zweig("const beiSitzungTot = () => {", "};");
    expect(z).toMatch(/spiegelVergessen\(\);\s*kontoWerteVergessen\(\);/);
  });
  it("③ beide Anmeldewege prüfen die Marke", () => {
    expect(src).toMatch(/cacheIdentitaet\(data\.session && data\.session\.user && data\.session\.user\.id\); spiegelKontoPruefen\(data\.session/);
    expect(src).toMatch(/cacheIdentitaet\(s && s\.user && s\.user\.id\); spiegelKontoPruefen\(s/);
  });
});
