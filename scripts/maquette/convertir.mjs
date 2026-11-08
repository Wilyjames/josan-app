#!/usr/bin/env node
// =============================================================================
//  MAQUETTE → REACT, PAR CONVERSION AUTOMATIQUE (ordre de Wilfrid, A 00z5).
//
//  node scripts/maquette/convertir.mjs scripts/maquette/ecrans/<ecran>.json
//
//  1) La maquette est lue sur sa branche (git show <ref>:<chemin>), ouverte dans
//     Chromium (Playwright) à 390×844, mise dans l'état voulu par le JS de démo
//     de la maquette elle-même (« etat » de chaque vue), puis le conteneur
//     (« selecteur ») est sérialisé en JSX DANS le navigateur :
//     class→className (chaque classe préfixée), for→htmlFor, style→objet,
//     attributs camelCase, balises vides fermées, value→defaultValue.
//  2) Le CSS de la maquette est découpé règle par règle ; une règle est gardée
//     si l'un de ses sélecteurs touche un élément du conteneur dans l'une des
//     vues. Ses déclarations sont recopiées À L'OCTET ; seul le sélecteur est
//     réécrit par script : classes préfixées, portée en tête, et les ancêtres
//     situés hors du conteneur (qui matchaient dans la maquette) retirés.
//     :root et body deviennent la portée. Les règles déjà présentes, à
//     l'identique, dans les fichiers « dejaDans » ne sont pas répétées.
//  3) Le JS de démo n'est PAS repris. Le JSX produit est committé tel quel
//     (« conversion brute ») ; le branchement vient dans les commits suivants.
//
//  Config (JSON) :
//  { "source": {"ref":"origin/coord/uebergabe","chemin":"maquettes/team.html","hash":"#ma"},
//    "portee": "mac2", "prefixe": "c2-",
//    "jsx": "src/modules/ma-design/X.jsx", "css": "src/modules/ma-design/x.css",
//    "dejaDans": ["src/modules/ma-design/ma-maquette.css"],
//    "garder": ["\\.has\\b"],            // regex : règles d'état gardées même sans match
//    "vues": [{"nom":"Menu","etat":"W.sheet={k:'menu'};renderSheet()","selecteur":"#wsheet"}] }
// =============================================================================
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const cfgPath = process.argv[2];
if (!cfgPath) { console.error("usage : convertir.mjs <config.json>"); process.exit(2); }
const cfg = JSON.parse(readFileSync(cfgPath, "utf8"));
const racine = resolve(dirname(cfgPath), cfg.racine || "../../..");
const P = cfg.prefixe, SCOPE = "." + cfg.portee;

// ---------- 1. la maquette ----------
const html = execFileSync("git", ["show", `${cfg.source.ref}:${cfg.source.chemin}`], { cwd: racine, encoding: "utf8", maxBuffer: 64 << 20 });
const sha = execFileSync("git", ["rev-parse", "--short=10", cfg.source.ref], { cwd: racine, encoding: "utf8" }).trim();
const tmp = mkdtempSync(join(tmpdir(), "maq-"));
const fichier = join(tmp, cfg.source.chemin.split("/").pop());
writeFileSync(fichier, html);

// ---------- 2. le CSS, règle par règle (texte source intact) ----------
function sansCommentaires(s) { return s.replace(/\/\*[\s\S]*?\*\//g, (m) => " ".repeat(m.length)); }
function blocs(css) {
  // renvoie [{prelude, corps, texte}] au niveau courant ; corps = texte entre { }
  const out = []; const z = sansCommentaires(css); let i = 0;
  while (i < z.length) {
    while (i < z.length && /\s/.test(z[i])) i++;
    if (i >= z.length) break;
    const debut = i; const a = z.indexOf("{", i);
    if (a < 0) break;
    const semi = z.indexOf(";", i);
    if (z[i] === "@" && semi >= 0 && semi < a) { i = semi + 1; continue; } // @import, @charset
    let p = 1, j = a + 1;
    while (j < z.length && p) { if (z[j] === "{") p++; else if (z[j] === "}") p--; j++; }
    out.push({ prelude: css.slice(debut, a).replace(/\/\*[\s\S]*?\*\//g, "").trim(), corps: css.slice(a + 1, j - 1), texte: css.slice(debut, j) });
    i = j;
  }
  return out;
}
const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
const regles = []; // {media, sel, corps}
const keyframes = [];
for (const s of styles) for (const b of blocs(s)) {
  if (/^@media|^@supports/.test(b.prelude)) { for (const r of blocs(b.corps)) regles.push({ media: b.prelude, sel: r.prelude, corps: r.corps }); }
  else if (/^@(-webkit-)?keyframes/.test(b.prelude)) keyframes.push(b);
  else if (b.prelude.startsWith("@")) continue;
  else regles.push({ media: null, sel: b.prelude, corps: b.corps });
}
const decoupe = (sel) => { const out = []; let p = 0, c = ""; for (const ch of sel) { if (ch === "(" || ch === "[") p++; if (ch === ")" || ch === "]") p--; if (ch === "," && !p) { out.push(c.trim()); c = ""; } else c += ch; } if (c.trim()) out.push(c.trim()); return out; };
const tousSel = [...new Set(regles.flatMap((r) => decoupe(r.sel)))];

// ---------- 3. le navigateur ----------
const { chromium } = require("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("file://" + fichier + (cfg.source.hash || ""));
await page.waitForTimeout(400);

const vues = []; const touches = new Map(); // sel → suffixe relatif au conteneur
for (const v of cfg.vues) {
  if (v.avant) { await page.evaluate(v.avant); await page.waitForTimeout(150); }
  await page.evaluate(v.etat); await page.waitForTimeout(250);
  const r = await page.evaluate(({ selecteur, P, tousSel }) => {
    const root = document.querySelector(selecteur);
    if (!root) return { err: "sélecteur introuvable : " + selecteur };
    // --- sélecteurs qui touchent le conteneur, ancêtres extérieurs retirés ---
    const DYN = /::?(before|after|placeholder|selection|-webkit-[\w-]+|-moz-[\w-]+|marker|backdrop|file-selector-button)|:(hover|active|focus-visible|focus-within|focus|visited|link)\b/g;
    const compounds = (s) => { const out = []; let p = 0, c = ""; for (let i = 0; i < s.length; i++) { const ch = s[i]; if (ch === "(" || ch === "[") p++; if (ch === ")" || ch === "]") p--; if (!p && /[\s>+~]/.test(ch)) { if (c) out.push(c); c = ""; let comb = ch; while (i + 1 < s.length && /[\s>+~]/.test(s[i + 1])) { i++; if (s[i] !== " ") comb = s[i]; } out.push(comb.trim() || " "); } else c += ch; } if (c) out.push(c); return out; };
    const dans = (el) => el === root || root.contains(el);
    const hits = {};
    for (const sel of tousSel) {
      const net = sel.replace(DYN, "").replace(/:not\(\)/g, "") || "*";
      let els; try { els = [...document.querySelectorAll(net)].filter(dans); } catch { continue; }
      if (!els.length) continue;
      // plus court suffixe (en compounds) qui, évalué depuis le conteneur, touche les mêmes éléments
      const cs = compounds(sel), cn = compounds(net);
      let garde = sel;
      for (let k = 0; k < cn.length; k += 2) {
        const suf = cn.slice(k).join("").trim(); if (/^[>+~]/.test(suf)) continue;
        let m; try { m = [...root.querySelectorAll(suf)]; if (root.matches(suf)) m.push(root); } catch { continue; }
        if (m.length === els.length && els.every((e) => m.includes(e))) garde = cs.slice(k).join("").trim();
      }
      hits[sel] = garde;
    }
    // --- sérialisation JSX ---
    const VIDES = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
    const ATTR = { class: "className", for: "htmlFor", tabindex: "tabIndex", readonly: "readOnly", maxlength: "maxLength", minlength: "minLength", colspan: "colSpan", rowspan: "rowSpan", autocomplete: "autoComplete", autofocus: "autoFocus", inputmode: "inputMode", enterkeyhint: "enterKeyHint", contenteditable: "contentEditable", spellcheck: "spellCheck", crossorigin: "crossOrigin", srcset: "srcSet", novalidate: "noValidate", "xlink:href": "xlinkHref", "xml:space": "xmlSpace" };
    const BOOL = new Set(["disabled", "hidden", "multiple", "required", "readonly", "autofocus", "novalidate", "open"]);
    const camel = (s) => s.replace(/[-:]([a-z])/g, (_, c) => c.toUpperCase());
    const q = (s) => JSON.stringify(s);
    const styleObj = (s) => { const o = []; for (const d of s.split(/;(?![^(]*\))/)) { const i = d.indexOf(":"); if (i < 0) continue; const k = d.slice(0, i).trim(), val = d.slice(i + 1).trim(); if (!k) continue; o.push((k.startsWith("--") ? q(k) : camel(k)) + ": " + q(val)); } return "{{ " + o.join(", ") + " }}"; };
    const ws = (el) => { const d = getComputedStyle(el).display; return /flex|grid/.test(d); };
    const ser = (n, ind) => {
      const pad = "  ".repeat(ind);
      if (n.nodeType === 3) { const t = n.nodeValue; if (!t.trim()) return n.parentElement && ws(n.parentElement) ? "" : pad + '{" "}'; const pre = /^\s/.test(t) ? '{" "}' : "", post = /\s$/.test(t) ? '{" "}' : ""; const c = t.replace(/\s+/g, " ").trim(); return pad + pre + (/[{}<>&"]/.test(c) ? "{" + q(c) + "}" : c) + post; }
      if (n.nodeType !== 1) return "";
      const tag = n.tagName.toLowerCase() === n.tagName.toLowerCase() && n.namespaceURI === "http://www.w3.org/2000/svg" ? n.tagName : n.tagName.toLowerCase();
      const at = [];
      for (const a of n.attributes) {
        let k = a.name, v = a.value;
        if (/^on/.test(k)) continue;
        if (k === "class") { at.push("className=" + q(v.split(/\s+/).filter(Boolean).map((c) => P + c).join(" "))); continue; }
        if (k === "style") { at.push("style=" + styleObj(v)); continue; }
        if ((tag === "input" || tag === "textarea") && k === "value") { at.push("defaultValue=" + q(v)); continue; }
        if (tag === "input" && k === "checked") { at.push("defaultChecked"); continue; }
        if (tag === "option" && k === "selected") continue;
        if (BOOL.has(k) && (v === "" || v === k)) { at.push(ATTR[k] || k); continue; }
        if (ATTR[k]) k = ATTR[k]; else if (!/^(data|aria)-/.test(k)) k = camel(k);
        at.push(k + "=" + q(v));
      }
      if (tag === "select") { const s = [...n.options].find((o) => o.hasAttribute("selected")); if (s) at.push("defaultValue=" + q(s.value)); }
      const ouv = "<" + tag + (at.length ? " " + at.join(" ") : "");
      if (tag === "textarea") { const t = n.value || n.textContent; return pad + ouv + (t ? " defaultValue=" + q(t) : "") + " />"; }
      const kids = [...n.childNodes].map((c) => ser(c, ind + 1)).filter(Boolean);
      if (VIDES.has(tag) || !kids.length) return pad + ouv + " />";
      return pad + ouv + ">\n" + kids.join("\n") + "\n" + pad + "</" + tag + ">";
    };
    return { jsx: ser(root, 2), hits };
  }, { selecteur: v.selecteur, P, tousSel });
  if (r.err) { console.error(v.nom + " : " + r.err); process.exit(1); }
  vues.push({ ...v, jsx: r.jsx });
  for (const [s, g] of Object.entries(r.hits)) if (!touches.has(s) || g.length > touches.get(s).length) touches.set(s, g); // le plus prudent des suffixes
  if (v.apres) await page.evaluate(v.apres);
}
await browser.close();

// ---------- 4. réécriture des sélecteurs, déclarations intactes ----------
const garder = (cfg.garder || []).map((x) => new RegExp(x));
const renomme = (s) => s.replace(/\.(-?[_a-zA-Z][\w-]*)/g, (_, c) => "." + P + c);
function reecrit(sel) {
  const out = [];
  for (const s of decoupe(sel)) {
    if (s === ":root" || s === "body" || s === "html,body") { out.push(SCOPE); continue; }
    if (s === "html") continue;
    let suf = touches.get(s);
    if (!suf && garder.some((g) => g.test(s))) suf = s;
    if (!suf) continue;
    out.push(SCOPE + " " + renomme(suf));
  }
  return [...new Set(out)].join(",");
}
const deja = new Set((cfg.dejaDans || []).filter((f) => existsSync(join(racine, f))).flatMap((f) => readFileSync(join(racine, f), "utf8").split("\n").map((l) => l.trim())));
const lignes = []; let media = null; const corpsGardes = [];
for (const r of regles) {
  const s = reecrit(r.sel); if (!s) continue;
  const ligne = s + "{" + r.corps + "}";
  if (deja.has(ligne)) continue;
  corpsGardes.push(r.corps);
  if (r.media !== media) { if (media) lignes.push("}"); if (r.media) lignes.push(r.media + "{"); media = r.media; }
  lignes.push(ligne);
}
if (media) lignes.push("}");
for (const k of keyframes) { const nom = k.prelude.split(/\s+/)[1]; if (corpsGardes.some((c) => new RegExp("\\b" + nom + "\\b").test(c))) lignes.push(k.texte.trim()); }

const entete = (q) => `${q} AUTO — conversion brute de ${cfg.source.chemin}${cfg.source.hash || ""} (${cfg.source.ref} ${sha}) par scripts/maquette/convertir.mjs ${cfgPath.replace(racine + "/", "")}.`;
mkdirSync(dirname(join(racine, cfg.css)), { recursive: true });
writeFileSync(join(racine, cfg.css), `/*${entete("").slice(0)} Portée ${SCOPE}, classes préfixées ${P}. Ne pas éditer à la main : relancer le script. */\n` + lignes.join("\n") + "\n");
const imp = "./" + cfg.css.split("/").pop();
writeFileSync(join(racine, cfg.jsx), `//${entete("")}\n/* eslint-disable */\nimport "${imp}";\n\n` + vues.map((v) => `export function ${v.nom}() {\n  return (\n${v.jsx}\n  );\n}\n`).join("\n"));
console.log(`OK ${vues.length} vue(s) → ${cfg.jsx} ; ${lignes.length} ligne(s) CSS → ${cfg.css} (maquette ${sha})`);
