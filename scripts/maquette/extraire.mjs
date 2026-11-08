#!/usr/bin/env node
// =============================================================================
// EXTRAIRE UN ÉCRAN DE LA MAQUETTE — HTML → JSX et CSS, par script, sans retouche.
//
// Ordre de Wilfrid (LAUF 4, méthode MA-DESIGN) : on ne redessine rien. La
// maquette (maquettes/ma-mitarbeiter-app.html, branche coord/uebergabe) dessine
// ses écrans en JavaScript ; ce script la charge donc dans Chromium (Playwright,
// déjà installé), la met dans l'état voulu, prend le conteneur de l'écran
// (sélecteur) et en sort :
//   1. un JSX : class→className (préfixé), for→htmlFor, style→objet, attributs
//      en camelCase, balises vides fermées, value/checked/selected → default* ;
//   2. un CSS : les règles des <style> de la maquette, recopiées À L'OCTET près,
//      limitées à celles qui touchent le conteneur (dans l'un des états donnés),
//      chaque classe préfixée par script et chaque sélecteur mis sous la portée.
//      `:root` et `body` deviennent la portée elle-même (jetons et police).
// Le JS de démo n'est pas repris : les data-a / data-v restent comme repères,
// les branchements se font à la main, dans des commits suivants.
//
// Usage : node scripts/maquette/extraire.mjs scripts/maquette/ecrans/<écran>.json
//   [--maquette chemin.html]   (défaut : git show origin/coord/uebergabe:maquettes/…)
// Config JSON : { "maquette": "maquettes/ma-mitarbeiter-app.html",
//   "etats": ["W.tab='profil';render()", …],   // le premier donne le JSX
//   "selecteur": ".pf-page", "prefixe": "mc1-", "portee": "mc1",
//   "composant": "MaC1ProfilRoh", "jsx": "src/…/x.jsx", "css": "src/…/x.css",
//   "viewport": [390, 844] }
// Options ajoutées par C.ma-c2 (rétrocompatibles, absentes = comportement d'origine) :
//   "hash": "#ma"            ajouté à l'URL (team.html ne se dessine en vue MA qu'avec #ma) ;
//   "vues": [{"composant":"X","etat":"…"}, …]   plusieurs composants nommés dans le même JSX
//                            (un par état), CSS = union de toutes les vues et des "etats" ;
//   "aieux": true            un sélecteur dont les premiers composés touchent des AÏEUX du
//                            conteneur (hors écran) est raccourci au plus court suffixe qui,
//                            évalué depuis le conteneur, touche exactement les mêmes éléments
//                            (le plus prudent des états est gardé) ; sinon il garde ses aïeux.
// Relancer le script réécrit les deux fichiers : comparer avec git diff.
// =============================================================================
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const cfgPath = args.find((a) => a.endsWith(".json"));
if (!cfgPath) { console.error("usage : extraire.mjs <config.json> [--maquette f.html]"); process.exit(2); }
const cfg = JSON.parse(readFileSync(cfgPath, "utf8"));
const iMaq = args.indexOf("--maquette");
let maqFile = iMaq >= 0 ? args[iMaq + 1] : null;
if (!maqFile) {
  const dir = mkdtempSync(path.join(tmpdir(), "maq-"));
  maqFile = path.join(dir, "maquette.html");
  const ref = cfg.ref || "origin/coord/uebergabe";
  writeFileSync(maqFile, execFileSync("git", ["show", `${ref}:${cfg.maquette}`]));
}
const html = readFileSync(maqFile, "utf8");
const P = cfg.prefixe, SCOPE = cfg.portee;

// ---------- CSS : découpe des <style> en règles, texte source exact ----------
const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1])
  .filter((_, i) => !(cfg.ignorerStyles || []).includes(i));
// `racines` : sélecteurs d'AÏEUX de l'écran (hors conteneur) que la portée remplace,
// avec, au besoin, la liste des seules propriétés reprises (le fond de .screen, etc.).
const RAC = { ":root": null, html: null, body: null, ...(cfg.racines || {}) };
function parseBlock(src) {
  const out = []; let i = 0;
  while (i < src.length) {
    if (/\s/.test(src[i])) { i++; continue; }
    if (src.startsWith("/*", i)) { const e = src.indexOf("*/", i + 2); i = e < 0 ? src.length : e + 2; continue; }
    const b = src.indexOf("{", i);
    if (b < 0) break;
    const prelude = src.slice(i, b).trim();
    let d = 1, j = b + 1, q = null;
    for (; j < src.length && d; j++) {
      const c = src[j];
      if (q) { if (c === q && src[j - 1] !== "\\") q = null; continue; }
      if (c === '"' || c === "'") q = c; else if (c === "{") d++; else if (c === "}") d--;
    }
    const body = src.slice(b + 1, j - 1);
    if (/^@(media|supports|container)/.test(prelude)) out.push({ at: prelude, rules: parseBlock(body) });
    else if (/^@/.test(prelude)) out.push({ at: prelude, raw: body });
    else out.push({ sel: prelude, body });
    i = j;
  }
  return out;
}
const splitTop = (s) => { const r = []; let d = 0, cur = "";
  for (const c of s) { if (c === "(" || c === "[") d++; if (c === ")" || c === "]") d--;
    if (c === "," && !d) { r.push(cur); cur = ""; } else cur += c; }
  r.push(cur); return r; };
const blocks = styles.map(parseBlock);
const allSel = [];
(function walk(list) { for (const r of list) { if (r.rules) walk(r.rules); else if (r.sel) splitTop(r.sel).forEach((s) => allSel.push(s.trim())); } })(blocks.flat());
const probe = (s) => s
  .replace(/::?(before|after|placeholder|selection|marker|backdrop|-webkit-[a-z-]+|-moz-[a-z-]+)(\([^)]*\))?/g, "")
  .replace(/:(hover|focus-visible|focus-within|focus|active|visited|link|target)(?![\w-])/g, "")
  .trim() || "*";

// ---------- Navigateur : états, correspondance des sélecteurs, JSX ----------
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: (cfg.viewport || [390])[0], height: (cfg.viewport || [390, 844])[1] } });
await page.goto("file://" + path.resolve(maqFile) + (cfg.hash || ""));
if (cfg.hash || cfg.vues) await page.waitForTimeout(300);
const touches = new Set(); const erreurs = new Set(); let jsx = null;
const suffixes = new Map(); const vuesJsx = [];
const VUES = cfg.vues || [];
const ETATS = [...VUES.map((v) => v.etat), ...(cfg.etats || [])];
for (const [k, etat] of ETATS.entries()) {
  await page.evaluate(etat); if (VUES.length) await page.waitForTimeout(250);
  const res = await page.evaluate(({ sels, selecteur, P, SCOPE, primaire, probes, racines, aieux }) => {
    const root = document.querySelector(selecteur);
    if (!root) return { err: "sélecteur introuvable : " + selecteur };
    const hit = [], bad = [], suf = {};
    // « aieux » : le plus court suffixe (en composés) qui, depuis le conteneur, touche les mêmes éléments.
    const composes = (x) => { const o = []; let d = 0, c = ""; for (let i = 0; i < x.length; i++) { const ch = x[i]; if (ch === "(" || ch === "[") d++; if (ch === ")" || ch === "]") d--;
      if (!d && /[\s>+~]/.test(ch)) { if (c) o.push(c); c = ""; let cb = ch; while (i + 1 < x.length && /[\s>+~]/.test(x[i + 1])) { i++; if (x[i] !== " ") cb = x[i]; } o.push(cb.trim() || " "); } else c += ch; } if (c) o.push(c); return o; };
    const suffixe = (s, pr, els) => { const cs = composes(s), cn = composes(pr); let g = s;
      if (cs.length !== cn.length) return s;
      for (let k = 2; k < cn.length; k += 2) { const t = cn.slice(k).join("").trim();
        let m; try { m = [...root.querySelectorAll(t)]; if (root.matches(t)) m.push(root); } catch { continue; }
        if (m.length === els.length && els.every((e) => m.includes(e))) g = cs.slice(k).join("").trim(); }
      return g; };
    sels.forEach((s, i) => {
      if (racines.includes(s)) { hit.push(i); return; }
      if (/^(:root|html|body)\b/.test(s)) { hit.push(i); return; }
      try { const els = [...document.querySelectorAll(probes[i])].filter((el) => el === root || root.contains(el));
        if (els.length) { hit.push(i); if (aieux) suf[i] = suffixe(s, probes[i], els); } }
      catch { bad.push(i); }
    });
    if (!primaire) return { hit, bad, suf };
    // --- HTML → JSX ---
    const VOID = new Set(["input", "img", "br", "hr", "meta", "link", "source", "area", "col", "wbr"]);
    const ATTR = { class: "className", for: "htmlFor", tabindex: "tabIndex", readonly: "readOnly", maxlength: "maxLength",
      autocomplete: "autoComplete", inputmode: "inputMode", colspan: "colSpan", rowspan: "rowSpan", enterkeyhint: "enterKeyHint",
      autofocus: "autoFocus", spellcheck: "spellCheck", crossorigin: "crossOrigin", accesskey: "accessKey", contenteditable: "contentEditable",
      value: "defaultValue", checked: "defaultChecked" };
    const BOOL = new Set(["hidden", "disabled", "readonly", "required", "multiple", "autofocus", "checked", "selected", "open", "novalidate"]);
    const camel = (n) => n.replace(/[-:]([a-z])/g, (_, c) => c.toUpperCase());
    const jstr = (s) => JSON.stringify(s);
    const styleObj = (s) => "{{" + s.split(";").map((d) => d.trim()).filter(Boolean).map((d) => {
      const c = d.indexOf(":"); const k = d.slice(0, c).trim(), v = d.slice(c + 1).trim();
      return (k.startsWith("--") ? jstr(k) : camel(k)) + ": " + jstr(v); }).join(", ") + "}}";
    const flexy = (el) => { const d = getComputedStyle(el).display; return /flex|grid/.test(d); };
    const out = [];
    const emit = (node, ind) => {
      const pad = "  ".repeat(ind);
      if (node.nodeType === 3) {
        const t = node.nodeValue;
        if (!t.trim()) { if (!flexy(node.parentElement)) out.push(pad + '{" "}'); return; }
        if (/^[^{}<>"'&\n]*$/.test(t) && t === t.trim()) out.push(pad + t); else out.push(pad + "{" + jstr(t) + "}");
        return;
      }
      if (node.nodeType !== 1) return;
      const tag = node.tagName.toLowerCase(); const svg = node.namespaceURI === "http://www.w3.org/2000/svg";
      const tagName = svg ? node.tagName : tag;
      const at = [];
      let selVal = null;
      if (tag === "select") { const o = node.querySelector("option[selected]"); if (o) selVal = o.value; }
      for (const n of node.getAttributeNames()) {
        const v = node.getAttribute(n);
        if (n === "class") { at.push('className="' + v.split(/\s+/).filter(Boolean).map((c) => P + c).join(" ") + '"'); continue; }
        if (n === "style") { at.push("style=" + styleObj(v)); continue; }
        if (tag === "option" && n === "selected") continue;
        const name = /^(data-|aria-)/.test(n) ? n : (ATTR[n] || (svg || n.includes("-") ? camel(n) : n));
        if (BOOL.has(n) && (v === "" || v === n)) { at.push(name); continue; }
        at.push(name + "=" + jstr(v));
      }
      if (selVal != null) at.push("defaultValue=" + jstr(selVal));
      const open = "<" + tagName + (at.length ? " " + at.join(" ") : "");
      const kids = [...node.childNodes];
      if (VOID.has(tag) || !kids.length) { out.push(pad + open + " />"); return; }
      if (kids.length === 1 && kids[0].nodeType === 3 && kids[0].nodeValue.trim() && kids[0].nodeValue.length < 80 && !/\n/.test(kids[0].nodeValue)) {
        const t = kids[0].nodeValue;
        const tx = /^[^{}<>"'&]*$/.test(t) && t === t.trim() ? t : "{" + jstr(t) + "}";
        out.push(pad + open + ">" + tx + "</" + tagName + ">"); return;
      }
      out.push(pad + open + ">");
      kids.forEach((k) => emit(k, ind + 1));
      out.push(pad + "</" + tagName + ">");
    };
    out.push('    <div className="' + SCOPE + '">');
    emit(root, 3);
    out.push("    </div>");
    return { hit, bad, suf, jsx: out.join("\n") };
  }, { sels: allSel, selecteur: cfg.selecteur, P, SCOPE, primaire: VUES.length ? k < VUES.length : k === 0, probes: allSel.map(probe), racines: Object.keys(RAC), aieux: !!cfg.aieux });
  if (res.err) { console.error("état " + k + " : " + res.err); process.exit(1); }
  res.hit.forEach((i) => touches.add(allSel[i])); res.bad.forEach((i) => erreurs.add(allSel[i]));
  for (const [i, g] of Object.entries(res.suf || {})) { const s = allSel[i]; if (!suffixes.has(s) || g.length > suffixes.get(s).length) suffixes.set(s, g); }
  if (k === 0) jsx = res.jsx;
  if (k < VUES.length) vuesJsx.push({ composant: VUES[k].composant, jsx: res.jsx });
}
// Une maquette en vue téléphone : la capture de référence, au même cadrage.
if (cfg.capture) { await page.evaluate(ETATS[0]); await page.locator(cfg.selecteur).screenshot({ path: cfg.capture }); }
await browser.close();
if (process.env.EXTRAIRE_DEBUG) console.error("non testables :", [...erreurs].slice(0, 12));
erreurs.forEach((s) => touches.add(s));   // sélecteur que Chromium ne sait pas tester : gardé

// ---------- Réécriture : préfixe et portée, par script ----------
const keyframes = new Set();
const prefixSel = (s) => {
  const t0 = s.trim();
  if (t0 in RAC) return "." + SCOPE;
  const t = suffixes.get(t0) || t0;
  const r = t.replace(/\.(-?[_a-zA-Z][\w-]*)/g, (m, c) => "." + P + c);
  if (/^(:root|html|body)$/.test(t)) return "." + SCOPE;
  if (/^(:root|html|body)\b/.test(t)) return "." + SCOPE + r.replace(/^(:root|html|body)/, "");
  return "." + SCOPE + " " + r;
};
const reBody = (b) => b.replace(/(animation(?:-name)?\s*:\s*)([\w-]+)/g, (m, a, n) => (keyframes.add(n), a + P + n));
function emitBlock(list, ind) {
  const o = [];
  for (const r of list) {
    if (r.rules) { const inner = emitBlock(r.rules, ind + 1); if (inner.length) o.push(r.at + "{\n" + inner.join("\n") + "\n}"); continue; }
    if (r.at) { o.push({ kf: r.at, raw: r.raw }); continue; }
    const keep = splitTop(r.sel).map((s) => s.trim()).filter((s) => touches.has(s));
    if (!keep.length) continue;
    const filtre = keep.length === 1 && RAC[keep[0]];
    const body = filtre ? r.body.split(";").filter((d) => filtre.includes(d.split(":")[0].trim())).join(";") : r.body;
    if (body.trim()) o.push(keep.map(prefixSel).join(",") + "{" + reBody(body) + "}");
  }
  return o;
}
const cssOut = blocks.map((b) => emitBlock(b, 0)).flat();
const kf = cssOut.filter((x) => typeof x === "object" && /^@keyframes\s+/.test(x.kf) && keyframes.has(x.kf.replace(/^@keyframes\s+/, "")))
  .map((x) => x.kf.replace(/^(@keyframes\s+)/, "$1" + P) + "{" + x.raw + "}");
const head = `/* AUTO — scripts/maquette/extraire.mjs ${cfgPath}\n   Source : ${cfg.maquette} (${cfg.ref || "origin/coord/uebergabe"}), conteneur ${cfg.selecteur}.\n   Règles recopiées à l'octet près, classes préfixées « ${P} », portée « .${SCOPE} ». Ne pas éditer à la main : relancer le script. */\n`;
writeFileSync(cfg.css, head + cssOut.filter((x) => typeof x === "string").concat(kf).join("\n") + "\n");
const imp = "./" + path.relative(path.dirname(cfg.jsx), cfg.css).split(path.sep).join("/");
writeFileSync(cfg.jsx, VUES.length
  ? `// AUTO — scripts/maquette/extraire.mjs ${cfgPath} (conversion brute)\n// Source : ${cfg.maquette}${cfg.hash || ""}, ${VUES.length} vues, conteneur ${cfg.selecteur}.\nimport "${imp}";\n` + vuesJsx.map((v) => `\nexport function ${v.composant}() {\n  return (\n${v.jsx}\n  );\n}\n`).join("")
  : `// AUTO — scripts/maquette/extraire.mjs ${cfgPath} (conversion brute)\n// Source : ${cfg.maquette}, état « ${cfg.etats[0]} », conteneur ${cfg.selecteur}.\nimport "${imp}";\n\nexport default function ${cfg.composant}() {\n  return (\n${jsx}\n  );\n}\n`);
console.log(`JSX ${cfg.jsx} · CSS ${cfg.css} : ${touches.size} sélecteurs gardés sur ${allSel.length}${erreurs.size ? " (" + erreurs.size + " non testables, gardés)" : ""}`);
