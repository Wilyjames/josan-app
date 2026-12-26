// K7 · 25.12.2026 — perf:css_start_1225 : la feuille de départ ne peut rien oublier de ce que le code du démarrage dessine ; la feuille entière prend sa place, une fois.
// Dans l'app montée (16 profils, « Profil wählen », deux largeurs) : scripts/css-messung-1223/start-feuille-1225.mjs.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
vi.mock("virtual:app-stil-url", () => ({ default: "/assets/app-stil-ganz.css" }));
import { cssStartAn, cssStartPlugin, namenPruefer, startCode, startFeuille, verlangt, UMSCHREIBEN, WURZELN } from "../../../scripts/lib/css-start-1225.mjs";
import { istVeralteterChunk } from "../../lib/chunkFehler.js";
import * as N from "../../lib/nachDerLage.js"; import * as L from "../../lib/appStilLaden1223.js";
const lies = (f) => fs.readFileSync(f, "utf8"), AN = { VITE_PERF_CSS_START_1225: "an", VITE_PERF_CSS_DATEI_1223: "an", VITE_PERF_MA_LEICHT_1223: "an" }, tick = () => new Promise((r) => setTimeout(r, 5));

describe("la feuille de départ", () => {
  const code = 'a("card ja");b(`kf-${x}`);c("mat-"+y);d(`${z}-gross`);e(z+"_klein");f({id:"kopf"})';
  it("un nom écrit, ou formé devant ou derrière, peut exister ; les autres non", () => {
    const k = namenPruefer(code); for (const n of ["card", "ja", "kf-lage", "mat-rot", "tuer-gross", "tuer_klein", "kopf"]) expect(k(n), n).toBe(true); for (const n of ["lohn", "kfz", "matte", "karte"]) expect(k(n), n).toBe(false);
  });
  it("ce qu'un sélecteur exige : ni :not / :is / :where / :has, ni les attributs", () => {
    expect(verlangt(".a.b:not(.c:is(.d)) > #e:has(> .f)[data-x=\".g\"]::before")).toEqual(["a", "b", "e"]); expect(verlangt(":is(.x, .y) p")).toEqual([]);
  });
  it("garde l'ordre, les @media, les éléments nus, toutes les @keyframes ; une seule branche possible suffit", () => {
    const r = startFeuille('p{x:1}.lohn{x:2}.card{x:3}.lohn .card,.kf-a{x:4}@media (max-width:9px){.lohn{x:5}.ja{x:6}}@media print{.lohn{x:7}}@keyframes lohn{from{x:8}}:is(.lohn,.card){x:9}.card\\:x{x:10}@font-face{x:11}', code).css.replace(/\s/g, "");
    expect(r).toBe('p{x:1}.card{x:3}.lohn.card,.kf-a{x:4}@media(max-width:9px){.ja{x:6}}@keyframeslohn{from{x:8}}:is(.lohn,.card){x:9}.card\\:x{x:10}@font-face{x:11}');
  });
  it("le code du démarrage : les racines et tout ce qu'elles importent ; une racine perdue arrête le build", () => {
    const c = (n, m, i = []) => ({ type: "chunk", fileName: n, moduleIds: m, imports: i, code: n + ";" }), b = { a: c("a.js", WURZELN.map((w) => "/r" + w), ["b.js"]), b: c("b.js", []), c: c("c.js", []) };
    expect(startCode(b)).toBe("a.js;\nb.js;"); expect(() => startCode({ b: b.b })).toThrow(/introuvable/);
  });
  it("éteinte, ou sans l'une des deux clés dont elle dépend : aucun plugin", () => {
    expect(cssStartAn(AN)).toBe(true); for (const k of Object.keys(AN)) expect(cssStartPlugin({ env: { ...AN, [k]: "aus" } }), k).toEqual([]); expect(cssStartPlugin({ env: {} })).toEqual([]);
  });
  it("les deux chargeurs se réécrivent encore ; un texte changé arrête le build", () => {
    for (const [f, u] of Object.entries(UMSCHREIBEN)) { const n = u(lies("." + f)); expect(n).toContain("mitVollemStil as __voll"); expect(n.split("__voll(").length).toBe(2); expect(() => u("const a = 1;")).toThrow(/n'est pas une seule fois/); }
  });
});

class Knoten {
  constructor(art) { this.nodeName = art.toUpperCase(); this.a = {}; this.kinder = []; this.parentNode = null; this.h = {}; }
  setAttribute(k, v) { this.a[k] = String(v); } getAttribute(k) { return k in this.a ? this.a[k] : null; } hasAttribute(k) { return k in this.a; } removeAttribute(k) { delete this.a[k]; }
  addEventListener(t, f) { (this.h[t] = this.h[t] || []).push(f); } melden(t) { (this.h[t] || []).splice(0).forEach((f) => f({ type: t })); }
  remove() { if (this.parentNode) { this.parentNode.kinder = this.parentNode.kinder.filter((x) => x !== this); this.parentNode = null; } }
  insertBefore(n, v) { n.remove(); const i = v ? this.kinder.indexOf(v) : this.kinder.length; this.kinder.splice(i, 0, n); n.parentNode = this; return n; } appendChild(n) { return this.insertBefore(n, null); }
  get children() { return this.kinder; } get isConnected() { return !!this.parentNode; } get nextSibling() { const k = this.parentNode.kinder; return k[k.indexOf(this) + 1] || null; }
}
for (const k of ["id", "media", "href", "rel"]) Object.defineProperty(Knoten.prototype, k, { get() { return this.a[k] || ""; }, set(v) { this.a[k] = String(v); } });

describe("dans la page", () => {
  let doc; const kopf = () => doc.head.kinder.map((e) => e.id + "=" + e.href.split("/").pop()), stil = () => doc.getElementById(L.APP_STIL_ID), voll = () => doc.getElementById(L.VOLL_ID);
  const seite = (pfad = "/lage", meta = "/assets/app-stil-start-a.css") => { const head = new Knoten("head"); doc = { head, createElement: (x) => new Knoten(x), getElementById: (id) => head.kinder.find((x) => x.id === id) || null, querySelector: () => (meta ? { getAttribute: () => meta } : null) }; vi.stubGlobal("document", doc); vi.stubGlobal("location", { pathname: pfad }); };
  beforeEach(() => { vi.useRealTimers(); seite(); }); afterEach(() => { L._zuruecksetzen(); vi.useRealTimers(); vi.unstubAllGlobals(); });
  it("l'accueil prend la feuille de départ ; une autre adresse, ou une page sans la balise, la feuille entière", () => {
    for (const [p, m, soll] of [["/lage", 1, "start-a"], ["/", 1, "start-a"], ["/ma/plan", 1, "start-a"], ["/lohn", 1, "ganz"], ["/ma/team", 1, "ganz"], ["/lage", 0, "ganz"]]) { seite(p, m ? undefined : null); L.appStilLaden(); expect(stil().href, p).toBe(`/assets/app-stil-${soll}.css`); L._zuruecksetzen(); }
  });
  it("l'app elle-même n'attend personne ; ce qui se charge après son premier dessin attend la feuille entière, qui prend la place exacte", async () => {
    const app = L.mitVollemStil(() => L.mitAppStil(Promise.resolve("app"))); stil().melden("load"); expect(await app).toBe("app"); expect(voll()).toBe(null);
    L.appStilAn(stil()); const nach = new Knoten("style"); nach.id = "nach"; doc.head.appendChild(nach);
    let da = null; const teil = L.mitVollemStil(() => Promise.resolve("teil")).then((m) => { da = m; }); await tick(); expect(da).toBe(null); expect(voll().media).toBe("not all"); expect(kopf().map((x) => x.split("=")[0])).toEqual([L.APP_STIL_ID, L.VOLL_ID, "nach"]);
    voll().melden("load"); await teil; expect(da).toBe("teil"); expect(kopf()).toEqual([L.APP_STIL_ID + "=app-stil-ganz.css", "nach="]); expect(stil().hasAttribute("media")).toBe(false);
    expect(await L.mitVollemStil(() => Promise.resolve(2))).toBe(2); expect(kopf()).toHaveLength(2);
  });
  it("un groupe tardif demandé avant le premier dessin l'attend, puis la feuille", async () => {
    let da = false; L.appStilLaden(); const g = L.mitVollemStil(() => Promise.resolve(1), true).then(() => { da = true; }); await tick(); expect([da, voll()]).toEqual([false, null]); L.appStilAn(stil()); await tick(); expect(da).toBe(false); voll().melden("load"); await g; expect(da).toBe(true);
  });
  it("au bureau (26.12.2026) : après les chiffres de la Lage, pas avant ; un bandeau dont les règles sont au départ (START_STIL) ne l'attend ni ne la demande", async () => {
    N._lageVergessen(); vi.useFakeTimers(); L.appStilLaden(); L.appStilAn(stil()); await vi.advanceTimersByTimeAsync(20000); expect(voll()).toBe(null);
    const band = { START_STIL: true }; expect(await L.mitVollemStil(() => Promise.resolve(band))).toBe(band); expect(voll()).toBe(null);
    N.lageZeigt(); await vi.advanceTimersByTimeAsync(5); expect(voll()).not.toBe(null); N._lageVergessen();
  });
  it("personne ne la demande : elle vient quand même, 2,5 s après la première image", () => { seite("/ma/plan"); vi.useFakeTimers(); L.appStilLaden(); L.appStilAn(stil()); vi.advanceTimersByTime(L.VOLL_NACH_MS - 1); expect(voll()).toBe(null); vi.advanceTimersByTime(1); expect(voll()).not.toBe(null); });
  it("elle tombe : l'écran échoue comme un morceau manquant, l'ancienne reste, et elle se redemande seule", async () => {
    vi.useFakeTimers(); L.appStilLaden(); L.appStilAn(stil()); const p = L.mitVollemStil(() => Promise.resolve(1)).catch((e) => e); await vi.advanceTimersByTimeAsync(1); voll().melden("error"); expect(istVeralteterChunk(await p)).toBe(true); expect(kopf()).toEqual([L.APP_STIL_ID + "=app-stil-start-a.css"]);
    await vi.advanceTimersByTimeAsync(L.WIEDER_MS); expect(voll()).not.toBe(null);
  });
  it("sans la feuille de départ, rien de plus : aucune seconde feuille", async () => { seite("/lohn"); L.appStilLaden(); L.appStilAn(stil()); stil().melden("load"); expect(await L.mitVollemStil(() => Promise.resolve(3))).toBe(3); expect(kopf()).toHaveLength(1); });
});
