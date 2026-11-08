#!/usr/bin/env node
// ============================================================
//  08.11.2026 · LAUF 4 · B3 (MA-DESIGN-B3) — CONVERSION AUTOMATIQUE, écrans
//  Tank + Material de la maquette MA v22 (coord/uebergabe :
//  maquettes/ma-mitarbeiter-app.html). Généralisé depuis
//  team-ma-umwandeln.mjs (B1, claude/ma-design-b1 @ 452cb8c826) : le
//  « profil » porte la maquette, le préfixe, les vues et leurs clics.
//
//  ① le HTML est lu dans le DOM rendu (Chromium 390×844) et converti en JSX
//     par outil ; ② le CSS est copié à l'octet près, seulement préfixé
//     (contre-vérifié) ; ③ le JS de démo n'est pas repris.
//
//  Usage : node scripts/maquette/umwandeln.mjs --profil ma-b3 [--maquette <html>] [--bilder <dir>]
//  Sorties : src/modules/maB3/roh/*.roh.jsx, src/modules/maB3/ma-b3.css
// ============================================================
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const postcss = require("postcss");

const WURZEL = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAB = (k) => `[data-a="tab"][data-v="${k}"]`;
const PROFILE = {
  "ma-b3": {
    ziel: "src/modules/maB3", praefix: ".mab3", quelleRef: "origin/coord/uebergabe",
    quellePfad: "maquettes/ma-mitarbeiter-app.html", hash: "", warten: ".tabbar", wurzel: ".screen > .app", extraKlassen: ["ph"], huelle: "screen",
    cssName: "ma-b3.css", skript: "scripts/maquette/umwandeln.mjs",
    vues: [
      { name: "tank", komponente: "TankRoh", klicks: [TAB("tank")] },
      { name: "tankAnfrage", komponente: "TankAnfrageRoh", klicks: [TAB("tank"), '[data-a="tkNew"]'] },
      { name: "tankDetail", komponente: "TankDetailRoh", klicks: [TAB("tank"), '[data-a="tkDet"]'] },
      { name: "material", komponente: "MaterialRoh", klicks: [TAB("material")] },
      { name: "materialScan", komponente: "MaterialScanRoh", klicks: [TAB("material"), '[data-a="mtScan"]'] },
    ],
  },
};
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const P = PROFILE[arg("--profil")];
if (!P) { console.error("--profil inconnu : " + Object.keys(PROFILE).join(", ")); process.exit(1); }
const ZIEL = join(WURZEL, P.ziel);
const PRAEFIX = P.praefix;
const VUES = P.vues;



function maquetteLesen() {
  const p = arg("--maquette");
  if (p) return { pfad: resolve(p), stand: "Datei " + p };
  const sha = execFileSync("git", ["rev-parse", "--short=10", P.quelleRef], { cwd: WURZEL }).toString().trim();
  const html = execFileSync("git", ["show", `${P.quelleRef}:${P.quellePfad}`], { cwd: WURZEL, maxBuffer: 64 << 20 });
  const d = mkdtempSync(join(tmpdir(), "ma-b3-"));
  const pfad = join(d, "ma.html");
  writeFileSync(pfad, html);
  return { pfad, stand: `${P.quelleRef}:${P.quellePfad} @ ${sha}` };
}


// ---------- DOM → JSX (exécuté DANS la page) ----------
function domNachJsx(wurzelSel) {
  const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
  const BOOL = new Set(["disabled", "hidden", "checked", "selected", "readonly", "required", "multiple", "autofocus", "open", "novalidate", "allowfullscreen", "inert"]);
  const MAP = {
    class: "className", for: "htmlFor", tabindex: "tabIndex", readonly: "readOnly", maxlength: "maxLength",
    minlength: "minLength", colspan: "colSpan", rowspan: "rowSpan", autocomplete: "autoComplete",
    autofocus: "autoFocus", contenteditable: "contentEditable", inputmode: "inputMode",
    enterkeyhint: "enterKeyHint", crossorigin: "crossOrigin", srcset: "srcSet", accesskey: "accessKey",
    datetime: "dateTime", novalidate: "noValidate", allowfullscreen: "allowFullScreen", spellcheck: "spellCheck",
    "xlink:href": "xlinkHref", "xmlns:xlink": "xmlnsXlink", "xml:space": "xmlSpace",
  };
  const camel = (s) => s.replace(/[-:]([a-z])/g, (_, c) => c.toUpperCase());
  const attrName = (el, n) => {
    if (MAP[n]) return MAP[n];
    if (n.startsWith("data-") || n.startsWith("aria-")) return n;
    if (el.namespaceURI === "http://www.w3.org/2000/svg" && /[-:]/.test(n)) return camel(n);
    return n;
  };
  const str = (s) => JSON.stringify(s);
  const styleObj = (css) => {
    const teile = [];
    for (const decl of css.split(";")) {
      const i = decl.indexOf(":");
      if (i < 0) continue;
      const k = decl.slice(0, i).trim(), v = decl.slice(i + 1).trim();
      if (!k) continue;
      const key = k.startsWith("--") ? str(k) : (/^-ms-/.test(k) ? camel(k.slice(1)) : camel(k));
      teile.push(`${key}: ${str(v)}`);
    }
    return `{{ ${teile.join(", ")} }}`;
  };
  const text = (t) => {
    if (t === "") return "";
    if (/^[\p{L}\p{N}][\p{L}\p{N} .,:·–\-+!?'’%/()]*[\p{L}\p{N}.!?)%]$|^[\p{L}\p{N}]$/u.test(t) && !/[{}<>&]/.test(t)) return t;
    return `{${str(t)}}`;
  };
  const tiefe = (n) => "  ".repeat(n);
  function knoten(n, d) {
    if (n.nodeType === 3) { const t = text(n.data); return t ? tiefe(d) + t : ""; }
    if (n.nodeType !== 1) return "";
    const tag = n.namespaceURI === "http://www.w3.org/2000/svg" ? n.tagName : n.tagName.toLowerCase();
    const attrs = [];
    for (const a of n.attributes) {
      if (/^on/i.test(a.name)) continue;                    // aucun gestionnaire de démo
      let name = attrName(n, a.name);
      if (tag === "input" && a.name === "value") name = "defaultValue";
      if (tag === "input" && a.name === "checked") name = "defaultChecked";
      if (a.name === "style") { attrs.push(`style=${styleObj(a.value)}`); continue; }
      if (BOOL.has(a.name) && (a.value === "" || a.value === a.name)) { attrs.push(name); continue; }
      attrs.push(`${name}=${str(a.value)}`);
    }
    if (tag === "textarea" && n.value) attrs.push(`defaultValue=${str(n.value)}`);
    const auf = `<${tag}${attrs.length ? " " + attrs.join(" ") : ""}`;
    const kinder = tag === "textarea" ? [] : [...n.childNodes].map((c) => knoten(c, d + 1)).filter(Boolean);
    if (VOID.has(tag) || !kinder.length) return `${tiefe(d)}${auf} />`;
    return `${tiefe(d)}${auf}>\n${kinder.join("\n")}\n${tiefe(d)}</${tag}>`;
  }
  const w = document.querySelector(wurzelSel);
  return w ? knoten(w, 3) : null;
}

// ---------- CSS : copie, seulement préfixée ----------
//  Le sélecteur est découpé à ses virgules de premier niveau, séparateurs
//  GARDÉS : rien d'autre que le préfixe n'entre dans le texte.
function teileSelektor(sel) {
  const teile = []; let tiefe = 0, start = 0;
  for (let i = 0; i < sel.length; i++) {
    const c = sel[i];
    if (c === "(" || c === "[") tiefe++;
    else if (c === ")" || c === "]") tiefe--;
    else if (c === "," && tiefe === 0) { teile.push(sel.slice(start, i), ","); start = i + 1; }
  }
  teile.push(sel.slice(start));
  return teile;
}
//  Le conteneur `.mab3` JOUE le <body> de la maquette : `body`, `html`,
//  `:root` deviennent `.mab3`, et un sélecteur qui commence par une classe
//  du <body> (ici `.embed`, relevée sur la page) s'y ACCROCHE (`.mab3.embed`)
//  au lieu de chercher un descendant.
function einPraefix(s, bodyKlassen) {
  const lead = s.match(/^\s*/)[0], rest = s.slice(lead.length);
  const m = rest.match(/^(:root|html|body)(?![\w-])/);
  if (m) return lead + PRAEFIX + rest.slice(m[1].length);
  const k = rest.match(/^\.([\w-]+)(?![\w-])/);
  if (k && (bodyKlassen.includes(k[1]) || (P.extraKlassen || []).includes(k[1]))) return lead + PRAEFIX + rest;
  return lead + PRAEFIX + " " + rest;
}
function cssPraefixieren(roh, bodyKlassen) {
  const root = postcss.parse(roh);
  const vorher = [];
  root.walkRules((r) => {
    if (r.parent && r.parent.type === "atrule" && /keyframes$/i.test(r.parent.name)) return;
    vorher.push(r.selector);
    r.selector = teileSelektor(r.selector).map((t) => (t === "," ? t : einPraefix(t, bodyKlassen))).join("");
  });
  const aus = root.toString();
  // Contre-vérification : remettre les sélecteurs d'origine doit redonner la source À L'OCTET PRÈS.
  const zurueck = postcss.parse(aus); let i = 0;
  zurueck.walkRules((r) => {
    if (r.parent && r.parent.type === "atrule" && /keyframes$/i.test(r.parent.name)) return;
    r.selector = vorher[i++];
  });
  if (zurueck.toString() !== roh) throw new Error("CSS : la copie préfixée ne redonne pas la source à l'octet près");
  return aus;
}

async function main() {
  const { pfad, stand } = maquetteLesen();
  const bilder = arg("--bilder");
  const b = await chromium.launch();
  const ergebnisse = [];
  let css = null, bodyKlassen = [];
  try {
    for (const v of VUES) {
      const p = await b.newPage({ viewport: { width: 390, height: 844 } });
      const fehler = [];
      p.on("pageerror", (e) => fehler.push(e.message));
      await p.goto("file://" + pfad + P.hash);
      await p.waitForSelector(P.warten);
      for (const k of v.klicks) { await p.click(k); await p.waitForTimeout(150); }
      await p.evaluate(() => document.fonts.ready);
      if (fehler.length) throw new Error(`Vue ${v.name} : erreur JS de la maquette : ${fehler[0]}`);
      const jsx = await p.evaluate(domNachJsx, P.wurzel);
      if (!jsx) throw new Error(`Vue ${v.name} : racine absente`);
      if (css === null) {
        css = await p.evaluate(() => [...document.querySelectorAll("style")].map((s) => s.textContent).join("\n"));
        bodyKlassen = await p.evaluate(() => [...document.body.classList]);
      }
      if (bilder) { mkdirSync(bilder, { recursive: true }); await p.screenshot({ path: join(bilder, `maquette-${v.name}.png`) }); }
      ergebnisse.push({ ...v, jsx });
      await p.close();
    }
  } finally { await b.close(); }

  mkdirSync(join(ZIEL, "roh"), { recursive: true });
  for (const e of ergebnisse) {
    const kopf = `// ROH — généré par ${P.skript} (conversion brute, ne pas éditer à la main).\n// Source : ${stand} · vue « ${e.name} » · 390×844.\n`;
    const corps = `export default function ${e.komponente}() {\n  return (\n    <div className="${PRAEFIX.slice(1)} ${[...P.extraKlassen, ...bodyKlassen].join(" ")}">\n      <div className="${P.huelle}">\n${e.jsx}\n      </div>\n    </div>\n  );\n}\n`;
    writeFileSync(join(ZIEL, "roh", `${e.name}.roh.jsx`), kopf + corps);
  }
  const cssKopf = `/* Copié de ${stand} (balises <style>), à l'octet près ; seuls les sélecteurs sont préfixés par « ${PRAEFIX} » (${P.skript}). */\n`;
  writeFileSync(join(ZIEL, P.cssName), cssKopf + cssPraefixieren(css, bodyKlassen));
  console.log(`OK ${ergebnisse.length} vues · CSS ${css.length} octets (contre-vérifié) · source ${stand}`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
