// C2-VITESSE P4 (22.12.2026) — perf:css_kritisch_1221 (interrupteur de BUILD VITE_PERF_CSS_KRITISCH_1221, AUS par défaut).
//  ① AUS : aucun plugin (seul « an » allume) — le build d'hier.
//  ② la feuille critique : règles choisies par clé, ordre et @-règles gardés, @keyframes/@font-face entiers, @media vides ôtés.
//  ③ la liste générée est à jour (css-kritisch.mjs --pruefen = 0) : texte = sélection de la feuille d'aujourd'hui, empreinte.
//  ④ les jetons du module virtuel = ceux de styles/tokens.js (un écart arrête la génération).
//  (AN avec une liste absente ou périmée : aucun plugin — la feuille entière, comme AUS.)
//  ⑤ la redirection : styles.js → virtuel (sauf pour styles.js lui-même), ?voll1221 → le vrai, useAppStil.js → la variante.
//  ⑥ la variante du hook : feuille critique, puis la feuille entière dans le MÊME <style> (touche, écran + creux, borne),
//     et plus jamais la critique ensuite.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { cssKritischPlugin, cssKritischAn, virtuellCode, genLesen, quellenHash, quellenDateien, PFADE, VIRTUELL, VOLL_SUFFIX, CSS_KRITISCH_SCHALTER } from "../../../scripts/lib/css-kritisch-1221.mjs";
import { teilmenge, alleSchluessel, stilLaden, jetonsPruefen } from "../../../scripts/c2-vitesse/css-teilmenge.mjs";

const GEN = genLesen();
const AN = { [CSS_KRITISCH_SCHALTER]: "an" };

describe("① AUS = aucun plugin ; AN sans liste fraîche = aucun plugin", () => {
  it("seule la valeur exacte « an » allume", () => {
    for (const v of [undefined, "", "aus", "AN", "1", "true", "an "]) {
      expect(cssKritischAn({ [CSS_KRITISCH_SCHALTER]: v })).toBe(false);
      expect(cssKritischPlugin({ [CSS_KRITISCH_SCHALTER]: v })).toEqual([]);
    }
    expect(cssKritischPlugin({})).toEqual([]);
    expect(cssKritischPlugin(null)).toEqual([]);
    const p = cssKritischPlugin(AN, { gen: GEN, hash: GEN.hash });
    expect(p).toHaveLength(1);
    expect(p[0].apply).toBe("build");
  });
  it("liste absente ou empreinte d'une autre feuille : aucun plugin (feuille entière, comme AUS), et il le dit", () => {
    const melden = vi.fn();
    expect(cssKritischPlugin(AN, { gen: null, melden })).toEqual([]);
    expect(cssKritischPlugin(AN, { gen: GEN, hash: "autre", melden })).toEqual([]);
    expect(melden).toHaveBeenCalledTimes(2);
    expect(melden.mock.calls[1][0]).toMatch(/--erneuern/);
  });
  it("vite.config.js branche le plugin sur PLAN.plugin, sans toucher la ligne plugins", () => {
    const cfg = fs.readFileSync(new URL("../../../vite.config.js", import.meta.url), "utf8");
    expect(cfg).toContain("import { cssKritischPlugin } from './scripts/lib/css-kritisch-1221.mjs'; import { registerProjektionPlugin }");
    expect(cfg).toContain("PLAN.plugin = [].concat(PLAN.plugin, bootWacheInline(), cssKritischPlugin())");
    expect(cfg).toMatch(/plugins: \[(?:bancOhneProd\(\), )?react\(\), cssKommentarePlugin\(\)\]\.concat\(registerProjektionPlugin\(\), PLAN\.plugin, assetGrenze\(MAX_ASSETS\), faulKarte\(\)\),/);
  });
  // 22.12, 14:30 (COORD2, hotfix demandé par le Chef) : allumé, l'interrupteur laissait « Profil wählen » (compte à plusieurs
  // profils, premier démarrage) sans mise en page, 4,1 s au téléphone simulé : la liste ne connaissait que .pw-tile et .pw-out.
  // Il est retiré de build-schalter.json et ne peut y revenir qu'avec toutes les règles de cet écran.
  it("l'interrupteur n'est allumé que si la feuille critique habille l'écran « Profil wählen »", async () => {
    const an = JSON.parse(fs.readFileSync(new URL("../../../build-schalter.json", import.meta.url), "utf8"))[CSS_KRITISCH_SCHALTER] === "an";
    const klassen = (css) => new Set(css.match(/\.pw-[a-z0-9-]+/g) || []);
    const { m } = await stilLaden();
    const voll = klassen(m.css), kritisch = klassen(GEN.css);
    expect(voll.size).toBeGreaterThan(10);
    const fehlt = [...voll].filter((k) => !kritisch.has(k)).sort();
    expect(an ? fehlt : []).toEqual([]);
  });
});

const PROBE = `/* tête */
.a{color:red}
.b , .c{color:blue}
@media (max-width:600px){ .a{color:green} .z{color:pink} }
@media (min-width:9999px){ .z{margin:0} }
@supports (display:grid){ @media print{ .a{display:grid} } }
@keyframes k{ from{opacity:0} to{opacity:1} }
@font-face{ font-family:x; src:url(x.woff2) }
.z{color:black}
.a:hover{color:gold}
`;

describe("② la feuille critique", () => {
  it("clé = @-règles englobantes » sélecteur, blancs et commentaires réduits", () => {
    const k = alleSchluessel(PROBE);
    expect(k).toEqual([".a", ".b , .c", "@media (max-width:600px) » .a", "@media (max-width:600px) » .z", "@media (min-width:9999px) » .z",
      "@supports (display:grid) » @media print » .a", ".z", ".a:hover"]);
    expect(alleSchluessel(".b ,\n   .c /* x */ { color: blue }")).toEqual([".b , .c"]);
  });
  it("garde l'ordre, les @media habités, tout @keyframes / @font-face ; ôte le reste", () => {
    const { css, behalten, weg } = teilmenge(PROBE, [".a", "@media (max-width:600px) » .a", "@supports (display:grid) » @media print » .a", ".a:hover"]);
    expect(behalten).toBe(4); expect(weg).toBe(4);
    expect(alleSchluessel(css)).toEqual([".a", "@media (max-width:600px) » .a", "@supports (display:grid) » @media print » .a", ".a:hover"]);
    expect(css).toContain("@keyframes k"); expect(css).toContain("@font-face");
    expect(css).not.toContain("9999px"); expect(css).not.toContain("tête"); expect(css).not.toContain(".z");
    const i = (s) => css.indexOf(s);
    expect(i(".a{color:red}")).toBeLessThan(i("@media (max-width:600px)")); expect(i("@media (max-width:600px)")).toBeLessThan(i(".a:hover"));
  });
  it("une liste vide ne garde aucune règle de style", () => {
    const { behalten, css } = teilmenge(PROBE, []);
    expect(behalten).toBe(0); expect(alleSchluessel(css)).toEqual([]);
  });
});

describe("③ la liste générée (--pruefen) et la vraie feuille", () => {
  it("css-kritisch.mjs --pruefen rend 0 : règles présentes, texte et empreinte de la feuille d'aujourd'hui", () => {
    const out = execFileSync(process.execPath, ["scripts/c2-vitesse/css-kritisch.mjs", "--pruefen"], { cwd: PFADE.racine, encoding: "utf8" });
    expect(out).toMatch(/0 disparues ; texte à jour ; empreinte à jour ; fichier à jour/);
  }, 60000);
  it("le texte critique = la sélection de la feuille d'aujourd'hui ; une petite part ; une sous-suite dans l'ordre", async () => {
    const stil = await stilLaden();
    expect(GEN.hash).toBe(quellenHash());
    expect(GEN.dateien).toEqual(quellenDateien());
    expect(GEN.dateien).toContain("src/styles.js");
    expect(new Set(GEN.regeln).size).toBe(GEN.regeln.length);
    const { css } = teilmenge(stil.m.css, GEN.regeln);
    expect(GEN.css).toBe(css);
    expect(css.length).toBeLessThan(stil.m.css.length * 0.1);
    const alle = alleSchluessel(stil.m.css); let j = 0;
    for (const k of alleSchluessel(css)) { while (j < alle.length && alle[j] !== k) j++; expect(j).toBeLessThan(alle.length); j++; }
  }, 60000);
});

describe("④ les jetons du module virtuel", () => {
  it("mêmes noms et valeurs que tokens.js ; un écart arrête la génération", async () => {
    const stil = await stilLaden();
    expect(GEN.jetons).toEqual(jetonsPruefen(stil));
    const code = virtuellCode(GEN);
    expect(code).toContain(`from ${JSON.stringify(PFADE.tokens)}`);
    expect(code).toMatch(/export \{ C, FONT_MONO, FONT_STACK, FS_SKALA, SEITE_SKALA \}/);
    expect(code).toContain("export const css = " + JSON.stringify(GEN.css) + ";");
    expect(() => jetonsPruefen({ m: { ...stil.m, X: 1 }, tok: stil.tok })).toThrow(/absent de styles\/tokens/);
    expect(() => jetonsPruefen({ m: { ...stil.m, C: { ...stil.m.C, bg: "#000" } }, tok: stil.tok })).toThrow(/diffère/);
    expect(() => jetonsPruefen({ m: { ...stil.m, css: "" }, tok: stil.tok })).toThrow(/feuille/);
    expect(() => virtuellCode({ ...GEN, jetons: ["css"] })).toThrow(/jeton/);
  }, 60000);
});

describe("⑤ la redirection (resolveId)", () => {
  const [p] = cssKritischPlugin(AN, { gen: GEN, hash: GEN.hash });
  const ctx = { resolve: async (s, imp) => ({ id: s.startsWith("/") ? s : new URL(s, "file://" + imp).pathname }) };
  const r = (s, imp) => p.resolveId.call(ctx, s, imp, {});
  const app = PFADE.styles.replace("/styles.js", "/legacy/App.jsx");
  it("styles.js → module virtuel, pour tout importeur sauf styles.js", async () => {
    expect(await r("../styles.js", app)).toBe(VIRTUELL);
    expect(await r("../styles.js", PFADE.hook)).toBe(VIRTUELL);
    expect(await r("./styles.js", PFADE.styles.replace("/styles.js", "/main.jsx"))).toBe(VIRTUELL);
    expect(await r("../styles.js", PFADE.styles.replace("/styles.js", "/styles/qualitaet.js"))).toBe(VIRTUELL);
    expect(await r("./styles/tokens.js", PFADE.styles)).toBe(null);
  });
  it("?voll1221 depuis la variante → le vrai styles.js (id à part) ; d'ailleurs → virtuel", async () => {
    expect(await r("../styles.js" + VOLL_SUFFIX, PFADE.hookKritisch)).toBe(PFADE.styles + VOLL_SUFFIX);
    expect(await r("../styles.js" + VOLL_SUFFIX, app)).toBe(VIRTUELL);
  });
  it("le module virtuel se charge du texte généré, rien d'autre", () => {
    expect(p.load(VIRTUELL)).toBe(virtuellCode(GEN));
    expect(p.load(PFADE.styles)).toBe(null);
  });
  it("useAppStil.js → la variante, sauf depuis la variante elle-même", async () => {
    expect(await r("../hooks/useAppStil.js", app)).toBe(PFADE.hookKritisch);
    expect(await r("./useAppStil.js", PFADE.hookKritisch)).toBe(null);
    expect(await r("../lib/leerlauf.js", PFADE.hookKritisch)).toBe(null);
    expect(await r("react", app)).toBe(null);
  });
});

// ---- ⑥ la variante du hook, dans un document minimal (pas de jsdom dans le dépôt) ----------------------------------
function fauxDocument() {
  const els = new Map(); const head = { kinder: [], appendChild(e) { this.kinder.push(e); if (e.id) els.set(e.id, e); return e; } };
  let schirm = false, wahl = false;
  return {
    head, setSchirm(v) { schirm = v; }, setWahl(v) { wahl = v; },
    createElement: () => { const e = { _id: "", textContent: "" }; Object.defineProperty(e, "id", { get() { return e._id; }, set(v) { e._id = v; els.set(v, e); } }); return e; },
    getElementById: (id) => els.get(id) || null,
    querySelector: (s) => (s === '[data-anker$=".schirm"]' && schirm ? {} : s === ".pw-root" && wahl ? {} : null),
  };
}
function fauxFenster() {
  const hoerer = new Map(); let t = 0; const timer = new Map();
  return {
    addEventListener: (typ, f) => { hoerer.set(typ, f); }, removeEventListener: (typ) => { hoerer.delete(typ); },
    feuern: (typ) => { const f = hoerer.get(typ); if (f) f(); }, hoerer,
    setTimeout: (f, ms) => { const id = ++t; timer.set(id, setTimeout(f, ms)); return id; }, clearTimeout: (id) => { clearTimeout(timer.get(id)); timer.delete(id); },
  };
}

describe("⑥ la variante useAppStilKritisch1221", () => {
  let doc, fen, H, K;
  beforeEach(async () => {
    vi.useFakeTimers();
    vi.resetModules();
    doc = fauxDocument(); fen = fauxFenster();
    vi.stubGlobal("document", doc);
    H = await import("../../hooks/useAppStilKritisch1221.js");
    K = (await import("../../styles.js")).css;   // sans plugin (vitest) : la « critique » est la feuille entière ; on suit l'identité
    H._zuruecksetzen1221();
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  const text = () => doc.getElementById(H.APP_STIL_ID).textContent;

  it("une touche : la feuille entière remplace la critique dans le MÊME élément ; la critique ne revient plus", async () => {
    H.appStilEinsetzen();   // la critique, posée (pas de plan : vollPlanen est appelé à la main avec un chargeur de banc)
    const el = doc.getElementById(H.APP_STIL_ID);
    expect(text()).toBe(K);
    const laden = vi.fn(async () => "VOLL{}");
    H._zuruecksetzen1221(); H.vollPlanen({ laden, fenster: fen, doc });
    expect(laden).not.toHaveBeenCalled();
    fen.feuern("pointerdown");
    await vi.runOnlyPendingTimersAsync(); await Promise.resolve(); await Promise.resolve();
    expect(laden).toHaveBeenCalledTimes(1);
    expect(doc.getElementById(H.APP_STIL_ID)).toBe(el);
    expect(text()).toBe("VOLL{}");
    expect(doc.head.kinder).toHaveLength(1);
    H.appStilEinsetzen(); H.AppStil({}); H.useAppStil(K);
    expect(text()).toBe("VOLL{}");
    H.appStilEinsetzen("AUTRE{}");   // un texte explicite autre que la critique passe tel quel (comme useAppStil.js)
    expect(text()).toBe("AUTRE{}");
    expect(fen.hoerer.size).toBe(0);   // les écoutes sont retirées
  });
  it("la borne : sans écran ni touche, la feuille entière arrive après OBERGRENZE_MS", async () => {
    H.appStilEinsetzen(); H._zuruecksetzen1221();
    const laden = vi.fn(async () => "VOLL2{}");
    H.vollPlanen({ laden, fenster: fen, doc, grenze: 2500 });
    await vi.advanceTimersByTimeAsync(2400); expect(laden).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(200); await Promise.resolve(); await Promise.resolve();
    expect(laden).toHaveBeenCalledTimes(1); expect(text()).toBe("VOLL2{}");
  });
  it("un écran là + le creux : la feuille entière arrive avant la borne", async () => {
    H.appStilEinsetzen(); H._zuruecksetzen1221();
    const laden = vi.fn(async () => "VOLL3{}");
    H.vollPlanen({ laden, fenster: fen, doc, grenze: 60000 });
    await vi.advanceTimersByTimeAsync(500); expect(laden).not.toHaveBeenCalled();
    doc.setSchirm(true);
    await vi.advanceTimersByTimeAsync(800); await Promise.resolve(); await Promise.resolve();
    expect(laden).toHaveBeenCalledTimes(1); expect(text()).toBe("VOLL3{}");
  });
  it("un chargement raté laisse la critique ; un nouvel essai pose la feuille entière", async () => {
    H.appStilEinsetzen(); H._zuruecksetzen1221();
    const laden = vi.fn(async () => { throw new Error("hors ligne"); });
    expect(await H.vollEinsetzen(laden)).toBe(false);
    expect(text()).toBe(K);
    expect(await H.vollEinsetzen(async () => "VOLL4{}")).toBe(true);
    expect(text()).toBe("VOLL4{}");
  });
  it("HOTFIX 22.12 · « Profil wählen » compte comme un écran : la feuille entière vient au creux, sans attendre la borne ni un doigt", async () => {
    H.appStilEinsetzen(); H._zuruecksetzen1221();
    const laden = vi.fn(async () => "VOLL5{}");
    H.vollPlanen({ laden, fenster: fen, doc, grenze: 60000 });
    await vi.advanceTimersByTimeAsync(500); expect(laden).not.toHaveBeenCalled();
    doc.setWahl(true);
    await vi.advanceTimersByTimeAsync(800); await Promise.resolve(); await Promise.resolve();
    expect(laden).toHaveBeenCalledTimes(1); expect(text()).toBe("VOLL5{}");
  });
  it("HOTFIX 22.12 · le téléchargement échoue deux fois : redemandé tout seul, l'écran ne reste jamais sur la feuille critique", async () => {
    H.appStilEinsetzen(); H._zuruecksetzen1221();
    let n = 0; const laden = vi.fn(async () => { n += 1; if (n < 3) throw new Error("hors ligne"); return "VOLL6{}"; });
    H.vollPlanen({ laden, fenster: fen, doc, grenze: 100 });
    await vi.advanceTimersByTimeAsync(200); expect(laden).toHaveBeenCalledTimes(1); expect(text()).toBe(K);
    await vi.advanceTimersByTimeAsync(H.WIEDER_MS + 50); expect(laden).toHaveBeenCalledTimes(2); expect(text()).toBe(K);
    await vi.advanceTimersByTimeAsync(H.WIEDER_MS + 50); expect(laden).toHaveBeenCalledTimes(3); expect(text()).toBe("VOLL6{}");
    await vi.advanceTimersByTimeAsync(5 * H.WIEDER_MS); expect(laden).toHaveBeenCalledTimes(3);
  });
  it("hors navigateur (pas de document) : rien n'est posé, rien n'est planifié", async () => {
    vi.unstubAllGlobals(); vi.stubGlobal("document", undefined);
    H._zuruecksetzen1221();
    expect(H.appStilEinsetzen()).toBe(false);
    expect(H.vollPlanen({ fenster: null, doc: null })).toBeTypeOf("function");
  });
});
