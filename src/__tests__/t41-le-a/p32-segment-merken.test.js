// ============================================================
//  14.11.2026 · P1 P32 (train 41, couloir LE-a) — LE DERNIER SEGMENT LOHN
//  PAR APPAREIL (16-K4, source fix/k3-sperre-failclosed c69bffb399),
//  derrière read_from["lohn:segment_merken"] (AUS par défaut).
//   ① AUS : le défaut d'avant (« monat » ; « buero » pour le Suivi), rien écrit ;
//   ② EIN : le segment choisi revient ; une valeur inconnue (ou « postfach ») rend « monat » ;
//   ③ EIN : une mémoire qui jette rend le défaut, sans lever ;
//   ④ LohnBereich : l'état d'avant reste (épingles), le segment retenu
//     s'applique au 1er rendu, l'écriture passe par un effet (pas pendant le rendu).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const SCH = vi.hoisted(() => ({ an: false }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (k) => (k === "lohn:segment_merken" ? SCH.an : false) }));
const M = await import("../../modules/lohn/lohnSegmentMerken.js");

let mem;
beforeEach(() => {
  mem = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) });
});
afterEach(() => { vi.unstubAllGlobals(); SCH.an = false; });

describe("P32 · lohn:segment_merken", () => {
  it("① AUS : le défaut d'avant, rien n'est écrit", () => {
    M.lohnSegmentMerken("buero");
    expect(mem.size).toBe(0);
    mem.set(M.LOHN_SEG_SCHLUESSEL, "buero");
    expect(M.lohnSegmentStart(false)).toBe("monat");
    expect(M.lohnSegmentStart(true)).toBe("buero");
  });
  it("② EIN : le segment choisi revient ; inconnu ou postfach → monat", () => {
    SCH.an = true;
    M.lohnSegmentMerken("buero");
    expect(mem.get(M.LOHN_SEG_SCHLUESSEL)).toBe("buero");
    expect(M.lohnSegmentStart(false)).toBe("buero");
    expect(M.lohnSegmentStart(true), "le Suivi reste sur Büro").toBe("buero");
    M.lohnSegmentMerken("postfach");
    expect(mem.get(M.LOHN_SEG_SCHLUESSEL), "postfach ne s'écrit pas").toBe("buero");
    mem.set(M.LOHN_SEG_SCHLUESSEL, "irgendwas");
    expect(M.lohnSegmentStart(false)).toBe("monat");
  });
  it("③ EIN : une mémoire qui jette rend le défaut", () => {
    SCH.an = true;
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("SecurityError"); }, setItem: () => { throw new Error("QuotaExceeded"); } });
    expect(() => M.lohnSegmentMerken("buero")).not.toThrow();
    expect(M.lohnSegmentStart(false)).toBe("monat");
  });
  it("④ LohnBereich : l'état d'avant reste, le segment retenu s'applique au 1er rendu, l'écriture passe par un effet", () => {
    const LB = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
    expect(LB, "épingle los-r1b-c3 tenue").toContain('const [seg, setSeg] = useState(nurSuivi ? "buero" : "monat");');
    expect(LB).toContain("const [segStart] = useState(() => lohnSegmentStart(nurSuivi)); const [segGeladen, setSegGeladen] = useState(false); if (!segGeladen) { setSegGeladen(true); if (segStart !== seg) setSeg(segStart); } useEffect(() => { if (!nurSuivi) lohnSegmentMerken(seg); }, [seg, nurSuivi]);");
    expect(LB, "épingle w3f tenue").toMatch(/if \(tabZiel && tabZiel\.tab && !nurSuivi\) setSeg\(tabZiel\.tab\)/);
  });
});
