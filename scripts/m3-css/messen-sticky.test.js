// =============================================================================
//  W11 · 12.11.2026 (M2 pour M3) — le critère « sticky-transparent » de messen.js.
//  SANS NAVIGATEUR : un petit DOM de calcul (styles calculés donnés, géométrie
//  donnée) sur lequel la VRAIE fonction `messen` tourne telle qu'elle est passée
//  à page.evaluate. Aucune dépendance, aucun réseau.
//
//  Les arbres reprennent la structure des 5 familles que ma.json signalait
//  (100 occurrences, « fauxPositifsMarques ») : hôte plein écran transparent
//  `.ma-c2-hote.ma-c2-fix`, voile `.mx-scrim.on` (38 % clair, 72 % sombre),
//  voile `.modal-bg.mx-q-ub-bg` de l'Urlaub — chacun avec sa feuille opaque.
//  ① ROUGE avant le correctif : l'hôte et le voile étaient signalés ;
//  ② une VRAIE bande transparente qui porte son propre texte est TOUJOURS
//     signalée (sinon le banc ne discriminerait rien).
// =============================================================================
import { describe, it, expect, afterEach } from "vitest";
import { messen } from "./messen.js";

const TRANSPARENT = "rgba(0, 0, 0, 0)";
const VOLL = { left: 0, top: 0, right: 390, bottom: 800, width: 390, height: 800 };
const BALKEN = { left: 0, top: 0, right: 390, bottom: 56, width: 390, height: 56 };

class Txt { constructor(v) { this.nodeType = 3; this.nodeValue = v; this.parentElement = null; } get textContent() { return this.nodeValue; } }
class El {
  constructor(tag, opt = {}, kinder = []) {
    this.nodeType = 1; this.tagName = tag.toUpperCase();
    this.id = opt.id || ""; this.className = opt.cls || ""; this.anker = opt.anker || null;
    this.stil = opt.style || {}; this.rect = opt.rect || VOLL; this.parentElement = null; this.childNodes = [];
    this.classList = { contains: (c) => this.className.split(/\s+/).includes(c) };
    for (const k of kinder) this.append(k);
  }
  append(k) { const n = typeof k === "string" ? new Txt(k) : k; n.parentElement = this; this.childNodes.push(n); return this; }
  get children() { return this.childNodes.filter((n) => n.nodeType === 1); }
  get textContent() { return this.childNodes.map((n) => n.textContent).join(""); }
  get scrollWidth() { return this.rect.width; } get clientWidth() { return this.rect.width; }
  getAttribute(a) { return a === "data-anker" ? this.anker : null; }
  hasAttribute() { return false; }
  getBoundingClientRect() { return this.rect; }
  contains(x) { for (let e = x; e; e = e.parentElement) if (e === this) return true; return false; }
  closest() { return null; }
  querySelectorAll(s) { if (s !== "*") return []; const out = []; const lauf = (e) => { for (const k of e.children) { out.push(k); lauf(k); } }; lauf(this); return out; }
}
function textKnoten(root) { const out = []; const lauf = (e) => { for (const n of e.childNodes) { if (n.nodeType === 3) out.push(n); else lauf(n); } }; lauf(root); return out; }

const STANDARD = { position: "static", backgroundColor: TRANSPARENT, backgroundImage: "none", display: "block", visibility: "visible", opacity: "1",
  overflowX: "visible", clipPath: "none", clip: "auto", backdropFilter: "none", webkitBackdropFilter: "none", color: "rgb(20, 20, 20)", fontSize: "16px", fontWeight: "400" };

/** Pose `body` comme page courante et rend la mesure. */
function messe(...inhalt) {
  const body = new El("body", { rect: VOLL }, inhalt);
  const html = new El("html", { rect: VOLL }, [body]);
  globalThis.window = { innerWidth: 390, innerHeight: 800 };
  globalThis.matchMedia = () => ({ matches: true });
  globalThis.NodeFilter = { SHOW_TEXT: 4 };
  globalThis.getComputedStyle = (el, pseudo) => (pseudo ? { content: "none" } : { ...STANDARD, ...(el.stil || {}) });
  globalThis.document = {
    body, documentElement: html, scrollingElement: html, styleSheets: [],
    querySelectorAll: () => [],
    elementsFromPoint: () => [],
    createRange: () => ({ selectNodeContents() {}, getClientRects: () => [] }),
    createTreeWalker: (root, _was, filter) => {
      const liste = textKnoten(root).filter((n) => filter.acceptNode(n) === 1); let i = -1;
      return { nextNode: () => (++i < liste.length ? liste[i] : null) };
    },
  };
  return messen({ max: 50 });
}
afterEach(() => { for (const k of ["window", "matchMedia", "NodeFilter", "getComputedStyle", "document"]) delete globalThis[k]; });

const opak = (farbe) => ({ backgroundColor: farbe });
/** La feuille d'une modale : fixe et opaque, en-tête collant opaque, des cartes opaques — tout le texte est dessus. */
const feuille = (farbe) => new El("div", { cls: "mx-sheet on mx-sh-b", style: { position: "fixed", ...opak(farbe) }, rect: { left: 0, top: 80, right: 390, bottom: 800, width: 390, height: 720 } }, [
  new El("div", { cls: "mx-sh-h", style: { position: "sticky", backgroundColor: farbe }, rect: BALKEN }, [new El("b", { rect: BALKEN }, ["Neue Nachricht"])]),
  new El("div", { cls: "mx-card mx-rows", style: opak(farbe) }, [new El("span", {}, ["An wen?"]), new El("span", {}, ["Team Nord"])]),
]);
const hote = (anker, scrimAlpha, sheetFarbe, scrimId) => new El("div", { cls: "ma-c2-hote ma-c2-fix", anker, style: { position: "fixed" } }, [
  new El("div", { cls: "mx-scrim on", id: scrimId, style: { position: "fixed", backgroundColor: `rgba(11, 18, 32, ${scrimAlpha})` } }, [feuille(sheetFarbe)]),
]);

describe("① les faux positifs de ma.json ne sont plus signalés", () => {
  it("chat⧉neue-nachricht, clair : l'hôte .ma-c2-fix et le voile 38 % ne sont pas des bandes", () => {
    const m = messe(hote("ma-team-b1.neu-blatt", 0.38, "rgb(255, 255, 255)"));
    expect(m.sticky.map((x) => x.s)).toEqual([]);
    expect(m.n_sticky).toBe(0);
  });
  it("chat⧉neue-nachricht, sombre : voile 72 %, feuille sombre opaque", () => {
    expect(messe(hote("ma-team-b1.neu-blatt", 0.72, "rgb(28, 32, 40)")).n_sticky).toBe(0);
  });
  it("chat⧉antraege-belege : hôte ma-einreichen.blatt et voile #wsheet", () => {
    expect(messe(hote("ma-einreichen.blatt", 0.38, "rgb(255, 255, 255)", "wsheet")).n_sticky).toBe(0);
  });
  it("stunden⧉urlaub-beantragen : le voile .modal-bg.mx-q-ub-bg et sa modale opaque", () => {
    const m = messe(new El("div", { cls: "app-bg" }, [new El("div", { cls: "maapp" }, [
      new El("div", { cls: "modal-bg mx-q-ub-bg", style: { position: "fixed", backgroundColor: "rgba(11, 18, 32, 0.38)" } }, [
        new El("div", { cls: "modal mx-q-ub", style: opak("rgb(255, 255, 255)"), rect: { left: 0, top: 200, right: 390, bottom: 800, width: 390, height: 600 } }, [
          new El("div", { cls: "modal-h mx-q-ub-h", style: opak("rgb(255, 255, 255)") }, [new El("b", {}, ["Urlaub beantragen"])]),
        ]),
      ]),
    ])]));
    expect(m.n_sticky).toBe(0);
  });
});

describe("② une vraie bande transparente est TOUJOURS signalée", () => {
  it("en-tête collant transparent avec son propre texte", () => {
    const m = messe(new El("div", { cls: "kopf", style: { position: "sticky" }, rect: BALKEN }, ["Wochenplan KW 46"]));
    expect(m.sticky.map((x) => x.s)).toEqual(["div.kopf"]);
  });
  it("barre fixe transparente, texte dans un <span> sans fond", () => {
    const m = messe(new El("div", { cls: "leiste", style: { position: "fixed" }, rect: BALKEN }, [new El("span", {}, ["Speichern"])]));
    expect(m.n_sticky).toBe(1);
  });
  it("un enfant translucide (50 %) ne couvre pas : signalée", () => {
    const m = messe(new El("div", { cls: "leiste", style: { position: "fixed" }, rect: BALKEN }, [
      new El("div", { cls: "halb", style: { backgroundColor: "rgba(255, 255, 255, 0.5)" } }, ["Speichern"]),
    ]));
    expect(m.n_sticky).toBe(1);
  });
  it("voile translucide avec un texte posé DIRECTEMENT dessus : signalé", () => {
    const m = messe(new El("div", { cls: "mx-scrim on", style: { position: "fixed", backgroundColor: "rgba(11, 18, 32, 0.38)" } }, [
      new El("p", {}, ["Wird geladen …"]), feuille("rgb(255, 255, 255)"),
    ]));
    expect(m.sticky.map((x) => x.s)).toEqual(["div.mx-scrim.on"]);
  });
});

describe("③ ce qui n'a jamais été un défaut le reste", () => {
  it("bande collante opaque avec texte : rien", () => {
    expect(messe(new El("div", { cls: "kopf", style: { position: "sticky", backgroundColor: "rgb(255, 255, 255)" }, rect: BALKEN }, ["Wochenplan"])).n_sticky).toBe(0);
  });
  it("bande transparente dont le seul texte est caché (display:none) : rien", () => {
    expect(messe(new El("div", { cls: "leiste", style: { position: "fixed" }, rect: BALKEN }, [
      new El("span", { style: { display: "none" } }, ["versteckt"]),
    ])).n_sticky).toBe(0);
  });
});
