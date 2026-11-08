// ============================================================
//  08.11 · MA-DESIGN-2c (A 15:05Z / 16:12Z, CHARTE PREMIUM) — formulaires et flèches de Plan et Stunden.
//   ① aucun contrôle natif hors palette : ni `<input type="date"`, ni `<select`, ni `confirm(` / `alert(` dans Plan.jsx
//      et Stunden.jsx ; le LN (feuille « Leistungsnachweis hochladen ») prend von/bis par DatumFeld, le champ de date
//      de la maison (inventaire n°4, agenten-datumfeld ③) ; Ist von/bis par ZeitFeld (KOMM-11) ;
//   ② LN : « bis » avant « von » → aria-invalid, message role=alert, envoi désactivé AVEC son motif (title) ;
//   ③ stil.js : le champ de date dans .mx-fld a la forme de la palette (46, rayon 12, cible ≥ --mx-ziel) et les états
//      focus (--akzent), erreur (--st-gefahr), désactivé (--grund / --tx-muted), lecture seule — jetons seulement ;
//   ④ flèches semaine / mois : aria-label tt(…) ET title jamais vide (le libellé si active, le motif si désactivée) ;
//   ⑤ mutants : date native remise, état d'erreur retiré, focus retiré, title de flèche vidé → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { parse } from "@babel/parser";
import { MQ2_CSS } from "../stil.js";

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const STUNDEN = readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");

const nativ = (src) => [/<input\b[^>]*type="date"/, /<select\b/, /\bconfirm\(/, /\balert\(/, /type="time"/].filter((r) => r.test(src)).map(String);

/** Les boutons-flèches (aria-label Vorherige/Nächste Woche, Vormonat/Nächster Monat) : [libellé, title ok, aria ok]. */
const PFEILE = ["Vorherige Woche", "Nächste Woche", "Vormonat", "Nächster Monat"];
const tt = (n, w) => n && n.type === "CallExpression" && n.callee.name === "tt" && (!w || n.arguments[0].value === w);
const pfeile = (src) => {
  const ast = parse(src, { sourceType: "module", plugins: ["jsx"] }); const R = [];
  const lauf = (n) => {
    if (!n || typeof n.type !== "string") return;
    if (n.type === "JSXOpeningElement" && n.name.name === "button") {
      const at = Object.fromEntries(n.attributes.filter((a) => a.type === "JSXAttribute").map((a) => [a.name.name, a.value]));
      const al = at["aria-label"]; const w = al && (al.type === "StringLiteral" ? al.value : al.expression && al.expression.arguments && al.expression.arguments[0] && al.expression.arguments[0].value);
      if (PFEILE.includes(w)) {
        const ariaOk = al.type === "JSXExpressionContainer" && tt(al.expression, w);
        const ti = at.title && at.title.expression;
        const titleOk = !!ti && ti.type === "ConditionalExpression" && tt(ti.consequent) && tt(ti.alternate, w);
        R.push([w, titleOk, ariaOk]);
      }
    }
    for (const k of Object.keys(n)) { if (k === "loc") continue; const v = n[k]; if (Array.isArray(v)) v.forEach(lauf); else if (v && typeof v.type === "string") lauf(v); }
  };
  lauf(ast.program); return R;
};
const regel = (css, sel) => { const i = css.indexOf(sel + "{"); return i < 0 ? "" : css.slice(i + sel.length + 1, css.indexOf("}", i)); };
const zustaende = (css) => ({
  form: /height:calc\(var\(--mx-ziel\) \+ var\(--sp-1\) \/ 2\)/.test(regel(css, ".maapp .mx-fld :is(.mx-q-datum,.mx-q-zeit)")) && /min-height:var\(--mx-ziel\)/.test(regel(css, ".maapp .mx-fld :is(.mx-q-datum,.mx-q-zeit)")) && /border-radius:calc\(\(var\(--r-s\) \+ var\(--r-m\)\) \/ 2\)/.test(regel(css, ".maapp .mx-fld :is(.mx-q-datum,.mx-q-zeit)")),
  focus: /--akzent/.test(regel(css, ".maapp .mx-fld :is(.mx-q-datum,.mx-q-zeit):focus-within")),
  fehler: /--st-gefahr/.test(regel(css, '.maapp .mx-fld :is(input,textarea)[aria-invalid="true"],.maapp .mx-fld :is(.mx-q-datum,.mx-q-zeit):has(input[aria-invalid="true"])')),
  aus: /--grund/.test(regel(css, ".maapp .mx-fld :is(input,textarea):disabled,.maapp .mx-fld :is(.mx-q-datum,.mx-q-zeit).aus")),
  lesen: /dashed/.test(regel(css, ".maapp .mx-fld :is(input,textarea):read-only:not([type=date]):not(:disabled)")) && /dashed/.test(regel(css, ".maapp .mx-fld :is(.mx-q-datum,.mx-q-zeit):has(input[readonly])")),
  hex: !/#[0-9a-fA-F]{3,8}\b/.test(css.slice(css.indexOf("MA-DESIGN-2c (CHARTE PREMIUM) : les champs"), css.indexOf(".maapp .mx-q-fehler"))),
});

describe("MA-DESIGN-2c · formulaires et flèches de Plan et Stunden", () => {
  it("① aucun contrôle natif hors palette ; le LN prend DatumFeld", () => {
    expect(nativ(PLAN)).toEqual([]);
    expect(nativ(STUNDEN)).toEqual([]);
    expect(PLAN).toContain('import DatumFeld from "../../../components/DatumFeld.jsx";');
    expect(PLAN.split('<DatumFeld className="mx-q-datum"').length - 1).toBe(2);
    // Ist von/bis : ZeitFeld (KOMM-11), en lecture sous nurLesen ; l'heure « 7:00 » lue en « 07:00 »
    expect(PLAN).toContain('import ZeitFeld from "../../../components/ZeitFeld.jsx";');
    expect(PLAN).toContain('<ZeitFeld className="mx-q-zeit" value={von} readOnly={nurLesen}');
    expect(PLAN).toContain('<ZeitFeld className="mx-q-zeit" value={bis} readOnly={nurLesen}');
    expect(PLAN).not.toMatch(/<input inputMode="numeric" placeholder="(07|16):00"/);
  });
  it("② LN : bis avant von → erreur visible, envoi désactivé avec son motif", () => {
    expect(PLAN).toContain('const lnFehler = lnForm && lnForm.von && lnForm.bis && String(lnForm.bis) < String(lnForm.von) ? tt("Bis-Datum liegt vor Von-Datum.") : "";');
    expect(PLAN).toContain('aria-invalid={lnFehler ? "true" : undefined}');
    expect(PLAN).toContain('<p className="mx-q-fehler" id="ln-fehler-2c" role="alert">{lnFehler}</p>');
    expect(PLAN).toContain("disabled={!!lnFehler} title={lnFehler}");
  });
  it("③ forme et états du champ, jetons seulement", () => {
    expect(zustaende(MQ2_CSS)).toEqual({ form: true, focus: true, fehler: true, aus: true, lesen: true, hex: true });
  });
  it("④ flèches : aria-label tt(…) et title jamais vide", () => {
    expect(pfeile(PLAN)).toEqual([["Vorherige Woche", true, true], ["Nächste Woche", true, true]]);
    expect(pfeile(STUNDEN)).toEqual([["Vormonat", true, true], ["Nächster Monat", true, true]]);
  });
  it("⑤ mutants → rouge", () => {
    expect(PLAN.replace('<ZeitFeld className="mx-q-zeit" value={von}', '<input inputMode="numeric" placeholder="07:00" value={von}')).toMatch(/<input inputMode="numeric" placeholder="07:00"/);
    expect(nativ(PLAN.replace('<DatumFeld className="mx-q-datum" value={lnForm.von || ""}', '<input type="date" value={lnForm.von || ""}')).length).toBe(1);
    expect(zustaende(MQ2_CSS.replace(".maapp .mx-fld :is(.mx-q-datum,.mx-q-zeit):focus-within{box-shadow:inset 0 0 0 calc(var(--sp-1) / 2) var(--akzent)}", "")).focus).toBe(false);
    expect(zustaende(MQ2_CSS.replace("box-shadow:inset 0 0 0 calc(var(--sp-1) / 2) var(--st-gefahr)", "box-shadow:none")).fehler).toBe(false);
    expect(zustaende(MQ2_CSS.replace("var(--tinte);font-size:var(--fs-lg);font-weight:400}", "#123456;font-size:var(--fs-lg);font-weight:400}")).hex).toBe(false);
    expect(pfeile(PLAN.replace(': tt("Vorherige Woche")}', ': ""}'))[0][1]).toBe(false);
    expect(pfeile(STUNDEN.replace('aria-label={tt("Vormonat")}', 'aria-label="Vormonat"'))[0][2]).toBe(false);
  });
});
