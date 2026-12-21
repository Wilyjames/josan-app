// ============================================================
//  W9-CONTRASTE (12.11.2026) — l'outil du banc STATIQUE, sans navigateur.
//  (Copie pour le lot css-team-kopfzahl : + color-mix(in srgb, A p%, B).)
//  Il lit la feuille (css de src/styles.js, commentaires retirés) et en tire
//  les jetons du thème CLAIR (`:root`, `html`) et du thème SOMBRE
//  (`[data-theme=dark]`), hors @media (le bloc d'impression n'est pas un thème).
//  Le sombre hérite du clair pour un jeton qu'il ne redéfinit pas.
//  Ratio WCAG 2.x : (L1 + 0,05) / (L2 + 0,05).
//  Ce banc juge des COUPLES de couleurs déclarés ; la mesure peinte (pile
//  réelle, onglet ouvert) reste celle du banc navigateur banc-contraste.mjs,
//  qui ne se joue que sous le lanceur-piège.
// ============================================================

/** Les règles de la feuille : { sel, decl, media } dans l'ordre du source. */
export function regeln(css) {
  const src = String(css).replace(/\/\*[\s\S]*?\*\//g, "");
  const stack = []; let buf = ""; const out = [];
  for (const ch of src) {
    if (ch === "{") { stack.push(buf.trim()); buf = ""; }
    else if (ch === "}") {
      const sel = stack.pop() || "";
      if (!sel.startsWith("@")) out.push({ sel, decl: buf, media: stack.some((s) => s.startsWith("@")) });
      buf = "";
    } else buf += ch;
  }
  return out;
}

const teile = (sel) => sel.split(",").map((s) => s.trim());
const HELL = new Set([":root", "html"]);
const DUNKEL = new Set(["[data-theme=dark]", ":root[data-theme=dark]", "html[data-theme=dark]"]);

/** Les jetons des deux thèmes. */
export function jetons(css) {
  const hell = {}, dunkel = {};
  for (const r of regeln(css)) {
    if (r.media) continue;
    const p = teile(r.sel); const d = [...r.decl.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)];
    if (p.some((x) => HELL.has(x))) for (const [, k, v] of d) hell[k] = v.trim();
    if (p.some((x) => DUNKEL.has(x))) for (const [, k, v] of d) dunkel[k] = v.trim();
  }
  return { hell, dunkel: { ...hell, ...dunkel } };
}

/** La valeur d'une propriété dans la DERNIÈRE règle (hors @media) dont un
 *  des sélecteurs est exactement `sel`. null si aucune. `mitMedia` : les
 *  règles posées dans un @media comptent aussi (la dernière gagne). */
export function wert(css, sel, prop, { mitMedia = false } = {}) {
  let w = null;
  const re = new RegExp(`(?:^|;|\\s)${prop.replace(/[-]/g, "\\-")}\\s*:\\s*([^;]+)`);
  for (const r of regeln(css)) {
    if ((r.media && !mitMedia) || !teile(r.sel).includes(sel)) continue;
    const m = r.decl.match(re); if (m) w = m[1].trim();
  }
  return w;
}

/** Résout var(--x) (avec repli) dans un thème, jusqu'à une couleur. */
export function aufloesen(v, thema, tiefe = 0) {
  const s = String(v == null ? "" : v).trim();
  // color-mix(in srgb, A p%, B) : mélange linéaire en sRGB, A pour p %, B pour le reste.
  const x = s.match(/^color-mix\(\s*in srgb\s*,\s*(.+?)\s+(\d+(?:\.\d+)?)%\s*,\s*(.+)\)$/);
  if (x && tiefe <= 12) {
    const a = rgb(aufloesen(x[1], thema, tiefe + 1)), b = rgb(aufloesen(x[3], thema, tiefe + 1)), p = +x[2] / 100;
    if (!a || !b) return s;
    return "#" + a.map((v, i) => Math.round(v * p + b[i] * (1 - p)).toString(16).padStart(2, "0")).join("");
  }
  const m = s.match(/^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/);
  if (!m || tiefe > 12) return s;
  const n = thema[m[1]];
  return aufloesen(n != null ? n : (m[2] || ""), thema, tiefe + 1);
}

function rgb(c) {
  const s = String(c).trim().toLowerCase();
  if (s === "#fff" || s === "white") return [255, 255, 255];
  let m = s.match(/^#([0-9a-f]{3})$/);
  if (m) return m[1].split("").map((h) => parseInt(h + h, 16));
  m = s.match(/^#([0-9a-f]{6})$/);
  if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  m = s.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/);
  if (m) return [+m[1], +m[2], +m[3]];
  return null;
}
const lum = ([r, g, b]) => {
  const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

/** Le ratio de deux couleurs (déjà résolues). null si l'une n'est pas lisible. */
export function ratio(a, b) {
  const x = rgb(a), y = rgb(b);
  if (!x || !y) return null;
  const [h, d] = [lum(x), lum(y)].sort((p, q) => q - p);
  return Math.round(((h + 0.05) / (d + 0.05)) * 100) / 100;
}

/** Le ratio d'un couple de valeurs CSS (jetons ou couleurs), dans un thème. */
export function paar(vorne, hinten, thema) {
  return ratio(aufloesen(vorne, thema), aufloesen(hinten, thema));
}
