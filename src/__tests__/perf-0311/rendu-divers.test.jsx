// ============================================================
//  PERF 03.11 · LES AUTRES GESTES : creux du navigateur, pauses de la
//  dérivation, menu mémorisé, cloche sans layout forcé, mesure du champ.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); vi.resetModules(); });

describe("PERF 03.11 · leerlaufNach / kurzAtmen", () => {
  it("requestIdleCallback quand il existe, avec la frist de 5 s ; annulable", async () => {
    const appels = [];
    vi.stubGlobal("window", { requestIdleCallback: (f, o) => { appels.push(o); f(); return 7; }, cancelIdleCallback: () => {} });
    const { leerlaufNach } = await import("../../lib/leerlauf.js");
    let n = 0;
    leerlaufNach(() => { n += 1; }, { timeout: 5000 });
    expect(n).toBe(1);
    expect(appels[0]).toEqual({ timeout: 5000 });
  });

  it("repli setTimeout(…, 0), précédé de l'anti-rebond donné", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("window", {});
    const { leerlaufNach } = await import("../../lib/leerlauf.js");
    let n = 0;
    const halt = leerlaufNach(() => { n += 1; }, { verzoegerung: 2000 });
    vi.advanceTimersByTime(1999); expect(n).toBe(0);
    vi.advanceTimersByTime(1); vi.advanceTimersByTime(1); expect(n).toBe(1);
    leerlaufNach(() => { n += 1; })();   // annulé tout de suite
    halt();
    vi.advanceTimersByTime(10); expect(n).toBe(1);
  });

  it("kurzAtmen rend la main par une vraie macro-tâche quand le morceau a duré", async () => {
    const { kurzAtmen } = await import("../../lib/leerlauf.js");
    const t0 = performance.now(); while (performance.now() - t0 < 15) { /* un morceau de 15 ms */ }
    expect(await kurzAtmen(12)).toBe(true);
    expect(await kurzAtmen(1e6)).toBe(false);
  });

  it("App.jsx : la dérivation LN part au creux ; planFolger respire entre les grappes", () => {
    expect(APP).toContain("const halt=leerlaufNach(()=>{");
    expect(APP).toContain("},{verzoegerung:planFolgerSigRef.current===null?0:2000,timeout:5000});");
    const PF = lies("../../lib/dokument/planFolger.js");
    expect(PF).toContain("for (const gruppe of checklisteGrappen({ weeks })) { await kurzAtmen();");
  });
});

describe("PERF 03.11 · GemerkterTeil (menu)", () => {
  it("ne se refait que si une dépendance change", async () => {
    const { GemerkterTeil, gleicheDeps } = await import("../../hooks/GemerkterTeil.js");
    expect(gleicheDeps([1, "a", null], [1, "a", null])).toBe(true);
    expect(gleicheDeps([1], [2])).toBe(false);
    expect(gleicheDeps([1], [1, 2])).toBe(false);
    const cmp = GemerkterTeil.compare;
    expect(cmp({ deps: [1, 2], render: () => 1 }, { deps: [1, 2], render: () => 2 })).toBe(true);
    expect(cmp({ deps: [1, 2] }, { deps: [1, 3] })).toBe(false);
    expect(renderToStaticMarkup(createElement(GemerkterTeil, { deps: [], render: () => createElement("b", null, "x") }))).toBe("<b>x</b>");
  });

  it("App.jsx : chaque groupe du menu est un GemerkterTeil, les gestes lisent go par une ref", () => {
    expect(APP).toContain("return(<GemerkterTeil key={grp} deps={[grp,zugeklappt,gopen,gztext,");
    expect(APP).toContain("const go=menueGoStabil;const zugeklappt=istGruppeZu(menueGeraet,grp);");
    expect(APP).toContain("const menueGoStabil=useCallback((v,ziel)=>menueGo.current(v,ziel),[]);");
    expect(APP).toContain("    return false;};menueGo.current=go;");
    // AUDIT-2 G1 (07.11, jeton A ld37) : la tête comptée ouvre l'écran qui porte le compte (zentraleZiel) ; toujours par go(), le menu se ferme seulement si go() a ouvert.
    expect(APP).toContain("onClick={()=>{if(go(zk?zentraleZiel(zk.glieder,zaehler,id):id))setMenuOpen(false);}}");
  });
});

describe("PERF 03.11 · cloche et champs", () => {
  it("NotificationBell : la ref de la carte est stable, plus de getBoundingClientRect en ligne", () => {
    const NB = lies("../../modules/notifications/components/NotificationBell.jsx");
    expect(NB).toContain("const rufRef = useAnkerUnterkante(wrapRef);");
    expect(NB).toContain("ref={rufRef}");
    expect(NB).not.toContain("getBoundingClientRect");
  });

  it("useAnkerUnterkante : une mesure à l'apparition, la variable écrite seulement si elle change", async () => {
    const { ankerUnterkanteBauen } = await import("../../hooks/useAnkerUnterkante.js");
    let lectures = 0, ecritures = 0, bas = 40;
    const anker = { current: { getBoundingClientRect: () => { lectures += 1; return { bottom: bas }; } } };
    const el = { style: { setProperty: (k, v) => { ecritures += 1; el.wert = [k, v]; } } };
    const s = ankerUnterkanteBauen(anker);
    const ref = s.ref;
    ref(el);
    expect(el.wert).toEqual(["--ruf-oben", "48px"]);
    expect([lectures, ecritures]).toEqual([1, 1]);
    expect(s.messen()).toBe(false);           // même valeur : rien n'est réécrit
    expect(ecritures).toBe(1);
    bas = 60; expect(s.messen()).toBe(true);  // l'ancre a bougé (ResizeObserver / resize)
    expect(el.wert).toEqual(["--ruf-oben", "68px"]);
    expect(s.ref).toBe(ref);                  // la ref ne change jamais : React ne la rappelle pas à chaque commit
  });

  it("feldPassung : la largeur vient du ResizeObserver, la police est lue une fois par classe", async () => {
    let lectures = 0;
    vi.stubGlobal("document", { body: { appendChild() {} }, createElement: () => ({}) });
    vi.stubGlobal("getComputedStyle", () => { lectures += 1; return { paddingLeft: "8px", paddingRight: "8px", font: "14px X", fontSize: "14px", fontFamily: "X", fontWeight: "400", fontStyle: "normal", letterSpacing: "normal" }; });
    vi.stubGlobal("OffscreenCanvas", class { getContext() { return { font: "", measureText: (t) => ({ width: 7 * t.length }) }; } });
    const { platzhalterPasst } = await import("../../lib/feldPassung.js");
    const feld = { className: "inp cell", tagName: "INPUT", get clientWidth() { throw new Error("pas de layout"); } };
    for (let i = 0; i < 20; i++) {
      expect(platzhalterPasst(feld, "x".repeat(26), 184)).toBe(true);
      expect(platzhalterPasst(feld, "x".repeat(27), 184)).toBe(false);
    }
    expect(lectures).toBe(2);   // Feld + ::placeholder, une seule fois
    const FP = lies("../../lib/feldPassung.js");
    expect(FP).toContain("e.contentRect.width");
  });
});
