// 09.11.2026 · KOMM-11 — décision de A (02:31Z) sur la capture 1440 maquette | app :
//  ① au bureau (≥ 1024) sans choix gardé, le bloc du haut (recherche + puces Alle / Ungelesen / Gruppen / Aufgaben) est MONTRÉ, comme
//     la maquette ; au téléphone il reste masqué ; le choix gardé par appareil (« auf » / « zu ») l'emporte des deux côtés ;
//  ② KommTeam lit ce défaut avec la largeur de l'écran ;
//  ③ le bilan du planFolger (« Aus dem Wochenplan abgeleitet … ») porte data-typ="plan" et n'est pas rendu dans Team.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const { kopfZuLesen, kopfZuSchreiben, KOPF_KEY } = await import("../komm/kommAnsicht.js");
const speicher = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
describe("KOMM-11 · Kopf montré au bureau, toast planFolger hors de Team", () => {
  it("① défaut selon l'écran, choix gardé prioritaire, stockage cassé = défaut de l'écran", () => {
    const s = speicher();
    expect(kopfZuLesen(s, true)).toBe(false);
    expect(kopfZuLesen(s, false)).toBe(true);
    kopfZuSchreiben(true, s); expect(s.getItem(KOPF_KEY)).toBe("zu"); expect(kopfZuLesen(s, true)).toBe(true);
    kopfZuSchreiben(false, s); expect(kopfZuLesen(s, false)).toBe(false);
    const kaputt = { getItem: () => { throw new Error("x"); } };
    expect(kopfZuLesen(kaputt, true)).toBe(false);
    expect(kopfZuLesen(kaputt, false)).toBe(true);
  });
  it("② KommTeam passe la largeur du bureau", () => {
    expect(lies("../komm/KommTeam.jsx")).toMatch(/kopfZuLesen\(undefined, typeof window !== "undefined" && window\.innerWidth >= 1024\)/);
  });
  it("③ le toast du planFolger est marqué et tu dans Team", () => {
    expect(lies("../../../legacy/App.jsx")).toContain('toast(tt(satz),"plan");');
    expect(lies("../komm/kommRahmen.css")).toMatch(/body:has\(#komm-maquette\.teamapp\) \.toasts>\.toast\[data-typ="plan"\]\{display:none\}/);
  });
});
