#!/usr/bin/env node
// ============================================================
//  M2.s-secu37 · 13.11.2026 — INVENTAIRE DU MODE SOMBRE, STATIQUE (node, sans navigateur ni réseau).
//  Reprend la méthode de l'« audit sombre » de M2.reste-non-fait (bus …hlya, 12.11, sur c502a3e5b3)
//  sur la feuille COMPLÈTE d'aujourd'hui (`css` de src/styles.js, qui porte qualitaet.js, dunkel.js…).
//  Pour chaque sélecteur simple qui pose, HORS [data-theme=dark] / prefers-color-scheme / print :
//    C = un fond CLAIR en dur (luminance > 0,75) alors que son texte suit le thème → clair sur clair ;
//    D = un texte SOMBRE en dur (luminance < 0,08) alors que son fond suit le thème → sombre sur sombre ;
//    A = un blanc pur en dur (fond) → îlot blanc ;
//  on calcule la paire EFFECTIVE en sombre : règle [data-theme=dark] du même sélecteur si elle existe,
//  sinon la valeur en dur, sinon le jeton sombre (texte --tinte #E4EAF2, surface --flaeche #1B222D).
//  Une ligne n'est une faute que si le contraste effectif est < 4,5:1 (WCAG AA, texte courant).
//  Surfaces voulues écartées (barre, logo, connexion, aperçus papier PDF, squelette, impression).
//    node scripts/s-secu37/audit-sombre.mjs [--json]
//  Code 0 toujours (c'est un inventaire) ; le banc est src/__tests__/s-secu37-sombre/.
// ============================================================
import path from "node:path";
import { fileURLToPath } from "node:url";

export const SOMBRE = Object.freeze({ texte: "#E4EAF2", surface: "#1B222D" });
export const VOULU = /(^|[\s,>+~])\.(mobbar|topbar|sb-|logo|login|auth-|anm-|pdf-|papier|druck|skel|print|sig-|lnp-v-pdf|dz-vorschau-pdf|av-img|datei-vorschau-inhalt|dka-pdf-seite\b|dok-bild|kmo-seite|qr-wrap|signatur-pad)/;
/** Texte sombre sur l or de l accent, dont le fond est posé par un parent (X de l audit du 12.11) : voulu. */
export const VOULU_X = new Set([".mday.today .mday-date b", ".mday.today .mday-date em"]);

/** Pur : découpe une feuille CSS en règles { sel, decl, media } (commentaires retirés, @media imbriqués lus). */
export function regeln(css) {
  const s = String(css).replace(/\/\*[\s\S]*?\*\//g, "");
  const out = []; const pile = []; let tampon = ""; let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === "{") {
      const pre = tampon.trim(); tampon = "";
      if (pre.startsWith("@")) { pile.push(pre); i++; continue; }
      const fin = s.indexOf("}", i); if (fin < 0) break;
      out.push({ sel: pre, decl: s.slice(i + 1, fin), media: pile.filter((p) => p.startsWith("@media")).join(" ") });
      i = fin + 1; continue;
    }
    if (ch === "}") { pile.pop(); tampon = ""; i++; continue; }
    if (ch === ";" && !pile.length && tampon.trim().startsWith("@")) { tampon = ""; i++; continue; }
    tampon += ch; i++;
  }
  return out;
}

const HEX = /#([0-9a-f]{3}|[0-9a-f]{6})\b/i;
export function hexRgb(h) {
  let x = h.replace("#", ""); if (x.length === 3) x = [...x].map((c) => c + c).join("");
  return [0, 2, 4].map((k) => parseInt(x.slice(k, k + 2), 16));
}
export function farbe(v) {
  if (v == null) return null;
  const t = String(v).trim();
  if (/var\(|currentcolor|inherit|transparent|initial|unset/i.test(t)) return null;
  // un dégradé se juge sur sa PREMIÈRE couleur (le haut, là où le texte commence)
  if (/gradient/i.test(t)) { const g = /(#[0-9a-f]{3,6}\b|rgba?\([^)]*\))/i.exec(t); return g ? farbe(g[1]) : null; }
  const m = HEX.exec(t); if (m) return hexRgb(m[0]);
  const r = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?/i.exec(t);
  if (r) { if (r[4] !== undefined && +r[4] < 0.95) return null; return [+r[1], +r[2], +r[3]]; }
  if (/^(#fff|white)\b/i.test(t)) return [255, 255, 255];
  return null;
}
export const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
export const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const hex = (c) => "#" + c.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("").toUpperCase();

function props(decl) {
  const o = {};
  for (const d of decl.split(";")) {
    const k = d.indexOf(":"); if (k < 0) continue;
    const n = d.slice(0, k).trim().toLowerCase(); const v = d.slice(k + 1).replace(/!important/i, "").trim();
    if (n === "background" || n === "background-color") o.bg = v;
    else if (n === "color") o.color = v;
  }
  return o;
}

/** Pur : l'inventaire. Rend [{ sel, klasse, bg, color, ratio }] trié par gravité (ratio croissant). */
export function inventar(css) {
  const hell = new Map(); const dunkel = new Map();
  // jetons : :root (clair) puis [data-theme=dark] (sombre, prime) — hors impression
  const jeton = new Map();
  const alle = regeln(css);
  for (const pass of [/^(:root|html)$/, /^(:root|html)?\[data-theme=["']?dark["']?\]$/]) for (const r of alle) {
    if (/print|prefers-color-scheme/.test(r.media)) continue;
    if (!r.sel.split(",").some((x) => pass.test(x.trim()))) continue;
    for (const d of r.decl.split(";")) { const m = /^\s*(--[\w-]+)\s*:(.*)$/.exec(d); if (m) jeton.set(m[1], m[2].trim()); }
  }
  const aufl = (v, tiefe = 0) => {
    if (v == null || tiefe > 8) return v;
    const m = /var\(\s*(--[\w-]+)\s*(?:,([^)]*))?\)/.exec(v);
    if (!m) return v;
    const w = jeton.has(m[1]) ? jeton.get(m[1]) : (m[2] !== undefined ? m[2].trim() : null);
    return w == null ? null : aufl(v.replace(m[0], w), tiefe + 1);
  };
  for (const r of alle) {
    if (/print|prefers-color-scheme/.test(r.media)) continue;
    const p = props(r.decl); if (!p.bg && !p.color) continue;
    for (const roh of r.sel.split(",")) {
      const sel = roh.trim().replace(/\s+/g, " "); if (!sel) continue;
      const dm = /^(?:html)?\[data-theme=["']?dark["']?\]\s*(.*)$/.exec(sel);
      const ziel = dm ? dunkel : hell; const k = dm ? dm[1] : sel; if (!k || k.includes("data-theme")) continue;
      ziel.set(k, { ...(ziel.get(k) || {}), ...p });
    }
  }
  // la même cible sans état (:hover, :focus…) : le fond ou le texte qu'elle pose vaut aussi pour l'état
  const ohne = (sel) => sel.replace(/:(hover|focus-visible|focus|active|not\([^)]*\))+/g, "");
  const nimm = (sel, k) => {
    for (const c of [sel, ohne(sel)]) { const d = dunkel.get(c); if (d && d[k] !== undefined) return { v: d[k], dunkel: true }; }
    for (const c of [sel, ohne(sel)]) { const h = hell.get(c); if (h && h[k] !== undefined) return { v: h[k], dunkel: false }; }
    return null;
  };
  const fautes = []; const indecis = [];
  for (const [sel, p] of hell) {
    if (VOULU.test(" " + sel) || VOULU_X.has(sel) || /^(from|to|\d+(\.\d+)?%)$/.test(sel)) continue;
    const bgH = farbe(p.bg); const txH = farbe(p.color);
    let klasse = null;
    if (bgH && lum(bgH) > 0.75) klasse = bgH.every((n) => n === 255) ? "A" : "C";
    else if (txH && lum(txH) < 0.08) klasse = "D";
    if (!klasse) continue;
    const b = nimm(sel, "bg"); const t = nimm(sel, "color");
    // un jeton (var(--…)) ou une valeur non lisible suit le thème : surface / texte sombres
    // posé mais illisible ici (jeton introuvable, image…) : INDÉCIS, compté à part, jamais une faute
    const bgW = b ? farbe(aufl(b.v)) : null; const txW = t ? farbe(aufl(t.v)) : null;
    if ((b && !bgW && !/var\(/.test(b.v)) || (t && !txW && !/var\(/.test(t.v))) { indecis.push(sel); continue; }
    if ((b && !bgW && aufl(b.v) !== null) || (t && !txW && aufl(t.v) !== null)) { indecis.push(sel); continue; }
    const bg = bgW || hexRgb(SOMBRE.surface);
    const tx = txW || hexRgb(SOMBRE.texte);
    const r = ratio(bg, tx);
    if (r < 4.5) fautes.push({ sel, klasse, bg: hex(bg), color: hex(tx), ratio: Math.round(r * 100) / 100 });
  }
  fautes.sort((a, b) => a.ratio - b.ratio || a.sel.localeCompare(b.sel));
  return Object.assign(fautes, { indecis });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { css } = await import("../../src/styles.js");
  const f = inventar(css);
  if (process.argv.includes("--json")) { console.log(JSON.stringify(f, null, 1)); process.exit(0); }
  const n = (k) => f.filter((x) => x.klasse === k).length;
  console.log(`inventaire sombre : ${f.length} sélecteurs sous 4,5:1 (C ${n("C")}, D ${n("D")}, A ${n("A")}) ; indécis : ${f.indecis.length}`);
  for (const x of f) console.log(`${x.klasse} ${x.ratio.toFixed(2).padStart(5)}:1  ${x.bg} / ${x.color}  ${x.sel}`);
}
