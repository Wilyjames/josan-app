// ============================================================
//  C2-VITESSE · 23.12.2026 — les listes `:is(.a, .b, …)` en fin de sélecteur, écrites en liste simple.
//  Pourquoi : le navigateur range chaque règle sous la classe, l'id ou la balise de son DERNIER maillon ; un élément n'est
//  comparé qu'aux règles de ses propres classes. Un dernier maillon `:is(.a, .b)` n'a pas de tiroir : la règle est essayée sur CHAQUE
//  élément. Mesuré sur la Lage (h96c, 390) : ≈ 1 150 règles essayées par élément, 2 700 éléments, à chaque fois que la page change.
//  Le sens et la priorité ne bougent pas :
//   · `X :is(.a, .b) ` = `X .a, X .b` — la règle garde sa place dans la feuille ;
//   · `:is()` prend la priorité de son argument le plus fort : un argument plus faible est complété, `h1` à côté de `.a` devient
//     `:where(h1):is(.a, :where(h1))` (même élément, priorité d'une classe) ;
//   · un argument à plusieurs maillons garde sa parenthèse : `:is(.a .b)` (seul dans sa liste, il a un tiroir) ; `:where()` pareil, priorité 0 ;
//   · au moindre doute (pseudo inconnu, argument sans classe, id, attribut ni balise, `&`), la règle reste telle quelle.
//  Du texte vers du texte ; le plugin de build est tout en bas (interrupteur VITE_PERF_CSS_ENTFALTEN_1223, AUS par défaut). Banc : src/__tests__/c2-tempo-1223/css-entfalten.test.js.
// ============================================================
import { parseAst } from "vite";
import { fileURLToPath } from "node:url";
import { hasEben } from "./css-has-eben.mjs";

/** Coupe `s` aux caractères `zeichen` de premier niveau (hors parenthèses, crochets, guillemets, échappements). */
export function teilen(s, zeichen) {
  const aus = []; let t = 0, q = "", c = "";
  for (let i = 0; i < s.length; i++) {
    const x = s[i];
    if (x === "\\") { c += x + (s[i + 1] || ""); i++; continue; }
    if (q) { if (x === q) q = ""; c += x; continue; }
    if (x === '"' || x === "'") { q = x; c += x; continue; }
    if (x === "(" || x === "[") t++; else if (x === ")" || x === "]") t--;
    if (t === 0 && zeichen.includes(x)) { aus.push(c); c = ""; continue; }
    c += x;
  }
  aus.push(c); return aus;
}
/** Le contenu d'une parenthèse : `s` commence juste après « ( » ; null si elle ne se ferme pas. */
function innenVon(s) {
  let t = 1, q = "";
  for (let i = 0; i < s.length; i++) {
    const x = s[i]; if (x === "\\") { i++; continue; }
    if (q) { if (x === q) q = ""; continue; }
    if (x === '"' || x === "'") q = x; else if (x === "(" || x === "[") t++; else if (x === ")" || x === "]") { t--; if (t === 0) return x === ")" ? s.slice(0, i) : null; }
  }
  return null;
}
const COMB = " >+~\n\t\r\f";
const NAME = "(?:[-\\w\\u0080-\\uffff]|\\\\.)+";
const TEIL = new RegExp(`^(?:(\\*|${NAME})|\\.(${NAME})|#(${NAME})|(\\[(?:[^\\]"']|"[^"]*"|'[^']*')*\\])|::(${NAME})|:(${NAME}))`);
const ZUSTAND = new Set("hover focus active focus-visible focus-within disabled enabled checked first-child last-child only-child empty first-of-type last-of-type root link visited target placeholder-shown read-only required".split(" "));
/** Un maillon → ses morceaux [{ art, text, arg }], ou null s'il n'est pas entièrement lu. */
export function zerlegen(m) {
  const aus = []; let r = m;
  while (r) {
    const x = TEIL.exec(r); if (!x) return null;
    const art = x[1] != null ? "tag" : x[2] != null ? "klasse" : x[3] != null ? "id" : x[4] != null ? "attr" : x[5] != null ? "element" : "pseudo";
    if (art === "tag" && aus.length) return null;
    let text = x[0], arg = null; r = r.slice(text.length);
    if ((art === "pseudo" || art === "element") && r[0] === "(") { const innen = innenVon(r.slice(1)); if (innen == null) return null; arg = innen; text += `(${innen})`; r = r.slice(innen.length + 2); }
    aus.push({ art, name: x[1] ?? x[2] ?? x[3] ?? x[5] ?? x[6] ?? "", text, arg });
  }
  return aus.length ? aus : null;
}
const mehr = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2], plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const NTH = /^\s*(?:odd|even|[-+]?\d*n?\s*(?:[-+]\s*\d+)?)\s*$/i;
const maxVon = (liste) => { let max = [0, 0, 0]; for (const a of teilen(liste, ",")) { const h = gewicht(a); if (!h) return null; if (mehr(h, max) > 0) max = h; } return max; };
/** Les maillons d'un sélecteur, sans les combinateurs. */
const maillons = (s) => teilen(s.trim(), COMB).filter(Boolean);
/** La priorité d'un sélecteur [id, classe, balise], ou null dès qu'un morceau n'est pas connu. */
export function gewicht(sel) {
  const l = maillons(sel); if (!l.length) return null; let g = [0, 0, 0];
  for (const m of l) {
    const z = zerlegen(m); if (!z) return null;
    for (const x of z) {
      let h = null;
      if (x.art === "tag") h = x.name === "*" ? [0, 0, 0] : [0, 0, 1];
      else if (x.art === "klasse" || x.art === "attr") h = [0, 1, 0];
      else if (x.art === "id") h = [1, 0, 0];
      else if (x.art === "pseudo" && x.arg == null) h = ZUSTAND.has(x.name) ? [0, 1, 0] : null;
      else if (x.art === "pseudo" && (x.name === "not" || x.name === "is" || x.name === "has")) h = maxVon(x.arg);
      else if (x.art === "pseudo" && x.name === "where") h = maxVon(x.arg) && [0, 0, 0];
      else if (x.art === "pseudo" && /^nth-(last-)?(child|of-type)$/.test(x.name)) h = NTH.test(x.arg) ? [0, 1, 0] : null;
      if (!h) return null; g = plus(g, h);
    }
  }
  return g;
}
// le tiroir d'un sélecteur : une classe, un id, un attribut ou une balise dans son dernier maillon
const hatFach = (sel) => { const z = zerlegen(maillons(sel).at(-1)); return !!z && z.some((x) => x.art === "klasse" || x.art === "id" || x.art === "attr" || (x.art === "tag" && x.name !== "*")); };
/** Un sélecteur → la liste équivalente (lui-même s'il n'y a rien à sortir). */
export function einSelektor(sel) {
  const s = sel.trim(); if (!/:(?:is|where)\(/.test(s) || s.includes("&") || s.includes("/*")) return [sel];
  const letzter = teilen(s, COMB).at(-1), kopf = s.slice(0, s.length - letzter.length); if (!letzter) return [sel];
  const z = zerlegen(letzter); if (!z || z.some((x) => x.art === "klasse" || x.art === "id" || x.art === "attr" || x.art === "tag")) return [sel];   // déjà rangée, ou `*` écrit
  const i = z.findIndex((x) => x.art === "pseudo" && (x.name === "is" || x.name === "where") && x.arg != null); if (i < 0) return [sel];
  const args = teilen(z[i].arg, ",").map((a) => a.trim()); if (args.length < 2 || args.some((a) => !a)) return [sel];
  const g = args.map(gewicht); if (g.some((x) => !x) || !args.every(hatFach)) return [sel];
  const vorn = z.slice(0, i).map((x) => x.text).join(""), hinten = z.slice(i + 1).map((x) => x.text).join("");
  if (z[i].name === "where") return args.map((a) => `${kopf}:where(${a})${vorn}${hinten}`);
  const k = g.reduce((a, b, n) => (mehr(b, g[a]) > 0 ? n : a), 0);
  return args.map((a, n) => kopf + (mehr(g[n], g[k]) !== 0 ? `:where(${a}):is(${args[k]},:where(${a}))${vorn}` : maillons(a).length === 1 ? a + vorn : `:is(${a})${vorn}`) + hinten);
}
/** Une liste de sélecteurs. Rien à sortir : le texte reçu, tel quel. */
export function selektorEntfalten(text) {
  if (!/:(?:is|where)\(/.test(text)) return text;
  const l = teilen(text, ","); let neu = false; const aus = l.flatMap((s) => { const r = einSelektor(s); if (r.length > 1) neu = true; return r; });
  return neu ? aus.map((x) => x.trim()).join(",") : text;
}

// ---- la feuille entière, puis le build ----
/** Un trou `${…}` d'un gabarit : un sélecteur qui le contient n'est jamais touché. */
export const LUECKE = "\uE000";
/** Du CSS → { css, regeln }. Seuls les préludes de règles (jamais @…) changent ; un guillemet ou un commentaire ouvert : le texte reste. */
export function cssEntfalten(css) {
  let aus = "", ab = 0, regeln = 0, i = 0;
  const n = css.length;
  while (i < n) {
    const x = css[i];
    if (x === "\\") { i += 2; continue; }
    if (x === "/" && css[i + 1] === "*") { const e = css.indexOf("*/", i + 2); if (e < 0) return { css, regeln: 0 }; i = e + 2; continue; }
    if (x === '"' || x === "'") { let e = i + 1; while (e < n && css[e] !== x) e += css[e] === "\\" ? 2 : 1; if (e >= n) return { css, regeln: 0 }; i = e + 1; continue; }
    if (x === "{") {
      const s = css.slice(ab, i), l = s.length - s.trimStart().length, kopf = s.replace(/\/\*[\s\S]*?\*\//g, "").trim();
      const neu = !kopf || kopf[0] === "@" || kopf.includes("\\") ? kopf : listeMitLuecken(hasEben(kopf));
      if (neu !== kopf) { regeln++; aus += s.slice(0, l) + neu; } else aus += s;
      aus += "{"; ab = ++i; continue;
    }
    if (x === "}" || x === ";") { aus += css.slice(ab, i + 1); ab = ++i; continue; }
    i++;
  }
  return { css: aus + css.slice(ab), regeln };
}
const listeMitLuecken = (kopf) => (!kopf.includes(LUECKE) ? selektorEntfalten(kopf)
  : (() => { const l = teilen(kopf, ","), r = l.map((s) => (s.includes(LUECKE) ? s : selektorEntfalten(s))); return r.some((s, k) => s !== l[k]) ? r.join(",") : kopf; })());

function gabarits(knoten, aus) {
  if (!knoten || typeof knoten !== "object") return aus;
  if (Array.isArray(knoten)) { for (const k of knoten) gabarits(k, aus); return aus; }
  if (knoten.type === "TemplateLiteral") aus.push(knoten);
  for (const [k, v] of Object.entries(knoten)) if (k !== "parent" && v && typeof v === "object") gabarits(v, aus);
  return aus;
}
/** Un module JS → { code, regeln } : le CSS de ses gabarits. Les `${…}` gardent leur place ; un gabarit sans règle n'est pas touché. */
export function modulEntfalten(code) {
  if (!/:(?:is|where|has)\(/.test(code)) return { code, regeln: 0 };
  const stellen = []; let regeln = 0;
  for (const g of gabarits(parseAst(code), [])) {
    const q = g.quasis, text = q.map((t) => code.slice(t.start, t.end)); if (text.some((t) => t.includes(LUECKE))) continue;
    const r = cssEntfalten(text.join(LUECKE)); if (!r.regeln) continue;
    const neu = r.css.split(LUECKE); if (neu.length !== q.length) continue;
    regeln += r.regeln; q.forEach((t, k) => { if (neu[k] !== text[k]) stellen.push([t.start, t.end, neu[k]]); });
  }
  let aus = code; for (const [a, b, t] of stellen.sort((x, y) => y[0] - x[0])) aus = aus.slice(0, a) + t + aus.slice(b);
  return { code: aus, regeln };
}

const WURZEL = fileURLToPath(new URL("../../", import.meta.url)).split("\\").join("/").replace(/\/$/, "");
/** Les modules pris : src/**.js(x) de ce dépôt, sans les tests. */
export function entfaltenFilter(id) {
  const p = String(id).split("?")[0].split("\\").join("/");
  return p.startsWith(WURZEL + "/src/") && /\.jsx?$/.test(p) && !p.includes("/__tests__/");
}
/** Seul « an » allume. */
export const cssEntfaltenAn = (env) => (env === undefined ? process.env.VITE_PERF_CSS_ENTFALTEN_1223 : env?.VITE_PERF_CSS_ENTFALTEN_1223) === "an";
/** Vite, au build seulement. Éteint : aucun plugin, donc le même paquet qu'avant. */
export function cssEntfaltenPlugin(env) {
  if (!cssEntfaltenAn(env)) return [];
  return [{
    name: "josan-css-entfalten-1223", apply: "build",
    transform: { order: "post", handler(code, id) { if (!entfaltenFilter(id)) return null; const r = modulEntfalten(code); return r.regeln ? { code: r.code, map: null } : null; } },
    generateBundle: { order: "post", handler(_o, paket) {
      for (const d of Object.values(paket)) if (d.type === "asset" && /\.css$/.test(d.fileName) && !/^assets\/app-stil-/.test(d.fileName)) { /* app-stil (perf:css_datei_1223) : déjà passé module par module */ const r = cssEntfalten(typeof d.source === "string" ? d.source : new TextDecoder().decode(d.source)); if (r.regeln) d.source = r.css; }
    } },
  }];
}
