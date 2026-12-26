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
import { hasEben } from "./css-has-eben.mjs"; import { hatMarken, hatMarkenAn, hatMarkenAktiv, startBildMarke, tafelSetzen } from "./css-hat-marken-1226.mjs"; import { HAT_MARKEN } from "../../src/lib/hatMarken1226.gen.js";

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
// ---- 24.12.2026 (K11) : deux formes de plus, relevées avec le compteur de Chrome (« selector stats ») à l'ouverture de la Lage au téléphone ----
//  Les 41 règles les plus chères jamais appliquées prenaient environ un quart du temps de style. Presque toutes : une liste que le navigateur ne peut
//  pas écarter d'avance. Il garde les classes des ancêtres et saute en un pas `.a button` si aucun ancêtre n'est `.a` ; pas `:is(.a, .b) button`.
/** Ajoute à un sélecteur de quoi monter de `von` à `auf` (jamais descendre : une priorité qui dépasse d'une balise passe d'abord par `:where()`, zéro). Les noms n'existent nulle part, `:not()` est donc toujours vrai. */
const auffuellen = (a, von, auf) => { const d = [auf[0] - von[0], auf[1] - von[1], auf[2] - von[2]]; return d.some((x) => x < 0) ? (von[0] || von[1] || von[2] ? auffuellen(`:where(${a})`, [0, 0, 0], auf) : null) : a + ":not(#nie)".repeat(d[0]) + ":not(.nie)".repeat(d[1]) + ":not(nie)".repeat(d[2]); };
/** `:has()` dans `:has()` est nul : `:is()` le pardonne, une liste simple perdrait toute la règle. */
const hatInHat = (s) => { for (let i = 0; (i = s.indexOf(":has(", i)) >= 0; i += 5) { const x = innenVon(s.slice(i + 5)); if (x == null || x.includes(":has(")) return true; } return false; };
/** Une règle entière dans une parenthèse, `:is(.a .b, .c .d):not(…)` → `.a .b:not(…), .c .d:not(…)`, chacune à la priorité de la plus forte. */
function ganzeKlammer(s) {
  if (!s.startsWith(":is(") || maillons(s).length !== 1) return null;
  const z = zerlegen(s); if (!z || z[0].name !== "is" || z.slice(1).some((x) => x.art !== "pseudo" || x.name !== "not" || x.arg == null)) return null;
  const args = teilen(z[0].arg, ",").map((a) => a.trim()); if (args.some((a) => !a || /^[>+~]/.test(a)) || !args.some((a) => maillons(a).length > 1)) return null;
  const g = args.map(gewicht); if (g.some((x) => !x) || args.some(hatInHat)) return null;
  const max = g.reduce((a, b) => (mehr(b, a) > 0 ? b : a)), hinten = z.slice(1).map((x) => x.text).join(""), aus = args.map((a, n) => auffuellen(a, g[n], max));
  return aus.some((x) => !x) ? null : aus.map((x) => x + hinten);
}
const KLASSE = new RegExp(`^\\.${NAME}$`), NUR_TAG = new RegExp(`^(?:${NAME}|:where\\(${NAME}\\))`);
export const MITTE_MAX = 60;
/** Une liste de classes simples plus haut dans la règle, quand le dernier maillon n'est qu'une balise : `:is(.a, .b) button` → `.a button, .b button`. */
function mitteEntfalten(s) {
  const l = maillons(s); if (l.length < 2 || !NUR_TAG.test(l.at(-1))) return null;
  const letzter = zerlegen(l.at(-1)); if (!letzter || letzter.some((x) => x.art === "klasse" || x.art === "id" || x.art === "attr")) return null;
  let t = 0; for (let i = 0; i < s.length; i++) {
    if (t === 0 && s.startsWith(":is(", i) && (i === 0 || COMB.includes(s[i - 1]))) {
      const innen = innenVon(s.slice(i + 4)); if (innen == null) return null; const nach = s[i + 4 + innen.length + 1];
      const args = teilen(innen, ",").map((a) => a.trim()); if (args.length < 2 || args.length > MITTE_MAX || !args.every((a) => KLASSE.test(a)) || !nach || !COMB.includes(nach)) return null;
      const vorn = s.slice(0, i), hinten = s.slice(i + 4 + innen.length + 1); return args.map((a) => vorn + a + hinten);
    }
    if (s[i] === "(" || s[i] === "[") t++; else if (s[i] === ")" || s[i] === "]") t--;
  }
  return null;
}
/** Un sélecteur → la liste équivalente (lui-même s'il n'y a rien à sortir). */
export function einSelektor(sel) {
  const s = sel.trim(); if (/:is\(/.test(s) && !s.includes("&") && !s.includes("/*") && !s.includes("\\")) {
    const g = ganzeKlammer(s); if (g) return g.flatMap((x) => einSelektor(x));
    const m = mitteEntfalten(s); if (m) return m;
    const e = endeEntfalten(s); if (e.length > 1) return e.flatMap((x) => mitteEntfalten(x) || [x]);   // une liste au milieu ET une à la fin : `:is(.a, .b) :is(p, li)`
  }
  return endeEntfalten(sel);
}
/** La forme de 23.12 : la liste du DERNIER maillon. */
function endeEntfalten(sel) {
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
      const neu = !kopf || kopf[0] === "@" ? kopf : kopf.includes("\\") ? hatMarken(kopf, gewicht) : listeMitLuecken(hatMarken(hasEben(kopf), gewicht));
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
function ketten(k, aus, fest) {
  if (!k || typeof k !== "object") return aus; if (Array.isArray(k)) { for (const x of k) ketten(x, aus, fest); return aus; }
  if (k.type === "Literal" && typeof k.value === "string" && k.value.includes(":has(")) aus.push(k);
  if (k.type === "VariableDeclarator" && k.id.type === "Identifier" && k.init && k.init.type === "Literal" && typeof k.init.value === "string") fest.set(k.id.name, k.init.value);
  for (const [n, v] of Object.entries(k)) if (n !== "parent" && v && typeof v === "object") ketten(v, aus, fest); return aus;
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
  // K7 26.12 : un sélecteur gardé dans une simple chaîne (`const SEITE = 'body:has(…)'`) et sa suite dans un gabarit (`${SEITE}:has(…)`) ; sans la table, rien ne change
  if (hatMarkenAktiv()) {
    const baum = parseAst(code), fest = new Map();
    for (const g of ketten(baum, [], fest)) { const alt = g.value, neu = alt.includes("{") ? alt.replace(/[^{};]*:has\([^{};]*(?=\{)/g, (k) => hatMarken(k, gewicht)) : hatMarken(alt, gewicht); if (neu !== alt) { regeln++; stellen.push([g.start, g.end, JSON.stringify(neu)]); } }
    for (const g of gabarits(baum, [])) g.quasis.forEach((q, k) => {
      const e = k && g.expressions[k - 1], s = e && e.type === "Identifier" ? fest.get(e.name) : null, roh = code.slice(q.start, q.end), m = s ? /^:has\((?:[^(){}]|\([^(){}]*\))*\)/.exec(roh) : null; if (!m) return;
      const vorn = hatMarken(s, gewicht), beide = hatMarken(s + m[0], gewicht); if (!beide.startsWith(vorn) || beide === vorn + m[0]) return;
      const da = stellen.find((x) => x[0] === q.start && x[1] === q.end), t = da ? da[2] : roh; if (!t.startsWith(m[0])) return;
      const neu = beide.slice(vorn.length) + t.slice(m[0].length); regeln++; if (da) da[2] = neu; else stellen.push([q.start, q.end, neu]);
    });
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
  if (hatMarkenAn(env)) tafelSetzen(HAT_MARKEN.map(([name]) => ({ name })));   // K7 26.12 : perf:hat_marken_1226
  return [...(hatMarkenAn(env) ? [{ name: "josan-hat-marken-1226", apply: "build", transformIndexHtml: { order: "pre", handler: startBildMarke } }] : []), {
    name: "josan-css-entfalten-1223", apply: "build",
    transform: { order: "post", handler(code, id) { if (!entfaltenFilter(id)) return null; const r = modulEntfalten(code); return r.regeln ? { code: r.code, map: null } : null; } },
    generateBundle: { order: "post", handler(_o, paket) {
      for (const d of Object.values(paket)) if (d.type === "asset" && /\.css$/.test(d.fileName) && !/^assets\/app-stil-/.test(d.fileName)) { /* app-stil (perf:css_datei_1223) : déjà passé module par module */ const r = cssEntfalten(typeof d.source === "string" ? d.source : new TextDecoder().decode(d.source)); if (r.regeln) d.source = r.css; }
    } },
  }];
}
