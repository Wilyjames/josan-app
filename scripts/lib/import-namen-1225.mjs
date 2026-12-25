// ============================================================
//  LOTS-RESTES · 25.12.2026 — UN NOM PRIS PAR import() DOIT EXISTER DANS L'APP CONSTRUITE.
//
//  Un `import { X } from` d'un nom absent arrête le build. `const { X } = await import(…)` non : X vaut undefined, et le geste ne fait rien au clic.
//  C'est arrivé : le découpage d'App.jsx n'exportait plus `printEinsatzplan`, « Plan als PDF » de Wily ne faisait plus rien, sans une erreur au build.
//
//  Ici, après tous les autres plugins, chaque import() dont on lit des noms est comparé à ce que le module visé exporte vraiment. Un nom manque : le build s'arrête.
//  Formes lues : `const { A } = await import(…)`, `(await import(…)).A`, `import(…).then(({ A }) => …)`, `import(…).then((m) => m.A)`, `const m = await import(…); m.A`,
//  les mêmes dans `const [{ A }, m] = await Promise.all([import(…), import(…)])` et dans son `.then(([{ A }, m]) => …)`, et l'export par défaut de `faul(() => import(…))`. Un nom que le code teste lui-même (`m.A ? … :`, `m.A &&`, `m.A?.(`, `typeof m.A`,
//  `{ A = … }`) peut manquer : il n'arrête rien.
//  Banc : src/__tests__/import-namen-1225/.
// ============================================================
import { parseAst } from "vite";

const FELDER = new Set(["type", "start", "end", "loc", "range"]);
const kinder = function* (n) { for (const k of Object.keys(n)) { if (FELDER.has(k)) continue; const v = n[k]; if (Array.isArray(v)) { for (const x of v) if (x && typeof x === "object") yield [k, x]; } else if (v && typeof v === "object") yield [k, v]; } };
const hell = (n) => { while (n && (n.type === "ParenthesizedExpression" || n.type === "AwaitExpression" || n.type === "ChainExpression")) n = n.expression || n.argument; return n; };
const FUNKTION = new Set(["ArrowFunctionExpression", "FunctionExpression", "FunctionDeclaration"]);
const istThen = (n) => n && n.type === "CallExpression" && n.callee.type === "MemberExpression" && !n.callee.computed && n.callee.property.name === "then" && FUNKTION.has((n.arguments[0] || {}).type);
const istAlle = (n) => n && n.type === "CallExpression" && n.callee.type === "MemberExpression" && n.callee.object.name === "Promise" && n.callee.property.name === "all" && (n.arguments[0] || {}).type === "ArrayExpression";
/** `__vitePreload(() => import(…), …)` : ce que Vite pose autour d'un import() ; dedans, c'est le même import(). */
const kern = (n) => {
  n = hell(n); if (!n) return null; if (n.type === "ImportExpression") return n;
  if (n.type === "CallExpression" && n.callee.type === "Identifier" && /^__vitePreload$/.test(n.callee.name) && FUNKTION.has((n.arguments[0] || {}).type)) { const b = n.arguments[0].body; return b.type === "BlockStatement" ? null : kern(b); }
  if (n.type === "CallExpression" && n.callee.type === "MemberExpression" && n.callee.property.name === "catch") return kern(n.callee.object);   // le repli ne sert qu'à une panne ; lu, c'est le module
  return null;
};
const quelleVon = (n) => (n && n.source && n.source.type === "Literal" && typeof n.source.value === "string" ? n.source.value : null);

/** Pur : [{ quelle, name, pos }] — les noms qu'un fichier attend de ses import(). */
export function erwartet(code) {
  const aus = [], ast = parseAst(code, { lang: "jsx" });
  const muster = (id, q) => { for (const p of id.properties) if (p.type === "Property" && !p.computed && p.value.type !== "AssignmentPattern") aus.push({ quelle: q, name: p.key.name ?? String(p.key.value), pos: p.start }); };
  // toutes les lectures `m.X` d'un nom, sauf là où le même nom est redéclaré et là où le code teste X lui-même
  const lesen = (bereich, m, q) => {
    const frei = new Set(), alle = [];
    const neu = (n) => FUNKTION.has(n.type) && n.params.some((p) => namen(p).includes(m));
    const geh = (n, eltern, feld, davor) => {
      if (neu(n)) return;
      if (n.type === "MemberExpression" && !n.computed && n.object.type === "Identifier" && n.object.name === m) {
        const x = n.property.name;
        if (n.optional || (eltern.type === "MemberExpression" && eltern.optional && feld === "object") || (eltern.type === "CallExpression" && eltern.optional && feld === "callee")
          || (eltern.type === "UnaryExpression") || (feld === "test") || eltern.type === "LogicalExpression" || eltern.type === "BinaryExpression" || (eltern.type === "AssignmentExpression" && feld === "left")) frei.add(x);
        alle.push({ quelle: q, name: x, pos: n.start });
      }
      for (const [k, v] of kinder(n)) geh(v, n, k, davor);
    };
    geh(bereich, {}, "", null); for (const x of alle) if (!frei.has(x.name)) aus.push(x);
  };
  const ziel = (id, q, bereich) => { if (!id || !q) return; if (id.type === "ObjectPattern") muster(id, q); else if (id.type === "Identifier" && bereich) lesen(bereich, id.name, q); };
  const geh = (n, block) => {
    const b = n.type === "BlockStatement" || n.type === "Program" || FUNKTION.has(n.type) ? n : block;
    if (n.type === "VariableDeclarator" && n.init && hell(n.init) !== n.init) {
      const i = hell(n.init), k = kern(i); if (k) ziel(n.id, quelleVon(k), b);
      else if (istAlle(i) && n.id.type === "ArrayPattern")
        n.id.elements.forEach((e, j) => { const x = kern(i.arguments[0].elements[j]); if (x) ziel(e, quelleVon(x), b); });
    }
    if (n.type === "MemberExpression" && !n.computed && !n.optional && n.object.type !== "Identifier" && !(["then", "catch", "finally"].includes(n.property.name) && hell(n.object) === n.object)) { const k = hell(n.object) !== n.object ? kern(n.object) : null; if (k) aus.push({ quelle: quelleVon(k), name: n.property.name, pos: n.start }); }
    if (istThen(n) && n.arguments[0].params.length) {
      const f = n.arguments[0], v = hell(n.callee.object), k = kern(v); if (k) ziel(f.params[0], quelleVon(k), f.body);
      else if (istAlle(v) && f.params[0].type === "ArrayPattern") f.params[0].elements.forEach((e, j) => { const x = kern(v.arguments[0].elements[j]); if (x) ziel(e, quelleVon(x), f.body); });
    }
    if (n.type === "CallExpression" && n.callee.type === "Identifier" && /^(?:faul|lazy)$/.test(n.callee.name) && (n.arguments[0] || {}).type === "ArrowFunctionExpression") { const k = kern(n.arguments[0].body); if (k) aus.push({ quelle: quelleVon(k), name: "default", pos: n.start, soll: true }); }   // un écran chargé plus tard : son export par défaut
    for (const [, v] of kinder(n)) geh(v, b);
  };
  geh(ast, ast); return aus.filter((x) => x.quelle && x.name !== "then" && (x.soll || x.name !== "default"));
}
function namen(p) {
  if (!p) return []; if (p.type === "Identifier") return [p.name]; if (p.type === "AssignmentPattern") return namen(p.left); if (p.type === "RestElement") return namen(p.argument);
  if (p.type === "ObjectPattern") return p.properties.flatMap((x) => namen(x.value || x.argument)); return p.type === "ArrayPattern" ? p.elements.flatMap(namen) : [];
}
const kurz = (id) => String(id).split("\\").join("/").replace(/^.*?\/src\//, "src/").split("?")[0];

/** Le plugin, au build seulement, posé le dernier. `melden` (banc, ou IMPORT_NAMEN_LISTE=1 pour seulement lister) reçoit la liste au lieu d'arrêter. */
export function importNamenPlugin({ melden = process.env.IMPORT_NAMEN_LISTE ? (l, n) => console.log([`import-namen-1225 : ${n} noms lus, ${l.length} manquent`, ...l].join("\n  ")) : null } = {}) {
  const offen = [];
  return { name: "import-namen-1225", apply: "build", enforce: "post",
    transform: { order: "post", handler(code, id) { if (!id.startsWith("\0") && !/\/node_modules\//.test(id) && /\.jsx?(?:\?|$)/.test(id) && /\bimport\s*\(/.test(code)) for (const x of erwartet(code)) offen.push({ ...x, von: id }); return null; } },
    async buildEnd(fehler) {
      if (fehler) return; const aus = [], gibt = new Map();
      const exporte = (id, weg = new Set()) => { if (gibt.has(id)) return gibt.get(id); if (weg.has(id)) return new Set(); weg.add(id); const i = this.getModuleInfo(id); const s = i ? new Set(i.exports || []) : null; gibt.set(id, s); return s; };
      for (const x of offen) {
        const r = await this.resolve(x.quelle, x.von).catch(() => null); if (!r || r.external) continue;
        const e = exporte(r.id); if (!e || e.has("*") || e.has(x.name) || /\/node_modules\//.test(r.id) || !/\.jsx?(?:\?|$)/.test(r.id)) continue;
        aus.push(`${kurz(x.von)} attend « ${x.name} » de ${kurz(r.id)}, qui ne l'exporte pas`);
      }
      const l = [...new Set(aus)]; if (melden) melden(l, offen.length); else if (l.length) this.error(`import-namen-1225 : ${l.length} nom(s) pris par import() n'existent pas dans l'app construite :\n  ${l.join("\n  ")}`);
    } };
}
