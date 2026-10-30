// ============================================================
//  30.10.2026 · K3 Bereich 16 klein (Audit Business 16-K2, 16-K3, 16-K4 ;
//  ZUSATZ Leitstand-3).
//   K4 das letzte Lohn-Segment je Gerät (localStorage `v2:lohn_seg`) ; der
//      Suivi-Profil bleibt auf « Büro » ; eine kaputte Mémoire gibt den
//      Standard zurück.
//   K3 Ventilation : « Baustelle (€) » und « Büro (€) » tragen `data-lbl`
//      (Kartenansicht 390 px).
//   K2 Karte « Büro-Konditionen » : im Modus Stundenlohn ZEIGT sie den Satz
//      (bueroStundenlohnAnzeige), gesetzt wird er nur in « Büro-Personal ».
//  Ohne den Fix : alle rot.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const speicher = (start = {}, kaputt = false) => {
  const m = new Map(Object.entries(start));
  return { m, getItem: (k) => { if (kaputt) throw new Error("blockiert"); return m.has(k) ? m.get(k) : null; },
    setItem: (k, v) => { if (kaputt) throw new Error("blockiert"); m.set(k, String(v)); }, removeItem: (k) => m.delete(k) };
};

describe("K3 · 16-K4 das letzte Lohn-Segment je Gerät", () => {
  it("merken und wieder starten ; Unbekanntes und Suivi bleiben beim Standard", async () => {
    const ls = speicher(); vi.stubGlobal("localStorage", ls);
    const M = await import("../../modules/lohn/lohnSegmentMerken.js");
    expect(M.lohnSegmentStart(false)).toBe("monat");
    M.lohnSegmentMerken("buero");
    expect(ls.m.get("v2:lohn_seg")).toBe("buero");
    expect(M.lohnSegmentStart(false)).toBe("buero");
    expect(M.lohnSegmentStart(true), "Suivi : immer Büro").toBe("buero");
    M.lohnSegmentMerken("<script>");
    expect(ls.m.get("v2:lohn_seg"), "Unbekanntes wird nicht gemerkt").toBe("buero");
    ls.m.set("v2:lohn_seg", "irgendwas");
    expect(M.lohnSegmentStart(false)).toBe("monat");
  });
  it("Mémoire blockiert : kein Fehler, Standard", async () => {
    vi.stubGlobal("localStorage", speicher({}, true));
    const M = await import("../../modules/lohn/lohnSegmentMerken.js");
    expect(() => M.lohnSegmentMerken("buero")).not.toThrow();
    expect(M.lohnSegmentStart(false)).toBe("monat");
  });
  it("LohnBereich startet damit und merkt jede Wahl", () => {
    const LB = fs.readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
    expect(LB).toMatch(/useState\(\(\) => lohnSegmentStart\(nurSuivi\)\)/);
    expect(LB).toMatch(/const setSeg = \(x\) => \{ setSegRoh\(x\); if \(!nurSuivi\) lohnSegmentMerken\(x\); \}/);
  });
});

describe("K3 · 16-K3 Ventilation beschriftet ihre Beträge", () => {
  it("data-lbl an Baustelle (€) und Büro (€)", () => {
    const T = fs.readFileSync("src/modules/lohn/components/BueroTab.jsx", "utf8");
    expect(T).toMatch(/<td className="r" data-lbl=\{tt\("Baustelle \(€\)"\)\}>\{!euroJePerson/);
    expect(T).toMatch(/<td className="r" data-lbl=\{tt\("Büro \(€\)"\)\}>\{!euroJePerson/);
  });
});

describe("K3 · 16-K2 ein Ort für den Büro-Stundenlohn", () => {
  it("die Karte zeigt den Satz im Modus Stundenlohn (nur lesen) und verweist auf Büro-Personal", () => {
    const T = fs.readFileSync("src/modules/lohn/components/BueroTab.jsx", "utf8");
    expect(T).toMatch(/kForm\.modus !== "fix" \? <label data-testid="buero-kondition-stundenlohn">/);
    expect(T).toMatch(/<input className="inp" readOnly value=\{kForm\.maId \? `\$\{euro\(bueroStundenlohnAnzeige\(sd, kForm\.maId\)\.satz\)\} \/ h` : "—"\} \/>/);
    expect(T).toMatch(/wird in „Büro-Personal“ gesetzt/);
  });
});
