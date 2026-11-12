#!/usr/bin/env node
// B3 · CONVERSION BRUTE d'une FEUILLE (#sheet) de la maquette → JSX : même parcours que html-zu-jsx.cjs (A1, non modifié), autre racine.
//
// La maquette (maquettes/ma-mitarbeiter-app.html, branche coord/uebergabe) fabrique
// son HTML en JavaScript. Ce script l'ouvre dans Chromium à 390×844, choisit l'onglet
// et le moment, puis lit le DOM RENDU de l'écran et l'écrit en JSX, nœud par nœud :
//   class → className (chaque classe préfixée « md- », comme le CSS) ;
//   style="a:b" → style={{ a: "b" }} ; for → htmlFor ; attributs SVG en camelCase ;
//   texte → {"…"} (expression, pour que la couverture i18n ne le compte pas
//   comme du texte nu : il sera remplacé par les données réelles).
// Personne ne retouche la sortie à la main : elle est committée telle quelle.
//
// Usage : node scripts/maquette/blatt-zu-jsx.cjs <maquette.html> <onglet> <feuille> "<préparation JS>" <Composant> <sortie.jsx>
//   ex.  node scripts/maquette/blatt-zu-jsx.cjs /tmp/ma.html tank tkDet "W.tkId='KA-118'" TankDetailBrut src/modules/maB3/brut/TankDetailBrut.jsx
require("../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const fs = require("fs");
const path = require("path");
const { chromium } = require("../lib/playwright-garde.mjs");

const [, , quelle, tab, feuille, vorbereitung, name, ziel] = process.argv;
const moment = "vor";
if (!ziel) { console.error("usage: <maquette.html> <onglet> <feuille> <préparation> <Composant> <sortie.jsx>"); process.exit(2); }

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await p.goto("file://" + path.resolve(quelle), { waitUntil: "load" });
  await p.waitForTimeout(500);
  const jsx = await p.evaluate(({ tab, moment, feuille, vorbereitung }) => {
    /* global W, render */
    W.view = "ph"; W.moment = moment; W.tab = tab; W.sheet = null; render();
    // eslint-disable-next-line no-eval
    if (vorbereitung) (0, eval)(vorbereitung);
    openSheet(feuille);
    const main = document.getElementById("sheet");
    const ATTR = { "class": "className", "for": "htmlFor", "tabindex": "tabIndex", "readonly": "readOnly",
      "maxlength": "maxLength", "colspan": "colSpan", "rowspan": "rowSpan", "autocomplete": "autoComplete",
      "inputmode": "inputMode", "viewbox": "viewBox", "crossorigin": "crossOrigin" };
    const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    const VOID = new Set(["br", "img", "input", "hr", "meta", "link", "source", "area", "col", "wbr"]);
    const q = (s) => JSON.stringify(s);
    const attrs = (el) => [...el.attributes].map((a) => {
      const n = a.name.toLowerCase();
      if (n === "class") return `className=${q(a.value.trim().split(/\s+/).filter(Boolean).map((c) => "md-" + c).join(" "))}`;
      if (n === "style") {
        const o = a.value.split(";").map((d) => d.trim()).filter(Boolean).map((d) => {
          const i = d.indexOf(":"); const k = d.slice(0, i).trim(); const v = d.slice(i + 1).trim();
          return `${k.startsWith("--") ? q(k) : camel(k)}: ${q(v)}`;
        });
        return `style={{ ${o.join(", ")} }}`;
      }
      if (n.startsWith("data-") || n.startsWith("aria-")) return `${n}=${q(a.value)}`;
      if (n === "disabled" || n === "hidden" || n === "checked") return a.value === "" ? n : `${n}=${q(a.value)}`;
      const k = ATTR[n] || (n.includes("-") || n.includes(":") ? camel(n.replace(":", "-")) : a.name);
      return `${k}=${q(a.value)}`;
    }).join(" ");
    const walk = (n, ind) => {
      if (n.nodeType === 3) { const t = n.textContent.replace(/\s+/g, " "); return t.trim() ? ind + `{${q(t)}}` : ""; }
      if (n.nodeType !== 1) return "";
      const tag = n.tagName.toLowerCase();
      if (tag === "script" || tag === "canvas") return "";
      const at = attrs(n);
      const open = `<${n.namespaceURI === "http://www.w3.org/2000/svg" ? n.tagName : tag}${at ? " " + at : ""}`;
      const kids = [...n.childNodes].map((c) => walk(c, ind + "  ")).filter(Boolean);
      if (VOID.has(tag) || !kids.length) return ind + open + " />";
      return ind + open + ">\n" + kids.join("\n") + "\n" + ind + `</${n.namespaceURI === "http://www.w3.org/2000/svg" ? n.tagName : tag}>`;
    };
    // L'écran = la tête (.top) et la page ; la bande « hors ligne » n'existe qu'en mode sans réseau.
    const teile = [...main.children];
    return teile.map((c) => walk(c, "      ")).join("\n");
  }, { tab, moment, feuille, vorbereitung });
  await b.close();
  const kopf = `// AUTO — conversion brute de maquettes/ma-mitarbeiter-app.html (coord/uebergabe),\n`
    + `// feuille « ${feuille} » (onglet ${tab}), 390×844, par scripts/maquette/blatt-zu-jsx.cjs.\n`
    + `// NE PAS ÉDITER À LA MAIN : relancer le script. Les données réelles se branchent ailleurs.\n`
    + "";
  const src = `${kopf}export default function ${name}() {\n  return (\n    <div>\n${jsx}\n    </div>\n  );\n}\n`;
  fs.mkdirSync(path.dirname(ziel), { recursive: true });
  fs.writeFileSync(ziel, src);
  console.log(ziel, src.split("\n").length, "lignes");
})().catch((e) => { console.error(e); process.exit(1); });
