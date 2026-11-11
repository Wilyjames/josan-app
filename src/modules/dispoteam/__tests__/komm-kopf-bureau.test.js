// 09.11.2026 · KOMM-11 — décision de A (02:31Z) sur la capture 1440 maquette | app :
//  ① au bureau (≥ 1024) sans choix gardé, le bloc du haut (recherche + puces Alle / Ungelesen / Gruppen / Aufgaben) est MONTRÉ, comme
//     la maquette ; au téléphone il reste masqué ; le choix gardé par appareil (« auf » / « zu ») l'emporte des deux côtés ;
//  ② KommTeam lit ce défaut avec la largeur de l'écran ;
//  HOTFIX 11.11 (rubriques de Team) : ① et ② valent toujours pour le TÉLÉPHONE et les fenêtres étroites ; au bureau et sur
//     tablette, kopfZuStart replie la barre à chaque ouverture et kopfZuMerken ne garde rien (banc hotfix-team-rubriken-1111).
//  ③ le bilan du planFolger (« Aus dem Wochenplan abgeleitet … ») porte data-typ="plan" et n'est pas rendu dans Team.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const { kopfZuLesen, kopfZuSchreiben, kopfZuStart, kopfZuMerken, KOPF_KEY } = await import("../komm/kommAnsicht.js");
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
  it("② KommTeam passe la largeur du bureau — et, depuis le HOTFIX 11.11 des rubriques, le seuil BUREAU l'emporte", () => {
    // Le défaut selon la largeur (≥ 1024) reste celui du téléphone et des fenêtres étroites : KommTeam le passe toujours (`breit`).
    // Au bureau et sur tablette (seuil BUREAU de vollbildWunsch.js) kopfZuStart replie la barre à CHAQUE ouverture, sans mémoire.
    const src = lies("../komm/KommTeam.jsx");
    expect(src).toMatch(/kopfZuStart\(\{ bureau: istBureau\(\), breit: typeof window !== "undefined" && window\.innerWidth >= 1024 \}\)/);
    expect(src).toMatch(/import \{ istBureau \} from "\.\/vollbildWunsch\.js"/);
    expect(src).toMatch(/kopfZuMerken\(zu, \{ bureau: istBureau\(\) \}\)/);
  });
  it("④ HOTFIX 11.11 · au bureau : replié à chaque ouverture, rien de gardé ; ailleurs : comme avant", () => {
    const s = speicher();
    kopfZuSchreiben(false, s);   // un « auf » gardé par un ancien appareil
    expect(kopfZuStart({ bureau: true, breit: true, speicher: s }), "bureau : replié malgré le choix gardé").toBe(true);
    expect(kopfZuStart({ bureau: false, breit: false, speicher: s }), "téléphone : le choix gardé l'emporte").toBe(false);
    kopfZuSchreiben(true, s);
    expect(kopfZuStart({ bureau: false, breit: true, speicher: s })).toBe(true);
    expect(kopfZuStart(), "sans fenêtre ni stockage : replié").toBe(true);
    // écriture : au bureau rien n'est gardé, ailleurs comme avant
    const t = speicher();
    kopfZuMerken(false, { bureau: true, speicher: t }); expect(t.getItem(KOPF_KEY)).toBe(null);
    kopfZuMerken(false, { bureau: false, speicher: t }); expect(t.getItem(KOPF_KEY)).toBe("auf");
    kopfZuMerken(true, { bureau: false, speicher: t }); expect(t.getItem(KOPF_KEY)).toBe("zu");
  });
  it("③ le toast du planFolger est marqué et tu dans Team", () => {
    expect(lies("../../../legacy/App.jsx")).toContain('toast(tt(satz),"plan");');
    expect(lies("../komm/kommRahmen.css")).toMatch(/body:has\(#komm-maquette\.teamapp\) \.toasts>\.toast\[data-typ="plan"\]\{display:none\}/);
  });
});
