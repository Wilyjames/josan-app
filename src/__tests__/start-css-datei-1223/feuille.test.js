// Z4 · 23.12.2026 — perf:css_datei_1223 : la feuille de l'app en un vrai fichier. Même texte, même place, jamais d'écran nu.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
vi.mock("virtual:app-stil-url", () => ({ default: "/assets/app-stil-bank.css" }));
import { cssDateiAn, cssDateiPlugin, laderUmschreiben, virtuellCode, LADER, appStilText } from "../../../scripts/lib/css-datei-1223.mjs";
import { PFADE } from "../../../scripts/lib/css-kritisch-1221.mjs";
import { istVeralteterChunk } from "../../lib/chunkFehler.js";
import * as L from "../../lib/appStilLaden1223.js";
import * as H from "../../hooks/useAppStilDatei1223.js";
import { css as HEUTE } from "../../styles.js";

/** Un <head> minuscule (pas de jsdom ici) : l'ordre des nœuds, les attributs, `load` et `error`. Les vraies pages : l'app montée dans Chromium, voir la fiche. */
class Knoten {
  constructor(art) { this.nodeName = art.toUpperCase(); this.a = {}; this.kinder = []; this.parentNode = null; this.h = {}; }
  setAttribute(k, v) { this.a[k] = String(v); } getAttribute(k) { return k in this.a ? this.a[k] : null; } hasAttribute(k) { return k in this.a; } removeAttribute(k) { delete this.a[k]; }
  addEventListener(t, f) { (this.h[t] = this.h[t] || []).push(f); } melden(t) { (this.h[t] || []).splice(0).forEach((f) => f({ type: t })); }
  remove() { if (this.parentNode) { this.parentNode.kinder = this.parentNode.kinder.filter((x) => x !== this); this.parentNode = null; } }
  insertBefore(n, v) { n.remove(); const i = v ? this.kinder.indexOf(v) : this.kinder.length; this.kinder.splice(i, 0, n); n.parentNode = this; return n; } appendChild(n) { return this.insertBefore(n, null); }
  get children() { return this.kinder; }
  get isConnected() { return !!this.parentNode; }
}
for (const k of ["id", "media", "href", "rel"]) Object.defineProperty(Knoten.prototype, k, { get() { return this.a[k] || ""; }, set(v) { this.a[k] = String(v); } });
const seite = () => { const head = new Knoten("head"); return { head, createElement: (x) => new Knoten(x), getElementById: (id) => head.kinder.find((x) => x.id === id) || null }; };

const AN = { VITE_PERF_CSS_DATEI_1223: "an" };
import { LESER, leserSpaeter } from "../../../scripts/lib/app-teile.mjs";
describe("l'interrupteur de build", () => {
  it("AUS, « AN », 1 ou rien : aucun plugin ; avec la feuille en deux temps : celle-ci garde la main", () => {
    for (const e of [{}, { VITE_PERF_CSS_DATEI_1223: "AN" }, { VITE_PERF_CSS_DATEI_1223: "1" }, { ...AN, VITE_PERF_CSS_KRITISCH_1221: "an" }]) { expect(cssDateiAn(e)).toBe(false); expect(cssDateiPlugin({ env: e })).toEqual([]); }
    expect(cssDateiPlugin({ env: AN })).toHaveLength(1);
  });
  it("chaque chargement de l'app attend la feuille ; un chargeur sans App.jsx arrête le build", () => {
    for (const f of LADER) { const roh = fs.readFileSync(PFADE.racine + f, "utf8"), neu = laderUmschreiben(roh, f); const n = roh.split(/import\(\s*"(?:\.{1,2}\/)+legacy\/App\.jsx"/).length - 1; expect(n).toBeGreaterThan(0); expect(neu.split("__mitAppStil(import(").length - 1).toBe(n); }
    expect(() => laderUmschreiben("const a = 1;", "/src/x.js")).toThrow(/introuvable/);
  });
  it("aucun autre fichier ne charge App.jsx à la demande", () => {
    const alle = fs.readdirSync(PFADE.racine + "/src", { recursive: true }).map(String).filter((f) => /\.jsx?$/.test(f) && !f.includes("__tests__"));
    const da = alle.filter((f) => /(?<!\/\/.*)import\(\s*"[./]*legacy\/App\.jsx"\s*\)/.test(fs.readFileSync(PFADE.racine + "/src/" + f, "utf8"))).map((f) => "/src/" + f.split("\\").join("/")).sort();
    // 25.12 : « Plan als PDF » de Wily prend un NOM d'App.jsx au clic, quand l'app est déjà là avec sa feuille ; ce n'est pas un chargement de l'app. Chaque lecteur de ce genre est nommé dans LESER.
    const amKlick = da.filter((f) => LESER[f] && leserSpaeter(fs.readFileSync(PFADE.racine + f, "utf8")).length);
    expect(amKlick).toEqual(["/src/modules/assistent/alltag1224.js"]);
    expect(da.filter((f) => !amKlick.includes(f))).toEqual([...LADER].sort());
  });
  it("les jetons restent, la chaîne est vide ; le texte construit est celui d'aujourd'hui", async () => {
    const { css, namen } = await appStilText(); expect(css).toBe(HEUTE); const c = virtuellCode(namen); expect(c).toContain('export const css = "";'); expect(c).toMatch(/\bC\b.*FONT_STACK/); expect(() => virtuellCode(["a-b"])).toThrow(/illisible/);
  }, 120000);
});

describe("dans la page", () => {
  let doc; const kopf = () => doc.head.kinder.map((e) => e.id);
  const stil = (id, art = "style") => { const e = doc.createElement(art); e.id = id; if (art === "link") e.rel = "stylesheet"; doc.head.appendChild(e); return e; };
  beforeEach(() => { doc = seite(); vi.stubGlobal("document", doc); });
  afterEach(() => { L._zuruecksetzen(); vi.unstubAllGlobals(); });
  const melden = (typ) => doc.getElementById(L.APP_STIL_ID).melden(typ);
  it("éteinte jusqu'au premier dessin, puis allumée une fois ; l'app attend la fin du chargement", async () => {
    let da = false; const p = L.mitAppStil(Promise.resolve({ default: 1 })).then((m) => { da = true; return m; }); await new Promise((r) => setTimeout(r, 5));
    const el = doc.getElementById(L.APP_STIL_ID); expect(el.media).toBe("not all"); expect(da).toBe(false); melden("load"); expect(await p).toEqual({ default: 1 }); expect(el.media).toBe("not all");
    expect(H.appStilEinsetzen("peu importe")).toBe(true); expect(el.hasAttribute("media")).toBe(false); expect(H.appStilEinsetzen()).toBe(false); expect(kopf().filter((x) => x === L.APP_STIL_ID)).toHaveLength(1);
  });
  it("la place : ce qui arrive avant le premier dessin passe avant elle, ce qui arrive après passe après", () => {
    stil("a"); L.appStilLaden(); stil("b"); stil("c", "link"); const m = doc.createElement("meta"); m.id = "m"; doc.head.appendChild(m); H.appStilEinsetzen(); stil("d");
    expect(kopf().filter((x) => x !== "m")).toEqual(["a", "b", "c", L.APP_STIL_ID, "d"]); expect(Object.prototype.hasOwnProperty.call(doc.head, "appendChild")).toBe(false);
  });
  // MA-1 (24.12.) : sous perf:ma_leicht_1223 l'assistant, le moteur ou le bureau tirent les feuilles du Mitarbeiter avant le premier dessin ; elles restent après
  it("les feuilles du Mitarbeiter passent après elle, arrivées avant ou pendant ; les autres avant", () => {
    const ma = (id, n) => { const e = doc.createElement("link"); e.id = id; e.rel = "stylesheet"; e.href = "/assets/" + n; doc.head.appendChild(e); };
    ma("g", "geteilt-B1K4UBIM.css"); ma("ma", "geteilt-ma-DgeUiw98.css"); L.appStilLaden(); ma("b", "geteilt-buero-CZmFRozP.css"); ma("s", "geteilt-ma-spaet-DKRR-tzf.css"); H.appStilEinsetzen();
    expect(kopf()).toEqual(["g", "b", L.APP_STIL_ID, "ma", "s"]);
  });
  it("la feuille en chaîne (sans css_datei) prend la même place", async () => {
    const { appStilEinsetzen } = await import("../../hooks/useAppStil.js"); const e = doc.createElement("link"); e.id = "ma"; e.rel = "stylesheet"; e.href = "/assets/geteilt-ma-DgeUiw98.css"; stil("a"); doc.head.appendChild(e);
    appStilEinsetzen("x{}"); expect(kopf()).toEqual(["a", L.APP_STIL_ID, "ma"]);
  });
  it("le raccourci déjà posé sur le <head> (perf:app_tempo_1223) est rendu tel quel", () => {
    const vorher = doc.head.appendChild, eigen = function (n) { return vorher.call(this, n); }; doc.head.appendChild = eigen; L.appStilLaden(); expect(doc.head.appendChild).not.toBe(eigen); H.appStilEinsetzen(); expect(doc.head.appendChild).toBe(eigen);
  });
  it("le fichier ne vient pas : l'app échoue comme un morceau manquant, et l'essai suivant repart de zéro", async () => {
    const p = L.mitAppStil(Promise.resolve(1)); melden("error"); const f = await p.catch((e) => e); expect(istVeralteterChunk(f)).toBe(true); expect(kopf()).toEqual([]); const q = L.mitAppStil(Promise.resolve(2)); melden("load"); expect(await q).toBe(2);
  });
  it("dessinée sans chargement préalable : la feuille part quand même, visible", () => { expect(H.appStilEinsetzen()).toBe(true); const el = doc.getElementById(L.APP_STIL_ID); expect(el.getAttribute("href")).toBe("/assets/app-stil-bank.css"); expect(el.hasAttribute("media")).toBe(false); });
});
