#!/usr/bin/env node
// CONVERSION BRUTE maquette → JSX (ordre de le propriétaire, 08.11.2026, via A).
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
// Usage : node scripts/maquette/html-zu-jsx.cjs <maquette.html> <onglet> <moment> <Composant> <sortie.jsx> [options]
//   ex.  node scripts/maquette/html-zu-jsx.cjs /tmp/ma.html heute vor HeuteBrut src/modules/ma-design/brut/HeuteBrut.jsx
//
// OPTIONS (08.11.2026, B1 — ajout ; SANS option, la sortie est identique à l'octet) :
//   --hash <#x>          ajouté à l'URL de la maquette (team.html → --hash "#ma")
//   --wurzel <sél>       l'élément converti, lui-même (défaut : les enfants de #main)
//   --klicks '<json>'    clics, dans l'ordre, AVANT la lecture : ['[data-a="w-tab"][data-v="todo"]', …]
//                        (sert aussi aux feuilles : --klicks '["[data-a=\"tkNew\"]"]' --wurzel "#sheet")
//   --praefix <p->       préfixe des classes (défaut « md- ») ; --scope <cls> classe de portée (défaut « mad »)
//   --body-klassen       ajoute à la portée les classes du <body>, préfixées (team.html#ma : body.embed)
//   onglet « - »         ne touche ni W ni render() (maquette sans W : team.html)
//   --viewport <LxH>     taille de la page (défaut 390x844) : bureau, ex. 1208x900 (1440 − menu 232)
require("../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const fs = require("fs");
const path = require("path");
const { chromium } = require("../lib/playwright-garde.mjs");
const { stilTeilen } = require("./stil-teilen.cjs");   // 08.11 : « ; » hors parenthèses et guillemets (url(data:…;base64,…))

const [, , quelle, tab, moment, name, ziel, ...rest] = process.argv;
if (!ziel) { console.error("usage: <maquette.html> <onglet> <moment> <Composant> <sortie.jsx> [options]"); process.exit(2); }
const opt = {};
for (let i = 0; i < rest.length; i++) {
  const k = rest[i];
  if (k === "--body-klassen") { opt.bodyKlassen = true; continue; }
  if (!["--hash", "--wurzel", "--klicks", "--praefix", "--scope", "--viewport"].includes(k) || rest[i + 1] === undefined) {
    console.error("option inconnue ou sans valeur : " + k); process.exit(2);
  }
  opt[k.slice(2)] = rest[++i];
}
const mitOptionen = Object.keys(opt).length > 0;
const klicks = opt.klicks ? JSON.parse(opt.klicks) : [];
const PRAEFIX = opt.praefix || "md-";

(async () => {
  const b = await chromium.launch();
  const [VB, VH] = (opt.viewport || "390x844").split("x").map(Number);
  const p = await b.newPage({ viewport: { width: VB, height: VH }, deviceScaleFactor: 1 });
  await p.goto("file://" + path.resolve(quelle) + (opt.hash || ""), { waitUntil: "load" });
  await p.waitForTimeout(500);
  if (mitOptionen) {
    /* global W, render */
    if (tab !== "-") await p.evaluate(({ tab, moment }) => { W.view = "ph"; W.moment = moment; W.tab = tab; W.sheet = null; render(); }, { tab, moment });
    for (const k of klicks) { await p.click(k); await p.waitForTimeout(150); }
  }
  const jsx = await p.evaluate(({ tab, moment, mitOptionen, wurzel, PRAEFIX, TEILEN }) => {
    const stilTeilen = new Function("return (" + TEILEN + ")")();
    /* global W, render */
    if (!mitOptionen) { W.view = "ph"; W.moment = moment; W.tab = tab; W.sheet = null; render(); }
    const main = document.getElementById("main");
    const ATTR = { "class": "className", "for": "htmlFor", "tabindex": "tabIndex", "readonly": "readOnly",
      "maxlength": "maxLength", "colspan": "colSpan", "rowspan": "rowSpan", "autocomplete": "autoComplete",
      "inputmode": "inputMode", "viewbox": "viewBox", "crossorigin": "crossOrigin" };
    const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    const VOID = new Set(["br", "img", "input", "hr", "meta", "link", "source", "area", "col", "wbr"]);
    const q = (s) => JSON.stringify(s);
    const attrs = (el) => [...el.attributes].map((a) => {
      const n = a.name.toLowerCase();
      if (n === "class") return `className=${q(a.value.trim().split(/\s+/).filter(Boolean).map((c) => PRAEFIX + c).join(" "))}`;
      if (n === "style") {
        const o = stilTeilen(a.value).map((d) => {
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
    if (wurzel) {
      const w = document.querySelector(wurzel);
      if (!w) throw new Error("--wurzel introuvable : " + wurzel);
      return { jsx: walk(w, "      "), body: [...document.body.classList] };
    }
    const teile = [...main.children].filter((c) => !c.classList.contains("offb"));
    const aus = teile.map((c) => walk(c, "      ")).join("\n");
    return mitOptionen ? { jsx: aus, body: [...document.body.classList] } : aus;
  }, { tab, moment, mitOptionen, wurzel: opt.wurzel || null, PRAEFIX, TEILEN: stilTeilen.toString() });
  await b.close();
  const kopf = `// AUTO — conversion brute de maquettes/ma-mitarbeiter-app.html (coord/uebergabe),\n`
    + `// onglet « ${tab} », moment « ${moment} », 390×844, par scripts/maquette/html-zu-jsx.cjs.\n`
    + `// NE PAS ÉDITER À LA MAIN : relancer le script. Les données réelles se branchent ailleurs.\n`
    + "";
  let src;
  if (!mitOptionen) src = `${kopf}export default function ${name}() {\n  return (\n    <div className="mad">\n${jsx}\n    </div>\n  );\n}\n`;
  else {
    const scope = [opt.scope || "mad", ...(opt.bodyKlassen ? jsx.body.map((c) => PRAEFIX + c) : [])].join(" ");
    const kopf2 = `// AUTO — conversion brute de ${path.basename(quelle)}${opt.hash || ""} (coord/uebergabe), ${VB}×${VH},\n`
      + `// par scripts/maquette/html-zu-jsx.cjs ${["onglet " + tab, "moment " + moment, opt.wurzel ? "wurzel " + opt.wurzel : null, klicks.length ? "klicks " + JSON.stringify(klicks) : null].filter(Boolean).join(" · ")}.\n`
      + `// NE PAS ÉDITER À LA MAIN : relancer le script. Les données réelles se branchent ailleurs.\n`;
    src = `${kopf2}export default function ${name}() {\n  return (\n    <div className="${scope}">\n${jsx.jsx}\n    </div>\n  );\n}\n`;
  }
  fs.mkdirSync(path.dirname(ziel), { recursive: true });
  fs.writeFileSync(ziel, src);
  console.log(ziel, src.split("\n").length, "lignes");
})().catch((e) => { console.error(e); process.exit(1); });
