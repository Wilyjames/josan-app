// ============================================================
//  08.11 · MA-DESIGN-2c (A 15:05Z, CHARTE PREMIUM) — les émoticônes de Plan et Stunden : celles de la maquette
//  (⏰ 🔕 ⚠ ✋ ⭐ 🚗 📍 🕓 🕒 ⏳ …, maquettes/palette/ecrans/plan.png, dk-plan.png), mais TOUTES dans le composant de la
//  palette <Emo z="…"/> : même boîte carrée (--mx-ic-m, 18 px, la taille d'icône de la palette), police d'émoticône nommée (aucun
//  carré vide là où la police du texte n'a pas le glyphe), centrée sur la ligne, jamais rétrécie dans un flex.
//   ① analyse JSX (@babel/parser) de Plan.jsx et Stunden.jsx : aucun caractère pictographique dans un texte JSX, une
//      chaîne ou un gabarit, hors de l'attribut `z` d'un <Emo> (la liste documentaire MQ2_MANQUE_PLAN exceptée) ;
//   ② Emo rend un <span class="mx-emo" aria-hidden="true"> ; la règle .mx-emo de stil.js : carré --mx-ic-m, flex:none,
//      police d'émoticône, ligne 1 ;
//   ③ sonde navigateur (scripts/css-mobil/ma-plan-ikonen.mjs, clair + sombre, 320/390/1440, Plan + panneau + Stunden) :
//      0 rouge (carré vide, rogné, mal aligné, taille, émoticône nue) ; son mutant (.mx-emo neutralisée) rouge ;
//   ④ mutants de source : une émoticône remise nue, la règle sans flex:none ou sans police → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { parse } from "@babel/parser";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MQ2_CSS } from "../stil.js";
import { Emo } from "../Emo.jsx";

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const STUNDEN = readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const PIK = /\p{Extended_Pictographic}/u;
const pik = (s) => [...String(s)].some((c) => PIK.test(c) && !/[←-⇿]/u.test(c));

/** Les émoticônes nues : [ligne, texte]. */
const nackt = (src) => {
  const ast = parse(src, { sourceType: "module", plugins: ["jsx"] }); const R = [];
  const lauf = (n, imEmo) => {
    if (!n || typeof n.type !== "string") return;
    if (n.type === "VariableDeclarator" && n.id && n.id.name === "MQ2_MANQUE_PLAN") return;   // documentation, pas d'écran
    if (n.type === "JSXAttribute" && n.name.name === "z" && imEmo) return;
    if ((n.type === "JSXText" || n.type === "StringLiteral") && pik(n.value)) R.push([n.loc.start.line, n.value.trim().slice(0, 30)]);
    if (n.type === "TemplateElement" && pik(n.value.raw)) R.push([n.loc.start.line, n.value.raw.slice(0, 30)]);
    const emo = n.type === "JSXOpeningElement" && n.name.name === "Emo";
    for (const k of Object.keys(n)) { if (k === "loc") continue; const v = n[k];
      if (Array.isArray(v)) v.forEach((x) => lauf(x, emo)); else if (v && typeof v.type === "string") lauf(v, emo); }
  };
  lauf(ast.program, false); return R;
};
const regel = (css) => (css.match(/\.maapp \.mx-emo\{([^}]*)\}/) || [])[1] || "";
const geprueft = (css) => {
  const r = regel(css);
  return /width:var\(--mx-ic-m\)/.test(r) && /height:var\(--mx-ic-m\)/.test(r) && /flex:none/.test(r) && /line-height:1(;|$)/.test(r)
    && /font-family:[^;]*Noto Color Emoji/.test(r) && /display:inline-flex/.test(r);
};

describe("MA-DESIGN-2c · émoticônes de Plan et Stunden dans le composant de la palette", () => {
  it("① aucune émoticône nue dans Plan.jsx ni Stunden.jsx", () => {
    // le jeu exact des émoticônes de la maquette dans Plan (⚠ et ✋ des boutons PSA : icône au trait seule, C/A 16:11Z)
    const jeu = new Set([...PLAN.matchAll(/<Emo z=(?:"([^"]+)"|\{[^}]*"([^"]+)" : "([^"]+)"\})/g)].flatMap((m) => m.slice(1).filter(Boolean)));
    expect([...jeu].sort()).toEqual(["⏰", "⏳", "⭐", "🔒", "🔔", "🔕", "🔴", "🕒", "🕓", "📍", "📝", "🚗", "🟢"].sort());   // HF11 (17.11.2026, propriétaire) : 🏁 retiré — le statut du jour (Unterwegs / Vor Ort / Feierabend) porte des icônes au trait ; 🚗 et 🟢 restent ailleurs dans Plan
    expect(PLAN.split("<Emo z=").length - 1).toBe(21);   // compte exact (était ≥ 25 avant ⚠ / ✋, retirés sur décision ; 24 avant HF11 : les trois émoticônes du statut du jour)
    expect(nackt(PLAN)).toEqual([]);
    expect(nackt(STUNDEN)).toEqual([]);
  });
  it("② Emo et sa règle", () => {
    expect(renderToStaticMarkup(createElement(Emo, { z: "⏳" }))).toBe('<span class="mx-emo" aria-hidden="true">⏳</span>');
    expect(geprueft(MQ2_CSS)).toBe(true);
    // variante texte : ⚠ en glyphe noir comme dk-plan.png (sélecteur U+FE0E, police du texte, même boîte)
    expect(renderToStaticMarkup(createElement(Emo, { z: "⚠", text: true }))).toBe('<span class="mx-emo mx-emo-t" aria-hidden="true">⚠\uFE0E</span>');
    expect(MQ2_CSS).toContain(".maapp .mx-emo.mx-emo-t{font-family:inherit;font-size:inherit;color:currentColor}");
    expect(MQ2_CSS.indexOf(".maapp .mx-emo.mx-emo-t{")).toBeGreaterThan(MQ2_CSS.indexOf(".maapp .mx-emo{"));   // après la règle de base : elle gagne
    // C (css2 pdan, A 16:11Z) : au bureau, « Problem … melden » et « Kann nicht … » n'ont que l'icône au trait de la palette
    expect(PLAN).toContain('{FAHNE}<span>{tt("Problem auf dieser Baustelle melden")}</span></button>');
    expect(PLAN).toMatch(/\{KREUZ\}<span>\{tt\("Kann nicht — Einsatzleitung informieren"\)/);
  });
  it("③ sonde navigateur : 0 rouge en clair et en sombre ; le mutant rouge", () => {
    const ok = json("ma-plan-ikonen.json"); const mu = json("ma-plan-ikonen-mutant.json");
    expect(Object.keys(ok.tailles)).toEqual(["hell-320", "hell-390", "hell-1440", "dunkel-320", "dunkel-390", "dunkel-1440"]);
    expect(ok.mutant).toBe(false);
    expect(ok.rot).toBe(0);
    for (const t of Object.values(ok.tailles)) expect(t.plan.n).toBeGreaterThan(20);
    expect(mu.mutant).toBe(true);
    expect(mu.rot).toBeGreaterThan(0);
  });
  it("④ mutants de source → rouge", () => {
    expect(PLAN.replace('{FAHNE}<span>{tt("Problem', '{FAHNE}<span><Emo z="⚠" /> {tt("Problem')).not.toContain('{FAHNE}<span>{tt("Problem');
    expect(nackt(PLAN.replace('<Emo z="⏳" />', "⏳")).length).toBeGreaterThan(0);
    const m1 = MQ2_CSS.replace(/(\.maapp \.mx-emo\{[^}]*)flex:none;?/, "$1"); expect(m1).not.toBe(MQ2_CSS); expect(geprueft(m1)).toBe(false);
    const m2 = MQ2_CSS.replace(/(\.maapp \.mx-emo\{[^}]*)font-family:[^;}]*;?/, "$1"); expect(m2).not.toBe(MQ2_CSS); expect(geprueft(m2)).toBe(false);
  });
});
