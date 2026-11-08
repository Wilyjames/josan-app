#!/usr/bin/env node
// ============================================================
//  08.11.2026 · LAUF 4 · B1 (MA-DESIGN-B1) — CONVERSION AUTOMATIQUE DE LA
//  MAQUETTE « Team MA » (coord/uebergabe : maquettes/team.html#ma).
//
//  Méthode imposée (ordre de Wilfrid via A, relayé par B) :
//   ① le HTML de la section est EXTRAIT puis converti en JSX par OUTIL ;
//   ② le CSS de la maquette est copié à l'octet près, seulement PRÉFIXÉ ;
//   ③ le JS de démo n'est pas repris ;
//   ④ ce qui suit la conversion brute ne contient que des branchements.
//
//  team.html#ma est rendu par son propre JS (gabarits wHome/wChat) : le HTML
//  n'existe qu'APRÈS exécution. Le script ouvre donc la maquette dans
//  Chromium (Playwright, 390×844, comme la porte), atteint chaque vue par un
//  CLIC sur ses propres boutons (data-a), lit le DOM de #phoneWrap et
//  l'écrit en JSX. Aucune donnée n'est retouchée à la main.
//
//  Vues : chats (Chats), fuerDich (Für dich · Offen), gesendet (Für dich · Gesendet).
//
//  Usage :
//    node scripts/maquette/team-ma-umwandeln.mjs              # lit origin/coord/uebergabe
//    node scripts/maquette/team-ma-umwandeln.mjs --maquette <team.html> [--bilder <dir>]
//  Sorties : src/modules/maTeamB1/roh/*.roh.jsx, src/modules/maTeamB1/team-ma.css
//  (--bilder : captures 390×844 de chaque vue de la maquette, pour la porte).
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
const ZIEL = join(WURZEL, "src/modules/maTeamB1");
const PRAEFIX = ".mtb1";
const QUELLE_REF = "origin/coord/uebergabe";
const QUELLE_PFAD = "maquettes/team.html";

const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };

function maquetteLesen() {
  const p = arg("--maquette");
  if (p) return { pfad: resolve(p), stand: "Datei " + p };
  const sha = execFileSync("git", ["rev-parse", "--short=10", QUELLE_REF], { cwd: WURZEL }).toString().trim();
  const html = execFileSync("git", ["show", `${QUELLE_REF}:${QUELLE_PFAD}`], { cwd: WURZEL, maxBuffer: 64 << 20 });
  const d = mkdtempSync(join(tmpdir(), "team-ma-"));
  const pfad = join(d, "team.html");
  writeFileSync(pfad, html);
  return { pfad, stand: `${QUELLE_REF}:${QUELLE_PFAD} @ ${sha}` };
}

// Les vues, atteintes par les boutons de la maquette elle-même.
const VUES = [
  { name: "chats", komponente: "TeamChatsRoh", klicks: [] },
  { name: "fuerDich", komponente: "TeamFuerDichRoh", klicks: ['[data-a="w-tab"][data-v="todo"]'] },
  { name: "gesendet", komponente: "TeamGesendetRoh", klicks: ['[data-a="w-tab"][data-v="todo"]', '[data-a="w-seg2"][data-v="sent"]'] },
];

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
//  Le conteneur `.mtb1` JOUE le <body> de la maquette : `body`, `html`,
//  `:root` deviennent `.mtb1`, et un sélecteur qui commence par une classe
//  du <body> (ici `.embed`, relevée sur la page) s'y ACCROCHE (`.mtb1.embed`)
//  au lieu de chercher un descendant.
function einPraefix(s, bodyKlassen) {
  const lead = s.match(/^\s*/)[0], rest = s.slice(lead.length);
  const m = rest.match(/^(:root|html|body)(?![\w-])/);
  if (m) return lead + PRAEFIX + rest.slice(m[1].length);
  const k = rest.match(/^\.([\w-]+)(?![\w-])/);
  if (k && bodyKlassen.includes(k[1])) return lead + PRAEFIX + rest;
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
      await p.goto("file://" + pfad + "#ma");
      await p.waitForSelector(".ph-nav");
      for (const k of v.klicks) { await p.click(k); await p.waitForTimeout(150); }
      await p.evaluate(() => document.fonts.ready);
      if (fehler.length) throw new Error(`Vue ${v.name} : erreur JS de la maquette : ${fehler[0]}`);
      const jsx = await p.evaluate(domNachJsx, "#phoneWrap");
      if (!jsx) throw new Error(`Vue ${v.name} : #phoneWrap absent`);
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
    const kopf = `// ROH — généré par scripts/maquette/team-ma-umwandeln.mjs (conversion brute, ne pas éditer à la main).\n// Source : ${stand} · vue « ${e.name} » · 390×844.\n`;
    const corps = `export default function ${e.komponente}() {\n  return (\n    <div className="mtb1 ${bodyKlassen.join(" ")}">\n      <div className="shell">\n${e.jsx}\n      </div>\n    </div>\n  );\n}\n`;
    writeFileSync(join(ZIEL, "roh", `${e.name}.roh.jsx`), kopf + corps);
  }
  const cssKopf = `/* Copié de ${stand} (balises <style>), à l'octet près ; seuls les sélecteurs sont préfixés par « ${PRAEFIX} » (scripts/maquette/team-ma-umwandeln.mjs). */\n`;
  writeFileSync(join(ZIEL, "team-ma.css"), cssKopf + cssPraefixieren(css, bodyKlassen));
  console.log(`OK ${ergebnisse.length} vues · CSS ${css.length} octets (contre-vérifié) · source ${stand}`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
