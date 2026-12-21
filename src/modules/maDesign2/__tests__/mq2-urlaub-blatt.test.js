// ============================================================
//  08.11 · MA-DESIGN-2c (inventaire premium n°7, BLOQUANT) — « Urlaub beantragen » ouvre une FEUILLE de la palette.
//   ① App.jsx, AntragModal, sur place (22520 lignes) : quand typ === "urlaub", le fond, la feuille (role=dialog) et
//      l'en-tête portent mx-q-ub* ; tuile d'icône de la palette (LinienIcon sonne) au lieu de 🏖 sur bleu nuit ; croix
//      LinienIcon avec aria-label ; 📄 (L22018) et ✕ (L22030) → LinienIcon doc / kreuz ; les autres types inchangés ;
//   ② urlaubBlatt.css, chargée par Stunden.jsx : en-tête au fond de la feuille, ::before/::after (dégradé, filet or)
//      éteints, croix --mx-ziel, pied centré ; jetons seulement (ni px brut, ni hex, ni rgba) ;
//   ③ sonde navigateur (scripts/css-mobil/ma-urlaub-blatt.mjs, clair + sombre, 320/390/1440) : 0 rouge ; son mutant
//      (classes retirées = l'ancienne modale) rouge à chaque taille ;
//   ④ mutants de source → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const Z = APP.split("\n");
const CSS = readFileSync(new URL("../urlaubBlatt.css", import.meta.url), "utf8");
const STUNDEN = readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));

const U = 'typ==="urlaub"';
const ZEILEN = {
  bg: '<div className={"modal-bg"+(typ==="urlaub"?" mx-q-ub-bg":"")} onClick=',
  blatt: '<div className={"modal"+(typ==="urlaub"?" mx-q-ub":"")} role="dialog" aria-modal="true" aria-label={tt(M.label)}>',
  kopf: '<div className={"modal-h"+(typ==="urlaub"?" mx-q-ub-h":"")}>{typ==="urlaub"?<span className="mx-tic mx-q-ub-ic" aria-hidden="true"><LinienIcon name="sonne" size={19}/></span>:<span className="antrag-ic" style={{background:M.c}}>{M.ic}</span>}',
  x: '<button className={"m-x"+(typ==="urlaub"?" mx-q-ub-x":"")} onClick={onClose} aria-label={tt("Schließen")}>{typ==="urlaub"?<LinienIcon name="kreuz" size={18}/>:tt("×")}</button>',
  doc: '}}><LinienIcon name="doc" size={16}/> {tt("Urlaubsantrag-Formular herunterladen / drucken")}</button>',
  weg: '><LinienIcon name="kreuz" size={14}/> {tt("Datei entfernen")}</button>',
};
const antragModal = (app) => { const a = app.indexOf("function AntragModal("); return app.slice(a, app.indexOf("\n}\n", a)); };
const app_ok = (app) => Object.values(ZEILEN).every((z) => app.includes(z))
  && !/📄|🏖/.test(antragModal(app).split("typ===\"krank\"")[0]) && !antragModal(app).includes('>✕ {tt("Datei entfernen")}');
const ohneKommentare = (c) => c.replace(/\/\*[\s\S]*?\*\//g, "");
// une condition @media ne peut pas lire un jeton CSS : elle seule est exemptée
const roh = (c) => [...ohneKommentare(c).replace(/@media \([^)]*\)/g, "@media").matchAll(/\d*\.?\d+(?:px|rem|em|pt|vw|vh)\b|#[0-9a-fA-F]{3,8}\b|rgba?\(/g)].map((m) => m[0]);
const regel = (c, sel) => { const i = c.indexOf(sel + "{"); return i < 0 ? "" : c.slice(i + sel.length + 1, c.indexOf("}", i)); };
const css_ok = (c) => /background:var\(--flaeche\)/.test(regel(c, ".maapp .modal.mx-q-ub>.modal-h.mx-q-ub-h"))
  && /display:none/.test(regel(c, ".maapp .modal.mx-q-ub>.modal-h.mx-q-ub-h::before,.maapp .modal.mx-q-ub>.modal-h.mx-q-ub-h::after"))
  && /min-width:var\(--mx-ziel\)/.test(regel(c, ".maapp .modal.mx-q-ub .m-x.mx-q-ub-x")) && /min-height:var\(--mx-ziel\)/.test(regel(c, ".maapp .modal.mx-q-ub .m-x.mx-q-ub-x"))
  && /justify-content:center/.test(regel(c, ".maapp .modal.mx-q-ub .m-actions :is(.btn-ghost,.btn-prim)"))
  && roh(c).length === 0;

describe("MA-DESIGN-2c · n°7, « Urlaub beantragen » en feuille de la palette", () => {
  it("① App.jsx : classes, icônes et nom de la croix, sur place", () => {
    expect(app_ok(APP)).toBe(true);
    expect(Z[21983]).toContain(ZEILEN.bg); expect(Z[21984]).toContain(ZEILEN.blatt);
    expect(Z[21985]).toContain(ZEILEN.kopf); expect(Z[21986]).toContain(ZEILEN.x);
    expect(Z[22017]).toContain(ZEILEN.doc); expect(Z[22029]).toContain(ZEILEN.weg);
    expect(APP.split(U + '?" mx-q-ub').length - 1).toBe(4);   // fond, feuille, en-tête, croix : jamais pour un autre type
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("② urlaubBlatt.css, chargée par Stunden.jsx, jetons seulement", () => {
    expect(STUNDEN).toContain('import "../urlaubBlatt.css";');
    expect(roh(CSS)).toEqual([]);
    expect(css_ok(CSS)).toBe(true);
  });
  it("③ sonde navigateur : 0 rouge en clair et en sombre ; le mutant rouge partout", () => {
    const ok = json("ma-urlaub-blatt.json"); const mu = json("ma-urlaub-blatt-mutant.json");
    expect(Object.keys(ok.tailles)).toEqual(["hell-320", "hell-390", "hell-1440", "dunkel-320", "dunkel-390", "dunkel-1440"]);
    expect(ok.mutant).toBe(false); expect(ok.rot).toBe(0);
    expect(mu.mutant).toBe(true);
    for (const v of Object.values(mu.tailles)) expect(v.map((r) => r.art)).toContain("kopf");
  });
  it("④ mutants de source → rouge", () => {
    expect(app_ok(APP.replace(ZEILEN.doc, '}}>📄 {tt("Urlaubsantrag-Formular herunterladen / drucken")}</button>'))).toBe(false);
    expect(app_ok(APP.replace(ZEILEN.x, '<button className="m-x" onClick={onClose}>{tt("×")}</button>'))).toBe(false);
    expect(app_ok(APP.replace(ZEILEN.kopf, '<div className="modal-h"><span className="antrag-ic" style={{background:M.c}}>{M.ic}</span>'))).toBe(false);
    expect(css_ok(CSS.replace("background:var(--flaeche);color:var(--tinte);display:flex;align-items:center;gap:var(--sp-3)", "background:var(--navy);color:var(--tinte);display:flex;align-items:center;gap:var(--sp-3)"))).toBe(false);
    expect(css_ok(CSS.replace("min-width:var(--mx-ziel);", "min-width:34px;"))).toBe(false);
    expect(css_ok(CSS + "\n.maapp .modal.mx-q-ub b{color:#123456}")).toBe(false);
  });
});
