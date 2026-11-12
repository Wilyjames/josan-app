#!/usr/bin/env node
// ============================================================
//  MA-DESIGN-2 · Konvertierung der Maquette in React — OHNE Handarbeit.
//
//  Quelle : maquettes/ma-mitarbeiter-app.html (Zweig coord/uebergabe).
//  1. Die Maquette wird im Browser (Playwright, schon installiert) in den
//     gewünschten Zustand gebracht (Reiter, Blatt) und gerendert.
//  2. Der Browser ist der HTML-Parser : der DOM von `#main .page` bzw. `#sheet`
//     wird Knoten für Knoten in JSX geschrieben (class → className mit Präfix
//     md-, style → Objekt, SVG-Attribute in camelCase, Text escaped).
//  3. Das CSS wird Regel für Regel ÜBERNOMMEN, Deklarationen unverändert ;
//     nur die Selektoren bekommen das Präfix : Klassen md-*, Bereich .mad
//     (dasselbe Schema wie MA-DESIGN, src/modules/ma-design/ma-maquette.css).
//     Übernommen werden die Regeln, deren Klassen im Schirm vorkommen.
//
//  Aufruf : node scripts/maquette/ma2-konvertieren.mjs <schirm>
//           schirm ∈ { stunden, plan }
//  Ausgabe : src/modules/maDesign2/<schirm>/<Schirm>Brut.jsx
//            src/modules/maDesign2/<schirm>/maquette-<schirm>.css
//  Die Ausgabe wird so committet (« conversion brute ») ; erst danach werden
//  von Hand Daten und Knöpfe angeschlossen.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("../lib/playwright-garde.mjs");
const postcss = require("postcss");

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const QUELLE = "origin/coord/uebergabe:maquettes/ma-mitarbeiter-app.html";
const PRAEFIX = "md-";
const BEREICH = ".mad";

// Zustände je Schirm : [Name der Komponente, Ziel (#page|#sheet), JS in der Maquette]
const ZUSTAENDE = {
  stunden: [
    ["StundenSeiteTagBrut", "page", "W.tab='stunden';W.stdSeg='tag'"],
    ["StundenSeiteWocheBrut", "page", "W.tab='stunden';W.stdSeg='woche'"],
    ["StundenSeiteMonatBrut", "page", "W.tab='stunden';W.stdSeg='monat'"],
    ["StundenBlattAbgerechnetBrut", "sheet", "W.tab='stunden';W.stdDay=stdRows().find(r=>r.korr).id;W.sheet='stdDay'"],
    ["StundenBlattIstFehltBrut", "sheet", "W.tab='stunden';W.stdDay=stdRows().find(r=>r.src==='plan').id;W.sheet='stdDay'"],
    ["StundenBlattGeplantBrut", "sheet", "W.tab='stunden';W.stdDay=stdRows().find(r=>r.geplant).id;W.sheet='stdDay'"],
  ],
  plan: [
    ["PlanSeiteBrut", "page", "W.tab='plan';W.week=1"],
    ["PlanSeiteVorbeiBrut", "page", "W.tab='plan';W.week=0"],
    ["PlanSeiteLeerBrut", "page", "W.tab='plan';W.week=WEEKS.findIndex(w=>w.empty)"],
    ["PlanBlattHeuteBrut", "sheet", "W.tab='plan';W.week=1;W.shift=SH.find(s=>isT(s)).id;W.sheet='shift'"],
    ["PlanBlattOffenBrut", "sheet", "W.tab='plan';W.week=1;W.shift=SH.find(s=>s.w===1&&needs(s)&&!isT(s)).id;W.sheet='shift'"],
    ["PlanBlattVorbeiBrut", "sheet", "W.tab='plan';W.week=0;W.shift=SH.find(s=>s.st==='past').id;W.sheet='shift'"],
    ["PlanBlattAusfallBrut", "sheet", "W.tab='plan';W.week=0;W.shift=(SH.find(s=>s.st==='ausfall')||SH[0]).id;W.sheet='shift'"],
  ],
};

// Klassen, die das Template der Maquette für leere Zustände schreibt, die im
// Beispiel aber nicht sichtbar sind (stunden() : '<div class="none" …>').
const EXTRA = { stunden: ["none"], plan: ["none"] };

const schirm = process.argv[2];
if (!ZUSTAENDE[schirm]) { console.error("Schirm ?", Object.keys(ZUSTAENDE).join(", ")); process.exit(2); }
const Gross = schirm[0].toUpperCase() + schirm.slice(1);

const html = execFileSync("git", ["show", QUELLE], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 });
const tmp = mkdtempSync(join(tmpdir(), "ma2-"));
const datei = join(tmp, "ma.html");
writeFileSync(datei, html);

// ---------- 1 + 2 : DOM → JSX, im Browser ----------
function domZuJsx({ ziel, praefix }) {
  /* läuft in der Seite */
  const SVG_ATTR = { "stroke-width": "strokeWidth", "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin", "stroke-dasharray": "strokeDasharray",
    "text-anchor": "textAnchor", "fill-rule": "fillRule", "clip-rule": "clipRule", "font-size": "fontSize", "font-weight": "fontWeight", viewbox: "viewBox" };
  const ATTR = { class: "className", for: "htmlFor", tabindex: "tabIndex", readonly: "readOnly", maxlength: "maxLength", colspan: "colSpan", rowspan: "rowSpan",
    autocomplete: "autoComplete", autocapitalize: "autoCapitalize", inputmode: "inputMode", accept: "accept", "accept-charset": "acceptCharset" };
  const LEER = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
  const klassen = new Set();
  const txt = (s) => s.replace(/[{}<>]/g, (c) => `{"${c}"}`);
  const str = (s) => JSON.stringify(s);
  const camel = (p) => p.trim().replace(/^-+/, "").replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  const stil = (s) => {
    const teile = s.split(";").map((x) => x.trim()).filter(Boolean).map((d) => { const i = d.indexOf(":"); const k = d.slice(0, i).trim(); const v = d.slice(i + 1).trim();
      return k.startsWith("--") ? `${str(k)}: ${str(v)}` : `${camel(k)}: ${str(v)}`; });
    return `{{ ${teile.join(", ")} }}`;
  };
  const attrs = (el) => [...el.attributes].map((a) => {
    let n = a.name; const v = a.value;
    if (n === "class") { const c = v.split(/\s+/).filter(Boolean); c.forEach((x) => klassen.add(x)); return `className=${str(c.map((x) => praefix + x).join(" "))}`; }
    if (n === "style") return `style=${stil(v)}`;
    if (n.startsWith("data-") || n.startsWith("aria-")) return `${n}=${str(v)}`;
    if (n === "disabled" || n === "hidden" || n === "checked" || n === "selected" || n === "multiple") return v === "" || v === n ? n : `${n}=${str(v)}`;
    n = SVG_ATTR[n] || ATTR[n] || n;
    return `${n}=${str(v)}`;
  }).join(" ");
  const walk = (n, ein) => {
    const pad = "  ".repeat(ein);
    if (n.nodeType === 3) {   // Leerraum wie im HTML : zwischen zwei Knoten bleibt ein Leerzeichen
      const t = n.textContent.replace(/\s+/g, " ");
      if (!t.trim()) return n.previousSibling && n.nextSibling ? pad + '{" "}' : "";
      return pad + (/^\s/.test(t) && n.previousSibling ? '{" "}' : "") + txt(t.trim()) + (/\s$/.test(t) && n.nextSibling ? '{" "}' : "");
    }
    if (n.nodeType !== 1) return "";
    const tag = n.tagName.toLowerCase() === n.tagName ? n.tagName : n.tagName.toLowerCase();
    const a = attrs(n); const kopf = `<${tag}${a ? " " + a : ""}`;
    if (LEER.has(tag)) return `${pad}${kopf} />`;
    const kinder = [...n.childNodes].map((k) => walk(k, ein + 1)).filter(Boolean);
    if (!kinder.length) return `${pad}${kopf} />`;
    return `${pad}${kopf}>\n${kinder.join("\n")}\n${pad}</${tag}>`;
  };
  const wurzel = ziel === "page" ? document.querySelector("#main .page") : document.querySelector("#sheet");
  const jsx = ziel === "page" ? walk(wurzel, 2) : [...wurzel.childNodes].map((k) => walk(k, 3)).filter(Boolean).join("\n");
  if (ziel === "sheet") ["sheet", "on", "scrim"].forEach((k) => klassen.add(k));
  return { jsx, klassen: [...klassen] };
}

const browser = await chromium.launch();
const seite = await browser.newPage({ viewport: { width: 390, height: 844 } });
await seite.goto("file://" + datei);
await seite.waitForTimeout(300);
const teile = []; const alleKlassen = new Set(EXTRA[schirm] || []);
for (const [name, ziel, js] of ZUSTAENDE[schirm]) {
  await seite.evaluate((js) => { W.sheet = null; render(); eval(js); render(); }, js);
  const r = await seite.evaluate(domZuJsx, { ziel, praefix: PRAEFIX });
  r.klassen.forEach((k) => alleKlassen.add(k));
  const koerper = ziel === "page"
    ? `  return (\n    <div className="mad">\n${r.jsx}\n    </div>\n  );`
    : `  return (\n    <div className="mad">\n      <div className="md-sheet md-on" role="dialog" aria-modal="true">\n${r.jsx}\n      </div>\n    </div>\n  );`;
  teile.push(`export function ${name}() {\n${koerper}\n}\n`);
}
await browser.close();

const ausDir = join(ROOT, "src/modules/maDesign2", schirm);
mkdirSync(ausDir, { recursive: true });
writeFileSync(join(ausDir, `${Gross}Brut.jsx`),
  `// AUTO — scripts/maquette/ma2-konvertieren.mjs ${schirm} (Quelle ${QUELLE}).\n// Rohkonvertierung der Maquette, nicht von Hand geschrieben.\n\n${teile.join("\n")}`);

// ---------- 3 : CSS — Regeln unverändert, Selektoren mit Präfix ----------
const css = html.split("<style>")[2].split("</style>")[0];
const wurzel = postcss.parse(css);
const AUSSER = /\.(dk|desktop|demo|device|stage|screen|tabbar|side|status|app|main|top|tlayer|grp|lbl|ver|brand|me|avb|einr|offb)(?![\w-])/;
const GRUND = { ":root": BEREICH, body: BEREICH, "*": `${BEREICH} *` };
function selektor(s) {
  s = s.trim();
  if (GRUND[s]) return GRUND[s];
  if (/^(button|input|textarea|select|:focus-visible|svg\.i)/.test(s)) return `${BEREICH} ${s.replace(/\.([A-Za-z_][\w-]*)/g, `.${PRAEFIX}$1`)}`;
  s = s.replace(/^\.ph\s+/, "");
  if (AUSSER.test(s)) return null;
  const kl = [...s.matchAll(/\.([A-Za-z_][\w-]*)/g)].map((m) => m[1]);
  if (!kl.length || !kl.every((k) => alleKlassen.has(k))) return null;
  return `${BEREICH} ${s.replace(/\.([A-Za-z_][\w-]*)/g, `.${PRAEFIX}$1`)}`;
}
const aus = [];
wurzel.walkRules((r) => {
  if (r.parent && r.parent.type === "atrule" && /keyframes/.test(r.parent.name)) return;
  const ss = r.selectors.map(selektor).filter(Boolean);
  if (!ss.length) return;
  const kopie = r.clone({ selector: ss.join(",") });
  const p = r.parent && r.parent.type === "atrule" ? `@media ${r.parent.params}{` : "";
  aus.push(p + kopie.toString() + (p ? "}" : ""));
});
wurzel.walkAtRules("keyframes", (k) => { aus.push(k.toString()); });
writeFileSync(join(ausDir, `maquette-${schirm}.css`),
  `/* AUTO — scripts/maquette/ma2-konvertieren.mjs ${schirm} (Quelle ${QUELLE}).\n   Regeln der Maquette unverändert ; nur Selektoren : Klassen md-*, Bereich .mad.\n   Nicht von Hand bearbeiten. */\n${aus.join("\n")}\n`);
console.log(`${schirm} : ${ZUSTAENDE[schirm].length} Zustände, ${alleKlassen.size} Klassen, ${aus.length} CSS-Regeln`);
