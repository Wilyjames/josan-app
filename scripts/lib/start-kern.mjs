// ============================================================
//  START-KERN 24.12.2026 — CHAQUE FICHIER DU DÉMARRAGE EN DEUX : CE QUE LE PREMIER ÉCRAN LIT, ET LE RESTE.
//  Même interrupteur de build que ma-leicht (VITE_PERF_MA_LEICHT_1223=an) ; VITE_PERF_START_KERN_1224=aus l'éteint seul. Fiche : docs/schalter/start-differenz-1224.md, « Le noyau du démarrage ».
//
//  Le démarrage prenait des modules ENTIERS pour une fonction ou deux : tout le moteur de la répartition pour deux libellés, la paie pour une clé.
//  La source ne change pas. Au build, on suit déclaration par déclaration ce que le démarrage emploie, à partir de ses entrées, et on range :
//   · h : l'app elle-même (tout le monde) · g : le bureau et le téléphone · m : le téléphone · b : le bureau · r : personne au démarrage.
//  Un module dont tout va au même endroit reste entier. Les autres deviennent une façade du même nom (« ce que donnait le fichier ») et un fichier par part ;
//  le démarrage va droit à la part, tout autre lecteur passe par la façade et a le module entier, comme avant.
//
//  Ce qui garde le sens du programme :
//   · chaque déclaration n'existe qu'une fois ; celle qui ÉCRIT une variable du module est toujours dans la même part qu'elle ;
//   · une part n'emploie que ce que voient ceux qui la chargent (h ⊂ g ⊂ m, b) : aucune ne tire une part plus tardive ;
//   · ce qui AGIT au chargement (une instruction, un appel inconnu à l'initialisation, une lecture de la page) s'exécute au même moment qu'avant et
//     dans le même ordre : l'entrée charge ces parts-là pour elles-mêmes, en tête (`auftakt`).
//  Une erreur de rangement ne peut donc coûter que de la taille. Le banc : src/__tests__/start-kern-1224/.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { appGraph } from "./app-teile.mjs";
import { maLeichtPlugin } from "./ma-leicht.mjs";
import { START_DAZU, HUELLE_DAZU, BUERO_WURZELN, BUERO_SPAET, APP_MA, BLAETTER_BEIDE, MA_NACH, LAUF_WURZELN, FRAGE_WURZEL } from "./chunk-plan.mjs";
import { DEPOT_TUER_AN, depotText } from "./depot-tuer-1225.mjs"; import { cssDateiAn, laderUmschreiben, LADER } from "./css-datei-1223.mjs";

/** En dessous (signes de source, dépendances neuves comprises), un module ne se coupe pas. */
export const KRUMEN = 2500;
export const START_KERN_AN = (env = process.env) => env.VITE_PERF_MA_LEICHT_1223 === "an" && env.VITE_PERF_START_KERN_1224 !== "aus";
const H = 1, M = 2, B = 4;
export const teilVon = (z) => (z & H ? "h" : (z & (M | B)) === (M | B) ? "g" : z & M ? "m" : z & B ? "b" : "r");
/** Un autre plugin prend ces fichiers par leur nom (la feuille de l'app) : on n'y entre pas. */
const FREMD = /^\/src\/(styles(\.js|\/.*)|.*\/?useAppStil\.js)$/;

const SPAET = /\/geteilt-(app-spaet|beginn|blaetter|buero|frage|gemein|lauf|ma-spaet|mz|spaet)-/;

// ——— Ce qui s'exécute au chargement ———
const REIN_RUF = /^(Object\.(freeze|keys|entries|fromEntries|values|assign)|Set|Map|WeakMap|WeakSet|RegExp|String|Number|Boolean|Symbol|Symbol\.for|Array\.from|Array|Math\.\w+|memo|createContext|forwardRef|React\.\w+|lazy|faul|__bueroTeil|__appTeil)$/;
const REIN_FELD = /^(map|filter|join|slice|concat|flatMap|sort|split|replace|replaceAll|flat|reduce|find|includes|indexOf|some|every|trim|toLowerCase|toUpperCase|repeat|padStart|toString|fill|keys|values|entries|startsWith|endsWith|charAt)$/;
const SEITE = /^(window|document|localStorage|sessionStorage|navigator|location|globalThis|self|history|matchMedia|Date|performance)$/;
/** Pur : calculer cette valeur ne fait rien d'autre que la rendre, à n'importe quel moment. */
export function istRein(n, eigen = () => false) {
  const r = (x) => istRein(x, eigen);
  if (!n) return true;
  switch (n.type) {
    case "Literal": case "ArrowFunctionExpression": case "FunctionExpression": case "MetaProperty": return true;
    case "Identifier": return !SEITE.test(n.name);
    case "MemberExpression": return r(n.object) && (!n.computed || r(n.property));
    case "ClassExpression": case "ClassDeclaration": return (!n.superClass || r(n.superClass)) && n.body.body.every((x) => x.type === "MethodDefinition" || (x.type === "PropertyDefinition" && (!x.static || r(x.value))));
    case "TemplateLiteral": return n.expressions.every(r);
    case "ParenthesizedExpression": case "ChainExpression": return r(n.expression);
    case "ArrayExpression": return n.elements.every((e) => !e || r(e.type === "SpreadElement" ? e.argument : e));
    case "ObjectExpression": return n.properties.every((p) => (p.type === "SpreadElement" ? r(p.argument) : (!p.computed || r(p.key)) && r(p.value)));
    case "UnaryExpression": return n.operator !== "delete" && r(n.argument);
    case "BinaryExpression": case "LogicalExpression": return r(n.left) && r(n.right);
    case "ConditionalExpression": return r(n.test) && r(n.consequent) && r(n.alternate);
    case "CallExpression": case "NewExpression": {
      const c = n.callee, feld = c.type === "MemberExpression" && !c.computed ? c.property.name : null;
      const name = c.type === "Identifier" ? c.name : feld && c.object.type === "Identifier" ? `${c.object.name}.${feld}` : "";
      if (n.type === "NewExpression" && name === "Date") return n.arguments.length > 0 && n.arguments.every(r);
      const gut = REIN_RUF.test(name) || (c.type === "Identifier" && eigen(c.name)) || (feld && REIN_FELD.test(feld) && r(c.object));
      return !!gut && n.arguments.every((a) => r(a.type === "SpreadElement" ? a.argument : a));
    }
    case "JSXElement": case "JSXFragment": return true;
    default: return false;
  }
}
/** Pur : cette déclaration agit-elle au chargement du module ? */
export function wirkt(u) {
  const n = u.n; if (/^Export(All|Named)/.test(n.type) && n.source) return false;
  const d = n.declaration || n;
  if (d.type === "FunctionDeclaration" || d.type === "EmptyStatement") return false;
  if (d.type === "ClassDeclaration") return !istRein(d);
  if (d.type === "VariableDeclaration") return d.declarations.some((x) => !istRein(x.init) || (x.id.type !== "Identifier" && !!x.init && x.init.type === "CallExpression" && !istRein(x.init)));
  if (n.type === "ExportDefaultDeclaration") return !istRein(d);
  if (d.type === "ExpressionStatement") return !(d.expression.type === "Literal");
  return true;
}

/**
 * Le rangement. `lies(p)` : le texte du module tel que le build le lit, ou null s'il n'est pas à nous ; `finde(von, quelle)` : son chemin, ou null.
 * `start` : ce que la page charge d'office, laissé entier ; `wurzeln` : { h, m, b } les entrées de chacun ; `halt(p)` : une entrée tardive, pas suivie.
 */
export function kernPlan({ lies, finde, start, wurzeln, halt = () => false, krumen = 0 }) {
  const MOD = new Map();
  const modul = (p) => {
    if (MOD.has(p)) return MOD.get(p);
    const c = lies(p); if (c == null) { MOD.set(p, null); return null; }
    let G; try { G = appGraph(c); } catch (e) { throw new Error(`start-kern : ${p} illisible — ${e.message}`); }
    const m = { p, c, G, sterne: [], weiter: new Map(), z: 0, ziele: new Map(), schreiber: new Map() };
    for (const u of G.einheiten) {
      u.m = m; u.z = 0; const n = u.n;
      if (n.type === "ExportAllDeclaration") { u.weiter = true; if (n.exported) m.weiter.set(n.exported.name, [n.source.value, "*"]); else m.sterne.push(n.source.value); }
      else if (n.type === "ExportNamedDeclaration" && n.source) { u.weiter = true; for (const s of n.specifiers) m.weiter.set(s.exported.name || s.exported.value, [n.source.value, s.local.name || s.local.value]); }
      else if (n.type === "ExportDefaultDeclaration") m.def = u;
      u.wirkt = !u.weiter && wirkt(u);
      for (const x of u.schreibt) if (G.oben.get(x) !== u) { const v = G.oben.get(x); m.schreiber.set(v, [...(m.schreiber.get(v) || []), u]); }
    }
    MOD.set(p, m); return m;
  };
  const los = (m, q) => { if (!m.ziele.has(q)) m.ziele.set(q, finde(m.p, q)); return m.ziele.get(q); };
  /** Où vit vraiment l'export `name` de `p` : { u, m, name } ; { p, name } s'il n'est pas à nous ; { m, name: "*" } pour un module pris en bloc. */
  const wo = (p, name, tiefe = 0) => {
    const m = modul(p); if (!m || tiefe > 40) return { p, name };
    if (name === "*") return { m, name };
    const an = (q, n) => { const z = los(m, q); return z ? wo(z, n, tiefe + 1) : { von: m.p, q, name: n }; };
    if (m.weiter.has(name)) return an(...m.weiter.get(name));
    if (name === "default" && m.def) return { m, u: m.def, name };
    const l = m.G.gibt.get(name);
    if (l && m.G.oben.has(l)) return { m, u: m.G.oben.get(l), name };
    if (l && m.G.importe.has(l)) { const i = m.G.importe.get(l); return an(i.quelle, impName(i)); }
    if (name !== "default") for (const q of m.sterne) { const z = los(m, q), r = z && wo(z, name, tiefe + 1); if (r && (r.u || r.q || (r.m && r.name === "*") || (r.p && !MOD.get(r.p) && r.p !== p && gibtFremd(r)))) return r; }
    return { p, name };
  };
  const gibtFremd = (r) => modul(r.p) === null && FREMD.test(r.p);
  const statisch = (m) => [...m.G.importZeilen.map((n) => n.source.value), ...m.G.einheiten.filter((u) => u.weiter).map((u) => u.n.source.value)];
  /** La fermeture d'une entrée, dans l'ordre où le navigateur exécute (dépendances d'abord). */
  const huelle = (l) => { const aus = [], da = new Set(); const geh = (p) => { const st = [[p, null]]; da.add(p); while (st.length) { const o = st[st.length - 1], m = modul(o[0]); if (!o[1]) o[1] = m ? statisch(m).map((q) => los(m, q) || (/^[./]/.test(q) ? null : null)).filter(Boolean) : []; const n = o[1].shift(); if (n === undefined) { aus.push(o[0]); st.pop(); } else if (!da.has(n)) { da.add(n); st.push([n, null]); } } }; for (const p of l) if (!da.has(p)) geh(p); return aus; };

  const offen = [];
  const nimm = (u, z) => { if (u.z & H || (u.z & z) === z) return; u.z |= z; u.m.z |= z; offen.push([u, z]); };
  const nimmExport = (p, name, z) => { const r = wo(p, name); if (r.u) nimm(r.u, z); else if (r.m) alleExporte(r.m, z); };
  const alleExporte = (m, z) => { if ((m.block & z) === z) return; m.block = (m.block || 0) | z; if (m.def) nimm(m.def, z); for (const l of m.G.gibt.keys()) nimmExport(m.p, l, z); for (const l of m.weiter.keys()) nimmExport(m.p, l, z); for (const q of m.sterne) { const t = los(m, q), k = t && modul(t); if (k) alleExporte(k, z); } };
  const lauf = () => { while (offen.length) { const [u, z] = offen.pop(), m = u.m; for (const x of [...u.wert, ...u.balise]) nimm(m.G.oben.get(x), z); for (const w of m.schreiber.get(u) || []) nimm(w, z); for (const l of u.imp) { const i = m.G.importe.get(l), t = los(m, i.quelle); if (t) nimmExport(t, impName(i), z); } } };

  const sieht = (u, z) => !!(u.z & H) || (u.z & z) === z;
  /** Ces déclarations et tout ce qu'elles appelleraient de neuf tiennent-elles sous `max` signes ? */
  const billig = (l, z, max) => {
    const neu = new Set(), st = [...l]; let n = 0;
    const dazu = (r) => { if (r.u) st.push(r.u); else if (r.m) return false; return true; };
    while (st.length) {
      const u = st.pop(); if (neu.has(u) || sieht(u, z)) continue; neu.add(u); n += u.n.end - u.n.start; if (n > max) return false;
      const m = u.m; for (const x of [...u.wert, ...u.balise]) st.push(m.G.oben.get(x)); for (const w of m.schreiber.get(u) || []) st.push(w);
      for (const l2 of u.imp) { const i = m.G.importe.get(l2), t = los(m, i.quelle); if (t && !dazu(wo(t, impName(i)))) return false; }
    }
    return true;
  };

  // ce que la page charge d'office reste entier, puis ses entrées
  const S = huelle(start), ganz = new Set(S);
  for (const p of S) { const m = modul(p); if (m) { m.ganz = true; for (const u of m.G.einheiten) nimm(u, H); } }
  const spaeter = new Set(); for (const p of S) { const m = modul(p); if (m) for (const x of m.c.matchAll(/\bimport\(\s*(?:\/\*[^*]*\*\/\s*)?["']([^"']+)["']\s*\)/g)) { const t = los(m, x[1]); if (t && !ganz.has(t) && !halt(t)) spaeter.add(t); } }
  const W = { h: [...new Set([...spaeter, ...wurzeln.h])].filter((p) => !ganz.has(p) && modul(p)), m: wurzeln.m, b: wurzeln.b };
  const auftakt = new Map(), gewirkt = new Set(S);
  for (const [t, z] of [["h", H], ["m", M], ["b", B]]) {
    for (const w of W[t]) { modul(w).wurzel = true; for (const u of modul(w).G.einheiten) if (!u.weiter) nimm(u, z); alleExporte(modul(w), z); }
    const neu = []; for (const w of W[t]) { const l = huelle([w]).filter((p) => p !== w && !gewirkt.has(p)); auftakt.set(w, l); neu.push(...l); }
    for (const p of neu) { const m = modul(p); if (m) for (const u of m.G.einheiten) if (u.wirkt) nimm(u, z); }
    for (const p of [...neu, ...W[t]]) if (t === "h") gewirkt.add(p);
    lauf();
  }
  // les miettes : si tout ce qui reste d'un module coûte peu, dépendances comprises, il reste entier dans sa part la plus tôt chargée — un découpage qui ne
  // gagne rien ferait des fichiers de deux cents octets, et un petit écran tirerait un grand morceau pour une seule fonction.
  for (const m of [...MOD.values()].filter((x) => x && !x.ganz && x.z).sort((x, y) => x.c.length - y.c.length)) {
    const gelesen = new Set([...m.G.gibt.values()]), da = m.G.einheiten.filter((u) => !u.weiter), z = [H, M | B, M, B].find((q) => da.some((u) => (u.z & q) === q)); if (!z) continue;
    const fehlt = da.filter((u) => !sieht(u, z) && (u.z || u.aus || u.wirkt || u.namen.some((x) => gelesen.has(x)))); if (!fehlt.length || !billig(fehlt, z, krumen)) continue;
    for (const u of fehlt) nimm(u, z); lauf();
  }
  // la forme de chaque module : `ein` (entier, avec ses lectures dirigées), des parts et une façade, ou intact (null)
  const plan = new Map();
  for (const m of MOD.values()) {
    if (!m || m.ganz || !m.z) continue;
    const teile = new Map(); for (const u of m.G.einheiten) if (!u.weiter) { const t = teilVon(u.z); teile.set(t, [...(teile.get(t) || []), u]); }
    if (teile.has("r") && !teile.get("r").some((u) => u.wirkt || u.aus || u.namen.some((x) => [...m.G.gibt.values()].includes(x)))) { m.tot = teile.get("r"); teile.delete("r"); }
    const reexport = m.G.einheiten.some((u) => u.weiter) || [...m.G.gibt.values()].some((l) => m.G.importe.has(l));
    m.teile = teile; m.ein = !reexport && teile.size === 1 ? [...teile.keys()][0] : null; if (teile.size || m.wurzel) plan.set(m.p, m);
  }
  return { modul, wo, los, plan, auftakt, W, start: S };
}
const impName = (i) => (i.art === "ImportNamespaceSpecifier" ? "*" : i.art === "ImportDefaultSpecifier" ? "default" : i.name);
const rel = (von, nach) => { const r = path.posix.relative(path.posix.dirname(von), nach); return JSON.stringify(r.startsWith(".") ? r : "./" + r); };
export const teilDatei = (p, t) => p.replace(/\.\w+$/, "") + `.teil-${t}.gebaut.jsx`;

/** Les textes : `texte` (chemin → texte des modules d'origine, entiers ou façades) et `neu` (chemin → texte d'une part). */
export function kernTexte({ modul, wo, los, plan, auftakt }) {
  const texte = new Map(), neu = new Map();
  const ort = (m, u) => (plan.has(m.p) && !m.ein && !m.ganz ? teilDatei(m.p, teilVon(u.z)) : m.p);
  const spez = (n, l) => (n === l ? l : `${n} as ${l}`);
  const schreib = (m, t, einheiten, hier) => {
    const braucht = new Set(einheiten.flatMap((u) => [...u.imp])), g = m.G, zeilen = [];
    if (m.ein || t === "r") for (const n of g.importZeilen) if (!n.specifiers.length && !(los(m, n.source.value) && modul(los(m, n.source.value)))) { if (m.ein) zeilen.push(`import ${JSON.stringify(n.source.value)};`); }
    for (const n of g.importZeilen) {
      const q = n.source.value, z = los(m, q), nach = new Map(), dazu = (wohin, s) => nach.set(wohin, [...(nach.get(wohin) || []), s]); let stern = null;
      for (const s of n.specifiers) {
        const l = s.local.name; if (!braucht.has(l)) continue;
        if (s.type === "ImportNamespaceSpecifier") { stern = l; continue; }
        const name = s.type === "ImportDefaultSpecifier" ? "default" : s.imported.name || s.imported.value, r = t !== "r" && z ? wo(z, name) : null;
        if (r && r.u) dazu(rel(hier, ort(r.m, r.u)), spez(r.name, l));
        else if (r && r.m) { zeilen.push(`import * as ${l} from ${rel(hier, r.m.p)};`); }
        else if (r && r.q) dazu(/^[./]/.test(r.q) ? rel(hier, path.posix.resolve(path.posix.dirname(r.von), r.q)) : JSON.stringify(r.q), r.name === "*" ? null : spez(r.name, l));
        else if (r && r.p) dazu(rel(hier, r.p), spez(r.name, l));
        else dazu(JSON.stringify(q), spez(name, l));
      }
      for (const [w, l] of nach) { if (l.includes(null)) throw new Error(`start-kern : ${m.p} prend ${q} en bloc par un autre module`); zeilen.push(`import { ${l.join(", ")} } from ${w};`); }
      if (stern) zeilen.push(`import * as ${stern} from ${JSON.stringify(q)};`);
    }
    if (!m.ein) { const von = new Map(), eigen = new Set(einheiten); for (const u of einheiten) for (const x of [...u.wert, ...u.balise]) { const v = g.oben.get(x); if (!eigen.has(v)) { const o = teilVon(v.z); von.set(o, (von.get(o) || new Set()).add(x)); } } for (const [o, l] of von) zeilen.push(`import { ${[...l].map((x) => `__t_${x} as ${x}`).join(", ")} } from ${rel(hier, teilDatei(m.p, o))};`); }
    return zeilen.join("\n") + "\n" + einheiten.map((u) => m.c.slice(u.n.start, u.n.end)).join(";\n") + ";\n";
  };
  const lose = (m, einheiten) => [...m.G.gibt].filter(([n, l]) => { const u = m.G.oben.get(l); return u && einheiten.includes(u) && !(n === l && u.aus && u.n.type !== "ExportDefaultDeclaration"); }).map(([n, l]) => spez(l, n));
  const gib = (l) => (l.length ? `export { ${l.join(", ")} };\n` : "");
  // les parts qui agissent, dans l'ordre : l'entrée les charge pour elles-mêmes
  const vorweg = (w) => (auftakt.get(w) || []).flatMap((p) => {
    const m = modul(p); if (!m) return /\.(css|scss)$/.test(p) ? [`import ${rel(w, p)};`] : [];
    const aus = m.G.importZeilen.filter((n) => !n.specifiers.length && !los(m, n.source.value)).map((n) => `import ${/^[./]/.test(n.source.value) ? rel(w, path.posix.resolve(path.posix.dirname(p), n.source.value)) : JSON.stringify(n.source.value)};`);
    return [...aus, ...[...new Set(m.G.einheiten.filter((u) => u.wirkt).map((u) => ort(m, u)))].map((o) => `import ${rel(w, o)};`)];
  }).join("\n");
  for (const m of plan.values()) {
    const kopf = m.wurzel ? vorweg(m.p) + "\n" : "";
    if (m.ein) { const l = m.G.einheiten.filter((u) => !(m.tot || []).includes(u)); texte.set(m.p, kopf + schreib(m, m.ein, l, m.p) + gib(lose(m, l))); continue; }
    const zeilen = [];
    for (const [t, l] of m.teile) {
      const d = teilDatei(m.p, t), intern = new Set(); for (const [o, k] of m.teile) if (o !== t) for (const u of k) for (const x of [...u.wert, ...u.balise]) if (l.includes(m.G.oben.get(x))) intern.add(x);
      neu.set(d, schreib(m, t, l, d) + gib([...lose(m, l), ...[...intern].map((x) => `${x} as __t_${x}`)]));
      const namen = [...m.G.gibt].filter(([, x]) => l.includes(m.G.oben.get(x))).map(([n]) => n); if (m.def && l.includes(m.def)) namen.push("default");
      if (namen.length) zeilen.push(`export { ${namen.join(", ")} } from ${rel(m.p, d)};`); else if (l.some((u) => u.wirkt)) zeilen.push(`import ${rel(m.p, d)};`);
    }
    for (const n of m.G.importZeilen) if (!n.specifiers.length) zeilen.push(`import ${JSON.stringify(n.source.value)};`);
    for (const [n, l] of m.G.gibt) if (m.G.importe.has(l)) { const i = m.G.importe.get(l), q = JSON.stringify(i.quelle), x = impName(i); zeilen.push(x === "*" ? `export * as ${n} from ${q};` : `export { ${spez(x, n)} } from ${q};`); }
    for (const u of m.G.einheiten) if (u.weiter) zeilen.push(m.c.slice(u.n.start, u.n.end));
    texte.set(m.p, kopf + zeilen.join("\n") + "\n");
  }
  return { texte, neu };
}

/** Le plugin (vide sous AUS), à poser juste après ma-leicht. Tout se calcule avant le premier module, sur les textes que ma-leicht rend. */
export function startKernPlugin({ wurzel = process.cwd(), an = START_KERN_AN() } = {}) {
  if (!an) return [];
  const W = path.resolve(wurzel).split("\\").join("/"), L = maLeichtPlugin({ wurzel, an: true })[0], ctx = { warn() {}, error(e) { throw new Error(e); } }, css = cssDateiAn(); let fertig = null;
  const lies = (p) => {
    if (!/\.(jsx?|mjs)$/.test(p) || FREMD.test(p) || !p.startsWith("/src/")) return null;
    let c = L.load(W + p); if (c == null && DEPOT_TUER_AN()) c = depotText(W, p); if (c == null) c = fs.readFileSync(W + p, "utf8");
    if (css && LADER.includes(p)) c = laderUmschreiben(c, p);
    const t = L.transform.call(ctx, c, W + p); return t ? t.code : c;
  };
  const da = new Map(), datei = (p) => { if (!da.has(p)) da.set(p, ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx"].map((e) => p + e).find((x) => { try { return fs.statSync(W + x).isFile(); } catch { return false; } }) || null); return da.get(p); };
  const finde = (von, q) => { if (!/^\.{0,2}\//.test(q) || q.includes("?")) return null; const g = L.resolveId(q); if (g) return g.slice(W.length); const r = datei(q[0] === "/" ? q : path.posix.resolve(path.posix.dirname(von), q)); return r && r.startsWith("/src/") && /\.(jsx?|mjs|css)$/.test(r) && !FREMD.test(r) ? r : null; };
  const tard = [...BUERO_WURZELN, ...BUERO_SPAET, APP_MA, BLAETTER_BEIDE, MA_NACH, ...LAUF_WURZELN, FRAGE_WURZEL];
  const rechne = () => fertig || (fertig = (() => { const P = kernPlan({ lies, finde, start: ["/src/main.jsx", ...START_DAZU], wurzeln: { h: HUELLE_DAZU, m: [APP_MA], b: BUERO_WURZELN }, halt: (p) => tard.includes(p), krumen: KRUMEN }); return { P, ...kernTexte(P) }; })());
  return [{
    name: "start-kern-1224", apply: "build", enforce: "pre", rechne,
    resolveId(q, von) { if (!/\.teil-[hgmbr]\.gebaut\.jsx$/.test(q) || !von) return null; const p = path.posix.resolve(path.posix.dirname(von.split("?")[0].split("\\").join("/")), q); return rechne().neu.has(p.slice(W.length)) ? p : null; },
    load(id) { const p = id.split("\\").join("/"); return p.startsWith(W) && p.endsWith(".gebaut.jsx") ? rechne().neu.get(p.slice(W.length)) ?? null : null; },
    transform(code, id) {
      const p = id.split("\\").join("/"); if (!p.startsWith(W + "/src/")) return null; const s = p.slice(W.length), { P, texte } = rechne(); if (!texte.has(s)) return null;
      if (code !== P.modul(s).c) this.error(`start-kern : ${s} a été changé par un autre plugin avant le découpage`);
      return { code: texte.get(s), map: null };
    },
    /** Une entrée de l'app qui tirerait un écran tardif : le build le dit (le premier écran attendrait des mégaoctets pour elle). */
    generateBundle(_o, paket) {
      const von = new Map(Object.values(paket).filter((c) => c.type === "chunk").map((c) => [c.fileName, c])), W0 = new Set(rechne().P.W.h.map((p) => W + p));
      for (const c of von.values()) {
        if (!(c.moduleIds || []).some((id) => W0.has(id.split("\\").join("/")))) continue;
        const da2 = new Set(), offen = [c.fileName]; while (offen.length) { const f = offen.pop(); if (da2.has(f)) continue; da2.add(f); offen.push(...((von.get(f) || {}).imports || [])); }
        const spaet = [...da2].filter((f) => SPAET.test(f)); if (spaet.length) this.warn(`start-kern : ${c.fileName}, chargé avec l'app, tire ${spaet.join(", ")}`);
      }
    },
  }];
}
