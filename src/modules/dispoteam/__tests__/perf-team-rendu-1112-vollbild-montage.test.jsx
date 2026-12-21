// 12.11.2026 · M3.perf-team-rendu (vitesse ressentie, concept W3 : docs/m3-perf-mesure-1111/CONCEPTS-vitesse-34.md)
// À L'OUVERTURE de Team, KommVollbild faisait DANS le commit, avant la première image, une lecture de scrollLeft sur
// 5 cadres (mise en page forcée) puis un « resize » que tous les écouteurs de l'app remesurent (au banc du 11.11 :
// KommVollbild.jsx:78, 95 ms de tâche longue à CPU×4). Attendu :
//  ① au MONTAGE, rien de ce travail dans le commit ; il part à l'image suivante (requestAnimationFrame), une fois ;
//  ② à chaque BASCULE (Zurück / Vollbild), comme avant : tout de suite, une fois (HOTFIX Team CSS 11.11, KOMM-12) ;
//  ③ démonté avant l'image : rien ne part.
// Banc de COMPORTEMENT sans navigateur (moteur miniHooks du dépôt). Aucune donnée.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { miniReact, rendern, finden, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
const R = await import("react");
const { default: VollbildLeiste } = await import("../komm/KommVollbild.jsx");

const CADRES = ".shell, .shell>.main, .shell .content, #komm-maquette, #komm-maquette .app";
let log, bilder, alt;
function welt() {
  log = { resize: 0, cadres: 0 }; bilder = [];
  alt = { window: globalThis.window, document: globalThis.document, raf: globalThis.requestAnimationFrame, caf: globalThis.cancelAnimationFrame };
  globalThis.window = {
    addEventListener() {}, removeEventListener() {},
    dispatchEvent(e) { if (e && e.type === "resize") log.resize++; return true; },
    matchMedia: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }),
    scrollX: 0, scrollY: 0, scrollTo() {},
  };
  globalThis.document = {
    documentElement: { setAttribute() {}, removeAttribute() {} },
    querySelectorAll(sel) { if (sel === CADRES) log.cadres++; return []; },
    querySelector: () => null, addEventListener() {}, removeEventListener() {},
  };
  globalThis.requestAnimationFrame = (cb) => { bilder.push(cb); return bilder.length; };
  globalThis.cancelAnimationFrame = (id) => { bilder[id - 1] = null; };
}
const bild = () => { const b = bilder.splice(0); for (const cb of b) if (cb) cb(); };

beforeEach(() => { zuruecksetzen(); welt(); });
afterEach(() => { globalThis.window = alt.window; globalThis.document = alt.document; globalThis.requestAnimationFrame = alt.raf; globalThis.cancelAnimationFrame = alt.caf; });

describe("perf-team-rendu · Team s'ouvre sans remesure forcée dans le commit", () => {
  it("① au montage : 0 resize et 0 lecture des cadres avant l'image ; à l'image suivante, une fois chacun", async () => {
    await rendern(<VollbildLeiste />, R, 1);
    expect(log.resize, "resize dans le commit d'ouverture").toBe(0);
    expect(log.cadres, "lecture des cadres dans le commit d'ouverture").toBe(0);
    bild();
    expect(log.resize).toBe(1);
    expect(log.cadres).toBe(1);
  });

  it("② à la bascule (Zurück, puis Vollbild) : tout de suite, une fois, comme avant", async () => {
    let b = await rendern(<VollbildLeiste />, R, 1); bild();
    const vor = { ...log };
    finden(b, "data-anker", "team.vollbild.zurueck")[0].props.onClick();
    b = await rendern(<VollbildLeiste />, R, 1);
    expect(log.resize - vor.resize, "Zurück : resize immédiat").toBe(1);
    expect(log.cadres - vor.cadres).toBe(1);
    finden(b, "data-anker", "team.vollbild.an")[0].props.onClick();
    await rendern(<VollbildLeiste />, R, 1);
    expect(log.resize - vor.resize, "Vollbild : resize immédiat").toBe(2);
    expect(bilder.filter(Boolean)).toHaveLength(0);
  });

  it("③ démonté avant l'image : l'image prévue est annulée, rien ne part", async () => {
    await rendern(<VollbildLeiste />, R, 1);
    // le démontage (ou le double passage de StrictMode) = le nettoyage de l'effet avant l'image
    zuruecksetzen();
    for (let k = 0; k < bilder.length; k++) bilder[k] = null;   // ce que fait cancelAnimationFrame
    bild();
    expect(log.resize).toBe(0);
  });
});
