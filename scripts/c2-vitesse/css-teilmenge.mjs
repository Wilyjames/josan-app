// ============================================================
//  C2-VITESSE P4 (22.12.2026) — perf:css_kritisch_1221 : choisir les règles de la feuille critique (hors de la
//  fermeture de vite.config.js : lu par le générateur css-kritisch.mjs, le banc app.mjs et le banc vitest).
// ============================================================
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { PFADE } from "../lib/css-kritisch-1221.mjs";

const postcss = createRequire(import.meta.url)("postcss");
const ohneKommentar = (s) => String(s).replace(/\/\*[\s\S]*?\*\//g, "");
export const blank = (s) => ohneKommentar(s).replace(/\s+/g, " ").trim();
const KEYFRAMES = /keyframes$/i;
const BEDINGT = /^(media|supports|container|layer|document|scope|starting-style)$/i;

/** La clé d'une règle : ses @-règles englobantes (et règles parentes, CSS imbriqué) » son sélecteur, blancs réduits. */
export function regelSchluessel(rule) {
  const kette = [];
  for (let p = rule.parent; p && p.type !== "root"; p = p.parent) if (p.type === "atrule") kette.unshift("@" + p.name.toLowerCase() + " " + blank(p.params));
  else if (p.type === "rule") kette.unshift(blank(p.selector));
  return [...kette, blank(rule.selector)].join(" » ");
}

/** Les clés de toutes les règles de style de `text` (hors @keyframes), dans l'ordre. */
export function alleSchluessel(text) {
  const aus = [];
  postcss.parse(text).walkRules((r) => { if (!(r.parent && r.parent.type === "atrule" && KEYFRAMES.test(r.parent.name))) aus.push(regelSchluessel(r)); });
  return aus;
}

/** La feuille critique : les règles de `text` dont la clé est dans `schluessel` (ordre et @-règles gardés) ; toute
 *  @-règle non conditionnelle (@keyframes, @font-face, @property, @import, @page…) reste entière. Pur. */
export function teilmenge(text, schluessel) {
  const set = schluessel instanceof Set ? schluessel : new Set(schluessel);
  const root = postcss.parse(text);
  root.walkComments((c) => { c.remove(); });
  let behalten = 0, weg = 0;
  root.walkRules((r) => {
    if (r.parent && r.parent.type === "atrule" && KEYFRAMES.test(r.parent.name)) return;
    if (set.has(regelSchluessel(r))) behalten++; else { r.remove(); weg++; }
  });
  let mehr = true;
  while (mehr) { mehr = false; root.walkAtRules((a) => { if (BEDINGT.test(a.name) && a.nodes && a.nodes.length === 0) { a.remove(); mehr = true; } }); }
  return { css: root.toString().replace(/\n\s*\n+/g, "\n"), behalten, weg };
}

/** La feuille réelle et les jetons, tels que l'app les voit (évaluation Node de styles.js, copie fraîche). */
export async function stilLaden() {
  const t = Date.now();
  const m = await import(pathToFileURL(PFADE.styles).href + "?t=" + t);
  const tok = await import(pathToFileURL(PFADE.tokens).href + "?t=" + t);
  return { m, tok };
}

/** Les jetons exportés par styles.js hors `css` : ils doivent être ceux de tokens.js (mêmes valeurs). */
export function jetonsPruefen({ m, tok }) {
  const namen = Object.keys(m).filter((k) => k !== "css").sort();
  for (const k of namen) {
    if (!(k in tok)) throw new Error(`css-kritisch-1221 : styles.js exporte « ${k} », absent de styles/tokens.js`);
    if (JSON.stringify(m[k]) !== JSON.stringify(tok[k])) throw new Error(`css-kritisch-1221 : « ${k} » de styles.js diffère de tokens.js`);
  }
  if (typeof m.css !== "string" || !m.css.length) throw new Error("css-kritisch-1221 : styles.js n'exporte pas de feuille");
  return namen;
}
