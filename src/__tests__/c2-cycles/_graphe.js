// ============================================================
//  C2-GARDE-CYCLES (I87, compte 2, 19.12.2026) · _graphe.js — le graphe des imports d'une scène, lu en texte.
//  Pur (node:fs seulement), sans lookbehind. La PAIE : reconnue par son CHEMIN, jamais ouverte ; ses imports ne sont pas suivis
//  (limite assumée : un chemin qui ne passe QUE par la paie reste invisible ici — le banc nomme les nœuds de paie atteints).
//  Arêtes : `import … from "x"`, `export … from "x"`, `import "x"` (statiques, « s ») et `import("x")` (« d »), relatives ou
//  « src/… » (depuis la racine, comme vite). Les paquets sont hors graphe. Les « d » comptent : l'assemblage des scènes de banc
//  (buendeln, un seul script) les embarque, et peut les rendre statiques (dynStatischFuer).
// ============================================================
import { readFileSync, statSync } from "node:fs";
import { resolve, dirname, relative, sep } from "node:path";

export const WURZEL = resolve(__dirname, "../../..");
/** Même règle de chemins que les bancs keine-paie / C2-PAIE-GARDE (chemins seulement). */
export const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?|json)$|(^|\/)src\/lib\/lohn|(^|\/)src\/modules\/lohn\/|AbwesenheitenView\.jsx$|(^|\/)woche\.js$|vertretungQuelle\.js$|lohnPruefung\.js$|maLohnSicht\.js$|(^|\/)src\/styles\/refonte\/lohn\.js$|(^|\/)lohn/i;   // RACCORD 1219 : plus stricte (casse ignorée, maLohnSicht)
export const istPaie = (rel) => PAIE.test(rel);

const SUITES = ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx", "/index.mjs"];
const CODE = /\.(m?jsx?)$/;
const istDatei = (p) => { try { return statSync(p).isFile(); } catch { return false; } };
const relVon = (wurzel, p) => relative(wurzel, p).split(sep).join("/");

/** Le texte sans commentaires (ligne et bloc), longueurs et sauts de ligne gardés ; les chaînes restent. */
export function ohneKommentare(t) {
  let out = "", i = 0, q = null;
  while (i < t.length) {
    const c = t[i], n = t[i + 1];
    if (q) { out += c; if (c === "\\") { out += n || ""; i += 2; continue; } if (c === q) q = null; i++; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; out += c; i++; continue; }
    if (c === "/" && n === "/") { while (i < t.length && t[i] !== "\n") { out += " "; i++; } continue; }
    if (c === "/" && n === "*") { const e = t.indexOf("*/", i + 2), ende = e < 0 ? t.length : e + 2; out += t.slice(i, ende).replace(/[^\n]/g, " "); i = ende; continue; }
    out += c; i++;
  }
  return out;
}

const IMPORT_RE = /(^|[;\n}])\s*(import|export)\s+([\w$*{},\s]+?\s+from\s*)?["']([^"'\n]+)["']/g;
/** Les cibles statiques d'un texte de module (ordre du texte). */
export const statischeImporte = (text) => [...ohneKommentare(text).matchAll(IMPORT_RE)].map((m) => m[4]);
/** Les cibles de `import("…")` (littéral seulement). */
export const dynamischeImporte = (text) => [...ohneKommentare(text).matchAll(/\bimport\(\s*["']([^"'\n]+)["']\s*\)/g)].map((m) => m[1]);

/** Les noms liés par les imports statiques : Map spec → [noms locaux] (défaut, nommés, espace de noms). */
export function gebundeneNamen(text) {
  const out = new Map();
  for (const m of ohneKommentare(text).matchAll(IMPORT_RE)) {
    if (m[2] !== "import" || !m[3]) continue;
    const kopf = m[3].replace(/\s+from\s*$/, "").trim(), namen = [];
    const ns = /\*\s+as\s+([\w$]+)/.exec(kopf); if (ns) namen.push(ns[1]);
    const def = /^([\w$]+)\s*(,|$)/.exec(kopf); if (def) namen.push(def[1]);
    const kl = /\{([^}]*)\}/.exec(kopf);
    if (kl) for (const teil of kl[1].split(",")) { const t = teil.trim(); if (!t) continue; const a = /\s+as\s+([\w$]+)$/.exec(t); namen.push(a ? a[1] : t); }
    out.set(m[4], [...(out.get(m[4]) || []), ...namen]);
  }
  return out;
}

/** Le texte au niveau 0 (hors de toute accolade, parenthèse de fonction comprise) : ce qui s'exécute AU CHARGEMENT. */
export function obersteEbene(text) {
  const t = ohneKommentare(text); let tiefe = 0, q = null, out = "";
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === "\\") { i++; continue; } if (c === q) q = null; if (tiefe === 0) out += " "; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; if (tiefe === 0) out += " "; continue; }
    if (c === "{") { tiefe++; continue; }
    if (c === "}") { tiefe = Math.max(0, tiefe - 1); if (tiefe === 0) out += ";"; continue; }
    if (tiefe === 0) out += c;
  }
  return out;
}

/** Les noms (parmi `namen`) APPELÉS au chargement : `nom(` ou `nom.x(` au niveau 0, hors d'une fonction fléchée/`function`. */
export function aufrufeBeimLaden(text, namen) {
  const oben = obersteEbene(text), treffer = new Set();
  for (const satz of oben.split(/[;\n]/)) {
    if (/=>|\bfunction\b|^\s*(import|export\s+\{|export\s+\*)/.test(satz)) continue;
    for (const n of namen) if (new RegExp(`(^|[^\\w$.])${n.replace(/\$/g, "\\$")}\\s*(\\.\\s*[\\w$]+\\s*)*\\(`).test(satz)) treffer.add(n);
  }
  return [...treffer];
}

export function aufloesen(wurzel, von, spec) {
  const nu = spec.split("?")[0];
  if (!nu.startsWith(".") && !nu.startsWith("src/") && !nu.startsWith("/src/")) return null;   // « src/… » : depuis la racine, comme vite
  const basis = nu.startsWith(".") ? resolve(dirname(von), nu) : resolve(wurzel, nu.replace(/^\//, ""));
  for (const s of SUITES) if (istDatei(basis + s)) return basis + s;
  return null;
}

/** Le graphe depuis des entrées : Map rel → [[rel, "s"|"d"]…], et le texte de chaque module lu (jamais la paie). */
export function graph(eintraege, { wurzel = WURZEL, dyn = true } = {}) {
  const g = new Map(), texte = new Map(), q = eintraege.map((e) => resolve(wurzel, e));
  while (q.length) {
    const p = q.shift(), r = relVon(wurzel, p);
    if (g.has(r)) continue;
    if (istPaie(r) || !CODE.test(p)) { g.set(r, []); continue; }
    const t = readFileSync(p, "utf8"); texte.set(r, t);
    const kanten = [];
    for (const [art, liste] of [["s", statischeImporte(t)], ["d", dyn ? dynamischeImporte(t) : []]]) for (const s of liste) {
      const z = aufloesen(wurzel, p, s); if (!z) continue;
      const zr = relVon(wurzel, z); if (!kanten.some(([x, a]) => x === zr && a === art)) kanten.push([zr, art]); q.push(z);
    }
    g.set(r, kanten);
  }
  return { g, texte };
}

const nachbarn = (g, v) => (g.get(v) || []).map(([w]) => w);

/** Composantes fortement connexes (Tarjan, itératif) de taille ≥ 2 (ou boucle sur soi), triées. */
export function zyklen(g) {
  let index = 0; const idx = new Map(), low = new Map(), stapel = [], auf = new Set(), out = [];
  for (const start of g.keys()) {
    if (idx.has(start)) continue;
    const ruf = [[start, 0]]; idx.set(start, index); low.set(start, index); index++; stapel.push(start); auf.add(start);
    while (ruf.length) {
      const top = ruf[ruf.length - 1], v = top[0], nb = nachbarn(g, v);
      if (top[1] < nb.length) {
        const w = nb[top[1]++];
        if (!idx.has(w)) { idx.set(w, index); low.set(w, index); index++; stapel.push(w); auf.add(w); ruf.push([w, 0]); }
        else if (auf.has(w)) low.set(v, Math.min(low.get(v), idx.get(w)));
      } else {
        ruf.pop();
        if (ruf.length) { const u = ruf[ruf.length - 1][0]; low.set(u, Math.min(low.get(u), low.get(v))); }
        if (low.get(v) === idx.get(v)) {
          const k = []; let w; do { w = stapel.pop(); auf.delete(w); k.push(w); } while (w !== v);
          if (k.length > 1 || nachbarn(g, v).includes(v)) out.push(k.sort());
        }
      }
    }
  }
  return out.sort((a, b) => a[0].localeCompare(b[0]));
}

/** Plus court chemin (BFS) depuis les entrées jusqu'à `nach`, sans traverser `verboten` (sauf `nach`), avec la nature des arêtes. */
export function weg(g, eintraege, nach, verboten = new Set()) {
  const vor = new Map(eintraege.map((e) => [e, null])), q = [...eintraege];
  while (q.length) {
    const v = q.shift(); if (v === nach) break;
    if (verboten.has(v)) continue;
    for (const [w, art] of g.get(v) || []) if (!vor.has(w) && (!verboten.has(w) || w === nach)) { vor.set(w, [v, art]); q.push(w); }
  }
  if (!vor.has(nach)) return null;
  const w = []; for (let x = nach; x != null; x = vor.get(x) ? vor.get(x)[0] : null) w.unshift(vor.get(x) ? `${vor.get(x)[1] === "d" ? "⇢" : "→"} ${x}` : x);
  return w.join(" ");
}

/**
 * Le constat d'une scène : chaque cycle atteint, ses PORTES (membres où l'on entre depuis l'extérieur, avec le chemin depuis
 * la scène), et les appels AU CHARGEMENT d'un nom importé d'un autre membre. Un cycle est « à risque » s'il a ≥ 2 portes
 * (l'ordre d'évaluation dépend alors du chemin que l'assemblage prend d'abord — cas init_logic$17) ou un appel au chargement.
 */
export function befund(eintraege, opts = {}) {
  const { g, texte } = graph(eintraege, opts), wurzel = opts.wurzel || WURZEL;
  const out = [];
  // Les cycles : arêtes STATIQUES seulement (elles s'évaluent au chargement). Les portes : depuis tout module que la scène peut
  // embarquer (statique ou dynamique), une arête vers un membre.
  const statisch = new Map([...g].map(([v, k]) => [v, k.filter(([, art]) => art === "s")]));
  for (const k of zyklen(statisch)) {
    const glied = new Set(k), tueren = new Set(k.filter((m) => eintraege.includes(m)));
    for (const [v, kanten] of g) if (!glied.has(v)) for (const [w] of kanten) if (glied.has(w)) tueren.add(w);
    const wege = Object.fromEntries([...tueren].sort().map((t) => [t, weg(g, eintraege, t, glied)]));
    const laden = [];
    for (const m of k) {
      const t = texte.get(m); if (!t) continue;
      const namen = [];
      for (const [spec, n] of gebundeneNamen(t)) { const z = aufloesen(wurzel, resolve(wurzel, m), spec); if (z && glied.has(relVon(wurzel, z))) namen.push(...n); }
      for (const n of aufrufeBeimLaden(t, namen)) laden.push(`${m}: ${n}(…)`);
    }
    out.push({ glieder: k, tueren: [...tueren].sort(), wege, laden, risiko: tueren.size >= 2 || laden.length > 0 });
  }
  const paie = [...g.keys()].filter(istPaie).sort();
  return { knoten: g.size, zyklen: out, paie };
}
